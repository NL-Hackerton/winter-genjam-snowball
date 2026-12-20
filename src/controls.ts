import Phaser from 'phaser'

export type Point = { x: number, y: number }

type Source = 'space' | 'pointer'

// A release keeps an unsampled tap. Cancellation and menu transitions discard it.
class FlightInput {
  private held = new Set<Source>()
  private pending = new Set<Source>()

  press(source: Source, keepTap: boolean) {
    this.held.add(source)
    if (keepTap) this.pending.add(source)
  }

  release(source: Source, cancel = false) {
    this.held.delete(source)
    if (cancel) this.pending.delete(source)
  }

  clear() {
    this.held.clear()
    this.pending.clear()
  }

  get active() {
    return this.held.size > 0 || this.pending.size > 0
  }

  sample() {
    const held = this.active
    this.pending.clear()
    return held
  }
}

export function bindControls(scene: Phaser.Scene, actions: {
  press: (point?: Point) => boolean | 'hold' | (() => void)
  touchEnd: () => void
  shortcut: (code: string) => void
  pause: () => void
}) {
  const input = new FlightInput()
  const canvas = scene.game.canvas
  const controller = new AbortController()
  const { signal } = controller
  let pointer: number | undefined
  let menuClick = false
  let onRelease: (() => void) | undefined
  canvas.tabIndex = -1

  function releasePointer(cancel: boolean) {
    if (pointer === undefined) return
    if (canvas.hasPointerCapture(pointer)) canvas.releasePointerCapture(pointer)
    pointer = undefined
    input.release('pointer', cancel)
    const activate = onRelease
    onRelease = undefined
    if (!cancel) activate?.()
  }

  function clear() {
    releasePointer(true)
    input.clear()
  }

  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return
    if (event.code === 'Space') {
      event.preventDefault()
      const action = actions.press()
      if (action === true || action === 'hold') input.press('space', action === true)
    } else {
      actions.shortcut(event.code)
    }
  }, { signal })
  window.addEventListener('keyup', event => {
    if (event.code === 'Space') input.release('space')
  }, { signal })

  function press(event: MouseEvent) {
    canvas.focus()
    const point = scene.scale.transformXY(event.pageX, event.pageY, { x: 0, y: 0 })
    const action = actions.press(point)
    // Touch grants fullscreen activation on pointerup. Cancellation discards it.
    if (typeof action === 'function') onRelease = action
    // Resume can be followed by a second press held through the countdown.
    menuClick = action !== true && action !== 'hold'
    if (!menuClick) input.press('pointer', action === true)
  }

  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer !== undefined) return
    pointer = event.pointerId
    canvas.setPointerCapture(pointer)
    // Only mousedown carries the click count. Suppress compatibility mouse events on touch.
    if (event.pointerType !== 'mouse') {
      event.preventDefault()
      press(event)
    }
  }, { signal })
  canvas.addEventListener('mousedown', event => {
    // Ignore double activation on Next or Retry, but let rapid flight puffs through.
    if (event.button !== 0 || pointer === undefined) return
    if (menuClick && event.detail > 1) {
      menuClick = false
      return
    }
    press(event)
  }, { signal })
  function end(event: PointerEvent) {
    // Some browsers only grant audio playback at the end of a touch.
    if (event.isPrimary && event.type === 'pointerup' && event.pointerType !== 'mouse') actions.touchEnd()
    if (event.pointerId === pointer) releasePointer(event.type !== 'pointerup')
  }
  canvas.addEventListener('pointerup', end, { signal })
  canvas.addEventListener('pointercancel', end, { signal })
  canvas.addEventListener('lostpointercapture', end, { signal })

  scene.game.events.on(Phaser.Core.Events.BLUR, actions.pause)
  scene.game.events.on(Phaser.Core.Events.HIDDEN, actions.pause)
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    clear()
    controller.abort()
    scene.game.events.off(Phaser.Core.Events.BLUR, actions.pause)
    scene.game.events.off(Phaser.Core.Events.HIDDEN, actions.pause)
  })
  return { get active() { return input.active }, sample: () => input.sample(), clear }
}
