import { portion } from '../sim/campaign'
import {
  LOW_SNOW_G, LOW_SNOW_PULSE_TICKS, MAX_G, THRUST_PULSE_TICKS, WHISTLE_BASE_HZ, WHISTLE_RANGE_HZ,
} from '../sim/constants'
import type { OrderState } from '../sim/order'

export type Cue = 'bell' | 'draft' | 'drift' | 'hit' | 'melt' | 'catch' | 'win' | 'loss' | 'thrust' | 'low'
export interface AudioSink {
  suspend(): void
  resume(): void
  loop(): void
  play(cue: Cue, hz?: number): { stop(): void }
  silence(): void
}

export class Soundtrack {
  private unlocked = false
  private playing = false
  private suspended = false
  private pulse?: { stop(): void }
  private mode?: 'thrust' | 'low'
  private nextPulse = 0

  constructor(private sink: AudioSink, public muted = false) {}

  setSuspended(suspended: boolean) {
    if (this.suspended === suspended) return
    this.suspended = suspended
    if (suspended) {
      this.stopPulse()
      this.sink.suspend()
    } else if (this.unlocked) {
      this.gesture()
    }
  }

  gesture() {
    this.unlocked = true
    if (this.muted || this.suspended) return
    this.sink.resume()
    if (!this.playing) {
      this.sink.loop()
      this.playing = true
    }
  }

  toggleMute() {
    this.muted = !this.muted
    if (this.muted) this.stop()
    else this.gesture()
  }

  stop() {
    this.stopPulse()
    this.sink.silence()
    this.playing = false
  }

  stopPulse() {
    this.pulse?.stop()
    this.pulse = undefined
    this.mode = undefined
  }

  retry() {
    this.stopPulse()
    if (this.playing) this.sink.play('bell')
  }

  receipt(won: boolean) {
    this.stopPulse()
    if (this.playing) this.sink.play(won ? 'win' : 'loss')
  }

  tick(held: boolean, before: OrderState, state: OrderState) {
    if (!this.playing) return
    if (before.phase === 'ready') this.sink.play('bell')
    const draft = state.recovery?.draftId
    if (draft && draft !== before.recovery?.draftId) this.sink.play('draft')
    // A drift can overlap a draft or be collected at the snow cap.
    for (let i = before.claimedDrifts?.length ?? 0; i < (state.claimedDrifts?.length ?? 0); i++) {
      this.sink.play('drift')
    }
    if (state.hit) this.sink.play('hit')
    const served = portion(state)
    if (served !== undefined) {
      this.stopPulse()
      if (served) this.sink.play('catch', 880 + 4 * served)
      else this.sink.play('melt')
      return
    }

    const mode = held ? 'thrust' : state.grams < LOW_SNOW_G ? 'low' : undefined
    if (!mode) {
      // Let even a single-tick tap finish its short envelope.
      this.mode = undefined
      return
    }
    if (mode === this.mode && state.tick < this.nextPulse) return
    this.stopPulse()
    this.mode = mode
    this.nextPulse = state.tick + (held ? THRUST_PULSE_TICKS : LOW_SNOW_PULSE_TICKS)
    this.pulse = this.sink.play(mode, WHISTLE_BASE_HZ + WHISTLE_RANGE_HZ * (1 - state.grams / MAX_G))
  }
}
