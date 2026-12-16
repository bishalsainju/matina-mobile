// NepHearts Design System — color tokens (dark theme)
export const colors = {
  // Brand
  primary:      '#FF4D6D',   // primary-500
  primaryDark:  '#E8395A',   // primary-600
  primaryDeep:  '#C22A48',   // primary-700
  secondary:    '#FF7A59',   // secondary-500 (coral)
  primaryLight: '#3A1420',   // tinted surface (dark)

  // Surfaces
  bg:     '#0B1524',   // page background
  card:   '#141F30',   // card / surface fill
  sunken: '#0F1927',   // input / sunken surface
  border: '#26334A',   // border-subtle

  // Text
  fg1: '#FFFFFF',   // headings
  fg2: '#D7DEE8',   // body text
  fg3: '#8B96A8',   // text-muted

  // Semantic
  emerald: '#2FAE6C',   // success
  amber:   '#E8A33D',   // warning
  danger:  '#D6425B',   // danger
  diamond: '#4FD1E8',   // diamond tier accent

  white: '#FFFFFF',
}

// Shared brand gradient — used for every profile card/avatar surface and
// primary gradient buttons/bubbles, replacing the old per-person hue hash.
export const CARD_GRADIENT = ['#E31C5F', '#2B0713']
