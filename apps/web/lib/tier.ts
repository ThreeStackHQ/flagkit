export const PLAN_LIMITS = {
  free: { flags: 5, evalsPerMonth: 10_000 },
  indie: { flags: 100, evalsPerMonth: 1_000_000 },
  pro: { flags: Infinity, evalsPerMonth: Infinity },
};
