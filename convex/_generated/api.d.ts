/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as backfill from "../backfill.js";
import type * as categories from "../categories.js";
import type * as crons from "../crons.js";
import type * as emailLog from "../emailLog.js";
import type * as emails_ChangeNotificationEmail from "../emails/ChangeNotificationEmail.js";
import type * as emails_SubscriptionConfirmEmail from "../emails/SubscriptionConfirmEmail.js";
import type * as emails_WelcomeEmail from "../emails/WelcomeEmail.js";
import type * as fetchIrcc from "../fetchIrcc.js";
import type * as ircc from "../ircc.js";
import type * as notifications from "../notifications.js";
import type * as queries from "../queries.js";
import type * as rateLimits from "../rateLimits.js";
import type * as seed from "../seed.js";
import type * as sendEmail from "../sendEmail.js";
import type * as subscriptions from "../subscriptions.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  backfill: typeof backfill;
  categories: typeof categories;
  crons: typeof crons;
  emailLog: typeof emailLog;
  "emails/ChangeNotificationEmail": typeof emails_ChangeNotificationEmail;
  "emails/SubscriptionConfirmEmail": typeof emails_SubscriptionConfirmEmail;
  "emails/WelcomeEmail": typeof emails_WelcomeEmail;
  fetchIrcc: typeof fetchIrcc;
  ircc: typeof ircc;
  notifications: typeof notifications;
  queries: typeof queries;
  rateLimits: typeof rateLimits;
  seed: typeof seed;
  sendEmail: typeof sendEmail;
  subscriptions: typeof subscriptions;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {
  rateLimiter: import("@convex-dev/rate-limiter/_generated/component.js").ComponentApi<"rateLimiter">;
};
