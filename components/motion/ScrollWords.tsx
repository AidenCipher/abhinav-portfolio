'use client'

import {
  motion,
  useScroll,
  useTransform,
  MotionValue,
} from 'framer-motion'
import { Fragment, useRef } from 'react'
import { useReducedMotionSafe } from './useReducedMotionSafe'

const bare = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '')

/**
 * Statement paragraph whose words brighten one by one as it scrolls through.
 * Words listed in `highlight` brighten into the signal colour instead.
 */
export default function ScrollWords({
  text,
  className = '',
  highlight = [],
}: {
  text: string
  className?: string
  highlight?: string[]
}) {
  const ref = useRef<HTMLParagraphElement>(null)
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'start 0.25'],
  })
  const reduce = useReducedMotionSafe()

  const words = text.split(' ')
  const marked = new Set(highlight.map(bare))

  // Unbrightened words sit at reduced opacity, so render the statement at full
  // contrast instead, keeping the highlight.
  if (reduce) {
    return (
      <p className={className}>
        {words.map((w, i) => (
          <Fragment key={i}>
            {marked.has(bare(w)) ? <span className="text-signal">{w}</span> : w}
            {i < words.length - 1 ? ' ' : ''}
          </Fragment>
        ))}
      </p>
    )
  }

  return (
    <p ref={ref} className={`relative flex flex-wrap ${className}`}>
      {words.map((word, i) => {
        const start = i / words.length
        const end = (i + 1) / words.length
        return (
          <Word
            key={i}
            progress={scrollYProgress}
            range={[start, end]}
            signal={marked.has(bare(word))}
          >
            {word}
          </Word>
        )
      })}
    </p>
  )
}

function Word({
  children,
  progress,
  range,
  signal,
}: {
  children: string
  progress: MotionValue<number>
  range: [number, number]
  signal: boolean
}) {
  // Floor was 0.15, which left un-brightened words effectively unreadable. 0.32
  // still reads as clearly dimmed against the brightened text but stays legible.
  const opacity = useTransform(progress, range, [0.32, 1])
  // Highlighted words rest as dim paper like their neighbours and brighten
  // into the signal colour. Resting in dim blue made them the least legible
  // words on the line — 1.4:1 against 2.7:1 for plain words.
  const color = useTransform(progress, range, ['#F4F2ED', '#2F5BFF'])
  return (
    <span className="mr-[0.28em] mt-[0.12em]">
      <motion.span style={signal ? { opacity, color } : { opacity }}>
        {children}
      </motion.span>
    </span>
  )
}
