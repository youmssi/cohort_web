import { cn } from "@/lib/utils"

/**
 * Renders a Velite-compiled content body (see velite.config.ts `s.markdown()`
 * fields) as HTML.
 *
 * This used to call `run()` from `@mdx-js/mdx` on an `s.mdx()` code string. That
 * cannot work on Cloudflare Workers: `run()` evaluates the compiled module with
 * `new AsyncFunction`, and workerd forbids generating code from strings, so
 * every page that actually rendered a body threw at request time. The pages that
 * survived were the ones where the call sat inside a collapsed accordion panel
 * and never ran.
 *
 * Velite compiles the markdown to HTML at build time instead, which removes the
 * evaluation entirely rather than working around it. Nothing in `content/` uses
 * a JSX component, so no authoring capability is lost; the day a body needs one,
 * this has to become a real MDX pipeline that compiles to a component at build
 * time — not a runtime `run()` call.
 *
 * `dangerouslySetInnerHTML` is safe here in the one way that matters: the input
 * is markdown committed to this repository and compiled by the build, never user
 * input. Reassess the moment a body comes from anywhere else.
 */
export function MdxContent({
  code,
  className,
}: {
  code: string
  className?: string
}) {
  return (
    <div
      className={cn(
        "prose prose-neutral dark:prose-invert max-w-none text-pretty",
        "prose-p:leading-relaxed prose-headings:font-heading",
        className
      )}
      dangerouslySetInnerHTML={{ __html: code }}
    />
  )
}
