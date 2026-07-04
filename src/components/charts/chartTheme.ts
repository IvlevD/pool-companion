// Fixed categorical color assignment - never cycled, never reassigned by filters.
// Validated with the dataviz skill's validate_palette.js against both surfaces
// (light #fcfcfb, dark #1a1a19) before use here.
export const SERIES_COLOR = {
  FC: 'var(--series-1)',
  TC: 'var(--series-2)',
  CC: 'var(--series-3)',
  TA: 'var(--series-1)',
  CH: 'var(--series-1)',
  pH: 'var(--series-1)',
  CYA: 'var(--series-1)',
  Clarity: 'var(--series-1)',
} as const

export const CHART_CHROME = {
  gridline: 'var(--gridline)',
  baseline: 'var(--baseline)',
  inkSecondary: 'var(--ink-secondary)',
  inkMuted: 'var(--ink-muted)',
}
