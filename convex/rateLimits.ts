import { RateLimiter, MINUTE } from "@convex-dev/rate-limiter";
import { components } from "./_generated/api";

export const rateLimiter = new RateLimiter(components.rateLimiter, {
  // Per-email: prevent one address from being spammed
  createSubscription: {
    kind: "token bucket",
    rate: 5,
    period: MINUTE,
    capacity: 3,
  },
  // Global backstop: prevent flooding the system overall
  subscriptionGlobal: { kind: "token bucket", rate: 30, period: MINUTE },
  // Unsubscribe: lighter limit, less abuse potential
  unsubscribe: { kind: "token bucket", rate: 10, period: MINUTE },
});
