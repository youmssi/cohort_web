/**
 * Field names shared by the form widget (`components/shared/human-check.tsx`)
 * and the server check (`lib/bot-check.ts`). Plain constants, so the client
 * component can import them without pulling server code into the bundle.
 */

/**
 * Honeypot. Hidden from people and from assistive technology, but present in
 * the markup, where form-filling bots find it and fill it in. The name is
 * deliberately plausible: a field called "honeypot" is skipped by the bots
 * worth stopping.
 */
export const HONEYPOT_FIELD = "website"

/** The hidden input Turnstile adds to the form it is rendered in. */
export const TURNSTILE_FIELD = "cf-turnstile-response"
