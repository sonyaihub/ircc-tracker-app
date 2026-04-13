import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Runs every 6 hours — the action itself checks the ENVIRONMENT variable
// and skips if staging and last fetch was < 24h ago
crons.cron(
  "fetch IRCC processing times",
  "0 */6 * * *",
  internal.fetchIrcc.fetchAndStore,
  {}
);

export default crons;
