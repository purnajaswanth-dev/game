import type { Arena } from './arena.ts'
import { buildCity } from './city.ts'
import { buildDocks } from './docks.ts'
import { buildMandapa } from './mandapa.ts'
import type { Mode } from '../../modes/ids.ts'

// Every arena, what the map select shows of it and which modes it hosts.
export type MapId = 'mandapa' | 'city' | 'docks'

interface MapInfo {
  name: string
  image: string // preview card, under public/
  arrival: string // loading-screen line
  modes: Mode[]
  build: () => Arena
}

export const MAPS: Record<MapId, MapInfo> = {
  mandapa: {
    name: 'Surya Mandapa',
    image: `${import.meta.env.BASE_URL}maps/mandapa.jpg`,
    arrival: 'Entering Surya Mandapa',
    modes: ['tdm', 'ffa'],
    build: () => buildMandapa(1),
  },
  city: {
    name: 'Rajpath Nagari',
    image: `${import.meta.env.BASE_URL}maps/city.jpg`,
    arrival: 'Entering Rajpath Nagari',
    modes: ['tdm', 'ffa'],
    build: () => buildCity(7),
  },
  docks: {
    name: 'Sangam Ghat',
    image: `${import.meta.env.BASE_URL}maps/docks.jpg`,
    arrival: 'Entering Sangam Ghat',
    modes: ['tdm', 'ffa'],
    build: () => buildDocks(3),
  },
}

export const mapsFor = (mode: Mode) => (Object.keys(MAPS) as MapId[]).filter((id) => MAPS[id].modes.includes(mode))
