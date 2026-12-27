import { useEffect, useRef, useState } from 'react'
import { pelletsOf, sustainedDps, WEAPONS, type WeaponId, type WeaponKind, type WeaponSpec } from '../content/weapons/weapons.ts'
import { MENU_BACKDROP } from '../runtime/loading.ts'
import type { Loadout } from '../sim/loadout.ts'
import { createTurntable } from '../view/turntable.ts'
import { drivePerformance } from '../sim/drive.ts'
import { VEHICLES, type VehicleId, type VehicleSpec } from '../content/vehicles/vehicles.ts'
import { Menu, Pager } from './Menu.tsx'

// An editor only: the player picks a vehicle and a gun, each kept as it
// changes (runtime/stored.ts); Back returns to the main menu, whose Play
// takes the loadout to the arena screen.
interface GarageProps {
  loadout: Loadout
  onLoadout: (loadout: Loadout) => void
  onBack: () => void
}

interface NavItem {
  label: string
  hint: string
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Chariot', hint: 'your battle steed' },
  { label: 'Ordnance', hint: 'arm your turret' },
  { label: 'Back', hint: 'return to menu' },
]

type Spec = [label: string, value: string]

// Worked out from the tuning the simulation runs on, so every figure is what
// the car does in the arena. Turning circle: outer front wheel at full lock;
// a ram's blow: flat out into a car standing still.
function vehicleSpecs({ handling, chassis, armour, ram }: VehicleSpec): Spec[] {
  const drive = drivePerformance(handling)
  const [, halfTrack, halfWheelbase] = chassis.wheels[0]
  return [
    ['Top speed', `${Math.round(drive.topSpeed * 3.6)} km/h`],
    ['0–80 km/h', `${drive.zeroTo80.toFixed(1)} s`],
    ['Power', `${Math.round(drive.power / 745.7)} hp`],
    ['Weight', `${handling.mass.toLocaleString('en')} kg`],
    ['Turning circle', `${(2 * ((2 * halfWheelbase) / Math.sin(handling.steerLock) + halfTrack)).toFixed(1)} m`],
    ['Armour', `${armour} HP`],
    ...(ram ? [['Ram', `${Math.round(ram.damage * drive.topSpeed)} HP flat out`] satisfies Spec] : []),
  ]
}
const WEAPON_IDS = Object.keys(WEAPONS) as WeaponId[]
const VEHICLE_IDS = Object.keys(VEHICLES) as VehicleId[]
const FLEET = VEHICLE_IDS.length > 1 // a vehicle pager once there's a choice

// The id `step` places on from `at` in a registry's ids, round past either end.
const turn = <K extends string>(ids: K[], at: K, step: number) => ids[(ids.indexOf(at) + step + ids.length) % ids.length]

// By how the weapon fires: what a round is called (one, many), and the rows only that kind has.
const ROUND: Record<WeaponKind, [string, string]> = {
  gun: ['round', 'rounds'],
  rocket: ['rocket', 'rockets'],
  beam: ['pulse', 'pulses'],
  missile: ['missile', 'missiles'],
  mine: ['mine', 'mines'],
}
function kindSpecs(w: WeaponSpec): Spec[] {
  switch (w.kind) {
    case 'gun':
      return pelletsOf(w) > 1 ? [['Pellets', `${pelletsOf(w)} a shot`]] : []
    case 'rocket':
      return [
        ['Rocket speed', `${w.rocket.speed} m/s`],
        ['Blast radius', `${w.rocket.blast} m`],
      ]
    case 'beam':
      return [
        ['Overheats after', `${(w.magazine / w.fireRate).toFixed(1)} s of fire`],
        ['Cools in', `${w.reloadTime.toFixed(1)} s`],
      ]
    case 'missile':
      return [
        ['Missile speed', `${w.missile.speed} m/s`],
        ['Blast radius', `${w.missile.blast} m`],
        ['Turns', `${Math.round((w.missile.turn * 180) / Math.PI)}° a second`],
        ['Lock', `${w.missile.lock.toFixed(1)} s on target`],
      ]
    case 'mine':
      return [
        ['Blast radius', `${w.mine.blast} m`],
        ['Goes off within', `${w.mine.trigger} m`],
        ['Arms after', `${w.mine.arm.toFixed(1)} s`],
        ['Lies for', `${w.mine.life} s`],
        ['Down at once', `${w.mine.down}`],
      ]
  }
}

// What a weapon deals: a beam's by the second it's on a target, the rest's by the round and how they come.
const delivery = (w: WeaponSpec): Spec[] =>
  w.kind === 'beam'
    ? [['Damage', `${Math.round(w.damage * w.fireRate)} a second`]]
    : [
        ['Damage', `${w.damage} per ${pelletsOf(w) > 1 ? 'pellet' : ROUND[w.kind][0]}`],
        ['Rate of fire', `${Math.round(w.fireRate * 60)} rpm`],
        ['Magazine', `${w.magazine} ${ROUND[w.kind][1]}`],
        ['Reload', `${w.reloadTime.toFixed(1)} s`],
      ]

// A mine goes nowhere: it has no range.
const weaponSpecs = (w: WeaponSpec): Spec[] => [
  ...delivery(w),
  ...(w.kind === 'mine' ? [] : [['Range', `${w.range} m`] satisfies Spec]),
  ...kindSpecs(w),
  ['Firepower', `${Math.round(sustainedDps(w))} dmg/s`], // over whole magazines, reloads included
]

function SpecSheet({ specs }: { specs: Spec[] }) {
  return (
    <dl className="mt-5 flex flex-col text-left">
      {specs.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between border-b border-[#d4a84f]/15 py-1.5">
          <dt className="text-xs tracking-[0.15em] text-[#c99c68] uppercase">{label}</dt>
          <dd className="text-sm font-semibold text-[#f4ebd9] tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

// The car on its turntable (view/turntable.ts), mounted once and rebuilt when the loadout changes it.
function Turntable({ loadout }: { loadout: Loadout }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const stage = useRef<ReturnType<typeof createTurntable>>(null)
  useEffect(() => {
    const turntable = createTurntable(containerRef.current!)
    stage.current = turntable
    return () => {
      stage.current = null
      turntable.dispose()
    }
  }, [])
  useEffect(() => stage.current?.show(loadout.vehicle, WEAPONS[loadout.weapon].turret), [loadout])
  return <div ref={containerRef} className="fixed inset-0" />
}

export function Garage({ loadout, onLoadout, onBack }: GarageProps) {
  const [selected, setSelected] = useState(0)
  const showLoadout = NAV_ITEMS[selected].label === 'Ordnance'
  const vehicle = VEHICLES[loadout.vehicle]
  const weapon = WEAPONS[loadout.weapon]
  const place = WEAPON_IDS.indexOf(loadout.weapon)
  const cycle = (step: number) => onLoadout({ ...loadout, weapon: turn(WEAPON_IDS, loadout.weapon, step) })
  const swap = (step: number) => onLoadout({ ...loadout, vehicle: turn(VEHICLE_IDS, loadout.vehicle, step) })
  const pages = showLoadout ? cycle : FLEET && NAV_ITEMS[selected].label === 'Chariot' ? swap : undefined

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowDown') setSelected((i) => (i + 1) % NAV_ITEMS.length)
      if (e.key === 'ArrowUp') setSelected((i) => (i - 1 + NAV_ITEMS.length) % NAV_ITEMS.length)
      if (e.key === 'ArrowLeft') pages?.(-1)
      if (e.key === 'ArrowRight') pages?.(1)
      if (e.key === 'Enter') {
        e.preventDefault()
        if (NAV_ITEMS[selected].label === 'Back') onBack()
      }
      if (e.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  return (
    <div
      className="fixed inset-0 bg-[#080c17] bg-cover bg-center text-[#f4ebd9] before:absolute before:inset-0 before:bg-radial before:from-transparent before:to-[#080c17]/75 before:content-['']"
      style={{ backgroundImage: `url('${MENU_BACKDROP}')` }}
    >
      <Turntable loadout={loadout} />

      <div className="pointer-events-none absolute top-6 left-6 sm:top-8 sm:left-[6vw]">
        <p className="font-sans text-[0.65rem] font-bold tracking-[0.3em] text-[#d4a84f] uppercase">Sacred Realms</p>
        <h1 className="m-0 font-display text-4xl font-semibold tracking-wider sm:text-6xl">Armoury</h1>
        <p className="mt-1 font-serif text-lg text-[#e8c26d]/90 italic">Chariot &amp; Ordnance</p>
      </div>

      <Menu
        items={NAV_ITEMS}
        selected={selected}
        onSelect={setSelected}
        onActivate={(i) => (NAV_ITEMS[i].label === 'Back' ? onBack() : setSelected(i))}
        className="absolute top-32 left-6 sm:top-44 sm:left-[6vw]"
      />

      {showLoadout ? (
        <div className="sacred-panel pointer-events-none absolute top-6 right-6 w-[min(86vw,340px)] rounded-sm p-5 text-right sm:top-8 sm:right-[4vw] sm:w-84">
          <h2 className="m-0 font-display text-3xl font-semibold sm:text-4xl">Ordnance</h2>
          <p className="mt-1 text-xs tracking-[0.2em] text-[#c99c68] uppercase">
            Turret · {place + 1} / {WEAPON_IDS.length}
          </p>
          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="font-display text-xl text-[#e8c26d] sm:text-2xl">{weapon.name}</span>
            <span className="pointer-events-auto">
              <Pager what="weapon" onStep={cycle} />
            </span>
          </div>
          <SpecSheet specs={weaponSpecs(weapon)} />
          <p className="mt-5 text-right font-serif text-base text-[#f4ebd9]/80 italic">{weapon.blurb}</p>
        </div>
      ) : (
        <div className="sacred-panel pointer-events-none absolute top-6 right-6 w-[min(86vw,340px)] rounded-sm p-5 text-right sm:top-8 sm:right-[4vw] sm:w-84">
          <h2 className="m-0 font-display text-3xl font-semibold text-[#e8c26d] sm:text-4xl">{vehicle.name}</h2>
          <p className="mt-1 text-xs tracking-[0.2em] text-[#c99c68] uppercase">
            {vehicle.kind}
            {FLEET && ` · ${VEHICLE_IDS.indexOf(loadout.vehicle) + 1} / ${VEHICLE_IDS.length}`}
          </p>
          {FLEET && (
            <div className="pointer-events-auto mt-4 flex justify-end">
              <Pager what="vehicle" onStep={swap} />
            </div>
          )}
          <SpecSheet specs={vehicleSpecs(vehicle)} />
          <p className="mt-5 text-right font-serif text-base text-[#f4ebd9]/80 italic">{vehicle.blurb}</p>
        </div>
      )}

      <div className="absolute bottom-8 left-[6vw] hidden items-center gap-4 font-sans text-xs tracking-widest text-[#c99c68]/80 uppercase sm:flex">
        <span className="sacred-keycap">&uarr;&darr;</span>
        <span>Choose</span>
        {pages && (
          <>
            <span className="sacred-keycap">&larr;&rarr;</span>
            <span>{showLoadout ? 'Weapon' : 'Chariot'}</span>
          </>
        )}
        <span className="sacred-keycap">Esc</span>
        <span>Back</span>
      </div>
    </div>
  )
}
