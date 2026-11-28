import type { BuiltProject } from '@/lib/profile'

/**
 * A shipped project with a live link. The pipeline graphic is CSS-only: the
 * stage labels are static text, and only a dot travels between them, so the
 * content is all there even if the animation never runs.
 */
// Horizontal only where the card is wide enough for the connectors to show:
// single-column cards from sm, and two-column cards from lg. In between, and on
// phones, the chips need more width than the card has and the lines collapse to
// nothing, so the pipeline runs vertically instead. The dot direction follows
// the same breakpoints in globals.css.
function Pipeline({ stages }: { stages: string[] }) {
  return (
    <div
      className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3 md:flex-col md:items-start md:gap-2 lg:flex-row lg:items-center lg:gap-3"
      role="img"
      aria-label={stages.join(' then ')}
    >
      {stages.map((stage, i) => (
        <div key={stage} className="contents">
          <span className="shrink-0 rounded-full border border-paper/25 px-3 py-1.5 text-eyebrow uppercase text-paper">
            {stage}
          </span>
          {i < stages.length - 1 && (
            <span
              className="relative ml-5 h-5 w-px bg-paper/20 sm:ml-0 sm:h-px sm:w-auto sm:flex-1 md:ml-5 md:h-5 md:w-px md:flex-none lg:ml-0 lg:h-px lg:w-auto lg:flex-1"
              aria-hidden
            >
              <span
                className="pipe-dot absolute h-1.5 w-1.5 rounded-full bg-signal"
                style={{ animationDelay: `${i * 0.9}s` }}
              />
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

export default function BuiltCard({
  project,
  index,
}: {
  project: BuiltProject
  index: number
}) {
  return (
    <article className="group flex flex-col gap-6 rounded-2xl border border-paper/15 bg-[#111114] p-6 md:p-8 transition-colors duration-500 hover:border-signal/60">
      <header className="flex items-baseline justify-between">
        <span className="flex items-center gap-2 text-eyebrow uppercase text-paper">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
          {project.kind}
        </span>
        <span className="text-eyebrow text-muted">
          ({String(index + 1).padStart(2, '0')})
        </span>
      </header>

      <div>
        <h3 className="text-3xl md:text-4xl font-medium tracking-tight">
          {project.name}
        </h3>
        <p className="mt-3 text-lg text-paper leading-relaxed">{project.summary}</p>
        <p className="mt-3 text-muted leading-relaxed">{project.detail}</p>
      </div>

      {project.pipeline && <Pipeline stages={project.pipeline} />}

      <ul className="flex flex-wrap gap-2">
        {project.facts.map((fact) => (
          <li
            key={fact}
            className="rounded-md bg-paper/[0.06] px-3 py-1.5 text-sm text-paper"
          >
            {fact}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-paper/10 pt-5">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          {project.tags.map((tag) => (
            <li key={tag} className="text-eyebrow uppercase text-muted">
              {tag}
            </li>
          ))}
        </ul>
        <a
          href={project.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-paper/30 px-5 py-2.5 text-eyebrow uppercase transition-colors hover:border-signal hover:bg-signal"
        >
          Visit site
          <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            ↗
          </span>
          <span className="sr-only">
            {project.hrefLabel} (opens in a new tab)
          </span>
        </a>
      </div>
    </article>
  )
}
