import { useEffect, useMemo, useRef, useState } from 'react'
import { startAnalytics } from '../analytics.ts'
import { warmGameServer } from '../net/connection.ts'
import { player, type Player } from '../net/session.ts'
import { setMusicTrack } from '../view/audio.ts'
import { createMenuBackdrop } from '../view/menuBackdrop.ts'
import { Drawer } from './Drawer.tsx'
import { HowToPlayPanel } from './HowToPlayPanel.tsx'
import { LeaderboardPanel } from './LeaderboardPanel.tsx'
import { Menu, RangEmblem } from './Menu.tsx'
import { LATEST_VERSION, PatchNotesPanel } from './PatchNotesPanel.tsx'
import { RestoreDefaults, SettingsPanel } from './SettingsPanel.tsx'

interface MainMenuProps {
  onPlay: () => void
  onQuickPlay: () => void
  onCreateRoom: () => void
  onJoinRoom: () => void
  onGarage: () => void
}

interface NavItem {
  label: string
  hint: string
  action: () => void
}

type DrawerKind = 'leaderboard' | 'howtoplay' | 'settings' | 'patchnotes' | null

const CORNER_BUTTON =
  'flex h-10 items-center rounded-sm border border-[#C99A45]/40 bg-[#252A32]/85 text-xs font-bold tracking-[0.15em] text-[#FFF1D8] backdrop-blur-md transition-colors hover:border-[#F2A83B] hover:text-[#F2A83B]'

export function MainMenu({ onPlay, onQuickPlay, onCreateRoom, onJoinRoom, onGarage }: MainMenuProps) {
  const backdropRef = useRef<HTMLDivElement>(null)
  const [drawer, setDrawer] = useState<DrawerKind>(null)

  useEffect(() => {
    const el = backdropRef.current
    if (!el) return
    const backdrop = createMenuBackdrop(el)
    return () => backdrop.dispose()
  }, [])

  const items: NavItem[] = useMemo(
    () => [
      { label: 'Play', hint: 'choose a mode and enter the arena', action: onPlay },
      { label: 'Quick Play', hint: 'find an online match right away', action: onQuickPlay },
      { label: 'Create Room', hint: 'host a public or private hall', action: onCreateRoom },
      { label: 'Join Room', hint: 'enter with a room code', action: onJoinRoom },
      { label: 'Garage', hint: 'choose your chariot and weapon', action: onGarage },
      { label: 'Leaderboard', hint: 'rankings and contest records', action: () => setDrawer('leaderboard') },
      { label: 'How to Play', hint: 'controls, modes, and rooms', action: () => setDrawer('howtoplay') },
      { label: 'Settings', hint: 'audio, graphics, and camera', action: () => setDrawer('settings') },
      { label: 'Return', hint: 'back to home page', action: () => location.assign('/') },
    ],
    [onPlay, onQuickPlay, onCreateRoom, onJoinRoom, onGarage],
  )

  const [selected, setSelected] = useState(0)

  useEffect(() => {
    const unlock = () => setMusicTrack('menu')
    setMusicTrack('menu')
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])

  useEffect(startAnalytics, [])
  useEffect(warmGameServer, [])

  const [who, setWho] = useState<Player | 'offline'>()
  useEffect(() => {
    let live = true
    player().then(
      (p) => live && setWho(p),
      () => live && setWho('offline'),
    )
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (drawer) return
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelected((i) => (i + 1) % items.length)
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelected((i) => (i - 1 + items.length) % items.length)
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        items[selected].action()
      }
      if (e.code === 'KeyN') setDrawer('patchnotes')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [items, selected, drawer])

  return (
    <div className="fixed inset-0 overflow-y-auto bg-[#252A32] text-[#FFF1D8]">
      {/* Live 3D daytime festival courtyard backdrop */}
      <div ref={backdropRef} className="fixed inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-linear-to-r from-[#1B1F26]/92 via-[#252A32]/68 to-transparent"
      />

      <div className="relative flex min-h-full max-w-2xl flex-col justify-between px-6 py-8 sm:px-0 sm:py-10 sm:pl-[6vw]">
        {/* Upper-left RANG logo + tagline */}
        <div className="flex items-start gap-4">
          <RangEmblem className="mt-1 h-11 w-11 shrink-0" />
          <div>
            <h1 className="m-0 font-display text-5xl font-bold tracking-[0.22em] text-[#FFF1D8] drop-shadow-[0_4px_24px_rgba(232,62,140,0.45)] sm:text-7xl">
              RANG
            </h1>
            <p className="mt-1 text-xs font-extrabold tracking-[0.3em] text-[#F2A83B] uppercase">
              Own the colours. Rule the arena.
            </p>
            <div className="mt-2.5 h-0.5 w-52 bg-linear-to-r from-[#E83E8C] via-[#F2A83B] to-[#20B9B2]" />
          </div>
        </div>

        {/* Primary Play CTA + vertical navigation */}
        <div className="my-6 flex flex-col gap-5">
          <button
            onClick={onPlay}
            className="flex w-fit items-center gap-4 rounded-sm border-2 border-[#C99A45] bg-linear-to-r from-[#E83E8C] via-[#F2A83B] to-[#E83E8C] px-8 py-3.5 font-display text-lg font-bold tracking-[0.22em] text-[#FFF1D8] uppercase shadow-[0_0_28px_rgba(232,62,140,0.42)] transition-transform hover:scale-[1.02] hover:border-[#FFF1D8] active:scale-[0.99]"
          >
            <span>Play</span>
            <svg viewBox="0 0 16 16" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m6 3 5 5-5 5" />
            </svg>
          </button>

          <Menu items={items} selected={selected} onSelect={setSelected} onActivate={(i) => items[i].action()} />
        </div>

        <div className="hidden items-center gap-4 font-sans text-xs tracking-widest text-[#F7EBDD]/80 uppercase sm:flex">
          <span className="rang-keycap">&uarr;&darr;</span>
          <span>Choose</span>
          <span className="rang-keycap">Enter</span>
          <span>Select</span>
        </div>
      </div>

      {/* Top-right account status */}
      {who && (
        <div className="fixed top-6 right-6 text-right sm:top-8 sm:right-[4vw]">
          {who === 'offline' ? (
            <p className="font-sans text-xs font-bold tracking-[0.15em] text-[#d6b384]/70 uppercase" title="Server offline — Practice works locally">
              Offline Mode
            </p>
          ) : (
            <>
              <p className="font-sans text-[0.65rem] font-bold tracking-[0.25em] text-[#14b8a6] uppercase">Champion</p>
              <a
                href={who.guest ? '/register' : '/account'}
                title={who.guest ? 'Guests are deleted after 3 days: create an account to keep your name' : 'Your account'}
                className="mt-0.5 block font-display text-lg text-[#faf6ee] hover:text-[#f5b82e]"
              >
                {who.name}
              </a>
            </>
          )}
        </div>
      )}

      {/* Bottom-right patch notes */}
      <div className="fixed right-6 bottom-6 hidden items-center gap-2 sm:right-[4vw] sm:bottom-8 sm:flex">
        <button
          onClick={() => setDrawer('patchnotes')}
          aria-label={`Patch notes, v${LATEST_VERSION}`}
          title="Patch notes (N)"
          className={`gap-2 px-3.5 ${CORNER_BUTTON}`}
        >
          <svg viewBox="0 0 16 16" className="h-4 w-4 text-[#f5b82e]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3M6 8h4M6 11h4" />
          </svg>
          v{LATEST_VERSION}
        </button>
      </div>

      {drawer === 'leaderboard' && (
        <Drawer kicker="RANG" title="Leaderboard" onClose={() => setDrawer(null)}>
          <LeaderboardPanel />
        </Drawer>
      )}
      {drawer === 'howtoplay' && (
        <Drawer kicker="RANG" title="How to Play" onClose={() => setDrawer(null)}>
          <HowToPlayPanel />
        </Drawer>
      )}
      {drawer === 'settings' && (
        <Drawer kicker="RANG" title="Settings" onClose={() => setDrawer(null)} footer={<RestoreDefaults />}>
          <SettingsPanel />
        </Drawer>
      )}
      {drawer === 'patchnotes' && (
        <Drawer kicker="RANG" title="Release Notes" onClose={() => setDrawer(null)}>
          <PatchNotesPanel />
        </Drawer>
      )}
    </div>
  )
}
