import { ZZFXM } from '@zzfx-studio/zzfxm'
import { ZZFX } from 'zzfx'
import type { AudioSink, Cue } from './soundtrack'

// Eight bars, with a bouncing bass and short offbeat bottles. ZzFXM channels
// begin with the instrument and pan, then sixteen steps relative to note 12.
function music() {
  const instruments = [
    [.28, 0, 65.41, .008, .06, .12, 1, 1.3, -.12],
    [.105, 0, 523.25, .006, .012, .125, 0, 1.4, -.24],
  ]
  return ZZFXM.build(instruments, [
    [
      [0, 0, 12,0,0,19, 0,0,24,0, 12,0,0,19, 0,0,21,0],
      [1,-.25, 0,0,16,0, 0,19,0,0, 0,0,21,0, 19,0,0,0],
    ], [
      [0, 0, 17,0,0,12, 0,0,21,0, 17,0,0,12, 0,0,16,0],
      [1,.25, 0,0,0,0, 17,0,21,0, 0,0,24,0, 0,0,0,0],
    ], [
      [0, 0, 9,0,0,16, 0,0,21,0, 9,0,0,16, 0,0,17,0],
      [1,-.25, 0,0,24,0, 0,21,0,0, 0,0,19,0, 16,0,0,0],
    ], [
      [0, 0, 7,0,0,14, 0,0,19,0, 7,0,14,0, 17,0,11,0],
      [1,.25, 0,0,0,0, 14,0,0,0, 0,0,17,0, 0,0,0,0],
    ],
  ], [0, 1, 0, 3, 2, 1, 0, 3], 126)
}

// Mix each multi-note cue into one voice, including the receipt's paper lead-in.
function mix(...layers: [number, Float32Array][]) {
  const offsets = layers.map(([ms]) => Math.round(ms * ZZFX.sampleRate / 1000))
  const samples = new Float32Array(Math.max(...layers.map(([, s], i) => offsets[i] + s.length)))
  layers.forEach(([, s], i) => {
    for (let j = 0; j < s.length; j++) samples[offsets[i] + j] += s[j]
  })
  return samples
}

function tone(hz: number, level: number, release: number, slide = 0) {
  return ZZFX.buildSamples(level, 0, hz, .005, .015, release, 0, 1, slide)
}

function hiss(level: number, release: number) {
  return ZZFX.buildSamples(level, 0, 750, .004, .01, release, 4, 1.5)
}

function sound(cue: Cue, hz = 0) {
  switch (cue) {
    case 'bell': return mix([0, tone(1047, .17, .28)], [0, tone(2098, .07, .12)])
    case 'thrust': return mix([0, hiss(.055, .09)], [0, tone(hz, .072, .1)])
    case 'low': return tone(hz, .04, .15)
    case 'draft': return mix([0, hiss(.045, .2)], [0, tone(659, .14, .25, 1.4)])
    case 'drift': return mix([0, hiss(.16, .06)], [0, tone(392, .13, .08)],
      [85, hiss(.14, .08)], [85, tone(587, .16, .12)])
    case 'hit': return mix([0, hiss(.32, .14)], [0, tone(265, .18, .09, -4)])
    case 'melt': return mix([0, hiss(.09, .62)], [0, tone(540, .14, .65, -1.45)])
    case 'catch': return mix([0, tone(hz, .2, .42)], [0, tone(hz * 2.4, .08, .18)])
    case 'win':
    case 'loss': {
      const paper = hiss(.12, .025)
      const stamp = cue === 'win'
        ? mix([0, tone(523, .13, .5)], [35, tone(659, .12, .46)], [70, tone(784, .12, .42)])
        : tone(147, .22, .55, -.22)
      return mix([0, paper], [55, paper], [110, paper], [165, paper], [260, stamp])
    }
  }
}

export function createSink(): AudioSink {
  const context = ZZFX.audioContext
  const active = new Set<AudioBufferSourceNode>()
  function buffer(channels: ArrayLike<number>[]) {
    const b = context.createBuffer(channels.length, channels[0].length, ZZFX.sampleRate)
    channels.forEach((samples, i) => b.getChannelData(i).set(samples))
    return b
  }
  const track = buffer(music())
  function start(samples: AudioBuffer, loop = false) {
    const source = context.createBufferSource()
    source.buffer = samples
    source.loop = loop
    source.connect(context.destination)
    active.add(source)
    source.onended = () => active.delete(source)
    source.start()
    return source
  }
  return {
    suspend() {
      void context.suspend().catch(() => {})
    },
    resume() {
      void context.resume().catch(() => {})
    },
    loop: () => start(track, true),
    play: (cue, hz) => start(buffer([sound(cue, hz)])),
    silence() {
      for (const source of active) source.stop()
      active.clear()
    },
  }
}
