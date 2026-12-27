import type { Mode } from '../../modes/ids.ts'
import { MODE_TRAITS } from '../../modes/traits.ts'
import type { LobbyView } from '../../net/lobbyProtocol.ts'

export const keycap = 'sacred-keycap'
export const label = 'text-[0.65rem] font-bold tracking-[0.3em] text-[#c99c68] uppercase'
export const PRIMARY =
  'rounded-sm border-2 border-[#d4a84f] bg-linear-to-r from-[#d97724]/25 to-[#d4a84f]/15 px-5 py-2.5 text-sm font-bold tracking-[0.15em] whitespace-nowrap text-[#f4ebd9] uppercase shadow-[0_0_18px_rgba(212,168,79,0.3)] hover:border-[#e8c26d] hover:from-[#d97724]/35 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none'
export const SECONDARY =
  'rounded-sm border border-[#d4a84f]/30 bg-[#0e1526]/80 px-4 py-2 text-xs font-bold tracking-[0.15em] whitespace-nowrap text-[#f4ebd9] uppercase hover:border-[#d4a84f]/65 disabled:cursor-not-allowed disabled:opacity-50'
export const modeOf = (lobby: LobbyView) => lobby.mode as Mode
export const traitsOf = (lobby: LobbyView) => MODE_TRAITS[modeOf(lobby)]
