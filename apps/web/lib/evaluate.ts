import { createHash } from "crypto";

interface TargetingRule {
  attribute: string;
  operator: "eq" | "neq" | "in" | "gt" | "lt";
  value: any;
  enabled: boolean;
  variant?: string;
}

interface Variant {
  key: string;
  weight: number;
}

export function evaluateFlag(
  flag: {
    enabled: boolean;
    rolloutPercentage: number;
    targetingRules: TargetingRule[];
    variants: Variant[];
    type: string;
  },
  userId: string,
  attrs: Record<string, any> = {}
): { enabled: boolean; variant: string | null } {
  if (!flag.enabled) return { enabled: false, variant: null };

  // 1. Check targeting rules (first match wins)
  for (const rule of flag.targetingRules) {
    if (!rule.enabled) continue;
    const val = attrs[rule.attribute];
    let match = false;
    switch (rule.operator) {
      case "eq": match = val === rule.value; break;
      case "neq": match = val !== rule.value; break;
      case "in": match = Array.isArray(rule.value) && rule.value.includes(val); break;
      case "gt": match = Number(val) > Number(rule.value); break;
      case "lt": match = Number(val) < Number(rule.value); break;
    }
    if (match) {
      return { enabled: true, variant: rule.variant ?? null };
    }
  }

  // 2. Stable hash userId+flagId for percentage rollout
  const hash = createHash("sha256").update(userId + flag.type).digest("hex");
  const bucket = (parseInt(hash.slice(0, 8), 16) % 100) + 1;
  if (bucket > flag.rolloutPercentage) return { enabled: false, variant: null };

  // 3. Variant selection by weights
  if (flag.type === "variant" && flag.variants.length > 0) {
    const totalWeight = flag.variants.reduce((sum, v) => sum + v.weight, 0);
    const variantBucket = (parseInt(hash.slice(8, 16), 16) % totalWeight);
    let cumulative = 0;
    for (const v of flag.variants) {
      cumulative += v.weight;
      if (variantBucket < cumulative) return { enabled: true, variant: v.key };
    }
  }

  return { enabled: true, variant: null };
}
