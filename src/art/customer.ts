import { box, cream, dot, fire, mint, path, peach, plum, star, type Pen } from './ink'

function glass(c: Pen, served: boolean) {
  dot(c, 0, 63, 55, plum, 9)
  path(c, 'M-41 0H41Q37 28 7 35V52L29 57V62H-29V57L-7 52V35Q-37 28 -41 0Z', mint, plum, 6)
  if (served) {
    dot(c, 0, -7, 33, plum)
    dot(c, 0, -7, 29, cream)
    dot(c, 0, -39, 8, fire)
  }
  path(c, 'M-40 2H40M-29 10L-16 22M0 38V49M-20 58H13', '', cream, 5)
  star(c, 39, -4, 13, cream)
}

// A spoon-tapping imp, a goggled smith and the host of the Banquet.
export function customer(c: Pen, order: number, x: number, y: number, scale: number, served = false) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  const smith = order === 2
  const host = order === 3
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
    dot(c, eye - 5, -40, 7, plum, 12)
    dot(c, eye - 7, -45, 2.5, cream)
    if (smith) path(c, `M${eye + 4} -48l5 -5`, '', cream, 4)
  }
  path(c, 'M-45 -15Q-16 -2 30 -16Q2 35 -45 -15Z', plum, plum, 3)
  path(c, 'M-32 -9L-22 -6L-25 0ZM5 -7L18 -10L11 0Z', cream)
  if (host) {
    path(c, 'M-40 -85L-51 -129L-20 -110L0 -143L21 -110L51 -129L40 -85Z', peach, plum, 6)
    star(c, 0, -105, 15, fire)
    path(c, 'M-11 32L-60 14L-56 57L-8 42L39 61L47 13Z', plum)
    dot(c, -8, 36, 10, cream)
  }
  // Spoon and clenched hand.
  path(c, 'M70 56L94 -14', '', plum, 13)
  path(c, 'M70 56L94 -14', '', cream, 6)
  c.save()
  c.translate(97, -22)
  c.rotate(0.34)
  dot(c, 0, 0, 17, plum, 24)
  dot(c, 0, 0, 12, cream, 19)
  dot(c, 2, -2, 7, mint, 12)
  c.restore()
  dot(c, 76, 39, 22, plum)
  dot(c, 76, 39, 16, skin)
  path(c, 'M61 37L72 40M64 45L70 47', '', plum, 3)
  box(c, -137, 72, 260, 18, plum, 9)
  box(c, -132, 76, 250, 6, peach, 3)
  c.translate(-68, host ? -4 : 14)
  if (host) c.scale(1.32, 1.32)
  glass(c, served)
  c.restore()
}
