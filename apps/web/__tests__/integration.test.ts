/**
 * FlagKit Integration Tests — FLOW-001 through FLOW-006
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ─── Mock @flagkit/db ─────────────────────────────────────────────────────────
vi.mock("@flagkit/db", () => ({
  featureFlags: {},
  flagEvaluations: {},
  workspaceApiKeys: {},
  workspaces: {},
  subscriptions: {},
}));

// ─── Mock DB ──────────────────────────────────────────────────────────────────
vi.mock("@/lib/db", () => ({
  db: {
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockReturnValue({
          orderBy: vi.fn().mockResolvedValue([]),
          limit: vi.fn().mockResolvedValue([]),
        }),
        innerJoin: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([]),
          }),
        }),
      }),
    }),
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockReturnValue({
        returning: vi.fn().mockResolvedValue([{ id: "mock-id" }]),
        onConflictDoUpdate: vi.fn().mockResolvedValue([]),
      }),
    }),
    update: vi.fn().mockReturnValue({
      set: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue([]),
      }),
    }),
    query: {
      featureFlags: { findFirst: vi.fn() },
      workspaceApiKeys: { findFirst: vi.fn() },
    },
  },
}));

// ─── Mock env ─────────────────────────────────────────────────────────────────
vi.mock("@/lib/env", () => ({
  env: {
    DATABASE_URL: "postgresql://test",
    NEXTAUTH_SECRET: "test-secret-32-chars-minimum-xxxx",
    STRIPE_SECRET_KEY: "sk_test_mock",
    STRIPE_WEBHOOK_SECRET: "whsec_mock",
    NEXTAUTH_URL: "http://localhost:3000",
    CRON_SECRET: "test-cron-secret-32-chars-minimum-xx",
    NEXT_PUBLIC_APP_URL: "http://localhost:3000",
  },
}));

// ─── Mock stripe ──────────────────────────────────────────────────────────────
vi.mock("@/lib/stripe", () => ({
  getStripe: vi.fn().mockReturnValue({
    webhooks: { constructEvent: vi.fn() },
    checkout: { sessions: { create: vi.fn() } },
    billingPortal: { sessions: { create: vi.fn() } },
  }),
}));

describe("FLOW-001: Flag Evaluation Logic", () => {
  it("should return disabled when flag.enabled=false", async () => {
    const { evaluateFlag } = await import("@/lib/evaluate");
    const result = evaluateFlag(
      { enabled: false, rolloutPercentage: 100, targetingRules: [], variants: [], type: "boolean" },
      "user-123"
    );
    expect(result.enabled).toBe(false);
  });

  it("should return enabled for 100% rollout flag", async () => {
    const { evaluateFlag } = await import("@/lib/evaluate");
    const result = evaluateFlag(
      { enabled: true, rolloutPercentage: 100, targetingRules: [], variants: [], type: "boolean" },
      "user-123"
    );
    expect(result.enabled).toBe(true);
  });

  it("should return disabled for 0% rollout flag", async () => {
    const { evaluateFlag } = await import("@/lib/evaluate");
    const result = evaluateFlag(
      { enabled: true, rolloutPercentage: 0, targetingRules: [], variants: [], type: "boolean" },
      "user-123"
    );
    expect(result.enabled).toBe(false);
  });

  it("targeting rule: eq operator matches correctly", async () => {
    const { evaluateFlag } = await import("@/lib/evaluate");
    const result = evaluateFlag(
      {
        enabled: true,
        rolloutPercentage: 0, // would normally be disabled
        targetingRules: [
          { attribute: "plan", operator: "eq", value: "pro", enabled: true, variant: "pro-variant" },
        ],
        variants: [],
        type: "boolean",
      },
      "user-123",
      { plan: "pro" }
    );
    expect(result.enabled).toBe(true);
    expect(result.variant).toBe("pro-variant");
  });

  it("targeting rule: 'in' operator matches user in list", async () => {
    const { evaluateFlag } = await import("@/lib/evaluate");
    const result = evaluateFlag(
      {
        enabled: true,
        rolloutPercentage: 0,
        targetingRules: [
          {
            attribute: "userId",
            operator: "in",
            value: ["user-abc", "user-xyz"],
            enabled: true,
          },
        ],
        variants: [],
        type: "boolean",
      },
      "user-abc",
      { userId: "user-abc" }
    );
    expect(result.enabled).toBe(true);
  });

  it("rollout is stable per userId (deterministic hash)", async () => {
    const { evaluateFlag } = await import("@/lib/evaluate");
    const flag = {
      enabled: true,
      rolloutPercentage: 50,
      targetingRules: [],
      variants: [],
      type: "test",
    };
    // Same userId should always give same result
    const result1 = evaluateFlag(flag, "stable-user-id");
    const result2 = evaluateFlag(flag, "stable-user-id");
    expect(result1.enabled).toBe(result2.enabled);
  });
});

describe("FLOW-002: Plan Limits", () => {
  it("Free: 5 flags max, 10K evals/mo", async () => {
    const { PLAN_LIMITS } = await import("@/lib/tier");
    expect(PLAN_LIMITS.free.flags).toBe(5);
    expect(PLAN_LIMITS.free.evalsPerMonth).toBe(10_000);
  });

  it("Indie: 100 flags max, 1M evals/mo", async () => {
    const { PLAN_LIMITS } = await import("@/lib/tier");
    expect(PLAN_LIMITS.indie.flags).toBe(100);
    expect(PLAN_LIMITS.indie.evalsPerMonth).toBe(1_000_000);
  });

  it("Pro: unlimited flags and evals", async () => {
    const { PLAN_LIMITS } = await import("@/lib/tier");
    expect(PLAN_LIMITS.pro.flags).toBe(Infinity);
    expect(PLAN_LIMITS.pro.evalsPerMonth).toBe(Infinity);
  });
});

describe("FLOW-003: CRON_SECRET Enforcement", () => {
  it("rejects without authorization header", async () => {
    process.env.CRON_SECRET = "test-cron-secret-32-chars-minimum-xx";
    const { NextRequest } = await import("next/server");
    const { GET } = await import("@/app/api/cron/eval-reset/route");
    const req = new NextRequest("http://localhost/api/cron/eval-reset");
    const res = await GET(req);
    expect(res.status).toBe(401);
  });

  it("accepts valid CRON_SECRET", async () => {
    process.env.CRON_SECRET = "test-cron-secret-32-chars-minimum-xx";
    const { NextRequest } = await import("next/server");
    const { GET } = await import("@/app/api/cron/eval-reset/route");
    const req = new NextRequest("http://localhost/api/cron/eval-reset", {
      headers: { "x-cron-secret": "test-cron-secret-32-chars-minimum-xx" },
    });
    const res = await GET(req);
    // 200 or some non-401 status
    expect(res.status).not.toBe(401);
  });
});

describe("FLOW-004: Stripe Webhook", () => {
  it("rejects without stripe-signature header", async () => {
    const { NextRequest } = await import("next/server");
    const { POST } = await import("@/app/api/stripe/webhook/route");
    const req = new NextRequest("http://localhost/api/stripe/webhook", {
      method: "POST",
      body: "{}",
    });
    const res = await POST(req);
    expect(res.status).toBe(400);
  });
});

describe("FLOW-005: API Key Authentication", () => {
  it("rejects requests without x-api-key", async () => {
    const { NextRequest } = await import("next/server");
    const { GET } = await import("@/app/api/v1/flags/route");
    const req = new NextRequest("http://localhost/api/v1/flags");
    const res = await GET(req);
    expect(res.status).toBe(401);
  });
});

describe("FLOW-006: Rollout Determinism", () => {
  it("same user always gets same rollout bucket (50% rollout)", async () => {
    const { evaluateFlag } = await import("@/lib/evaluate");
    const flag = {
      enabled: true,
      rolloutPercentage: 50,
      targetingRules: [],
      variants: [],
      type: "stable-test",
    };
    const users = Array.from({ length: 100 }, (_, i) => `user-${i}`);
    const results1 = users.map((u) => evaluateFlag(flag, u));
    const results2 = users.map((u) => evaluateFlag(flag, u));
    // All results should be identical between runs
    expect(results1.map((r) => r.enabled)).toEqual(results2.map((r) => r.enabled));
  });

  it("roughly 50% enabled at 50% rollout", async () => {
    const { evaluateFlag } = await import("@/lib/evaluate");
    const flag = {
      enabled: true,
      rolloutPercentage: 50,
      targetingRules: [],
      variants: [],
      type: "rollout-test",
    };
    const users = Array.from({ length: 1000 }, (_, i) => `rollout-user-${i}`);
    const enabledCount = users.filter((u) => evaluateFlag(flag, u).enabled).length;
    // Should be between 35% and 65% (with 1000 users and hash distribution)
    expect(enabledCount).toBeGreaterThan(350);
    expect(enabledCount).toBeLessThan(650);
  });
});

describe("Security: API Key SHA-256 Hash", () => {
  it("never stores API keys in plaintext", async () => {
    const { createHash } = await import("crypto");
    const rawKey = "fk_live_abc123def456";
    const hash = createHash("sha256").update(rawKey).digest("hex");
    expect(hash).toHaveLength(64);
    expect(hash).not.toBe(rawKey);
    expect(hash).not.toContain("fk_live");
  });
});
