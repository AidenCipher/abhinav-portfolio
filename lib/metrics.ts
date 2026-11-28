// lib/metrics.ts — every figure here is taken from the resume (Aug 2026).
// Don't add derived numbers (hours saved, cost avoided) without a source.

export type LeverageVisual =
  /** A bar that shrinks from its original length to the result. */
  | {
      kind: 'bar'
      from: number
      to: number
      caption: string
      /** Unit shown on the live readout, e.g. "s". Omit for relative bars. */
      unit?: string
      /** Show the change ("−15%") rather than the absolute value. */
      relative?: boolean
    }
  /** A row of dots where the surplus merges away. */
  | { kind: 'merge'; from: number; to: number; caption: string }
  /** A grid that a review sweeps across. */
  | { kind: 'scan'; count: number; caption: string; result: string }

export interface Leverage {
  org: string
  headline: string
  label: string
  /** The small input — what was actually done. */
  intervention: string
  /** The outsized result. */
  outcome: string
  visual: LeverageVisual
}

/** Strongest and most recent first. */
export const leverage: Leverage[] = [
  {
    org: 'BNY',
    headline: '80%',
    label: 'Faster error logging',
    intervention:
      'Redesigned QC error logging in Power Apps + Power Automate, with error-proofing (Poka-Yoke) built in.',
    outcome:
      'A 20-member team processing 1,500+ errors a month went from 60 seconds per entry to 12.',
    visual: { kind: 'bar', from: 60, to: 12, unit: 's', caption: 'Seconds to log one error' },
  },
  {
    org: 'BNY',
    headline: '23 → 13',
    label: 'Error categories',
    intervention:
      'Applied the Lean Six Sigma DMAIC framework to standardise the QC error taxonomy.',
    outcome:
      'Duplicate and misclassified entries eliminated across QC operations.',
    visual: { kind: 'merge', from: 23, to: 13, caption: 'Categories in use' },
  },
  {
    org: 'Centilytics',
    headline: '250+',
    label: 'Services rationalised',
    intervention:
      'Ran data reviews across the full service portfolio to rationalise it.',
    outcome:
      'Pricing accuracy improved by 25%, feeding wider process improvement.',
    visual: {
      kind: 'scan',
      count: 250,
      caption: 'Services reviewed',
      result: 'Pricing accuracy +25%',
    },
  },
  {
    org: 'Centilytics',
    headline: '100%',
    label: 'Redundant data eliminated',
    intervention:
      'Directed a data lifecycle project covering database cleanup and access control.',
    outcome: 'Data integrity improved and operational risk reduced.',
    visual: { kind: 'bar', from: 100, to: 0, unit: '%', caption: 'Redundant data remaining' },
  },
  {
    org: 'Centilytics',
    headline: '15%',
    label: 'Faster project delivery',
    intervention: 'Optimised CI/CD deployment processes.',
    outcome:
      'Delivery time cut across a portfolio of 7+ cross-functional projects.',
    visual: { kind: 'bar', from: 100, to: 85, relative: true, caption: 'Delivery time' },
  },
  {
    org: 'DBIT',
    headline: '40%',
    label: 'Less administrative workload',
    intervention:
      'Led a 4-member Innovation Lab team building workflow automation apps.',
    outcome: 'Administrative workload reduced by 40%.',
    visual: { kind: 'bar', from: 100, to: 60, relative: true, caption: 'Administrative workload' },
  },
]
