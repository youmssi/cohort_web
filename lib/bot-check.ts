import { headers } from "next/headers"

import { HONEYPOT_FIELD, TURNSTILE_FIELD } from "@/lib/human-check"

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"

/**
 * - `human`: send the message.
 * - `bot`: the honeypot was filled. Callers report success without sending, so
 *   the bot learns nothing it can adjust to.
 * - `failed`: no valid Turnstile token. Callers report an error, because this
 *   is also what a real visitor sees whose challenge expired or never loaded.
 */
export type BotCheck = "human" | "bot" | "failed"

/**
 * Runs before any form sends email. There is no database behind the forms and
 * every submission costs a Resend send, so a bot that finds them can exhaust
 * the quota and bury real applications in the inbox.
 *
 * Without `TURNSTILE_SECRET_KEY` only the honeypot applies. That keeps the forms
 * working on a deploy that has not been given the key, and locally; the
 * warning in the logs is the signal that the protection is off.
 */
export async function checkHuman(formData: FormData): Promise<BotCheck> {
  const honeypot = formData.get(HONEYPOT_FIELD)
  if (typeof honeypot === "string" && honeypot.trim() !== "") return "bot"

  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) {
    console.warn("[bot-check] TURNSTILE_SECRET_KEY missing, Turnstile not enforced")
    return "human"
  }

  const token = formData.get(TURNSTILE_FIELD)
  if (typeof token !== "string" || token === "") return "failed"

  const body = new URLSearchParams({ secret, response: token })
  const ip = (await headers()).get("cf-connecting-ip")
  if (ip) body.set("remoteip", ip)

  try {
    const response = await fetch(SITEVERIFY_URL, { method: "POST", body })
    const outcome = (await response.json()) as {
      success: boolean
      "error-codes"?: string[]
    }
    if (outcome.success) return "human"
    console.warn("[bot-check] Turnstile rejected the token:", outcome["error-codes"])
    return "failed"
  } catch (cause) {
    // Fail closed: an unverifiable token is not a verified one. The visitor
    // sees the usual error, which points them to WhatsApp.
    console.error("[bot-check] Turnstile verification unavailable:", cause)
    return "failed"
  }
}
