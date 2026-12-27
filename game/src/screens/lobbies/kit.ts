import type { Mode } from '../../modes/ids.ts'
import { MODE_TRAITS } from '../../modes/traits.ts'
import type { LobbyView } from '../../net/lobbyProtocol.ts'

export const keycap = 'rang-keycap'
export const label = 'text-[0.65rem] font-bold tracking-[0.3em] text-[#d6b384] uppercase'
export const PRIMARY =
  'rounded-sm border-2 border-[#f5b82e] bg-linear-to-r from-[#d9268a]/35 via-[#f58220]/25 to-[#21103d]/90 px-5 py-2.5 text-sm font-bold tracking-[0.15em] whitespace-nowrap text-[#faf6ee] uppercase shadow-[0_0_20px_rgba(217,38,138,0.3)] hover:border-[#faf6ee] hover:from-[#d9268a]/45 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none'
export const SECONDARY =
  'rounded-sm border border-[#f5b82e]/30 bg-[#21103d]/85 px-4 py-2 text-xs font-bold tracking-[0.15em] whitespace-nowrap text-[#faf6ee] uppercase hover:border-[#14b8a6]/75 disabled:cursor-not-allowed disabled:opacity-50'
export const modeOf = (lobby: LobbyView) => lobby.mode as Mode
export const traitsOf = (lobby: LobbyView) => MODE_TRAITS[modeOf(lobby)]
