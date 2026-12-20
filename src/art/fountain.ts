import { CEILING_Y, FLOOR_Y } from '../sim/constants'
import type { Course } from '../sim/course'
import { ghostY } from '../sim/ghost'
import type { OrderState } from '../sim/order'
import { banquet as banquetRoute, foundry as foundryRoute } from '../sim/routes'
import { box, cream, dot, fire, label, mint, path, peach, plum, star, type Pen } from './ink'

// Low-contrast silhouettes sit behind the opaque, striped collision shapes.
function foundry(c: Pen) {
  for (const x of [240, 720]) {
    c.save()
    c.translate(x, 0)
    for (const side of [-1, 1]) {
      c.save()
      c.scale(side, 1)
      for (const [width, color] of [[48, plum], [31, fire + '35'], [6, peach + '22']] as const) {
        path(c, 'M62 60V140Q62 173 95 173H151Q184 173 184 206V500M240 268H142Q110 268 110 300V358', '', color, width)
      }
      for (const [px, py] of [[62, 112], [184, 216], [184, 398]]) {
        box(c, px - 31, py, 62, 16, plum, 4)
        box(c, px - 26, py + 3, 52, 3, peach + '44')
      }
      c.restore()
    }
    box(c, -115, 239, 230, 300, plum, 100)
    box(c, -132, 351, 264, 149, plum, 12)
    const glow = c.createRadialGradient(0, 440, 8, 0, 440, 215)
    glow.addColorStop(0, peach + 'B0')
    glow.addColorStop(0.45, fire + '96')
    glow.addColorStop(1, fire + '00')
    c.fillStyle = glow
    c.fillRect(-216, 224, 432, 276)
    path(c, 'M-75 456V369A75 75 0 0 1 75 369V456Z', fire + '53', plum, 14)
    for (let i = -2; i <= 2; i++) box(c, i * 26 - 5, 300 + i * i * 5, 10, 155, plum, 5)
    box(c, -100, 454, 200, 19, plum, 8)
    for (const side of [-1, 1]) {
      for (let y = 372; y < 450; y += 31) dot(c, side * 103, y, 5, peach + '66')
    }
    c.restore()
  }
}

function banquet(c: Pen) {
  for (const x of [160, 480, 800]) {
    c.save()
    c.translate(x, x === 480 ? 165 : 201)
    path(c, 'M0 -150V12M-104 -34Q-92 42 0 12Q92 42 104 -34M-52 -16Q-47 32 0 12Q47 32 52 -16', '', plum, 11)
    for (let i = -2; i <= 2; i++) {
      const px = i * 52
      const py = i === 0 ? -55 : -17 * Math.abs(i)
      box(c, px - 6, py - 20, 12, 26, peach + '99', 3)
      box(c, px - 14, py, 28, 7, plum, 3)
      c.shadowBlur = 16
      c.shadowColor = peach
      dot(c, px, py - 29, 5, peach + 'CC', 8)
      c.shadowBlur = 0
      const drop = i === 0 ? 45 : 23 - 10 * Math.abs(i)
      path(c, `M${px} ${drop - 12}v20`, '', plum, 3)
      path(c, `M${px} ${drop + 6}l6 12l-6 12l-6 -12Z`, peach + '78')
    }
    c.restore()
  }
  box(c, 0, 407, 960, 93, plum)
  for (let x = 80; x < 960; x += 160) {
    c.save()
    c.translate(x, 405)
    path(c, 'M-48 -6A48 41 0 0 1 48 -6ZM-53 -6H53V2H-53Z', plum, plum, 5)
    dot(c, 0, -50, 7, plum)
    path(c, 'M-34 -21Q-26 -34 -11 -36M-45 -6H45', '', peach + '55', 4)
    path(c, 'M69 0V-24Q53 -26 53 -55H85Q85 -26 69 -24M59 -1H79', plum, plum, 5)
    path(c, 'M-80 6Q0 101 80 6', '', fire + '66', 10)
    path(c, 'M-80 6Q0 84 80 6', '', peach + '55', 3)
    star(c, 0, 67, 10, peach + '77')
    c.restore()
  }
  box(c, 0, 407, 960, 7, peach + '66')
}

// Paint one seamless tile per order, then scroll it behind the playable course.
export function backBar(order: number) {
  const tile = document.createElement('canvas')
  tile.width = 960
  tile.height = 540
  const c = tile.getContext('2d')!
  c.lineCap = c.lineJoin = 'round'
  box(c, 0, 0, 960, 540, plum)
  const glow = c.createLinearGradient(0, 60, 0, 500)
  glow.addColorStop(0, fire + '20')
  glow.addColorStop(0.6, fire + '40')
  glow.addColorStop(1, fire + '99')
  c.fillStyle = glow
  c.fillRect(0, 60, 960, 440)
  for (let x = 0; x < 960; x += 60) {
    for (let y = 60; y < 500; y += 30) box(c, x, y, 58, 28, plum + '38', 3)
  }

  if (order === 2) foundry(c)
  else if (order === 3) banquet(c)
  else diner(c)
  return tile
}

function diner(c: Pen) {
  for (const x of [157, 803]) {
    c.save()
    c.translate(x, 0)
    box(c, -128, 135, 256, 330, plum, 92)
    box(c, -118, 145, 236, 300, fire + '38', 84)
    for (const y of [261, 368]) {
      box(c, -126, y, 252, 12, plum)
      box(c, -119, y, 238, 2, peach + '45')
      for (let i = -3; i <= 3; i++) {
        c.save()
        c.translate(i * 31, y)
        c.scale(1, 0.68 + ((i * i + y) % 5) / 13)
        path(c, 'M-11 0V-37Q-11 -45 -5 -49V-69H5V-49Q11 -45 11 -37V0Z', plum)
        box(c, -7, -71, 14, 6, plum, 2)
        box(c, -9, -31, 18, 19, (i % 2 ? peach : fire) + '44', 3)
        box(c, -8, -43, 3, 9, cream + '45', 2)
        c.restore()
      }
    }
    c.restore()
  }

  // Twin syrup taps, a winged neon sundae and hanging diner lamps.
  for (const sign of [-1, 1]) {
    c.save()
    c.translate(480, 0)
    c.scale(sign, 1)
    for (const color of [plum, fire + '50']) {
      path(c, 'M156 411V308Q156 282 130 282H111V308', '', color, color === plum ? 32 : 16)
    }
    box(c, 103, 254, 16, 28, plum)
    dot(c, 111, 248, 12, plum)
    box(c, 94, 301, 34, 10, plum, 3)
    box(c, 140, 348, 32, 8, peach + '25')
    path(c, 'M40 194L98 179L90 192L52 202M42 209L82 199L72 211L49 216', '', fire + '88', 4)
    path(c, 'M305 60V132M272 137Q305 82 338 137Z', plum, plum, 7)
    path(c, 'M277 140H333L425 320H185Z', peach + '0B')
    box(c, 271, 136, 68, 6, peach + 'AA', 3)
    star(c, 77, 148, 12, peach + '80')
    c.restore()
  }
  c.save()
  c.translate(480, 198)
  c.shadowColor = fire
  c.shadowBlur = 12
  path(c, 'M-42 0H42Q30 32 0 32T-42 0ZM0 32V50M-21 52H21M-30 -7Q-44 -24 -21 -28Q-21 -45 -2 -40Q12 -51 24 -29Q40 -28 31 -7', '', peach + '88', 5)
  path(c, 'M6 -41Q16 -63 29 -59', '', fire, 4)
  dot(c, 5, -44, 8, fire)
  c.restore()
  box(c, 0, 410, 960, 90, plum)
  box(c, 0, 414, 960, 6, peach + '55')
  box(c, 0, 425, 960, 4, fire + '66')
  for (let x = 0; x < 960; x += 48) {
    box(c, x, 434, 24, 24, fire + '24')
    box(c, x + 24, 458, 24, 24, fire + '24')
  }
}

function stripes(c: Pen, x: number, y: number, w: number, h: number, offset = 0) {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.translate(x - offset, y)
  box(c, 0, 0, w + offset, h, fire)
  for (let i = -32; i < w + offset; i += 32) {
    path(c, `M${i} 0h16l-12 ${h}h-16Z`, peach)
  }
  c.restore()
}

function heat(c: Pen, w: number, h: number, flames: boolean) {
  box(c, 0, 0, w, h, fire)
  box(c, 5, 5, w - 10, h - 10, plum, 5)
  box(c, 10, 10, w - 20, h - 20, fire + '70', 5)
  if (flames) {
    for (let i = 0; i < 7; i++) {
      c.save()
      c.translate(i * w / 7, h)
      c.scale(w / 350, h / 100)
      path(c, 'M0 0V-44Q20 -56 14 -95Q42 -75 34 -49Q46 -57 45 -68L50 -46V0Z', fire)
      path(c, 'M5 0Q0 -23 22 -61Q20 -35 32 -31L39 -43Q53 -18 43 0Z', peach)
      c.restore()
    }
  } else if (h < 64) {
    // The shallow Banquet tables only have room for stripes and rivets.
    stripes(c, 0, 0, w, 10)
    stripes(c, 0, h - 10, w, 10)
    for (let x = 15; x < w; x += 38) dot(c, x, h / 2, 3, peach)
  } else {
    for (let x = 34; x < w - 20; x += 38) {
      box(c, x, 28, 14, h - 56, plum, 7)
      box(c, x + 3, 32, 8, h - 64, fire, 4)
    }
    stripes(c, 0, 0, w, 16)
    stripes(c, 0, h - 16, w, 16)
    for (const x of [13, w - 13]) for (const y of [28, h - 28]) dot(c, x, y, 4, peach)
  }
}

function draft(c: Pen, w: number, h: number, tick: number) {
  box(c, 0, 0, w, h, mint + '38')
  for (const x of [0, w - 3]) box(c, x, 0, 3, h, mint)
  for (let x = 0; x < w; x += 20) box(c, x, 0, 12, 3, mint)
  box(c, 0, h - 4, w, 4, mint)
  for (let x = 40; x < w; x += 80) {
    for (let y = h - tick % 62; y > 0; y -= 62) {
      c.globalAlpha = Math.min(1, y / 25, (h - y) / 25)
      path(c, `M${x - 14} ${y}l14 -10l14 10`, '', mint, 5)
      star(c, x + 25, y - 20, 7, cream)
      c.globalAlpha = 1
    }
  }
}

function drift(c: Pen, w: number, h: number) {
  box(c, 0, 11, w, h - 11, mint, 8)
  box(c, 0, 11, w, h - 16, cream, 7)
  for (let x = 10; x < w; x += 20) dot(c, x, 11, 10, cream)
  label(c, '+25', w / 2, h / 2, 12, plum)
}

export const ballX = 180

export function ghostPath(c: Pen, samples: readonly number[], distance: number) {
  c.save()
  for (let dx = -150; dx <= 330; dx += 10) {
    const y = ghostY(samples, distance + dx)
    if (y === undefined) continue
    c.globalAlpha = 0.65 * (1 - Math.abs(dx) / (dx < 0 ? 160 : 340))
    dot(c, ballX + dx, y, 4, plum)
    dot(c, ballX + dx, y, 2.6, mint)
  }
  c.restore()
}

const firstDraft = banquetRoute.regions.find(region => region.kind === 'draft')!

export function lowLaneGuide(c: Pen, distance: number) {
  const x = ballX + firstDraft.left - distance
  if (x > 960 || x <= ballX) return
  c.save()
  c.translate(x, (firstDraft.top + firstDraft.bottom) / 2)
  // Level out before the leading edge so the whole ball clears the table.
  for (let i = 0; i <= 12; i++) {
    const dx = -408 + i * 28
    const t = Math.min(1, i / 10)
    const dy = -150 * (1 - t * t * (3 - 2 * t))
    dot(c, dx, dy, 8, plum)
    dot(c, dx, dy, 5, mint)
  }
  path(c, 'M-47 -16L-21 0L-47 16Z', mint, plum, 5)
  c.restore()
}

export function course(c: Pen, bar: HTMLCanvasElement, route: Course, state: OrderState) {
  const scroll = Math.floor(state.distance / 4) % bar.width
  c.drawImage(bar, -scroll, 0)
  c.drawImage(bar, bar.width - scroll, 0)
  const finish = ballX + route.length - state.distance
  if (finish < 970 && state.phase === 'running') {
    for (let y = CEILING_Y; y < FLOOR_Y; y += 20) {
      box(c, finish - 10, y, 10, 10, cream + '99')
      box(c, finish, y + 10, 10, 10, cream + '99')
    }
  }
  for (const region of route.regions) {
    const { left, right, top, bottom, kind, id } = region
    // Leave the smith and glass on a clear backdrop until launch.
    if (state.phase === 'ready' && route === foundryRoute && kind === 'draft') continue
    const x = ballX + left - state.distance
    const w = right - left
    const h = bottom - top
    if (x + w < 0 || x > 960 || state.claimedDrifts?.includes(id)) continue
    c.save()
    c.translate(x, top)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    if (kind === 'heat') heat(c, w, h, id.startsWith('floor-flames'))
    if (kind === 'draft') draft(c, w, h, state.tick)
    if (kind === 'drift') drift(c, w, h)
    c.restore()
  }
  box(c, 0, 0, 960, CEILING_Y, plum)
  stripes(c, 0, CEILING_Y - 10, 960, 10, state.distance % 32)
  box(c, 0, FLOOR_Y, 960, 40, fire)
  stripes(c, 0, FLOOR_Y, 960, 13, state.distance % 32)
  box(c, 0, FLOOR_Y + 16, 960, 24, plum)
  for (let x = 16 - state.distance % 48; x < 960; x += 48) {
    box(c, x, FLOOR_Y + 24, 30, 6, fire, 3)
  }
}
