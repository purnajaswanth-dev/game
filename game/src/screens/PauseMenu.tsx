import { useEffect, useState } from 'react'
import { playSound } from '../view/audio.ts'
import { Menu } from './Menu.tsx'

interface PauseMenuProps {
  online: boolean
  arena: string
  lobby: boolean
  inactive: boolean
  onResume: () => void
  onSettings: () => void
  onLeave: () => void
}

export function PauseMenu({ online, arena, lobby, inactive, onResume, onSettings, onLeave }: PauseMenuProps) {
  return online ? (
    <MatchMenu
      kicker={`${arena} · Online`}
      title="Match menu"
      line="The contest continues behind the veil"
      escape="Back"
      inactive={inactive}
      options={[
        { label: 'Back to the match', action: onResume },
        { label: 'Settings', action: onSettings },
        { label: lobby ? 'Back to lobby' : 'Leave match', action: onLeave },
      ]}
    />
  ) : (
    <MatchMenu
      kicker={arena}
      title="Paused"
      escape="Resume"
      inactive={inactive}
      options={[
        { label: 'Resume', action: onResume },
        { label: 'Settings', action: onSettings },
        { label: 'Exit to armoury', action: onLeave },
      ]}
    />
  )
}

interface MatchMenuProps {
  kicker: string
  title: string
  line?: string
  escape?: string
  inactive?: boolean
  options: Array<{ label: string; action: () => void }>
}

function MatchMenu({ kicker, title, line, escape, inactive, options }: MatchMenuProps) {
  const [selected, setSelected] = useState(0)
  const choose = (i: number) => {
    playSound('ui')
    options[i].action()
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.repeat || inactive) return
      if (e.code === 'ArrowDown' || e.code === 'KeyS') setSelected((i) => (i + 1) % options.length)
      if (e.code === 'ArrowUp' || e.code === 'KeyW') setSelected((i) => (i - 1 + options.length) % options.length)
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault()
        choose(selected)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <div className="fixed inset-0 z-10 flex items-center bg-linear-to-r from-[#080c17]/90 via-[#080c17]/65 to-[#080c17]/20 pl-[8vw] text-[#f4ebd9] backdrop-blur-[2px]">
      <div>
        <p className="text-xs font-bold tracking-[0.3em] text-[#d4a84f] uppercase">{kicker}</p>
        <h2 className="m-0 mt-2 font-display text-5xl font-semibold tracking-[0.04em] sm:text-6xl">{title}</h2>
        {line && <p className="mt-2 font-serif text-xl text-[#c99c68] italic">{line}</p>}
        <Menu items={options} selected={selected} onSelect={setSelected} onActivate={choose} className="mt-9" />
        <div className="mt-10 hidden flex-wrap items-center gap-4 text-xs tracking-widest text-[#c99c68]/80 uppercase sm:flex">
          <span className="sacred-keycap">&uarr;&darr;</span>
          <span>Choose</span>
          <span className="sacred-keycap">Enter</span>
          <span>Select</span>
          {escape && (
            <>
              <span className="sacred-keycap">Esc</span>
              <span>{escape}</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
