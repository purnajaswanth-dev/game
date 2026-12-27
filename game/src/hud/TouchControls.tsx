import { useEffect, useState } from 'react'
import { touchInput } from '../view/input.ts'

export function TouchControls() {
  const [isTouch] = useState(() => typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window))

  useEffect(() => {
    return () => {
      Object.assign(touchInput, { throttle: 0, steer: 0, handbrake: false, fire: false })
    }
  }, [])

  if (!isTouch) return null

  const btn =
    'flex select-none touch-none items-center justify-center rounded-full border-2 border-[#f5b82e]/50 bg-[#160b29]/75 font-display text-sm font-bold text-[#faf6ee] backdrop-blur-md active:scale-95 active:border-[#f5b82e] active:bg-[#d9268a]/45'

  return (
    <div className="pointer-events-none fixed inset-0 z-10">
      <div className="pointer-events-auto fixed bottom-6 left-5 flex gap-3">
        <button
          aria-label="Steer left"
          onTouchStart={(e) => {
            e.preventDefault()
            touchInput.steer = 1
          }}
          onTouchEnd={(e) => {
            e.preventDefault()
            if (touchInput.steer === 1) touchInput.steer = 0
          }}
          className={`h-16 w-16 ${btn}`}
        >
          &larr;
        </button>
        <button
          aria-label="Steer right"
          onTouchStart={(e) => {
            e.preventDefault()
            touchInput.steer = -1
          }}
          onTouchEnd={(e) => {
            e.preventDefault()
            if (touchInput.steer === -1) touchInput.steer = 0
          }}
          className={`h-16 w-16 ${btn}`}
        >
          &rarr;
        </button>
      </div>

      <div className="pointer-events-auto fixed right-5 bottom-6 flex items-end gap-3">
        <div className="flex flex-col gap-3">
          <button
            aria-label="Fire colour cannon"
            onTouchStart={(e) => {
              e.preventDefault()
              touchInput.fire = true
            }}
            onTouchEnd={(e) => {
              e.preventDefault()
              touchInput.fire = false
            }}
            className="flex h-16 w-16 touch-none items-center justify-center rounded-full border-2 border-[#d9268a] bg-[#d9268a]/50 font-display text-xs font-bold tracking-wider text-[#faf6ee] uppercase backdrop-blur-md select-none active:scale-95"
          >
            Fire
          </button>
          <button
            aria-label="Handbrake"
            onTouchStart={(e) => {
              e.preventDefault()
              touchInput.handbrake = true
            }}
            onTouchEnd={(e) => {
              e.preventDefault()
              touchInput.handbrake = false
            }}
            className={`h-12 w-16 text-[0.65rem] tracking-wider uppercase ${btn}`}
          >
            Drift
          </button>
        </div>
        <div className="flex flex-col gap-3">
          <button
            aria-label="Accelerate"
            onTouchStart={(e) => {
              e.preventDefault()
              touchInput.throttle = 1
            }}
            onTouchEnd={(e) => {
              e.preventDefault()
              if (touchInput.throttle === 1) touchInput.throttle = 0
            }}
            className={`h-16 w-16 ${btn}`}
          >
            &uarr;
          </button>
          <button
            aria-label="Brake or reverse"
            onTouchStart={(e) => {
              e.preventDefault()
              touchInput.throttle = -1
            }}
            onTouchEnd={(e) => {
              e.preventDefault()
              if (touchInput.throttle === -1) touchInput.throttle = 0
            }}
            className={`h-14 w-16 ${btn}`}
          >
            &darr;
          </button>
        </div>
      </div>
    </div>
  )
}
