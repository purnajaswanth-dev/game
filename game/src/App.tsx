import { useEffect, useState } from 'react'
import { saveLoadout, savedLoadout } from './runtime/stored.ts'
import type { Loadout } from './sim/loadout.ts'
import { MAPS, type MapId } from './content/arenas/maps.ts'
import { MODES } from './modes/modes.ts'
import type { Mode } from './modes/ids.ts'
import type { Link } from './net/connection.ts'
import { currentCustom, leaveMatch, onCustom, openInvite, resumeLobby } from './net/lobbies.ts'
import { currentSearch, findMatch, onSearch, resumeSearch, takeSeat } from './net/matchmaking.ts'
import { INVITE, readCode } from './net/lobbyProtocol.ts'
import { GameCanvas } from './screens/GameCanvas.tsx'
import { Garage } from './screens/Garage.tsx'
import { Loading } from './screens/Loading.tsx'
import { MainMenu } from './screens/MainMenu.tsx'
import { MapSelect, type Pick } from './screens/MapSelect.tsx'
import { Matchmaking } from './screens/Matchmaking.tsx'
import { ModeSelect } from './screens/ModeSelect.tsx'

type Screen = 'loading' | 'menu' | 'mode-select' | 'garage' | 'map-select' | 'game'

function App() {
  const [screen, setScreen] = useState<Screen>('loading')
  const [loadout, setLoadout] = useState<Loadout>(savedLoadout)
  const [pick, setPick] = useState<Pick>({ mode: 'tdm', map: 'city', difficulty: 'normal', online: false })
  const [mapTab, setMapTab] = useState<'mode' | 'custom'>('mode')
  const [customAction, setCustomAction] = useState<'create' | 'join' | null>(null)
  const [seat, setSeat] = useState<Link | null>(null)
  const [run, setRun] = useState(0)

  function play(found: Link) {
    const { mode, map } = found.welcome
    setSeat(found)
    setPick((last) => ({
      ...last,
      online: true,
      mode: Object.hasOwn(MODES, mode) ? (mode as Mode) : last.mode,
      map: Object.hasOwn(MAPS, map) ? (map as MapId) : last.map,
    }))
    setRun((n) => n + 1)
    setScreen('game')
  }
  useEffect(
    () =>
      onSearch(() => {
        const found = takeSeat()
        if (found) play(found)
      }),
    [],
  )
  useEffect(() => {
    let playing: Link | null = null
    return onCustom(() => {
      const now = currentCustom()
      const found = now.phase === 'seated' ? now.link : null
      if (found === playing) return
      playing = found
      if (found) return play(found)
      if (now.phase === 'off') return
      setSeat(null)
      setMapTab('custom')
      setScreen('map-select')
    })
  }, [])

  function changeLoadout(next: Loadout) {
    setLoadout(next)
    saveLoadout(next)
  }

  let content
  if (screen === 'loading')
    content = (
      <Loading
        onDone={() => {
          resumeSearch(loadout)
          const url = new URL(location.href)
          const invite = readCode(url.searchParams.get('join') ?? '')
          if (url.searchParams.has('join')) {
            url.searchParams.delete('join')
            history.replaceState(null, '', url)
          }
          const joining = INVITE.test(invite) && currentSearch().phase === 'idle'
          if (joining) openInvite(loadout, invite)
          const inLobby = joining || resumeLobby(loadout)
          if (inLobby) setMapTab('custom')
          setScreen(inLobby ? 'map-select' : 'menu')
        }}
      />
    )
  else if (screen === 'mode-select')
    content = (
      <ModeSelect
        selectedMode={pick.mode}
        onSelectMode={(mode) => {
          setPick((last) => ({ ...last, mode }))
          setMapTab('mode')
          setCustomAction(null)
          setScreen('map-select')
        }}
        onBack={() => setScreen('menu')}
      />
    )
  else if (screen === 'garage') content = <Garage loadout={loadout} onLoadout={changeLoadout} onBack={() => setScreen('menu')} />
  else if (screen === 'map-select')
    content = (
      <MapSelect
        pick={pick}
        initialTab={mapTab}
        initialAction={customAction}
        loadout={loadout}
        onStart={(next) => {
          setPick(next)
          if (next.online) return void findMatch(next.mode, next.map, loadout)
          setRun((n) => n + 1)
          setScreen('game')
        }}
        onBack={() => setScreen('menu')}
      />
    )
  else if (screen === 'game')
    content = (
      <GameCanvas
        key={run}
        loadout={loadout}
        mode={pick.mode}
        map={pick.map}
        difficulty={pick.difficulty}
        link={seat}
        onExit={() => {
          if (seat?.welcome.lobby && currentCustom().phase === 'seated') return leaveMatch()
          seat?.close()
          setSeat(null)
          setScreen('garage')
        }}
      />
    )
  else
    content = (
      <MainMenu
        onPlay={() => setScreen('mode-select')}
        onQuickPlay={() => void findMatch(pick.mode, pick.map, loadout)}
        onCreateRoom={() => {
          setMapTab('custom')
          setCustomAction('create')
          setScreen('map-select')
        }}
        onJoinRoom={() => {
          setMapTab('custom')
          setCustomAction('join')
          setScreen('map-select')
        }}
        onGarage={() => setScreen('garage')}
      />
    )

  return (
    <>
      {content}
      {screen !== 'loading' && <Matchmaking arena={screen === 'map-select'} inGame={screen === 'game'} />}
    </>
  )
}

export default App
