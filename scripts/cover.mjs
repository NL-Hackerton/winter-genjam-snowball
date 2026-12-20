// A separate canvas keeps the cover layout out of the playable build.
import { customer } from '../src/art/customer'
import { backBar } from '../src/art/fountain'
import { box, cream, fire, mint, path, peach, plum, star } from '../src/art/ink'
import { plume, titleSign } from '../src/art/title'

const canvas = document.createElement('canvas')
canvas.width = 630
canvas.height = 500
const c = canvas.getContext('2d')
c.lineCap = c.lineJoin = 'round'
c.drawImage(backBar(1), 0, 60, 960, 440, 0, 0, 630, 500)
c.save()
c.translate(-165, -58)
titleSign(c, 0.5)
c.restore()

// Jet over the flames toward the empty sundae glass.
for (let x = -15; x < 340; x += 60) {
  c.save()
  c.translate(x, 469)
  c.scale(1, 0.66 + 0.24 * Math.cos(x))
  path(c, 'M0 0V-35Q23 -48 12 -92Q48 -70 42 -35L55 -59L60 0Z', fire, plum, 4)
  path(c, 'M6 0Q4 -22 25 -57Q23 -26 39 -27L47 -37L54 0Z', peach)
  c.restore()
}
c.save()
c.translate(170, 292)
c.scale(1.08, 1.08)
c.translate(-157, -226)
plume(c, 0)
c.restore()
customer(c, 1, 454, 357, 1.33, undefined, -0.08)
for (const [x, y, r, color] of [[58, 230, 18, mint], [41, 251, 8, cream],
  [278, 289, 10, peach], [301, 314, 17, cream], [561, 193, 13, mint]]) {
  star(c, x, y, r, color)
}
box(c, 0, 466, 630, 34, plum)
box(c, 0, 466, 630, 4, peach)
for (let x = 0; x < 630; x += 30) {
  box(c, x, 470, 15, 15, fire + '66')
  box(c, x + 15, 485, 15, 15, fire + '66')
}
document.body.append(canvas)
