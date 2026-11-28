// app/Leadership/page.tsx
import type { Metadata } from 'next'
import Link from 'next/link'
import MaskReveal from '@/components/motion/MaskReveal'
import SplitText from '@/components/motion/SplitText'
import BuiltCard from '@/components/BuiltCard'
import { built, leadership } from '@/lib/profile'

export const metadata: Metadata = {
  title: 'Leadership',
  description:
    'Festival operations, team leadership, and technical mentorship across Christ University and DBIT — and the things I have built.',
}

export default function Leadership() {
  return (
    <div className="content-width py-32 md:py-40">
      <header className="mb-24">
        <p className="text-eyebrow uppercase text-muted mb-8">
          <MaskReveal>(Leadership)</MaskReveal>
        </p>
        <h1 className="text-display font-medium">
          <MaskReveal delay={0.06}>Leadership</MaskReveal>
        </h1>
        <p className="text-muted text-lg max-w-2xl mt-8">
          Ownership beyond the job description — where I led teams, ran events
          at scale, and drove technical adoption.
        </p>
      </header>

      <section className="grid md:grid-cols-2 gap-x-12 gap-y-4">
        {leadership.map((item, index) => (
          <article
            key={`${item.role}-${item.org}`}
            className="group border-t border-paper/15 py-8 flex flex-col"
          >
            <div className="flex items-baseline gap-4 mb-4">
              <span className="text-eyebrow text-muted shrink-0">
                ({String(index + 1).padStart(2, '0')})
              </span>
              <div>
                <h2 className="text-2xl md:text-3xl font-medium tracking-tight transition-colors group-hover:text-signal">
                  <SplitText text={item.role} />
                </h2>
                <p className="text-eyebrow uppercase text-muted mt-2">
                  {item.org}
                </p>
              </div>
            </div>

            <p className="text-muted leading-relaxed flex-1">
              {item.description}
            </p>

            <ul className="flex flex-wrap gap-2 mt-6">
              {item.tags.map((tag) => (
                <li
                  key={tag}
                  className="text-eyebrow uppercase text-muted border border-paper/20 px-3 py-1 rounded-full"
                >
                  {tag}
                </li>
              ))}
            </ul>

            {item.link && (
              <a
                href={item.link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex w-fit items-center gap-2 text-eyebrow uppercase text-paper underline decoration-paper/30 underline-offset-4 transition-colors hover:decoration-signal"
              >
                {item.link.label}
                <span aria-hidden>↗</span>
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </article>
        ))}
      </section>

      {/* Built — things shipped, as distinct from the roles above */}
      <section className="mt-32">
        <div className="mb-12 flex items-baseline justify-between">
          <div>
            <p className="text-eyebrow uppercase text-muted mb-6">(Built)</p>
            <h2 className="text-headline font-medium">
              <SplitText text="Things I've shipped" />
            </h2>
          </div>
          <span className="text-eyebrow uppercase text-muted">
            ({String(built.length).padStart(2, '0')})
          </span>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {built.map((project, i) => (
            <BuiltCard key={project.name} project={project} index={i} />
          ))}
        </div>
      </section>

      <section className="border-t border-paper/15 mt-24 pt-16">
        <h2 className="text-headline font-medium max-w-2xl">
          <MaskReveal>Building something that needs running?</MaskReveal>
        </h2>
        <Link
          href="/contact"
          className="inline-block mt-10 text-eyebrow uppercase border border-paper/30 rounded-full px-8 py-4 transition-colors hover:bg-signal hover:border-signal"
        >
          Get in touch
        </Link>
      </section>
    </div>
  )
}
