import {
  CEILING_Y, FLOOR_Y, GROWTH_MS, HIT_DAMAGE, HIT_STOP_MS, POWDER_MS, SHAKE_MS, SHAKE_PX, START_G, STEAM_MS,
} from '../sim/constants'
import { radius, type OrderState } from '../sim/order'
import { ballX } from './fountain'
import { box, cream, dot, fire, label, mint, path, peach, plum, star, type Pen } from './ink'

interface Powder {
  kind: 'jet' | 'pack'
  born: number
  x: number
  y: number
  dx: number
  dy: number
  size: number
}

interface Steam {
  born: number
  x: number
  y: number
  hit: boolean
}

// Tick-indexed patterns keep the art repeatable without sampling the course RNG.
export class FlightEffects {
  private now = 0
  powder: Powder[] = []
  steam?: Steam
  growth?: { born: number, text: string }
  private draftGain = 0
  hits = 0

  advance(ms: number) {
    this.now += ms
    this.powder = this.powder.filter(p => this.now - p.born < POWDER_MS)
    if (this.steam && this.now - this.steam.born >= STEAM_MS) this.steam = undefined
    if (this.growth && this.now - this.growth.born >= GROWTH_MS) this.growth = undefined
  }

  emit(held: boolean, state: OrderState, remainingMs: number, previous?: OrderState) {
    // Date each emission at its tick, including frames containing several ticks.
    const born = this.now - remainingMs
    const { tick, y, impact, recovery } = state
    if (previous && recovery) {
      // A drift can overlap a draft or hit the cap. Identify it by its claim, not the gain.
      const pickup = state.claimedDrifts !== previous.claimedDrifts
      if (pickup || recovery.draftId !== previous.recovery?.draftId) this.draftGain = 0
      if (!pickup) this.draftGain += recovery.grams
      if (pickup || (previous.grams <= START_G && state.grams > START_G)) {
        const gain = pickup ? recovery.grams : this.draftGain
        const amount = gain >= 1 ? Math.round(gain) : gain >= 0.05 ? gain.toFixed(1) : ''
        this.growth = { born, text: amount ? `+${amount} g` : '+g' }
      }
    }
    if (impact) this.hits++
    if (remainingMs < STEAM_MS && (impact || state.phase === 'melted')) {
      this.steam = {
        born, hit: !!impact, y: impact?.y ?? y,
        x: ballX + ((impact?.x ?? state.distance) - state.distance),
      }
    }
    if (remainingMs >= POWDER_MS || !state.grams) return
    const r = radius(state.grams)
    if (held) {
      for (const side of [-1, 0, 1]) {
        const spread = Math.sin(tick * 2.4 + side)
        this.powder.push({
          kind: 'jet', born, x: ballX + side * 6, y: y + r - 2,
          dx: -27 + side * (28 + spread * 22), dy: 74 + 22 * spread, size: 5 + spread * 1.8,
        })
      }
    }
    if (recovery?.grams) {
      // A one-tick drift gets a full spray. Drafts build it up over many ticks.
      const count = recovery.grams > 1 ? 16 : 2
      for (let i = 0; i < count; i++) {
        const angle = tick * 2.4 + i * 2 * Math.PI / count
        const reach = r + 44 + 13 * Math.sin(angle * 3)
        const x = Math.cos(angle) * reach
        const y = Math.sin(angle) * reach
        this.powder.push({ kind: 'pack', born, x, y, dx: -x, dy: -y, size: 4 + i % 3 })
      }
    }
  }

  get shake() {
    const t = this.steam?.hit ? (this.now - this.steam.born - HIT_STOP_MS) / SHAKE_MS : -1
    if (t < 0 || t >= 1) return { x: 0, y: 0 }
    const amplitude = SHAKE_PX * (1 - t)
    const angle = t * Math.PI * 7
    return { x: amplitude * Math.cos(angle), y: amplitude * Math.sin(angle) }
  }

  draw(c: Pen, state: OrderState) {
    c.save()
    c.beginPath()
    c.rect(0, CEILING_Y - 6, 960, FLOOR_Y - CEILING_Y + 16)
    c.clip()
    for (const p of this.powder) {
      const t = (this.now - p.born) / POWDER_MS
      const x = p.x + p.dx * t
      const y = p.y + p.dy * t
      if (p.kind === 'jet') {
        c.globalAlpha = 1 - t * t
        const r = p.size * (1 - t)
        dot(c, x, y, r, p.size > 4 ? cream : mint, r * 1.45)
        dot(c, x + p.dx * 0.22, y + 7, r * 0.55, cream)
      } else {
        // Keep the target attached to the moving ball, even while rising fast.
        c.globalAlpha = Math.min(1, 0.4 + t * 4)
        const px = ballX + x
        const py = state.y + y
        path(c, `M${px} ${py}l${x * 0.18} ${y * 0.18}`, '', mint, 2)
        star(c, px, py, p.size + 2, cream)
      }
    }
    if (this.steam) this.drawSteam(c, this.steam, state)
    if (this.growth) {
      const t = (this.now - this.growth.born) / GROWTH_MS
      c.globalAlpha = Math.min(1, (1 - t) * 3)
      c.beginPath()
      c.arc(ballX, state.y, radius(START_G) + 6 + 32 * t, 0, 2 * Math.PI)
      c.strokeStyle = mint
      c.lineWidth = 5 - 3 * t
      c.stroke()
      const y = Math.max(85, Math.min(475, state.y - 28 * t))
      box(c, ballX + 65, y - 18, 96, 36, plum, 12)
      label(c, this.growth.text, ballX + 113, y, 15, mint)
    }
    c.restore()
  }

  private drawSteam(c: Pen, steam: Steam, state: OrderState) {
    const { x, y, hit } = steam
    const t = (this.now - steam.born) / STEAM_MS
    c.globalAlpha = 1 - t
    if (hit && t < 0.4) {
      c.save()
      c.translate(x, y)
      c.scale(1 + t, y === CEILING_Y ? -1 : 1)
      path(c, 'M-70 0L-33 -10L-51 -34L-9 -12L0 -41L14 -13L52 -32L34 -8L70 0Z', peach, fire, 4)
      c.restore()
    }
    for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1
      const spread = 23 + (i * 13 % 38)
      const px = x + side * (spread * (1 + t) + Math.sin(i + t * 8) * 6)
      const py = y - (y === CEILING_Y ? -1 : 1) * (6 + i % 4 * 4 + t * (55 + i % 5 * 15))
      const r = 6 + i % 5 + 8 * t
      dot(c, px, py, r, cream + 'BB')
      dot(c, px - 3, py - r * 0.6, r * 0.7, cream + 'AA')
    }
    if (!hit || !state.grams) return
    c.globalAlpha = Math.min(1, (1 - t) * 4)
    const top = y === CEILING_Y
    const hint = top ? 'Release' : y === FLOOR_Y ? 'Hold' : ''
    const cy = Math.max(115, Math.min(428, y - 22 * t))
    box(c, 16, cy - 21, 107, hint ? 62 : 42, plum, 12)
    box(c, 20, cy - 17, 99, 34, fire, 9)
    label(c, `-${HIT_DAMAGE} G`, 70, cy, 17, cream, true)
    if (hint) label(c, hint, 70, cy + 29, 11, peach)
  }
}
