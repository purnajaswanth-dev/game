import * as THREE from 'three'
import { mergeByMaterial } from '../../render/geometry.ts'
import { buildWheel } from '../parts.ts'
import { TURRETS } from '../weapons/turrets.ts'
import type { TurretKey } from '../weapons/weapons.ts'
import { buildBrute } from './models/brute.ts'
import { buildBuggy } from './models/buggy.ts'
import { buildRammer } from './models/rammer.ts'
import { buildRazor } from './models/razor.ts'
import { buildScout } from './models/scout.ts'
import type { Chassis, ModelParts, VehicleOptions } from './types.ts'
import { VEHICLE_SCALE, VEHICLES, type VehicleId } from './vehicles.ts'

// What every model shares, around the body its own builder makes
// (models/<id>.ts): the body merged into a few meshes, the turret on its
// ring, the wheels at the chassis' hubs. The node names are a contract
// gameplay drives: 'body', 'turret' (yaw) with child 'gun' (pitch),
// wheel_fl/fr/rl/rr.
function assemble({ shell, turretAt, wheelWidth }: ModelParts, { wheelRadius, wheels }: Chassis, turret: TurretKey = 'minigun') {
  const vehicle = new THREE.Group()
  vehicle.name = 'vehicle'
  const body = mergeByMaterial(shell)
  body.name = 'body'
  body.scale.setScalar(VEHICLE_SCALE)
  vehicle.add(body)

  const mount = TURRETS[turret]()
  mount.name = 'turret'
  mount.scale.setScalar(VEHICLE_SCALE)
  mount.position.set(turretAt[0] * VEHICLE_SCALE, turretAt[1] * VEHICLE_SCALE, turretAt[2] * VEHICLE_SCALE)
  vehicle.add(mount)

  const wheel = buildWheel(wheelRadius / VEHICLE_SCALE, wheelWidth)
  wheel.scale.setScalar(VEHICLE_SCALE)
  for (const [id, x, z] of wheels) {
    const instance = wheel.clone()
    instance.name = `wheel_${id}`
    instance.position.set(x, wheelRadius, z)
    if (x < 0) instance.rotation.y = Math.PI
    vehicle.add(instance)
  }
  return vehicle
}

export const MODELS: Record<VehicleId, (options: VehicleOptions) => THREE.Group> = {
  razor: (options) => assemble(buildRazor(options), VEHICLES.razor.chassis, options.turret),
  brute: (options) => assemble(buildBrute(options), VEHICLES.brute.chassis, options.turret),
  scout: (options) => assemble(buildScout(options), VEHICLES.scout.chassis, options.turret),
  buggy: (options) => assemble(buildBuggy(options), VEHICLES.buggy.chassis, options.turret),
  rammer: (options) => assemble(buildRammer(options), VEHICLES.rammer.chassis, options.turret),
}
