# Sacred Realms — The Divine Arena: Visual Transformation

## Overview
Complete visual transformation of the browser-based 3D multiplayer vehicle-combat game into **Sacred Realms — The Divine Arena**, an ancient Indian mythological kingdom set during a grand celestial festival at twilight, while preserving 100% of gameplay, Rapier physics, authoritative multiplayer networking, and simulation determinism.

## Files Changed

### Theme, Typography & Website (`game/` & `www/`)
- `game/index.html`, `game/src/index.css`: Updated page metadata, loaded **Cinzel** + **Cormorant Garamond** + **Manrope**, and defined the Sacred Realms palette (`#080c17` midnight blue, `#0e1526` sanctum panel, `#d4a84f` antique gold, `#f4ebd9` warm ivory, `#d97724` muted saffron, `#c23b2b` vermilion) and `.sacred-panel` / `.sacred-keycap` utilities.
- `www/src/styles/global.css`, `www/src/styles/utilities.css`, `www/src/styles/guide.css`, `www/src/components/head/Head.astro`: Unified website styling, typography, and gold/midnight-blue action buttons.
- `www/src/lib/site.ts`, `www/src/pages/index.astro`, `www/src/components/site/SiteHeader.astro`, `www/src/components/site/SiteFooter.astro`, `www/src/components/home/Backdrop.astro`: Redesigned landing page, header emblem, and atmospheric gradients.

### Game Screens & HUD (`game/src/screens/`, `game/src/hud/`)
- `Menu.tsx`, `Drawer.tsx`, `Confirm.tsx`, `Notice.tsx`, `Loading.tsx`, `LoadingOverlay.tsx`, `MainMenu.tsx`, `Garage.tsx`, `MapSelect.tsx`, `Matchmaking.tsx`, `PauseMenu.tsx`, `ExitConfirm.tsx`, `ResultsFrame.tsx`, `SettingsPanel.tsx`, `lobbies/kit.ts`: Redesigned all menus, drawers, dialogs, armoury/garage, arena selector, matchmaking overlays, and victory/defeat screens with consistent temple-border framing, hover/focus/disabled states, custom SVG lotus/mandala emblem (`SacredEmblem`), and responsive mobile-friendly layouts.
- `hud/Hud.tsx`, `hud/Chat.tsx`: Redesigned speedometer gauge, minimap bezel, compass, crosshair, and match chat in antique gold, midnight blue, and warm ivory while keeping all `data-hud` bindings intact.

### 3D Sky, Lighting & Materials (`game/src/render/`)
- `render/environment.ts`: Transformed sky shader into a celestial twilight with midnight-indigo zenith, golden-saffron sunset horizon, distant mountain/temple-shikhara silhouettes, warm golden sunlight (`#ffc278`), and twilight hemisphere fill.
- `render/materials/library.ts`, `render/materials/facade.ts`, `render/materials/canvasTextures.ts`: Transformed material library to lacquered bronze/enamel liveries (`hazard`, `crimson`, `cobalt`), carved Agra/Jaisalmer sandstone, reflective sacred ghat water, palace facades with warm lamp-lit interiors, golden lotus mandala crests, ceremonial saffron-gold banners, and royal tapestry panels.

### 3D Arenas, Vehicles, Weapons, VFX & Audio (`game/src/content/`, `game/src/view/`)
- `content/arenas/maps.ts`, `content/arenas/arena.ts`, `content/arenas/mandapa.ts`, `content/arenas/kit/props.ts`, `content/arenas/kit/buildings.ts`, `content/arenas/kit/street.ts`, `content/arenas/kit/port.ts`: Renamed arenas to **Surya Mandapa**, **Rajpath Nagari**, and **Sangam Ghat**; replaced industrial containers, barriers, rooftop water tanks, and buses with carved sandstone pavilions, temple parapets, rooftop chhatri domes, and ceremonial processional carts while keeping exact `colliders`, `spawns`, `bases`, `zones`, and `nav`.
- `content/vehicles/vehicles.ts`: Renamed vehicles to **Garuda**, **Airavata**, **Vayu**, **Marut**, and **Vajra** with mythic descriptions, preserving all physics, chassis, wheel, and turret mount specs.
- `content/weapons/weapons.ts`: Renamed weapons to **Chakra Rotary**, **Agni Volley**, **Gajendra Cannon**, **Garjana Scatter**, **Surya Beam**, **Astra Seeker**, and **Chakra Mines**, preserving all combat stats.
- `view/effects.ts`, `view/sounds.ts`: Tuned particle effects to warm golden sparks, sandstone dust, and embers; updated ambient loop to a gentle evening breeze and soft temple drone.

## Gameplay Systems Deliberately Preserved
- Rapier 3D vehicle physics (`sim/drive.ts`, `sim/physics.ts`)
- Authoritative server simulation & lag compensation (`sim/simulation.ts`, `game/server/`)
- Arena colliders, nav graphs, spawn points, and `server/digests.json` parity
- All 5 vehicles' handling/chassis/turret mounts and all 7 weapons' damage/ballistics/lock-on/mine logic
- Classic matchmaking, custom lobbies, and Nakama auth/chat contracts

## Remaining Visual Limitations
- Static preview images (`www/src/assets/maps/*.jpg`, `game/public/bg/loading.jpg`, `www/public/video/hero-v*`) are still the pre-rendered/captured raster assets from the original build and can be re-captured from the live transformed 3D arenas when running with a GPU/display.
- Vehicle & turret 3D silhouettes still use the existing procedural geometry builders (`vehicles/models/*`, `weapons/turrets/*`) dressed in the new bronze/saffron/gold PBR materials; bespoke `.glb` chariot meshes can be dropped into `game/public/models/` at any time.
