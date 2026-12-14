import { Fraunces, Geist_Mono, Inter } from "next/font/google"
import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getMessages, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

import "../globals.css"
import { ThemeProvider } from "@/components/shared"
import { routing, type Locale } from "@/i18n/routing"
import { cn } from "@/lib/utils"
import { organizationJsonLd } from "@/lib/seo"
import { analytics, site } from "@/lib/constants"

import type { Metadata } from "next"

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
}

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  axes: ["opsz", "SOFT", "WONK"],
})
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()

  setRequestLocale(locale)
  const messages = await getMessages()

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fraunces.variable,
        geistMono.variable,
        "font-sans",
        inter.variable
      )}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd(locale as Locale)),
          }}
        />
        <NextIntlClientProvider locale={locale as Locale} messages={messages}>
          <ThemeProvider>{children}</ThemeProvider>
        </NextIntlClientProvider>
        {/*
          Cloudflare Web Analytics. Cookieless and free of personal data, so it
          carries no consent obligation for the audiences the site serves.
          Production only, so local and preview runs do not count as visits.
        */}
        {process.env.NODE_ENV === "production" && (
          <script
            type="module"
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: analytics.cloudflareToken })}
          />
        )}
      </body>
    </html>
  )
}
