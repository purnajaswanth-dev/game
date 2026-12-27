import { useCallback, useEffect, useState, type ReactNode } from 'react'

interface DrawerProps {
  kicker: string
  title: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}

const CLOSE_DURATION_MS = 300

export function Drawer({ kicker, title, onClose, children, footer }: DrawerProps) {
  const [open, setOpen] = useState(false)

  const close = useCallback(() => {
    setOpen(false)
    setTimeout(onClose, CLOSE_DURATION_MS)
  }, [onClose])

  useEffect(() => {
    const raf = requestAnimationFrame(() => setOpen(true))
    return () => cancelAnimationFrame(raf)
  }, [])
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [close])

  return (
    <div className="fixed inset-0 z-10">
      <button aria-label="Close" onClick={close} className="absolute inset-0 cursor-default bg-black/35 backdrop-blur-[2px]" />
      <div
        className={`sacred-panel absolute inset-y-0 right-0 flex w-full max-w-135 flex-col border-l border-[#d4a84f]/30 text-[#f4ebd9] transition-transform duration-300 ease-out sm:w-[40vw] sm:min-w-95 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex-1 overflow-y-auto px-7 py-8 sm:px-10 sm:py-10">
          <p className="text-xs font-bold tracking-[0.25em] text-[#d4a84f] uppercase">{kicker}</p>
          <h2 className="m-0 mt-1 font-display text-3xl font-semibold tracking-wide sm:text-4xl">{title}</h2>
          <div className="mt-3 h-px bg-linear-to-r from-[#d4a84f]/60 via-[#d4a84f]/20 to-transparent" />
          <div className="mt-7">{children}</div>
        </div>
        <div className="flex items-center gap-4 border-t border-[#d4a84f]/20 bg-[#080c17]/75 px-7 py-4 font-sans text-xs tracking-widest text-[#c99c68] uppercase sm:px-10 sm:py-5">
          <span className="sacred-keycap">Esc</span>
          <span>Back</span>
          {footer && <span className="ml-auto">{footer}</span>}
        </div>
      </div>
    </div>
  )
}
