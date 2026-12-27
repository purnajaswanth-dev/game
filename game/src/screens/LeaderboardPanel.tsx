import { RangEmblem } from './Menu.tsx'

export function LeaderboardPanel() {
  return (
    <div className="flex flex-col items-center rounded-sm border border-[#f5b82e]/25 bg-[#160b29]/70 px-6 py-10 text-center">
      <RangEmblem className="h-12 w-12 opacity-80" />
      <h3 className="mt-5 font-display text-2xl font-semibold text-[#faf6ee]">No Rankings Recorded Yet</h3>
      <p className="mt-3 max-w-sm font-serif text-base leading-relaxed text-[#d6b384] italic">
        Persistent global leaderboards and season match history are not connected in this server build. Your match results and fair-play tallies are shown at the end of each contest.
      </p>
      <div className="mt-6 grid w-full grid-cols-4 border-t border-[#f5b82e]/15 pt-4 text-[0.65rem] font-bold tracking-[0.2em] text-[#d6b384]/60 uppercase">
        <span>Rank</span>
        <span>Player</span>
        <span>Wins</span>
        <span>Score</span>
      </div>
      <p className="mt-4 text-xs tracking-widest text-[#14b8a6] uppercase">Play Online or Practice to compete</p>
    </div>
  )
}
