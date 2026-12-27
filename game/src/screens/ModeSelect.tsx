import { useEffect } from 'react'
import { MAPS, mapsFor } from '../content/arenas/maps.ts'
import { MODE_IDS, type Mode } from '../modes/ids.ts'
import { MODES } from '../modes/modes.ts'
import { MODE_TRAITS } from '../modes/traits.ts'
import { RangEmblem } from './Menu.tsx'

interface ModeSelectProps {
  selectedMode: Mode
  onSelectMode: (mode: Mode) => void
  onBack: () => void
}

function modeStyle(id: Mode, index: number) {
  const list = mapsFor(id)
  const preview = MAPS[list[index % list.length]].image
  return MODE_TRAITS[id].teams
    ? { border: 'border-[#14b8a6]/45 hover:border-[#14b8a6]', badge: 'bg-[#14b8a6]/20 text-[#14b8a6] border-[#14b8a6]/40', preview }
    : { border: 'border-[#d9268a]/45 hover:border-[#d9268a]', badge: 'bg-[#d9268a]/20 text-[#f5b82e] border-[#d9268a]/40', preview }
}

export function ModeSelect({ selectedMode, onSelectMode, onBack }: ModeSelectProps) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onBack])

  return (
    <div className="fixed inset-0 overflow-y-auto bg-[#160b29] text-[#faf6ee] before:fixed before:inset-0 before:bg-radial before:from-[#21103d]/85 before:to-[#160b29] before:content-['']">
      <div className="relative mx-auto flex min-h-full max-w-6xl flex-col justify-center px-6 py-10 sm:px-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <RangEmblem className="h-9 w-9" />
            <div>
              <p className="text-xs font-bold tracking-[0.3em] text-[#f5b82e] uppercase">Select Contest</p>
              <h1 className="m-0 font-display text-4xl font-bold tracking-wider sm:text-5xl">Choose Game Mode</h1>
            </div>
          </div>
          <button
            onClick={onBack}
            className="rounded-sm border border-[#f5b82e]/35 bg-[#21103d]/85 px-4 py-2 text-xs font-bold tracking-[0.2em] text-[#faf6ee] uppercase transition-colors hover:border-[#f5b82e] hover:text-[#f5b82e]"
          >
            Back to Menu
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {MODE_IDS.map((id, index) => {
            const spec = MODES[id]
            const style = modeStyle(id, index)
            const isCurrent = id === selectedMode
            return (
              <div
                key={id}
                className={`rang-panel group flex flex-col overflow-hidden rounded-sm border-2 transition-all ${style.border} ${
                  isCurrent ? 'ring-2 ring-[#f5b82e]/60' : ''
                }`}
              >
                <div className="relative aspect-16/9 overflow-hidden bg-[#160b29]">
                  <img
                    src={style.preview}
                    alt={spec.label}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#160b29] via-[#160b29]/30 to-transparent" />
                  <div className="absolute bottom-4 left-5 flex flex-wrap gap-2">
                    {spec.tags.map((tag) => (
                      <span key={tag} className={`rounded-sm border px-2.5 py-0.5 text-[0.65rem] font-bold tracking-[0.18em] uppercase ${style.badge}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h2 className="font-display text-3xl font-semibold tracking-wide text-[#faf6ee]">{spec.label}</h2>
                  <p className="mt-2 flex-1 font-serif text-lg leading-relaxed text-[#d6b384] italic">{spec.blurb}</p>
                  <button
                    onClick={() => onSelectMode(id)}
                    className="mt-6 flex w-full items-center justify-center gap-3 rounded-sm border-2 border-[#f5b82e] bg-linear-to-r from-[#d9268a]/35 via-[#f58220]/25 to-[#21103d]/90 px-5 py-3 font-display text-sm font-bold tracking-[0.18em] text-[#faf6ee] uppercase shadow-[0_0_20px_rgba(217,38,138,0.28)] transition-all hover:border-[#faf6ee] hover:from-[#d9268a]/50 hover:via-[#f58220]/35"
                  >
                    Select {spec.label}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
