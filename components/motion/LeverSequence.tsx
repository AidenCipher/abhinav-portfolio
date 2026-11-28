'use client'

import {
  MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
} from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { useReducedMotionSafe } from './useReducedMotionSafe'

/**
 * Pinned, scroll-scrubbed lever. A small weight lands on the long arm, the
 * beam tilts, the heavy block on the short arm lifts, and rings spread from
 * the fulcrum. The physics is honest: small force on the long arm lifts a
 * large load on the short one.
 *
 * Every frame is a pure function of scroll progress, so the sequence is the
 * same at any scroll position whether or not the user scrolled there.
 */

const steps = [
  {
    title: 'Find the constraint',
    body: 'Map the system until the one point that governs everything downstream becomes obvious.',
  },
  {
    title: 'Apply a small force',
    body: 'A targeted change — a redesigned form, a cleaner taxonomy, a single automation.',
  },
  {
    title: 'Let the system amplify it',
    body: 'The outcome compounds across every team, every cycle, every record that touches it.',
  },
]

// Geometry, in viewBox units.
const PIVOT_X = 400
const PIVOT_Y = 270
const BEAM_LEFT = 60
const BEAM_RIGHT = 600
const MAX_TILT = -11 // degrees; negative tips the long (left) arm down

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)
const phase = (v: number, start: number, end: number) =>
  easeOut(clamp01((v - start) / (end - start)))

function useLeverDrawing(progress: MotionValue<number>) {
  const beam = useRef<SVGGElement>(null)
  const ball = useRef<SVGCircleElement>(null)
  const block = useRef<SVGRectElement>(null)
  const blockLabel = useRef<SVGTextElement>(null)
  const rings = useRef<(SVGCircleElement | null)[]>([])
  const labels = useRef<(SVGTextElement | null)[]>([])

  const render = (v: number) => {
    const drop = phase(v, 0.1, 0.3)
    const tilt = phase(v, 0.34, 0.62)

    beam.current?.setAttribute(
      'transform',
      `rotate(${(MAX_TILT * tilt).toFixed(3)} ${PIVOT_X} ${PIVOT_Y})`
    )

    // The input falls onto the long arm before the beam starts to move.
    ball.current?.setAttribute('cy', String(PIVOT_Y - 21 - 160 * (1 - drop)))
    ball.current?.setAttribute('opacity', String(0.25 + drop * 0.75))

    // The outcome grows as it lifts — the metaphor, not the mechanics.
    const size = 58 + tilt * 40
    const bx = BEAM_RIGHT - 18 - size
    const by = PIVOT_Y - 5 - size
    block.current?.setAttribute('x', String(bx))
    block.current?.setAttribute('y', String(by))
    block.current?.setAttribute('width', String(size))
    block.current?.setAttribute('height', String(size))
    blockLabel.current?.setAttribute('x', String(bx + size / 2))
    blockLabel.current?.setAttribute('y', String(by + size / 2 + 5))

    rings.current.forEach((ring, i) => {
      if (!ring) return
      const t = clamp01((v - 0.62 - i * 0.07) / 0.3)
      ring.setAttribute('r', String(14 + t * 170))
      ring.setAttribute('opacity', String(t > 0 ? (1 - t) * 0.7 : 0))
    })

    // Label emphasis follows the step the copy is on.
    const active = v < 0.33 ? 0 : v < 0.62 ? 1 : 2
    labels.current.forEach((label, i) => {
      // 0.6 keeps inactive labels above 4.5:1; 0.45 measured 4.2:1.
      label?.setAttribute('opacity', i === active ? '1' : '0.6')
    })
  }

  useMotionValueEvent(progress, 'change', render)
  // Draw the current state on mount, before any scroll event arrives.
  useEffect(() => render(progress.get()))

  return { beam, ball, block, blockLabel, rings, labels }
}

function LeverGraphic({ progress }: { progress: MotionValue<number> }) {
  const { beam, ball, block, blockLabel, rings, labels } = useLeverDrawing(progress)

  return (
    <svg
      viewBox="0 0 640 448"
      className="w-full h-auto max-h-[46vh] lg:max-h-[70vh]"
      role="img"
      aria-label="A lever: a small weight on the long arm lifts a large block on the short arm, with the fulcrum marked as the leverage point."
    >
      {/* Ripples from the leverage point */}
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          ref={(el) => {
            rings.current[i] = el
          }}
          cx={PIVOT_X}
          cy={PIVOT_Y}
          r={14}
          fill="none"
          stroke="#2F5BFF"
          strokeWidth={1.5}
          opacity={0}
        />
      ))}

      {/* Ground */}
      <line x1={20} y1={360} x2={620} y2={360} stroke="#F4F2ED" strokeOpacity={0.2} />

      {/* Fulcrum */}
      <path
        d={`M${PIVOT_X} ${PIVOT_Y + 6} L${PIVOT_X - 38} 360 L${PIVOT_X + 38} 360 Z`}
        fill="#2F5BFF"
      />
      <circle cx={PIVOT_X} cy={PIVOT_Y} r={7} fill="#F4F2ED" />
      <circle
        cx={PIVOT_X}
        cy={PIVOT_Y}
        r={7}
        fill="none"
        stroke="#2F5BFF"
        strokeWidth={2}
        className="lever-pulse"
      />

      {/* Beam and everything riding on it */}
      <g ref={beam}>
        <rect
          x={BEAM_LEFT}
          y={PIVOT_Y - 5}
          width={BEAM_RIGHT - BEAM_LEFT}
          height={10}
          rx={5}
          fill="#F4F2ED"
        />
        <circle ref={ball} cx={BEAM_LEFT + 34} cy={PIVOT_Y - 21} r={16} fill="#2F5BFF" />
        <rect
          ref={block}
          x={BEAM_RIGHT - 76}
          y={PIVOT_Y - 63}
          width={58}
          height={58}
          rx={6}
          fill="#F4F2ED"
        />
        <text
          ref={blockLabel}
          x={BEAM_RIGHT - 47}
          y={PIVOT_Y - 29}
          textAnchor="middle"
          fill="#0D0D0F"
          fontSize={14}
          fontWeight={600}
        >
          ↑
        </text>
      </g>

      {/* Labels */}
      <line
        x1={PIVOT_X}
        y1={368}
        x2={PIVOT_X}
        y2={410}
        stroke="#2F5BFF"
        strokeDasharray="3 4"
      />

      {/* The fulcrum label gets its own row: on one baseline it collides with
          the outcome label once both are set in uppercase tracking. */}
      {[
        { x: BEAM_LEFT + 4, y: 400, anchor: 'start', text: 'Small input' },
        { x: PIVOT_X, y: 434, anchor: 'middle', text: 'Leverage point' },
        { x: BEAM_RIGHT + 30, y: 400, anchor: 'end', text: 'Outsized outcome' },
      ].map((l, i) => (
        <text
          key={l.text}
          ref={(el) => {
            // Order maps to steps: input (1), fulcrum (0), outcome (2).
            labels.current[[1, 0, 2][i]] = el
          }}
          x={l.x}
          y={l.y}
          textAnchor={l.anchor as 'start' | 'middle' | 'end'}
          // Paper, not signal: blue measures 3.75:1, which fails at label size.
          // 22 units keeps labels ~12px when the diagram shrinks on phones.
          fill="#F4F2ED"
          fontSize={22}
          letterSpacing="0.08em"
          style={{ textTransform: 'uppercase' }}
        >
          {l.text}
        </text>
      ))}
    </svg>
  )
}

function StepList({ active, all }: { active: number; all?: boolean }) {
  return (
    <ol className="space-y-3 lg:space-y-6">
      {steps.map((s, i) => {
        const on = all || i === active
        return (
          <li key={s.title} className="flex gap-5">
            <span
              className={`text-eyebrow pt-2 transition-colors duration-500 ${
                on ? 'text-paper' : 'text-muted'
              }`}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <div>
              {/* Inactive titles dim but stay above 3:1 — they are large text. */}
              <h3
                className={`text-xl md:text-3xl font-medium tracking-tight transition-opacity duration-500 ${
                  on ? 'opacity-100' : 'opacity-[0.45]'
                }`}
              >
                {s.title}
              </h3>
              {all && <p className="text-muted mt-2 max-w-md">{s.body}</p>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function Intro() {
  return (
    <>
      <p className="text-eyebrow uppercase text-muted mb-6">(How leverage works)</p>
      {/* Short screens (a 1366x768 laptop leaves ~650px of viewport) would push
          the pinned frame under the nav, so the headline steps down there. */}
      <h2 className="text-headline [@media(max-height:760px)]:text-[clamp(1.75rem,3.6vw,3rem)] font-medium mb-6 lg:mb-10 max-w-xl">
        Small input. <span className="text-signal">Outsized outcome.</span>
      </h2>
    </>
  )
}

export default function LeverSequence() {
  const reduce = useReducedMotionSafe()
  const section = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ['start start', 'end end'],
  })
  const settled = useMotionValue(1)
  const progress = reduce ? settled : scrollYProgress

  const [active, setActive] = useState(0)
  useMotionValueEvent(progress, 'change', (v) => {
    setActive(v < 0.33 ? 0 : v < 0.62 ? 1 : 2)
  })

  // Reduced motion: no pin, no scrub. The lever is drawn in its final state
  // and every step reads at once.
  if (reduce) {
    return (
      <section className="content-width py-32 grid lg:grid-cols-[1fr_1.15fr] gap-12 items-center">
        <div>
          <Intro />
          <StepList active={2} all />
        </div>
        <LeverGraphic progress={settled} />
      </section>
    )
  }

  return (
    <section ref={section} className="relative h-[280vh]">
      <div className="sticky top-0 h-screen flex items-center overflow-hidden pt-24 lg:pt-20">
        <div className="content-width w-full grid lg:grid-cols-[1fr_1.15fr] gap-4 lg:gap-12 items-center">
          <div>
            <Intro />
            <StepList active={active} />
            {/* One description slot that swaps, so the active copy is always
                at full contrast instead of three paragraphs at partial. */}
            <p
              key={active}
              className="text-muted mt-4 lg:mt-8 max-w-md min-h-[3.5rem] animate-[fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_both]"
            >
              {steps[active].body}
            </p>
          </div>
          <LeverGraphic progress={progress} />
        </div>
      </div>
    </section>
  )
}
