import { notFound } from "next/navigation"
import { getTranslations } from "next-intl/server"

import type { Locale } from "@/i18n/routing"
import { intlLocale } from "@/lib/cohorts"
import { getLegalDocument, type LegalSlug } from "@/lib/content"
import { buildMetadata } from "@/lib/seo"
import { MdxContent } from "@/components/shared"

/**
 * The three legal pages share one layout and one metadata builder. Their
 * bodies live in `content/<locale>/legal/<slug>.mdx`, and the slug is also the
 * route, so the paths read the same in both languages.
 */
export async function legalMetadata(locale: Locale, slug: LegalSlug) {
  const document = getLegalDocument(locale, slug)
  if (!document) return {}
  return buildMetadata({
    locale,
    path: `/${slug}`,
    title: document.title,
    description: document.description,
  })
}

export async function LegalDocument({ locale, slug }: { locale: Locale; slug: LegalSlug }) {
  const document = getLegalDocument(locale, slug)
  if (!document) notFound()

  const t = await getTranslations({ locale, namespace: "Legal" })
  const updated = new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(document.updated))

  return (
    <article className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
      <h1 className="text-balance font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
        {document.title}
      </h1>
      <p className="mt-4 text-sm text-muted-foreground">{t("updated", { date: updated })}</p>
      <MdxContent code={document.content} className="mt-10" />
    </article>
  )
}
