import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { runTasks, STARTUP, type Progress, type Task } from '../runtime/loading.ts'
import { ActionButton, SacredEmblem } from './Menu.tsx'

interface LoadingProps {
  onDone: () => void
}

export function Loading({ onDone }: LoadingProps) {
  const [progress, setProgress] = useState<Progress>({ done: 0, total: STARTUP.length, label: STARTUP[0].label })
  const [failed, setFailed] = useState<Task | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    let at = 0
    runTasks(
      STARTUP,
      (next) => {
        at = next.done
        if (live) flushSync(() => setProgress(next))
      },
      () => !live,
    ).then(
      (finished) => {
        if (live && finished) onDone()
      },
      (error: unknown) => {
        console.error(`Startup failed at "${STARTUP[at].label}":`, error)
        if (live) setFailed(STARTUP[at])
      },
    )
    return () => {
      live = false
    }
  }, [attempt, onDone])

  useEffect(() => {
    if (!failed) return
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Enter') return
      e.preventDefault()
      setFailed(null)
      setAttempt((n) => n + 1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [failed])

  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center gap-8 bg-[#080c17] bg-cover bg-center px-6 text-[#f4ebd9] before:absolute before:inset-0 before:bg-radial before:from-[#0e1526]/65 before:to-[#080c17]/92 before:content-['']"
      style={{ backgroundImage: `url('${import.meta.env.BASE_URL}bg/loading.jpg')` }}
    >
      <SacredEmblem className="relative h-10 w-10 text-[#d4a84f]" />

      <div className="relative text-center">
        <h1 className="m-0 font-display text-5xl font-semibold tracking-wider drop-shadow-[0_0_36px_rgba(212,168,79,0.4)] sm:text-7xl">
          Sacred Realms
        </h1>
        <p className="mt-3 font-serif text-xl tracking-wide text-[#e8c26d]/90 italic">The Divine Arena</p>
      </div>

      <div className="relative w-[78vw] max-w-105">
        <div
          role="progressbar"
          aria-label="Loading"
          aria-valuemin={0}
          aria-valuemax={progress.total}
          aria-valuenow={progress.done}
          aria-valuetext={progress.label}
          className="h-0.5 overflow-hidden bg-[#d4a84f]/20"
        >
          <div
            className="h-full bg-linear-to-r from-[#d97724] via-[#d4a84f] to-[#e8c26d] shadow-[0_0_12px_rgba(232,194,109,0.85)] transition-[width] duration-150 ease-linear"
            style={{ width: `${(progress.done / progress.total) * 100}%` }}
          />
        </div>
        {failed ? (
          <div role="alert" className="mt-4 text-center">
            <p className="font-sans text-xs font-bold tracking-[0.3em] text-red-400 uppercase">{failed.label} failed</p>
            {failed.hint && <p className="mt-2 font-serif text-base text-[#c99c68] italic">{failed.hint}</p>}
            <ActionButton
              primary
              title="Retry"
              line="Try starting again"
              onClick={() => {
                setFailed(null)
                setAttempt((n) => n + 1)
              }}
              className="mt-6 w-full"
            />
          </div>
        ) : (
          <p className="mt-4 text-center font-sans text-xs tracking-[0.3em] text-[#c99c68] uppercase">{progress.label}</p>
        )}
      </div>
    </div>
  )
}
