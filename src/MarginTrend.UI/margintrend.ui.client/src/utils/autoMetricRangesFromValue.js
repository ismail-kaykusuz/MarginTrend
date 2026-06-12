import { runParser } from '@/utils/metricUtils'

const SEG_MIN = 2
const SEG_MAX = 20

/**
 * Akis widget paneli: backend'den gelen tarihsel min/max ile
 * metrik / gosterge araliklarini uretir. Parser varsa esikler parser ciktisina cevrilir.
 */

function clampSegmentCount(segmentCount) {
  const n = Math.floor(Number(segmentCount))
  if (!Number.isFinite(n)) return 3
  return Math.min(SEG_MAX, Math.max(SEG_MIN, n))
}

function round2(x) {
  if (!Number.isFinite(x)) return x
  return Math.round(x * 100) / 100
}

/**
 * Min/max araligini n esit parcaya boler; sinirlar en fazla 2 ondalik (##.##).
 */
function segmentBoundariesRounded(lo, hi, n) {
  let a = round2(lo)
  let b = round2(hi)
  if (a > b) {
    const t = a
    a = b
    b = t
  }
  if (a >= b) {
    b = round2(a + 0.01)
    if (b <= a) b = a + 0.01
  }
  const span = b - a
  const arr = new Array(n + 1)
  arr[0] = a
  arr[n] = b
  for (let k = 1; k < n; k++) {
    arr[k] = round2(a + (span * k) / n)
  }
  for (let k = 1; k < n; k++) {
    if (arr[k] < arr[k - 1]) arr[k] = arr[k - 1]
  }
  if (arr[n] <= arr[n - 1]) {
    arr[n] = round2(arr[n - 1] + 0.01)
    if (arr[n] <= arr[n - 1]) arr[n] = arr[n - 1] + 0.01
  }
  return arr
}

function toHex2(x) {
  return Math.max(0, Math.min(255, x)).toString(16).padStart(2, '0')
}

function metricBandColor(i, n, colorReversed) {
  const idx = colorReversed && n > 1 ? n - 1 - i : i
  const t = n <= 1 ? 0 : idx / (n - 1)
  const r = Math.round(220 + (22 - 220) * t)
  const g = Math.round(38 + (163 - 38) * t)
  const b = Math.round(38 + (74 - 38) * t)
  return `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`
}

function gaugeBandColor(i, n, colorReversed) {
  if (n <= 1) return '#ffff00'
  const idx = colorReversed && n > 1 ? n - 1 - i : i
  const t = idx / (n - 1)
  let r
  let g
  let b
  if (t <= 0.5) {
    const u = t * 2
    r = 255
    g = Math.round(255 * u)
    b = 0
  } else {
    const u = (t - 0.5) * 2
    r = Math.round(255 * (1 - u))
    g = 255
    b = 0
  }
  return `#${toHex2(r)}${toHex2(g)}${toHex2(b)}`
}

function ensureOrderedBounds(lo, hi) {
  let a = Number(lo)
  let b = Number(hi)
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null
  if (a > b) {
    const t = a
    a = b
    b = t
  }
  if (a === b) {
    const pad = Math.max(Math.abs(a) * 1e-9, 1e-12)
    a -= pad
    b += pad
  }
  return { min: a, max: b }
}

export function historicalRawToRangeBounds(rawMin, rawMax, parserCode) {
  const bounds = ensureOrderedBounds(rawMin, rawMax)
  if (!bounds) return null
  const code = parserCode && String(parserCode).trim()
  if (!code) return bounds
  const pLo = Number(runParser(bounds.min, code))
  const pHi = Number(runParser(bounds.max, code))
  if (Number.isFinite(pLo) && Number.isFinite(pHi)) {
    return ensureOrderedBounds(pLo, pHi)
  }
  return bounds
}

export function buildGaugeAutoFromMinMax(scaleMin, scaleMax, segmentCount = 3, colorReversed = false) {
  const n = clampSegmentCount(segmentCount)
  const o = ensureOrderedBounds(scaleMin, scaleMax)
  if (!o) return null
  const b = segmentBoundariesRounded(o.min, o.max, n)
  const ranges = []
  for (let i = 0; i < n; i++) {
    ranges.push({ startValue: b[i], endValue: b[i + 1], color: gaugeBandColor(i, n, colorReversed) })
  }
  return { min: b[0], max: b[n], ranges }
}

export function buildMetricAutoFromMinMax(rangeMin, rangeMax, segmentCount = 3, colorReversed = false) {
  const n = clampSegmentCount(segmentCount)
  const o = ensureOrderedBounds(rangeMin, rangeMax)
  if (!o) return null
  const b = segmentBoundariesRounded(o.min, o.max, n)
  const rows = []
  for (let i = 0; i < n; i++) {
    let icon = 'fal fa-minus'
    if (i === 0) icon = 'fal fa-arrow-down'
    if (i === n - 1) icon = 'fal fa-arrow-up'
    rows.push({ min: b[i], max: b[i + 1], color: metricBandColor(i, n, colorReversed), icon })
  }
  return rows
}
