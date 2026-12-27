import { useEffect, useMemo, useState } from 'react'
import { startAnalytics } from '../analytics.ts'
import { MENU_BACKDROP } from '../runtime/loading.ts'
import { player, type Player } from '../net/session.ts'
import { Drawer } from './Drawer.tsx'
import { Menu, SacredEmblem } from './Menu.tsx'
import { LATEST_VERSION, PatchNotesPanel } from './PatchNotesPanel.tsx'
import { RestoreDefaults, SettingsPanel } from './SettingsPanel.tsx'

const REPO = 'https://github.com/purnajaswanth-dev/game'

const CORNER_BUTTON =
  'flex h-10 items-center rounded-sm border border-[#d4a84f]/30 bg-[#0e1526]/80 text-xs font-bold tracking-[0.15em] text-[#f4ebd9] backdrop-blur-md transition-colors hover:border-[#d4a84f]/70 hover:bg-[#141e36] hover:text-[#e8c26d] focus-visible:border-[#d4a84f]/70 focus-visible:text-[#e8c26d]'

interface MainMenuProps {
  onPlay: () => void
  onGarage: () => void
}

interface NavItem {
  label: string
  hint: string
  action?: () => void
}

type DrawerKind = 'settings' | 'patchnotes' | null

export function MainMenu({ onPlay, onGarage }: MainMenuProps) {
  const [drawer, setDrawer] = useState<DrawerKind>(null)

  const items: NavItem[] = useMemo(
    () => [
      { label: 'Enter Arena', hint: 'step into the sacred contest', action: onPlay },
      { label: 'Armoury', hint: 'attune your chariot and ordnance', action: onGarage },
      { label: 'Settings', hint: 'tune sight, sound, and bindings', action: () => setDrawer('settings') },
      { label: 'Depart', hint: 'return to the outer gates', action: () => location.assign('/') },
    ],
    [onPlay, onGarage],
  )

  const [selected, setSelected] = useState(0)

  useEffect(startAnalytics, [])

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
      if (e.key === 'ArrowDown') setSelected((i) => (i + 1) % items.length)
      if (e.key === 'ArrowUp') setSelected((i) => (i - 1 + items.length) % items.length)
      if (e.key === 'Enter') {
        e.preventDefault()
        items[selected].action?.()
      }
      if (e.code === 'KeyN') setDrawer('patchnotes')
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [items, selected, drawer])

  return (
    <div
      className="fixed inset-0 bg-[#080c17] bg-cover bg-center text-[#f4ebd9] before:absolute before:inset-0 before:bg-linear-to-r before:from-[#080c17]/95 before:via-[#0e1526]/70 before:to-[#080c17]/30 before:content-['']"
      style={{ backgroundImage: `url('${MENU_BACKDROP}')` }}
    >
      <div className="relative flex h-full max-w-xl flex-col justify-center gap-6 px-6 sm:px-0 sm:pl-[6vw]">
        <SacredEmblem className="h-9 w-9 text-[#d4a84f]" />

        <div>
          <p className="font-sans text-[0.7rem] font-bold tracking-[0.35em] text-[#d4a84f] uppercase">Celestial Festival</p>
          <h1 className="m-0 mt-1.5 font-display text-5xl font-semibold tracking-wider drop-shadow-[0_0_32px_rgba(212,168,79,0.35)] sm:text-7xl">
            Sacred Realms
          </h1>
          <div className="mt-3 flex items-center gap-4">
            <p className="font-serif text-xl text-[#e8c26d]/90 italic">The Divine Arena</p>
            <div className="h-px flex-1 bg-linear-to-r from-[#d4a84f]/80 to-transparent" />
          </div>
        </div>

        <Menu items={items} selected={selected} onSelect={setSelected} onActivate={(i) => items[i].action?.()} />
      </div>

      <div className="absolute bottom-8 left-[6vw] hidden items-center gap-4 font-sans text-xs tracking-widest text-[#c99c68]/80 uppercase sm:flex">
        <span className="sacred-keycap">&uarr;&darr;</span>
        <span>Choose</span>
        <span className="sacred-keycap">Enter</span>
        <span>Select</span>
      </div>

      {who && (
        <div className="absolute top-6 right-6 text-right sm:top-8 sm:right-[4vw]">
          {who === 'offline' ? (
            <p
              className="font-sans text-xs font-bold tracking-[0.15em] text-[#c99c68]/70 uppercase"
              title="Can't reach the game server. Practice works without it."
            >
              Offline
            </p>
          ) : (
            <>
              <p className="font-sans text-[0.65rem] font-bold tracking-[0.25em] text-[#c99c68]/80 uppercase">Champion</p>
              <a
                href={who.guest ? '/register' : '/account'}
                title={who.guest ? 'Guests are deleted after 3 days: create an account to keep your name' : 'Your account'}
                className="mt-1 block font-display text-lg text-[#f4ebd9] transition-colors hover:text-[#e8c26d]"
              >
                {who.name}
              </a>
              {who.guest && (
                <a href="/register" className="mt-1 block font-sans text-xs text-[#e8c26d] underline decoration-[#d4a84f]/50 underline-offset-4 hover:text-[#f4ebd9]">
                  Create an account
                </a>
              )}
            </>
          )}
        </div>
      )}

      <div className="absolute right-6 bottom-6 flex max-w-sm flex-col items-end gap-5 sm:right-[4vw] sm:bottom-8">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setDrawer('patchnotes')}
            aria-label={`Patch notes, v${LATEST_VERSION}`}
            title="Chronicles (N)"
            className={`gap-2.5 px-3.5 ${CORNER_BUTTON}`}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4 text-[#d4a84f]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 1.5h6l3 3v10h-9zM9.5 1.5v3h3M6 8h4M6 11h4" />
            </svg>
            v{LATEST_VERSION}
          </button>
          <a
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Source on GitHub (opens in a new tab)"
            title="Source on GitHub"
            className={`w-10 justify-center px-0 ${CORNER_BUTTON}`}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden="true">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
            </svg>
          </a>
        </div>
        <div className="hidden text-right font-serif text-[#f4ebd9]/85 italic sm:block">
          <p className="text-base">&ldquo;Under golden lamps, honour is forged in motion.&rdquo;</p>
          <p className="mt-1 font-sans text-[0.65rem] tracking-[0.25em] text-[#c99c68]/80 uppercase not-italic">Royal Edict of the Arena</p>
        </div>
      </div>

      {drawer === 'settings' && (
        <Drawer kicker="Sacred Realms" title="Settings" onClose={() => setDrawer(null)} footer={<RestoreDefaults />}>
          <SettingsPanel />
        </Drawer>
      )}
      {drawer === 'patchnotes' && (
        <Drawer kicker="Sacred Realms" title="Chronicles" onClose={() => setDrawer(null)}>
          <PatchNotesPanel />
        </Drawer>
      )}
    </div>
  )
}
