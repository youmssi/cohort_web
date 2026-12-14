import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

/**
 * What the site loads, and from where:
 * - scripts: its own, plus inline ones Next and the theme switch emit, the
 *   Cloudflare Web Analytics beacon and the Turnstile widget;
 * - styles: its own and inline (fonts are self-hosted by next/font);
 * - connections: the analytics beacon reports to cloudflareinsights.com;
 * - frames: Turnstile renders its challenge in an iframe;
 * - the 3D badge: its physics engine is WebAssembly (`'wasm-unsafe-eval'`,
 *   which allows compiling wasm and nothing else), and its model and textures
 *   are fetched from `blob:` and `data:` URLs.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://static.cloudflareinsights.com https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self' blob: https://cloudflareinsights.com https://static.cloudflareinsights.com",
  "frame-src https://challenges.cloudflare.com",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ")

/**
 * Refuses to build with a Turnstile secret key in the public site-key slot.
 *
 * `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is inlined into the JavaScript every visitor
 * downloads. Swap it with `TURNSTILE_SECRET_KEY` in the dashboard and the build
 * used to succeed anyway: the secret shipped to the world, the widget answered
 * "Invalid sitekey", and every form failed. Cloudflare's site keys are about 24
 * characters and its secret keys about 35, so the length tells them apart
 * before anything is published.
 */
function assertTurnstileSiteKey(key: string | undefined) {
  if (!key) return
  if (key.length > 30) {
    throw new Error(
      "NEXT_PUBLIC_TURNSTILE_SITE_KEY looks like a Turnstile secret key, which " +
        "would be published in the site's JavaScript. Put the site key there and " +
        "the secret key in TURNSTILE_SECRET_KEY, then rotate the secret."
    )
  }
}

assertTurnstileSiteKey(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)

const nextConfig: NextConfig = {
  // NOTE: Cache Components (cacheComponents: true) was the initial plan, but
  // next-intl 4.13.5's request-locale resolution (setRequestLocale /
  // RequestLocaleCache, itself deprecated in favor of the still-unstable
  // `next/root-params`) triggers "uncached data accessed outside <Suspense>"
  // on every route once the flag is on, even fully static pages with zero
  // data fetching. Until next-intl ships first-class support for Cache
  // Components, we rely on Next's default automatic static optimization
  // instead: every marketing page is still fully static at build time via
  // generateStaticParams, just without the stricter dynamicIO enforcement.
  typedRoutes: true,
  /** The cohort page moved from a hardcoded slug to the registry-driven route. */
  async redirects() {
    return [
      { source: "/cohort-01", destination: "/cohorts/26a", permanent: true },
      { source: "/:locale/cohort-01", destination: "/:locale/cohorts/26a", permanent: true },
    ]
  },
  /**
   * Baseline security headers.
   *
   * The Content-Security-Policy ships as **report-only**: browsers log what it
   * would block, in the console, and block nothing. A policy written without
   * watching production either blocks the site's own scripts or is loose
   * enough to be decorative, so it is observed first and enforced later, by
   * renaming the header to `Content-Security-Policy` once production shows no
   * violations worth keeping.
   */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Stops a browser second-guessing a declared Content-Type, which is
          // what turns an uploaded file into a script.
          { key: "X-Content-Type-Options", value: "nosniff" },
          // No page here is meant to be framed, so clickjacking has no surface.
          { key: "X-Frame-Options", value: "DENY" },
          // Send the full URL to ourselves, only the origin to third parties,
          // and nothing at all when leaving HTTPS. Applicants reach /apply with
          // paths that need not travel to anyone else's logs.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          // Nothing on the site uses these, so refuse them site-wide rather
          // than relying on nobody ever asking.
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          { key: "Content-Security-Policy-Report-Only", value: contentSecurityPolicy },
        ],
      },
    ]
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
}

const withNextIntl = createNextIntlPlugin("./i18n/request.ts")

export default withNextIntl(nextConfig)
