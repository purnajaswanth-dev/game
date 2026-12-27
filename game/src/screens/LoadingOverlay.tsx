import { MAPS, type MapId } from '../content/arenas/maps.ts'
import type { Progress } from '../runtime/loading.ts'
import { ActionButton, RangEmblem } from './Menu.tsx'

interface LoadingOverlayProps {
  online: boolean
  map: MapId
  people: number
  progress: Progress
  failed: string | null
  back: string
  onRetry: () => void
  onExit: () => void
}

export function LoadingOverlay({ online, map, people, progress, failed, back, onRetry, onExit }: LoadingOverlayProps) {
  return (
    <div className="fixed inset-0 z-10 flex flex-col items-center justify-center gap-5 bg-[#160b29] text-[#faf6ee]">
      <RangEmblem className="h-9 w-9" />
      <p className="font-serif text-3xl text-[#f5b82e] italic">{online ? 'Entering the contest' : MAPS[map].arrival}</p>
      {online && (
        <p className="-mt-3 text-xs font-bold tracking-[0.3em] text-[#d6b384] uppercase">{`${MAPS[map].name} · ${people} ${people === 1 ? 'player' : 'players'}`}</p>
      )}
      <div
        role="progressbar"
        aria-label="Loading the match"
        aria-valuemin={0}
        aria-valuemax={progress.total}
        aria-valuenow={progress.done}
        aria-valuetext={progress.label}
        className="h-1 w-56 overflow-hidden rounded-full bg-[#faf6ee]/15"
      >
        <div
          className="h-full bg-linear-to-r from-[#d9268a] via-[#f58220] to-[#14b8a6] shadow-[0_0_12px_rgba(245,184,46,0.85)] transition-[width] duration-150 ease-linear"
          style={{ width: `${(progress.done / progress.total) * 100}%` }}
        />
      </div>
      {failed !== null ? (
        <div role="alert" className="flex w-[min(90vw,420px)] flex-col items-center text-center">
          <p className="text-xs font-bold tracking-[0.3em] text-pink-400 uppercase">{progress.label} failed</p>
          <p className="mt-2 font-serif text-base text-[#d6b384] italic">{failed || "The contest couldn't begin. The details are in the browser console."}</p>
          {!online && <ActionButton primary title="Retry" line="Try starting again" onClick={onRetry} className="mt-6 w-full" />}
          <ActionButton primary={online} title={back} line="Leave this match" onClick={onExit} className={online ? 'mt-6 w-full' : 'mt-3 w-full'} />
        </div>
      ) : (
        <p className="text-xs tracking-[0.3em] text-[#d6b384] uppercase">{progress.label}</p>
      )}
    </div>
  )
}
