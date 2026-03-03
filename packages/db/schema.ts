import { pgTable, pgEnum, text, boolean, integer, jsonb, timestamp, unique } from "drizzle-orm/pg-core";

// Enums
export const planEnum = pgEnum("plan", ["free", "indie", "pro"]);
export const flagTypeEnum = pgEnum("flag_type", ["boolean", "variant"]);

// Workspaces
export const workspaces = pgTable("workspaces", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  plan: planEnum("plan").notNull().default("free"),
  ownerId: text("owner_id").notNull(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  evalCallsThisMonth: integer("eval_calls_this_month").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// NextAuth tables
export const users = pgTable("users", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").unique(),
  emailVerified: timestamp("email_verified"),
  image: text("image"),
});
export const accounts = pgTable("accounts", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  refresh_token: text("refresh_token"),
  access_token: text("access_token"),
  expires_at: integer("expires_at"),
  token_type: text("token_type"),
  scope: text("scope"),
  id_token: text("id_token"),
  session_state: text("session_state"),
});
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  sessionToken: text("session_token").unique().notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires").notNull(),
});
export const verificationTokens = pgTable("verification_tokens", {
  identifier: text("identifier").notNull(),
  token: text("token").notNull(),
  expires: timestamp("expires").notNull(),
});

// Feature Flags
export const featureFlags = pgTable("feature_flags", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  workspaceId: text("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  key: text("key").notNull(),
  name: text("name").notNull(),
  description: text("description"),
  type: flagTypeEnum("type").notNull().default("boolean"),
  enabled: boolean("enabled").notNull().default(false),
  variants: jsonb("variants").notNull().default([]),
  rolloutPercentage: integer("rollout_percentage").notNull().default(0),
  targetingRules: jsonb("targeting_rules").notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
}, (t) => ({
  uniqueKeyPerWorkspace: unique().on(t.workspaceId, t.key),
}));

// Flag Evaluations (append-only)
export const flagEvaluations = pgTable("flag_evaluations", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  flagId: text("flag_id").notNull().references(() => featureFlags.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull(),
  result: boolean("result").notNull(),
  variant: text("variant"),
  attrs: jsonb("attrs"),
  evaluatedAt: timestamp("evaluated_at").notNull().defaultNow(),
});

// Flag Audit Logs
export const flagAuditLogs = pgTable("flag_audit_logs", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  flagId: text("flag_id").notNull().references(() => featureFlags.id, { onDelete: "cascade" }),
  actorId: text("actor_id").notNull(),
  action: text("action").notNull(),
  before: jsonb("before"),
  after: jsonb("after"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Workspace API Keys
export const workspaceApiKeys = pgTable("workspace_api_keys", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  workspaceId: text("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  keyHash: text("key_hash").notNull().unique(),
  lastUsedAt: timestamp("last_used_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Subscriptions (for webhook tracking)
export const subscriptions = pgTable("subscriptions", {
  id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
  workspaceId: text("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  stripeSubscriptionId: text("stripe_subscription_id").notNull().unique(),
  status: text("status").notNull(),
  plan: planEnum("plan").notNull().default("free"),
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
