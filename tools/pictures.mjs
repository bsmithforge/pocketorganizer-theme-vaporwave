// Draws the pictures in pictures/. Run it with `node tools/pictures.mjs` after changing it.
// Everything is made here from shapes, so the pictures are as free to use as the rest of the theme.

import { writeFileSync } from 'node:fs'

const folder = new URL('../pictures/', import.meta.url)
const round = n => Math.round(n * 10) / 10

// Always the same stars, so that the pictures don't change each time they are drawn.
function* random(seed) {
  for (;;) {
    seed = (seed * 16807) % 2147483647
    yield seed / 2147483647
  }
}

/** A palm tree that stands at x on the ground, leaning a little. Its top is at height h. */
function palm(x, ground, h, lean, scale = 1) {
  const top = [x + lean, ground - h]
  const w = 9 * scale
  const trunk = `M${round(x - w)} ${ground} Q${round(x + lean * 0.2 - w * 0.6)} ${round(ground - h * 0.55)} ${round(top[0] - w * 0.35)} ${round(top[1])} L${round(top[0] + w * 0.35)} ${round(top[1])} Q${round(x + lean * 0.2 + w * 0.6)} ${round(ground - h * 0.55)} ${round(x + w)} ${ground} Z`
  // Rings on the trunk.
  const rings = []
  for (let i = 1; i < 14; i++) {
    const t = i / 14
    const cx = x + lean * t * t
    const cy = ground - h * t
    const half = w * (1 - t * 0.6)
    rings.push(`M${round(cx - half)} ${round(cy)} l${round(half * 2)} ${round(-3 * scale)}`)
  }
  // Fronds: a curved stem with leaflets hanging from it, which makes the feathery edge.
  const fronds = []
  const angles = [-172, -146, -118, -88, -60, -32, -8, 14, -200, 38]
  for (const [i, a] of angles.entries()) {
    const r = (a * Math.PI) / 180
    const length = (150 + ((i * 37) % 60)) * scale
    const droop = (70 + ((i * 23) % 50)) * scale
    const end = [top[0] + Math.cos(r) * length, top[1] + Math.sin(r) * length * 0.5 + droop]
    const bend = [top[0] + Math.cos(r) * length * 0.55, top[1] + Math.sin(r) * length * 0.6 - 30 * scale]
    const at = t => [
      (1 - t) ** 2 * top[0] + 2 * (1 - t) * t * bend[0] + t * t * end[0],
      (1 - t) ** 2 * top[1] + 2 * (1 - t) * t * bend[1] + t * t * end[1],
    ]
    const steps = 16
    const spine = Array.from({ length: steps + 1 }, (_, k) => at(k / steps))
    const edge = []
    for (let k = steps; k >= 1; k--) {
      const t = k / steps
      const [x0, y0] = spine[k - 1]
      const [x1, y1] = spine[k]
      const along = Math.hypot(x1 - x0, y1 - y0) || 1
      const dx = (x1 - x0) / along
      const dy = (y1 - y0) / along
      // Leaflets hang down and lean back towards the trunk.
      const size = 34 * scale * Math.sin(Math.PI * Math.min(1, t * 1.15)) + 4 * scale
      const down = Math.sign(dx || 1)
      const lx = -dy * down * size - dx * size * 0.45
      const ly = dx * down * size - dy * size * 0.45
      edge.push([x1 + lx, y1 + Math.abs(ly) * 0.9 + size * 0.2], [(x0 + x1) / 2, (y0 + y1) / 2 + 2 * scale])
    }
    const points = [...spine, ...edge]
    fronds.push(`M${points.map(([x, y]) => `${round(x)} ${round(y)}`).join('L')}Z`)
  }
  return { trunk, rings: rings.join(' '), fronds: fronds.join(' ') }
}

/** The floor: lines that run to the horizon, and lines across that come closer together further away. */
function grid(width, top, bottom, centre, across = 16) {
  const lines = []
  const depth = bottom - top
  for (let i = 1; i <= across; i++) {
    const y = top + depth * (i / across) ** 2.3
    lines.push(`M0 ${round(y)}H${width}`)
  }
  for (let k = -26; k <= 26; k++) {
    lines.push(`M${round(centre + k * 14)} ${top}L${round(centre + k * 150)} ${bottom}`)
  }
  return lines.join(' ')
}

/** The sun, with gaps in its lower half that widen towards the horizon. */
function sun(cx, cy, r, id, stops) {
  const gaps = []
  for (let i = 0; i < 7; i++) {
    const y = cy + r * 0.08 + i * r * 0.14
    const h = 2 + i * 2.6
    gaps.push(`<rect x="${cx - r}" y="${round(y)}" width="${r * 2}" height="${round(h)}" fill="#000"/>`)
  }
  return `
  <linearGradient id="${id}-fill" x1="0" y1="0" x2="0" y2="1">${stops.map(([at, colour]) => `<stop offset="${at}" stop-color="${colour}"/>`).join('')}</linearGradient>
  <mask id="${id}-gaps" maskUnits="userSpaceOnUse"><rect x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}" fill="#fff"/>${gaps.join('')}</mask>`
}

function stars(width, height, count, colour) {
  const next = random(7)
  const dots = []
  for (let i = 0; i < count; i++) {
    const x = next.next().value * width
    const y = next.next().value * height
    const size = 0.6 + next.next().value * 1.4
    const glow = 0.35 + next.next().value * 0.65
    dots.push(`<circle cx="${round(x)}" cy="${round(y)}" r="${round(size)}" fill="${colour}" opacity="${round(glow)}"/>`)
  }
  return dots.join('')
}

/** Low hills on both sides of the sun, drawn as lines like on an old computer. */
function hills(width, horizon) {
  const left = `M0 ${horizon} L0 ${horizon - 70} L90 ${horizon - 120} L170 ${horizon - 80} L260 ${horizon - 150} L380 ${horizon - 60} L470 ${horizon - 95} L560 ${horizon - 30} L620 ${horizon} Z`
  const right = `M${width} ${horizon} L${width} ${horizon - 90} L${width - 110} ${horizon - 140} L${width - 210} ${horizon - 70} L${width - 300} ${horizon - 125} L${width - 420} ${horizon - 50} L${width - 510} ${horizon - 85} L${width - 600} ${horizon} Z`
  return left + ' ' + right
}

const looks = {
  night: {
    sky: [
      [0, '#0b0420'],
      [0.45, '#1f0a44'],
      [0.62, '#5a1466'],
      [0.7, '#c2307f'],
    ],
    sun: [
      [0, '#fff6a8'],
      [0.35, '#ffb86b'],
      [0.62, '#ff5fa2'],
      [1, '#b63cff'],
    ],
    ground: ['#1a0638', '#0a0218'],
    lines: '#ff4fd8',
    glow: '#ff71ce',
    hills: '#14062e',
    hillEdge: '#4de8ff',
    palms: '#0d0219',
    rim: '#ff71ce',
    stars: '#ffffff',
  },
  day: {
    sky: [
      [0, '#aee3ff'],
      [0.4, '#d9cbff'],
      [0.6, '#ffc4e4'],
      [0.7, '#ffe0c8'],
    ],
    sun: [
      [0, '#fffbd0'],
      [0.45, '#ffd6a0'],
      [0.75, '#ff9fd0'],
      [1, '#d59cff'],
    ],
    ground: ['#e6d2ff', '#cdb4fa'],
    lines: '#a35cf0',
    glow: '#ffffff',
    hills: '#c9b2f2',
    hillEdge: '#ffffff',
    palms: '#6f4a9e',
    rim: '#ffd2ec',
    stars: '#ffffff',
  },
}

/** The whole scene: sky, sun, hills, the floor and two palm trees. */
function scene(name, look) {
  const W = 1600
  const H = 900
  const horizon = 620
  const left = palm(170, H + 10, 470, 70, 1.15)
  const leftSmall = palm(330, H + 10, 330, 40, 0.8)
  const right = palm(1420, H + 10, 520, -90, 1.25)
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${look.sky.map(([at, colour]) => `<stop offset="${at}" stop-color="${colour}"/>`).join('')}</linearGradient>
  ${sun(800, 470, 230, 'sun', look.sun)}
  <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${look.ground[0]}"/><stop offset="1" stop-color="${look.ground[1]}"/></linearGradient>
  <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.15"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.8"/><stop offset="1" stop-color="#fff"/></linearGradient>
  <mask id="far" maskUnits="userSpaceOnUse"><rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#fade)"/></mask>
  <filter id="soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="3"/></filter>
  <radialGradient id="haze" cx="0.5" cy="1" r="0.6"><stop offset="0" stop-color="${look.glow}" stop-opacity="0.55"/><stop offset="1" stop-color="${look.glow}" stop-opacity="0"/></radialGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#sky)"/>
${name === 'night' ? stars(W, horizon - 200, 140, look.stars) : ''}
<rect x="300" y="${horizon - 300}" width="1000" height="300" fill="url(#haze)"/>
<circle cx="800" cy="470" r="230" fill="url(#sun-fill)" mask="url(#sun-gaps)"/>
<path d="${hills(W, horizon)}" fill="${look.hills}" stroke="${look.hillEdge}" stroke-opacity="0.7" stroke-width="2" stroke-linejoin="round"/>
<rect y="${horizon}" width="${W}" height="${H - horizon}" fill="url(#ground)"/>
<g mask="url(#far)" stroke="${look.lines}" fill="none">
  <path d="${grid(W, horizon, H, 800)}" stroke-width="6" stroke-opacity="0.35" filter="url(#soft)"/>
  <path d="${grid(W, horizon, H, 800)}" stroke-width="2"/>
</g>
<path d="M0 ${horizon}H${W}" stroke="${look.glow}" stroke-width="3"/>
<g fill="${look.palms}">
  <path d="${leftSmall.trunk} ${leftSmall.fronds}"/>
  <path d="${left.trunk} ${left.fronds}"/>
  <path d="${right.trunk} ${right.fronds}"/>
</g>
<g stroke="${look.rim}" stroke-opacity="0.3" stroke-width="2" fill="none"><path d="${left.rings} ${right.rings} ${leftSmall.rings}"/></g>
</svg>
`
}

/** Only the floor, faint, for behind the screens of the app. Its lines must never make words hard to read. */
function floor(look, strength) {
  const W = 1600
  const H = 400
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice">
<defs>
  <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.35" stop-color="#fff" stop-opacity="0.5"/><stop offset="1" stop-color="#fff"/></linearGradient>
  <mask id="far" maskUnits="userSpaceOnUse"><rect width="${W}" height="${H}" fill="url(#fade)"/></mask>
</defs>
<g mask="url(#far)" stroke="${look.lines}" stroke-opacity="${strength}" fill="none" stroke-width="1.5">
  <path d="${grid(W, 0, H, 800, 12)}"/>
</g>
</svg>
`
}

writeFileSync(new URL('night.svg', folder), scene('night', looks.night))
writeFileSync(new URL('day.svg', folder), scene('day', looks.day))
writeFileSync(new URL('floor-night.svg', folder), floor(looks.night, 0.32))
writeFileSync(new URL('floor-day.svg', folder), floor(looks.day, 0.3))
