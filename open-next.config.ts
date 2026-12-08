import { defineCloudflareConfig } from "@opennextjs/cloudflare"

/**
 * Cloudflare's build step runs `pnpm run build`, and that script has to emit the
 * Worker rather than a plain `.next` directory — a deploy that runs against a
 * `next build` output fails with "Could not find compiled Open Next config".
 * So `build` is the adapter, and `build:next` is the bare Next build.
 *
 * `buildCommand` is what keeps that from recursing. The adapter shells out to
 * the package manager's `build` script by default, which, now that `build` is
 * the adapter itself, would call itself forever. Pointing it at `build:next`
 * breaks the loop. `prebuild` still runs velite once, ahead of the adapter.
 *
 * Overrides are otherwise deliberate defaults: no route revalidates today, so
 * there is no ISR cache worth backing with KV or R2.
 */
const config = {
  ...defineCloudflareConfig(),
  buildCommand: "pnpm run build:next",
}

export default config
