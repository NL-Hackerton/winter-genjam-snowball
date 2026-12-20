import { LOW_SNOW_G } from '../sim/constants'
import { radius } from '../sim/order'
import { ballX } from './fountain'
import { scoop } from './hud'
import { box, cream, dot, fire, mint, path, peach, plum, star, type Pen } from './ink'

function bowl(order: number) {
  return { x: -68, y: order === 3 ? -4 : 14, scale: order === 3 ? 1.32 : 1 }
}

function glass(c: Pen, served?: number) {
  dot(c, 0, 63, 55, plum, 9)
  path(c, 'M-41 0H41Q37 28 7 35V52L29 57V62H-29V57L-7 52V35Q-37 28 -41 0Z', mint, plum, 6)
  if (served) {
    const r = radius(served)
    c.save()
    c.translate(0, -7)
    scoop(c, r)
    dot(c, 0, -r - 2, 8, plum)
    dot(c, 0, -r - 2, 6, fire)
    c.restore()
  }
  path(c, 'M-40 2H40M-29 10L-16 22M0 38V49M-20 58H13', '', cream, 5)
  star(c, 39, -4, 13, cream)
}

// A spoon-tapping imp, a goggled smith and the host of the Banquet.
export function customer(c: Pen, order: number, x: number, y: number, scale: number, served?: number, spoonAngle = 0) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  const smith = order === 2
  const host = order === 3
  const sulking = served !== undefined && served < LOW_SNOW_G
  const happy = served !== undefined && !sulking
  const skin = smith ? peach : fire
  const trim = host ? mint : peach
  // Coat, ears and curling horns.
  path(c, 'M-81 82Q-75 9 0 9Q75 9 81 82Z', smith ? plum : trim, plum, 7)
  for (const side of [-1, 1]) {
    c.save()
    c.scale(side, 1)
    path(c, 'M46 -51Q77 -53 93 -64Q92 -22 54 -22Z', skin, plum, 6)
    path(c, 'M23 -73Q64 -88 58 -118Q92 -78 58 -51Z', cream, plum, 6)
    path(c, 'M50 -78L66 -86', '', peach, 5)
    c.restore()
  }
  path(c, 'M-66 -25C-82 -113 66 -121 66 -40Q74 16 0 33Q-58 28 -66 -25Z', skin, plum, 7)
  path(c, 'M-50 -57Q-36 -79 -12 -79', '', cream + '77', 6)
  if (smith) {
    box(c, -66, -59, 132, 24, plum)
    path(c, 'M-51 12L-38 74M48 10L37 74', '', peach, 9)
  }
  for (const side of [-1, 1]) {
    const eye = side * 26 - 6
    dot(c, eye, -41, smith ? 27 : 19, plum, 24)
    dot(c, eye, -41, smith ? 20 : 15, smith ? mint : cream, 19)
    if (happy) {
      path(c, `M${eye - 9} -39q9 -16 18 0`, '', plum, 5)
      star(c, eye + side * 20, -20, 10, cream)
    } else {
      dot(c, eye - 5, sulking ? -34 : -40, 7, plum, 12)
      dot(c, eye - 7, sulking ? -39 : -45, 2.5, cream)
      if (sulking) path(c, `M${eye - side * 10} -66l${side * 21} 12`, '', plum, 6)
    }
    if (smith) path(c, `M${eye + 4} -48l5 -5`, '', cream, 4)
  }
  if (sulking) {
    path(c, 'M-23 5Q-6 -15 15 3', '', plum, 6)
    path(c, 'M37 -24Q19 1 37 0Q55 1 37 -24Z', mint, plum, 3)
  } else {
    path(c, 'M-45 -15Q-16 -2 30 -16Q2 35 -45 -15Z', plum, plum, 3)
    path(c, 'M-32 -9L-22 -6L-25 0ZM5 -7L18 -10L11 0Z', cream)
  }
  if (host) {
    path(c, 'M-40 -85L-51 -129L-20 -110L0 -143L21 -110L51 -129L40 -85Z', peach, plum, 6)
    star(c, 0, -105, 15, fire)
    path(c, 'M-11 32L-60 14L-56 57L-8 42L39 61L47 13Z', plum)
    dot(c, -8, 36, 10, cream)
  }
  // Pivot the spoon about the clenched hand.
  c.save()
  c.translate(76, 39)
  c.rotate(spoonAngle)
  c.translate(-76, -39)
  path(c, 'M70 56L94 -14', '', plum, 13)
  path(c, 'M70 56L94 -14', '', cream, 6)
  c.save()
  c.translate(97, -22)
  c.rotate(0.34)
  dot(c, 0, 0, 17, plum, 24)
  dot(c, 0, 0, 12, cream, 19)
  dot(c, 2, -2, 7, mint, 12)
  c.restore()
  c.restore()
  dot(c, 76, 39, 22, plum)
  dot(c, 76, 39, 16, skin)
  path(c, 'M61 37L72 40M64 45L70 47', '', plum, 3)
  box(c, -137, 72, 260, 18, plum, 9)
  box(c, -132, 76, 250, 6, peach, 3)
  const rim = bowl(order)
  c.translate(rim.x, rim.y)
  c.scale(rim.scale, rim.scale)
  glass(c, served)
  c.restore()
}

function puddle(c: Pen, t: number) {
  c.save()
  box(c, 8, 366, 215, 18, plum, 9)
  box(c, 13, 370, 205, 6, peach, 3)
  c.translate(116, 355)
  c.scale(0.7 + 0.3 * t, 1)
  dot(c, 0, 0, 86, plum, 26)
  dot(c, 0, -3, 81, mint, 21)
  dot(c, -27, -5, 40, cream, 12)
  dot(c, 47, 22, 16, mint, 6)
  dot(c, -72, 21, 8, cream, 4)
  star(c, -60, -9, 13, cream)
  c.rotate(0.35 * t)
  path(c, 'M0 -5V-108', '', plum, 9)
  path(c, 'M0 -5V-108', '', peach, 4)
  path(c, 'M-65 -56Q-47 -92 0 -102Q47 -92 65 -56Q48 -66 30 -52Q0 -63 -30 -52Q-48 -66 -65 -56Z', fire, plum, 5)
  path(c, 'M-30 -55Q-23 -85 0 -99Q23 -85 30 -55Q0 -66 -30 -55Z', peach)
  dot(c, 0, -104, 6, cream)
  c.restore()
}

export function delivery(c: Pen, order: number, y: number, grams: number, t: number) {
  const x = 845
  const scale = 0.88
  const rim = bowl(order)
  customer(c, order, x, 303, scale, !grams || t === 1 ? grams : undefined)
  if (!grams) return puddle(c, t)
  const glassX = x + rim.x * scale
  const glassY = 303 + scale * (rim.y - 7 * rim.scale)
  if (t === 1) {
    star(c, glassX - 37, glassY - 49, 14, peach)
    star(c, glassX - 16, glassY - 66, 8, cream)
    return
  }

  // Rise beside the paper, cross over the headline and fall into the bowl.
  function arc(u: number) {
    const travel = Math.max(0, Math.min(1, (u - 0.15) / 0.7))
    return {
      x: ballX + (glassX - ballX) * travel * travel * (3 - 2 * travel),
      y: 94 + (2 * u - 1) ** 2 * ((u < 0.5 ? y : glassY) - 94),
    }
  }
  for (let i = 1; i <= 8 && t > i * 0.025; i++) {
    const trail = arc(t - i * 0.025)
    star(c, trail.x + 9 * Math.sin(i * 2), trail.y + 9 * Math.cos(i * 3), 11 - i, i % 2 ? mint : cream)
  }
  const point = arc(t)
  c.save()
  c.translate(point.x, point.y)
  scoop(c, radius(grams) * (1 + (scale * rim.scale - 1) * t))
  c.restore()
}
