import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import MaskReveal from '@/components/motion/MaskReveal'
import SplitText from '@/components/motion/SplitText'
import ScrollWords from '@/components/motion/ScrollWords'
import LeverSequence from '@/components/motion/LeverSequence'
import LeverageCard from '@/components/motion/LeverageCard'
import { leverage } from '@/lib/metrics'
import { workExperience } from '@/lib/work'
import { skills } from '@/lib/profile'

// No title: the layout's default ("Abhinav Rotti") applies. The layout's
// "%s | Abhinav Rotti" template only reaches child routes, so a title here
// would show bare — that is how the tab ended up reading "Home".
export const metadata: Metadata = {
  description:
    'Project Manager and operations strategist. Lean Six Sigma Green Belt working across process improvement, delivery, and automation.',
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="content-width min-h-screen flex flex-col justify-end pb-16 pt-40">
        {/* Splits at lg, not md: at 768px the text column is only ~374px and
            the longest headline wraps inside its single-line mask. */}
        <div className="grid lg:grid-cols-[1.45fr_1fr] gap-10 lg:gap-14 items-end">
          <div>
            <p className="text-eyebrow uppercase text-muted mb-8">
              <MaskReveal>(Project Manager &amp; Operations Strategist)</MaskReveal>
            </p>
            {/* Two scales, because the column width changes shape at lg: while
                stacked the headline can run wide, once split it must clear the
                portrait. Both are tuned so the longest line never wraps — the
                masks are sized for one line each. */}
            <h1 className="text-[clamp(1.65rem,8.2vw,3.25rem)] lg:text-[clamp(2.5rem,4.6vw,4rem)] leading-[0.95] tracking-[-0.04em] font-medium">
              <MaskReveal>I&rsquo;m Abhinav Rotti,</MaskReveal>
              <MaskReveal delay={0.08}>
                I find the <span className="leverage-mark text-signal">leverage points</span>
              </MaskReveal>
              <MaskReveal delay={0.16}>in complex operations.</MaskReveal>
            </h1>
          </div>

          {/* Matches the image's own 1.214 ratio, so object-cover trims nothing
              and the crop is exactly what renders. */}
          <div className="relative aspect-[1.214/1] max-w-sm lg:max-w-none overflow-hidden rounded-2xl">
            <Image
              src="/images/abhinav.jpg"
              alt="Abhinav Rotti"
              fill
              sizes="(max-width: 1024px) 24rem, 40vw"
              className="object-cover"
              priority
            />
          </div>
        </div>

        <div className="mt-16 flex items-end justify-between border-t border-paper/15 pt-6">
          <span className="text-eyebrow uppercase text-muted">/ 2026 /</span>
          <span className="text-eyebrow uppercase text-muted">Bengaluru, India</span>
        </div>
      </section>

      <LeverSequence />

      {/* Leverage cards — the evidence for the lever above */}
      <section className="content-width py-24">
        <div className="mb-16 max-w-2xl">
          <p className="text-eyebrow uppercase text-muted mb-6">(Leverage, measured)</p>
          <h2 className="text-headline font-medium">
            <SplitText text="One intervention," />
            <br />
            <span className="text-signal">
              <SplitText text="outsized results." delay={0.2} />
            </span>
          </h2>
          <p className="text-muted mt-6 max-w-md">
            Each outcome below started from a single, targeted change to how
            the work was done.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {leverage.map((item, i) => (
            <LeverageCard key={`${item.org}-${item.label}`} item={item} index={i} />
          ))}
        </div>
      </section>

      {/* Selected work */}
      <section className="content-width py-24 mt-20">
        <div className="flex items-baseline justify-between mb-16">
          <h2 className="text-headline font-medium">
            <SplitText text="Where I've worked" />
          </h2>
          <span className="text-eyebrow uppercase text-muted">
            ({String(workExperience.length).padStart(2, '0')})
          </span>
        </div>

        <ul className="border-t border-paper/15">
          {workExperience.map((job, i) => (
            <li key={job.company} className="border-b border-paper/15">
              <Link
                href="/work"
                className="group flex items-baseline gap-6 py-8 md:py-10 transition-colors hover:text-signal"
              >
                <span className="text-eyebrow text-muted w-10 shrink-0">
                  ({String(i + 1).padStart(2, '0')})
                </span>
                <span className="flex-1">
                  <span className="block text-3xl md:text-5xl font-medium tracking-tight transition-transform duration-500 ease-expo group-hover:translate-x-3">
                    {job.company}
                  </span>
                  <span className="block text-muted mt-2 md:hidden">{job.role}</span>
                </span>
                <span className="hidden md:block text-muted shrink-0 w-64">
                  {job.role}
                </span>
                <span className="hidden md:block text-eyebrow uppercase text-muted shrink-0">
                  {job.period}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Statement */}
      <section className="content-width py-32">
        <ScrollWords
          text="Operations is the strategic, the intentional, and often the invisible work of finding leverage points — the few interventions that create disproportionate outcomes across complex systems."
          className="text-headline font-medium max-w-5xl"
          highlight={['leverage', 'points']}
        />
      </section>

      {/* Capabilities */}
      <section className="content-width py-24 grid md:grid-cols-2 gap-16">
        <div>
          <h2 className="text-headline font-medium">
            <SplitText text="What I do" />
          </h2>
          <p className="text-muted mt-6 max-w-sm">
            Lean Six Sigma method paired with hands-on delivery — diagnosing where
            a process actually loses time, then building the thing that fixes it.
          </p>
        </div>

        <div className="space-y-12">
          {Object.entries(skills).map(([group, items]) => (
            <div key={group} className="border-t border-paper/15 pt-6">
              <div className="flex items-baseline justify-between mb-5">
                <h3 className="text-2xl font-medium">{group}</h3>
                <span className="text-eyebrow text-muted">
                  ({String(items.length).padStart(2, '0')})
                </span>
              </div>
              <ul>
                {items.map((item, i) => (
                  <li
                    key={item}
                    className="flex justify-between text-muted border-b border-paper/10 py-2"
                  >
                    <span>{item}</span>
                    <span className="text-xs">{i + 1}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="content-width py-32 text-center">
        <h2 className="text-headline font-medium max-w-3xl mx-auto">
          <MaskReveal>Have a process that</MaskReveal>
          <MaskReveal delay={0.08}>isn&rsquo;t working? Let&rsquo;s fix it.</MaskReveal>
        </h2>
        <Link
          href="/contact"
          className="inline-block mt-12 text-eyebrow uppercase border border-paper/30 rounded-full px-8 py-4 transition-colors hover:bg-signal hover:border-signal"
        >
          Start the conversation
        </Link>
      </section>
    </>
  )
}
