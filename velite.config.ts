import { defineConfig, s } from "velite"

/** Derives the locale from the file path: content/<locale>/<collection>/<slug>.mdx */
const localeFromPath = (path: string) => (path.split("/")[0] === "en" ? "en" : "fr")

const slugFromPath = (path: string) => path.split("/").pop()!.replace(/\.mdx$/, "")

export default defineConfig({
  root: "content",
  output: {
    data: ".velite",
    assets: "public/static",
    base: "/static/",
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  collections: {
    weeks: {
      name: "Week",
      pattern: "{fr,en}/weeks/*.mdx",
      schema: s
        .object({
          path: s.path(),
          week: s.number().min(1).max(16),
          phase: s.number().min(1).max(4),
          phaseTitle: s.string(),
          title: s.string(),
          objective: s.string(),
          challenge: s.string(),
          deliverable: s.string(),
          content: s.markdown(),
        })
        .transform((data) => ({
          ...data,
          locale: localeFromPath(data.path),
          slug: slugFromPath(data.path),
          permalink: `/curriculum/${data.week}`,
        })),
    },
    competencies: {
      name: "Competency",
      pattern: "{fr,en}/competencies/*.mdx",
      schema: s
        .object({
          path: s.path(),
          code: s.string(),
          order: s.number().min(1).max(10),
          title: s.string(),
          question: s.string(),
          summary: s.string(),
          content: s.markdown(),
        })
        .transform((data) => ({
          ...data,
          locale: localeFromPath(data.path),
          slug: slugFromPath(data.path),
          permalink: `/competencies/${slugFromPath(data.path)}`,
        })),
    },
    faqs: {
      name: "Faq",
      pattern: "{fr,en}/faq/*.mdx",
      schema: s
        .object({
          path: s.path(),
          order: s.number(),
          question: s.string(),
          content: s.markdown(),
          // Plain-text answer, required by FAQPage structured data which cannot
          // consume compiled MDX.
          plain: s.markdown({ gfm: false }).transform((html) =>
            html
              .replace(/<[^>]+>/g, " ")
              .replace(/\s+/g, " ")
              .trim()
          ),
        })
        .transform((data) => ({
          ...data,
          locale: localeFromPath(data.path),
          slug: slugFromPath(data.path),
        })),
    },
    personas: {
      name: "Persona",
      pattern: "{fr,en}/personas/*.mdx",
      schema: s
        .object({
          path: s.path(),
          order: s.number(),
          title: s.string(),
          question: s.string(),
          content: s.markdown(),
        })
        .transform((data) => ({
          ...data,
          locale: localeFromPath(data.path),
          slug: slugFromPath(data.path),
        })),
    },
    /**
     * Legal notice, privacy policy and terms. The file name is the route, so
     * the paths stay in English in both languages, like every other route.
     */
    legal: {
      name: "Legal",
      pattern: "{fr,en}/legal/*.mdx",
      schema: s
        .object({
          path: s.path(),
          title: s.string(),
          description: s.string(),
          /** ISO date of the last substantive change, shown under the title. */
          updated: s.isodate(),
          content: s.markdown(),
        })
        .transform((data) => ({
          ...data,
          locale: localeFromPath(data.path),
          slug: slugFromPath(data.path),
        })),
    },
  },
})
