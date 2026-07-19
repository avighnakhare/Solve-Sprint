import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

if (process.env.NODE_ENV === "development") {
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";
  initOpenNextCloudflareForDev();
}

/**
 * Keep development and production artifacts separate so a production build
 * cannot replace files that an active development server is using.
 *
 * @param {string} phase
 * @returns {import('next').NextConfig}
 */
export default function getNextConfig(phase) {
  return {
    distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
    experimental: {
      serverComponentsExternalPackages: ["@prisma/client", ".prisma/client"]
    }
  };
}
