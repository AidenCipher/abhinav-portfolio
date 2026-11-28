'use client'

import { useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'

/**
 * useReducedMotion, but false until after hydration.
 *
 * Framer's hook is null on the server and reads matchMedia synchronously on
 * the client, so a reduced-motion visitor's first client render disagrees with
 * the server HTML for any component that branches on it. React then discards
 * the server markup for the whole root. Holding the value until mount makes
 * the first render match; the reduced variant swaps in one frame later.
 */
export function useReducedMotionSafe(): boolean {
  const prefers = useReducedMotion()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  return mounted && !!prefers
}
