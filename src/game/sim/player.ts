import RAPIER, { type Collider, type RigidBody } from '@dimforge/rapier3d-compat';
import type { InputState } from './types';

const WALK_SPEED = 6.2;
const HALF_EXTENTS = { x: 0.32, y: 0.8, z: 0.32 };

/**
 * Player character: a dynamic box body driven by input velocity. Rapier resolves
 * collisions with walls, the fountain and the counter; the body never teleports
 * unless the player is restored from a save.
 */
export class Player {
  readonly body: RigidBody;
  readonly collider: Collider;
  facing = 0;
  phase = 0;
  moving = false;

  constructor(rapier: typeof RAPIER, world: RAPIER.World, x: number, z: number) {
    const body = rapier
      .RigidBodyDesc.dynamic()
      .setTranslation(x, HALF_EXTENTS.y, z)
      .setLinearDamping(0)
      .setAngularDamping(0)
      .lockRotations();
    this.body = world.createRigidBody(body);
    this.collider = world.createCollider(
      rapier.ColliderDesc.cuboid(HALF_EXTENTS.x, HALF_EXTENTS.y, HALF_EXTENTS.z)
        .setFriction(0.15)
        .setRestitution(0),
      this.body,
    );
  }

  update(dt: number, input: InputState): void {
    const ix = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const iz = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    const length = Math.hypot(ix, iz);

    if (length > 0.01) {
      const nx = ix / length;
      const nz = iz / length;
      this.body.setLinvel({ x: nx * WALK_SPEED, y: 0, z: nz * WALK_SPEED }, true);
      this.facing = Math.atan2(nx, nz);
      this.moving = true;
      this.phase += dt * WALK_SPEED * 1.7;
    } else {
      this.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      this.moving = false;
    }
  }

  setPosition(x: number, y: number, z: number): void {
    this.body.setTranslation({ x, y, z }, true);
    this.body.wakeUp();
  }

  get position(): { x: number; y: number; z: number } {
    return this.body.translation();
  }
}