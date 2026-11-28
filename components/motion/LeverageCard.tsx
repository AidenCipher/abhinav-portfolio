'use client'

import {
  MotionValue,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion'
import { useEffect, useId, useRef } from 'react'
import type { Leverage, LeverageVisual } from '@/lib/metrics'
import { useReducedMotionSafe } from './useReducedMotionSafe'

/**
 * Intervention → outcome, with a before/after graphic scrubbed by the card's
 * own scroll position. The headline, the copy, and the static before/after
 * labels carry the facts; the motion only illustrates them, so nothing is
 * lost if it never plays.
 */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function BarVisual({
  v,
  p,
}: {
  v: Extract<LeverageVisual, { kind: 'bar' }>
  p: MotionValue<number>
}) {
  const end = v.from === 0 ? 0 : (v.to / v.from) * 100
  const width = useTransform(p, (t) => `${lerp(100, end, t)}%`)
  const readout = useTransform(p, (t) => {
    const now = lerp(v.from, v.to, t)
    return v.relative
      ? `−${Math.round(v.from - now)}%`
      : `${Math.round(now)}${v.unit ?? ''}`
  })

  const before = v.relative ? 'Before' : `${v.from}${v.unit ?? ''}`
  const after = v.relative ? `−${v.from - v.to}%` : `${v.to}${v.unit ?? ''}`

  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-eyebrow uppercase text-muted">{v.caption}</span>
        <motion.span aria-hidden className="text-lg font-medium tabular-nums text-paper">
          {readout}
        </motion.span>
      </div>
      {/* The dashed track is the "before" — the fill shrinks inside it. */}
      <div className="relative h-3 rounded-full border border-dashed border-paper/30">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-signal"
          style={{ width }}
        />
      </div>
      <div className="flex justify-between mt-2 text-eyebrow uppercase text-muted">
        <span>{before}</span>
        <span>
          After <span className="text-paper">{after}</span>
        </span>
      </div>
    </div>
  )
}

function MergeVisual({
  v,
  p,
}: {
  v: Extract<LeverageVisual, { kind: 'merge' }>
  p: MotionValue<number>
}) {
  const W = 460
  const pad = 10
  const startGap = (W - pad * 2) / (v.from - 1)
  const endGap = (W - pad * 2) / (v.to - 1)
  const dots = useRef<(SVGCircleElement | null)[]>([])
  const readout = useTransform(p, (t) => String(Math.round(lerp(v.from, v.to, t))))

  const render = (t: number) => {
    dots.current.forEach((dot, i) => {
      if (!dot) return
      const x0 = pad + i * startGap
      // Survivors spread out to the new spacing; the surplus each folds into
      // a survivor and fades, so the row visibly consolidates.
      const keep = i < v.to
      const target = keep ? i : (i - v.to) % v.to
      const x1 = pad + target * endGap
      dot.setAttribute('cx', String(lerp(x0, x1, t)))
      dot.setAttribute('opacity', keep ? '1' : String(1 - t))
    })
  }
  useMotionValueEvent(p, 'change', render)
  useEffect(() => render(p.get()))

  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-eyebrow uppercase text-muted">{v.caption}</span>
        <motion.span aria-hidden className="text-lg font-medium tabular-nums text-paper">
          {readout}
        </motion.span>
      </div>
      <svg viewBox={`0 0 ${W} 24`} className="w-full h-6" aria-hidden>
        {Array.from({ length: v.from }, (_, i) => (
          <circle
            key={i}
            ref={(el) => {
              dots.current[i] = el
            }}
            cx={pad + i * startGap}
            cy={12}
            r={6}
            fill={i < v.to ? '#2F5BFF' : '#F4F2ED'}
          />
        ))}
      </svg>
      <div className="flex justify-between mt-2 text-eyebrow uppercase text-muted">
        <span>{v.from} before</span>
        <span>
          <span className="text-paper">{v.to}</span> after
        </span>
      </div>
    </div>
  )
}

function ScanVisual({
  v,
  p,
}: {
  v: Extract<LeverageVisual, { kind: 'scan' }>
  p: MotionValue<number>
}) {
  const cols = 25
  const rows = Math.ceil(v.count / cols)
  const cell = 12
  const W = cols * cell
  const H = rows * cell
  const clipRect = useRef<SVGRectElement>(null)
  const sweep = useRef<SVGLineElement>(null)
  // useId, not a random string — it must match between server and client.
  const clipId = `scan-${useId().replace(/:/g, '')}`
  const readout = useTransform(p, (t) => {
    const n = Math.round(t * v.count)
    return n >= v.count ? `${v.count}+` : String(n)
  })

  const render = (t: number) => {
    clipRect.current?.setAttribute('width', String(W * t))
    sweep.current?.setAttribute('x1', String(W * t))
    sweep.current?.setAttribute('x2', String(W * t))
    sweep.current?.setAttribute('opacity', t > 0 && t < 1 ? '1' : '0')
  }
  useMotionValueEvent(p, 'change', render)
  useEffect(() => render(p.get()))

  const cells = Array.from({ length: v.count }, (_, i) => (
    <rect
      key={i}
      x={(i % cols) * cell + 2}
      y={Math.floor(i / cols) * cell + 2}
      width={cell - 4}
      height={cell - 4}
      rx={1.5}
    />
  ))

  return (
    <div>
      <div className="flex items-baseline justify-between mb-3">
        <span className="text-eyebrow uppercase text-muted">{v.caption}</span>
        <motion.span aria-hidden className="text-lg font-medium tabular-nums text-paper">
          {readout}
        </motion.span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden>
        <defs>
          <clipPath id={clipId}>
            <rect ref={clipRect} x={0} y={0} width={0} height={H} />
          </clipPath>
        </defs>
        <g fill="#F4F2ED" fillOpacity={0.14}>{cells}</g>
        <g fill="#2F5BFF" clipPath={`url(#${clipId})`}>{cells}</g>
        <line ref={sweep} x1={0} y1={0} x2={0} y2={H} stroke="#F4F2ED" strokeWidth={1.5} opacity={0} />
      </svg>
      <div className="flex justify-between mt-2 text-eyebrow uppercase text-muted">
        <span>Full portfolio</span>
        <span className="text-paper">{v.result}</span>
      </div>
    </div>
  )
}

export default function LeverageCard({
  item,
  index,
}: {
  item: Leverage
  index: number
}) {
  const reduce = useReducedMotionSafe()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    // Plays out as the card travels from near the bottom to mid-screen, so it
    // is finished by the time the card is comfortably readable.
    offset: ['start 0.9', 'center 0.5'],
  })
  const settled = useMotionValue(1)
  const p = reduce ? settled : scrollYProgress

  const v = item.visual

  return (
    <article
      ref={ref}
      className="group relative flex flex-col gap-6 rounded-2xl border border-paper/15 bg-[#111114] p-6 md:p-8 transition-colors duration-500 hover:border-signal/60"
    >
      <header className="flex items-baseline justify-between">
        {/* Blue fails AA at eyebrow size, so the dot carries the accent. */}
        <span className="flex items-center gap-2 text-eyebrow uppercase text-paper">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" aria-hidden />
          {item.org}
        </span>
        <span className="text-eyebrow text-muted">
          ({String(index + 1).padStart(2, '0')})
        </span>
      </header>

      <div>
        <p className="text-5xl md:text-6xl font-medium tracking-tight text-signal leading-none">
          {item.headline}
        </p>
        <p className="text-xl md:text-2xl font-medium mt-3">{item.label}</p>
      </div>

      <div>
        <p className="text-eyebrow uppercase text-muted mb-2">Intervention</p>
        <p className="text-paper leading-relaxed">{item.intervention}</p>
      </div>

      {v.kind === 'bar' && <BarVisual v={v} p={p} />}
      {v.kind === 'merge' && <MergeVisual v={v} p={p} />}
      {v.kind === 'scan' && <ScanVisual v={v} p={p} />}

      <div className="mt-auto border-t border-paper/10 pt-5">
        <p className="text-eyebrow uppercase text-muted mb-2">Outcome</p>
        <p className="text-muted leading-relaxed">{item.outcome}</p>
      </div>
    </article>
  )
}
