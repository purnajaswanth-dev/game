import type { Arena } from './arena.ts'
import { buildCity } from './city.ts'
import { buildDivineCity } from './divineCity.ts'
import { buildDocks } from './docks.ts'
import { buildMandapa } from './mandapa.ts'
import type { Mode } from '../../modes/ids.ts'

export type MapId = 'divineCity' | 'mandapa' | 'city' | 'docks'

interface MapInfo {
  name: string
  image: string
  arrival: string
  modes: Mode[]
  build: () => Arena
}

export const MAPS: Record<MapId, MapInfo> = {
  divineCity: {
    name: 'Divine City',
    image: `${import.meta.env.BASE_URL}maps/city.jpg`,
    arrival: 'Entering Festival Outskirts',
    modes: ['tdm', 'tri', 'ffa'],
    build: () => buildDivineCity(),
  },
  mandapa: {
    name: 'Surya Mandapa',
    image: `${import.meta.env.BASE_URL}maps/mandapa.jpg`,
    arrival: 'Entering Surya Mandapa',
    modes: ['tdm', 'tri', 'ffa'],
    build: () => buildMandapa(1),
  },
  city: {
    name: 'Rajpath Nagari',
    image: `${import.meta.env.BASE_URL}maps/city.jpg`,
    arrival: 'Entering Rajpath Nagari',
    modes: ['tdm', 'tri', 'ffa'],
    build: () => buildCity(7),
  },
  docks: {
    name: 'Sangam Ghat',
    image: `${import.meta.env.BASE_URL}maps/docks.jpg`,
    arrival: 'Entering Sangam Ghat',
    modes: ['tdm', 'tri', 'ffa'],
    build: () => buildDocks(3),
  },
}

export const mapsFor = (mode: Mode) => (Object.keys(MAPS) as MapId[]).filter((id) => MAPS[id].modes.includes(mode))
