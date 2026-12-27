import { useEffect, useState } from 'react'
import { playSound } from '../view/audio.ts'
import { Menu } from './Menu.tsx'

interface ConfirmProps {
  title: string
  body: string
  confirm: string
  onConfirm: () => void
  onCancel: () => void
}

export function Confirm({ title, body, confirm, onConfirm, onCancel }: ConfirmProps) {
  const [selected, setSelected] = useState(0)
  const choose = (i: number) => {
    playSound('ui')
    if (i) onConfirm()
    else onCancel()
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.repeat) return
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS'].includes(e.code)) setSelected((i) => 1 - i)
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault()
        choose(selected)
      }
      if (e.code === 'Escape') choose(0)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      onClick={onCancel}
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0d061a]/75 text-[#faf6ee] backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="rang-panel w-[min(90vw,460px)] rounded-sm px-8 py-7 sm:px-9 sm:py-8"
      >
        <h2 id="confirm-title" className="m-0 font-display text-3xl font-semibold tracking-wide sm:text-4xl">
          {title}
        </h2>
        <p className="mt-3 font-serif text-lg text-[#d6b384] italic">{body}</p>
        <Menu
          row
          items={[{ label: 'Stay' }, { label: confirm, danger: true }]}
          selected={selected}
          onSelect={setSelected}
          onActivate={choose}
          className="mt-8"
        />
        <div className="mt-8 flex flex-wrap items-center gap-3 text-xs tracking-widest text-[#d6b384]/80 uppercase sm:gap-4">
          <span className="rang-keycap">&larr;&rarr;</span>
          <span>Choose</span>
          <span className="rang-keycap">Enter</span>
          <span>Select</span>
          <span className="rang-keycap">Esc</span>
          <span>Stay</span>
        </div>
      </div>
    </div>
  )
}
