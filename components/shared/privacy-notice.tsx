"use client"

import { useTranslations } from "next-intl"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

/**
 * One line under every form that sends personal data, pointing at the privacy
 * policy. The forms are the only place the site collects anything, so this is
 * where a visitor has to be told what happens to it.
 */
export function PrivacyNotice({ className }: { className?: string }) {
  const t = useTranslations("Legal")
  return (
    <p className={cn("text-xs leading-relaxed text-muted-foreground", className)}>
      {t.rich("formNotice", {
        link: (chunks) => (
          <Link href="/privacy" className="underline underline-offset-2 hover:text-foreground">
            {chunks}
          </Link>
        ),
      })}
    </p>
  )
}
