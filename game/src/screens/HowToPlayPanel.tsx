const SECTIONS = [
  {
    title: 'Movement & Driving',
    accent: 'text-[#f58220]',
    items: [
      ['W / S', 'Accelerate forward, brake, or reverse'],
      ['A / D', 'Steer left and right through courtyards'],
      ['Space', 'Handbrake for sharp festival drifts'],
      ['R', 'Recover chariot back onto the road'],
    ],
  },
  {
    title: 'Combat & Camera',
    accent: 'text-[#d9268a]',
    items: [
      ['Mouse', 'Aim turret and orbit chase camera'],
      ['Left Click', 'Fire equipped ordnance (capture pointer)'],
      ['Tab', 'Hold to view live match scoreboard'],
      ['Esc', 'Open match pause menu & settings'],
    ],
  },
  {
    title: 'Game Modes',
    accent: 'text-[#14b8a6]',
    items: [
      ['Team Deathmatch', 'Two crews clash in 10-minute battles; highest team score wins'],
      ['Free for All', 'Every chariot for itself; fight over rotating hot zones for bonus points'],
    ],
  },
  {
    title: 'Multiplayer Rooms',
    accent: 'text-[#f5b82e]',
    items: [
      ['Quick Play', 'Queue into public matchmaking across arenas'],
      ['Create / Join Room', 'Host a private or public hall and share the 6-character invite code'],
    ],
  },
] as const

export function HowToPlayPanel() {
  return (
    <div className="space-y-6">
      {SECTIONS.map((section) => (
        <div key={section.title} className="rounded-sm border border-[#f5b82e]/20 bg-[#160b29]/65 p-4">
          <h3 className={`text-xs font-bold tracking-[0.25em] uppercase ${section.accent}`}>{section.title}</h3>
          <dl className="mt-3 space-y-2.5">
            {section.items.map(([key, desc]) => (
              <div key={key} className="flex items-baseline justify-between gap-4 border-b border-[#faf6ee]/8 pb-2 last:border-b-0 last:pb-0">
                <dt className="shrink-0 font-sans text-xs font-bold tracking-wider text-[#f5b82e] uppercase">{key}</dt>
                <dd className="text-right font-serif text-base text-[#faf6ee]/85 italic">{desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
