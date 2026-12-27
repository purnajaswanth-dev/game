// Keyboard + mouse + optional touch controls for the local driver, sampled once per frame.
export interface InputState {
  throttle: number // W/S or ArrowUp/ArrowDown
  steer: number // A/D or ArrowLeft/ArrowRight: 1 left, -1 right
  handbrake: boolean // Space
  recover: boolean // R: back on the road when stuck
  fire: boolean // left mouse button or touch fire
  lookX: number // pointer-locked mouse movement since the last read, pixels
  lookY: number
}

export const touchInput = {
  throttle: 0,
  steer: 0,
  handbrake: false,
  fire: false,
}

export function createInput(surface: HTMLElement) {
  const keys = new Set<string>()
  let fire = false
  let lookX = 0
  let lookY = 0
  const locked = () => document.pointerLockElement === surface

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.target instanceof HTMLInputElement && e.target.type === 'text') return
    keys.add(e.code)
    if (e.code === 'Space' && !(e.target instanceof HTMLInputElement)) e.preventDefault()
  }
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code)
  const lock = () => {
    if (!locked()) Promise.resolve(surface.requestPointerLock()).catch(() => {})
  }
  const onMouseDown = (e: MouseEvent) => {
    if (e.button !== 0) return
    fire = true
    lock()
  }
  const onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) fire = false
  }
  const onMouseMove = (e: MouseEvent) => {
    if (!locked()) return
    lookX += e.movementX
    lookY += e.movementY
  }
  const release = () => {
    keys.clear()
    fire = false
  }

  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('mouseup', onMouseUp)
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('blur', release)
  surface.addEventListener('mousedown', onMouseDown)

  return {
    locked,
    lock,
    unlock() {
      if (locked()) document.exitPointerLock?.()
    },
    read(out: InputState) {
      const kbThrottle = +(keys.has('KeyW') || keys.has('ArrowUp')) - +(keys.has('KeyS') || keys.has('ArrowDown'))
      const kbSteer = +(keys.has('KeyA') || keys.has('ArrowLeft')) - +(keys.has('KeyD') || keys.has('ArrowRight'))
      out.throttle = kbThrottle || touchInput.throttle
      out.steer = kbSteer || touchInput.steer
      out.handbrake = keys.has('Space') || touchInput.handbrake
      out.recover = keys.has('KeyR')
      out.fire = fire || touchInput.fire
      out.lookX = lookX
      out.lookY = lookY
      lookX = lookY = 0
    },
    dispose() {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('mousemove', onMouseMove)
      window.removeEventListener('blur', release)
      surface.removeEventListener('mousedown', onMouseDown)
    },
  }
}
