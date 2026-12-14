import { setRequestLocale } from "next-intl/server"

import type { Locale } from "@/i18n/routing"
import { LegalDocument, legalMetadata } from "@/components/marketing/legal-document"

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  return legalMetadata(locale, "legal-notice")
}

export default async function LegalNoticePage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  return <LegalDocument locale={locale} slug="legal-notice" />
}
