"use client"

import { useEffect, useRef } from "react"
import { useLocale } from "next-intl"

import { HONEYPOT_FIELD } from "@/lib/human-check"
import { cn } from "@/lib/utils"

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: { sitekey: string; language?: string; theme?: "auto"; size?: "flexible" }
  ) => string
  reset: (widgetId: string) => void
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"

/** Read at build time: the site key is public, the secret never leaves the server. */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

let scriptPromise: Promise<TurnstileApi> | null = null

/** Loads the Turnstile script once per page, however many forms ask for it. */
function loadTurnstile() {
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject())
    script.onerror = () => {
      scriptPromise = null
      reject(new Error("Turnstile failed to load"))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

/**
 * Bot protection for a form: a honeypot field and, when a site key is
 * configured, a Cloudflare Turnstile widget. Both end up in the form's
 * FormData, and `lib/bot-check.ts` checks them on the server before any email
 * is sent.
 *
 * A Turnstile token is single-use, so the widget is reset whenever `resetKey`
 * changes. Pass the form's action state: after a failed submission the next
 * attempt then gets a fresh token instead of replaying a spent one.
 *
 * Rendered explicitly rather than through the script's automatic scan, which
 * only runs once on page load and so misses forms that appear later, such as
 * the diagnostic's result screen.
 */
export function HumanCheck({ resetKey, className }: { resetKey?: unknown; className?: string }) {
  const locale = useLocale()
  const container = useRef<HTMLDivElement>(null)
  const widgetId = useRef<string | null>(null)

  useEffect(() => {
    if (!SITE_KEY || !container.current) return
    const element = container.current
    let cancelled = false

    loadTurnstile()
      .then((turnstile) => {
        if (cancelled) return
        widgetId.current = turnstile.render(element, {
          sitekey: SITE_KEY,
          language: locale,
          theme: "auto",
          size: "flexible",
        })
      })
      .catch((cause) => console.error("[turnstile]", cause))

    return () => {
      cancelled = true
      if (widgetId.current) window.turnstile?.remove(widgetId.current)
      widgetId.current = null
    }
  }, [locale])

  useEffect(() => {
    if (widgetId.current) window.turnstile?.reset(widgetId.current)
  }, [resetKey])

  return (
    <>
      {/* Off-screen rather than display:none, which some bots check for. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {SITE_KEY && <div ref={container} className={cn("min-h-[65px]", className)} />}
    </>
  )
}
