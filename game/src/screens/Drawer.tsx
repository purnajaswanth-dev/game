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
    <div className="fixed inset-0 z-30">
      <button aria-label="Close" onClick={close} className="absolute inset-0 cursor-default bg-[#0d061a]/55 backdrop-blur-[2px]" />
      <div
        className={`rang-panel absolute inset-y-0 right-0 flex w-full max-w-135 flex-col border-l border-[#C99A45]/35 text-[#FFF1D8] transition-transform duration-300 ease-out sm:w-[42vw] sm:min-w-95 ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex-1 overflow-y-auto px-7 py-8 sm:px-10 sm:py-10">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.25em] text-[#20B9B2] uppercase">{kicker}</p>
              <h2 className="m-0 mt-1 font-display text-3xl font-semibold tracking-wide sm:text-4xl">{title}</h2>
            </div>
            <button
              onClick={close}
              aria-label="Close panel"
              className="rounded-sm border border-[#C99A45]/35 px-2.5 py-1 text-xs font-bold tracking-widest text-[#F7EBDD] uppercase hover:border-[#F2A83B] hover:text-[#F2A83B]"
            >
              Close
            </button>
          </div>
          <div className="mt-3 h-px bg-linear-to-r from-[#E83E8C] via-[#F2A83B] to-[#20B9B2]" />
          <div className="mt-7">{children}</div>
        </div>
        <div className="flex items-center gap-4 border-t border-[#C99A45]/20 bg-[#1B1F26]/90 px-7 py-4 font-sans text-xs tracking-widest text-[#F7EBDD]/80 uppercase sm:px-10 sm:py-5">
          <span className="rang-keycap">Esc</span>
          <span>Back</span>
          {footer && <span className="ml-auto">{footer}</span>}
        </div>
      </div>
    </div>
  )
}
