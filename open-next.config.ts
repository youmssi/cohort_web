import { defineCloudflareConfig } from "@opennextjs/cloudflare"

/**
 * Defaults are deliberate. Every route is either static or rendered per
 * request (see the note in next.config.ts about Cache Components), so there is
 * no ISR cache worth backing with KV or R2 yet. Add an incremental cache here
 * the day a route actually revalidates.
 */
export default defineCloudflareConfig()
