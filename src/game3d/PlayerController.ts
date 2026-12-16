import * as THREE from 'three';
import type { BoxCollider, RampCollider } from './LevelBuilder';

export interface EnemyCollider {
  x: number;
  z: number;
  minY: number;
  maxY: number;
  radius: number;
  shieldLocked: boolean;
  colorHex: number;
}

export class PlayerController {
  public position: THREE.Vector3;
  public yaw = 0;
  public pitch = 0;
  public isMoving = false;
  public isFiring = false;

  private velocityY = 0;
  private isGrounded = true;
  private keys = new Set<string>();
  private touchMove = { x: 0, y: 0 };
  private touchFiring = false;
  private readonly eyeHeight = 1.75;
  private readonly moveSpeed = 11.5;
  private readonly jumpVelocity = 9.2; // Crisp Halo-style jump (~2.15m peak, clears 1.6m cover easily)
  private readonly gravity = 19.5;
  private readonly playerRadius = 0.65;
  private readonly stepHeight = 0.6; // Auto-step smoothly up stairs & curbs
  private shieldBumpCooldown = 0;

  constructor(spawnPoint: THREE.Vector3) {
    this.position = spawnPoint.clone();
  }

  resetTo(point: THREE.Vector3) {
    this.position.copy(point);
    this.velocityY = 0;
    this.isGrounded = true;
    this.keys.clear();
    this.isFiring = false;
  }

  onKeyDown(code: string) {
    this.keys.add(code);
    if (code === 'Space' && this.isGrounded) {
      this.jump();
    }
  }

  onKeyUp(code: string) {
    this.keys.delete(code);
  }

  clearInputs() {
    this.keys.clear();
    this.isFiring = false;
    this.touchFiring = false;
    this.touchMove = { x: 0, y: 0 };
  }

  jump() {
    if (this.isGrounded) {
      this.velocityY = this.jumpVelocity;
      this.isGrounded = false;
    }
  }

  applyLookDelta(dx: number, dy: number, sensitivity = 0.0022) {
    this.yaw -= dx * sensitivity;
    this.pitch -= dy * sensitivity;
    const maxPitch = Math.PI * 0.42;
    this.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.pitch));
  }

  setTouchMove(x: number, y: number) {
    this.touchMove.x = Math.max(-1, Math.min(1, x));
    this.touchMove.y = Math.max(-1, Math.min(1, y));
  }

  setTouchFiring(firing: boolean) {
    this.touchFiring = firing;
  }

  get wantsFire(): boolean {
    return this.isFiring || this.touchFiring;
  }

  update(
    dt: number,
    camera: THREE.PerspectiveCamera,
    colliders: BoxCollider[],
    ramps: RampCollider[],
    enemyColliders: EnemyCollider[],
    arenaRadius: number,
    onShieldBump?: (pos: THREE.Vector3, colorHex: number) => void,
  ) {
    if (this.shieldBumpCooldown > 0) {
      this.shieldBumpCooldown -= dt;
    }

    let forward = 0;
    let right = 0;

    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) right += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) right -= 1;

    // Combine touch thumbstick
    forward -= this.touchMove.y;
    right += this.touchMove.x;

    const len = Math.hypot(forward, right);
    if (len > 1) {
      forward /= len;
      right /= len;
    }
    this.isMoving = len > 0.08;

    const sinY = Math.sin(this.yaw);
    const cosY = Math.cos(this.yaw);

    const moveX = (-sinY * forward + cosY * right) * this.moveSpeed * dt;
    const moveZ = (-cosY * forward - sinY * right) * this.moveSpeed * dt;

    // Horizontal movement with height-aware step-up, wall sliding & solid enemy collision
    this.position.x += moveX;
    this.resolveHorizontalCollisions(colliders, enemyColliders, arenaRadius, onShieldBump);
    this.position.z += moveZ;
    this.resolveHorizontalCollisions(colliders, enemyColliders, arenaRadius, onShieldBump);

    // Compute ground/platform/ramp support height under player's feet
    const feetY = this.position.y - this.eyeHeight;
    const supportY = this.computeSupportHeight(feetY, colliders, ramps);

    // Vertical physics
    this.velocityY -= this.gravity * dt;
    this.position.y += this.velocityY * dt;

    const minEyeY = supportY + this.eyeHeight;
    if (this.position.y <= minEyeY) {
      this.position.y = minEyeY;
      this.velocityY = 0;
      this.isGrounded = true;
    } else if (this.isGrounded && this.position.y - minEyeY <= 0.35 && this.velocityY <= 0) {
      // Stick smoothly to ramps/stairs when walking downhill
      this.position.y = minEyeY;
      this.velocityY = 0;
      this.isGrounded = true;
    } else {
      this.isGrounded = false;
    }

    // Apply transform to camera
    camera.position.copy(this.position);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = this.yaw;
    camera.rotation.x = this.pitch;
  }

  private computeSupportHeight(
    feetY: number,
    colliders: BoxCollider[],
    ramps: RampCollider[],
  ): number {
    let supportY = 0;
    const px = this.position.x;
    const pz = this.position.z;
    const pad = this.playerRadius * 0.65;

    // Check boxes player can stand on or step up onto
    for (const box of colliders) {
      if (
        px + pad >= box.minX &&
        px - pad <= box.maxX &&
        pz + pad >= box.minZ &&
        pz - pad <= box.maxZ
      ) {
        if (feetY + this.stepHeight >= box.maxY) {
          supportY = Math.max(supportY, box.maxY);
        }
      }
    }

    // Check walkable ramps
    for (const ramp of ramps) {
      if (
        px + pad >= ramp.minX &&
        px - pad <= ramp.maxX &&
        pz + pad >= ramp.minZ &&
        pz - pad <= ramp.maxZ
      ) {
        const coord = ramp.axis === 'z' ? pz : px;
        const t = Math.max(
          0,
          Math.min(1, (coord - ramp.lowCoord) / (ramp.highCoord - ramp.lowCoord)),
        );
        const rampY = ramp.lowY + t * (ramp.highY - ramp.lowY);
        if (feetY + this.stepHeight + 0.35 >= rampY) {
          supportY = Math.max(supportY, rampY);
        }
      }
    }

    return supportY;
  }

  private resolveHorizontalCollisions(
    colliders: BoxCollider[],
    enemyColliders: EnemyCollider[],
    arenaRadius: number,
    onShieldBump?: (pos: THREE.Vector3, colorHex: number) => void,
  ) {
    // Keep inside canyon perimeter
    const dist = Math.hypot(this.position.x, this.position.z);
    if (dist > arenaRadius) {
      const scale = arenaRadius / dist;
      this.position.x *= scale;
      this.position.z *= scale;
    }

    const feetY = this.position.y - this.eyeHeight;
    const headY = this.position.y + 0.25;

    // Solid circle-vs-circle collision against alien enemies
    for (const enemy of enemyColliders) {
      if (feetY >= enemy.maxY || headY <= enemy.minY) continue;
      const dx = this.position.x - enemy.x;
      const dz = this.position.z - enemy.z;
      const minDist = this.playerRadius + enemy.radius;
      const dSq = dx * dx + dz * dz;
      if (dSq < minDist * minDist) {
        const d = Math.sqrt(dSq) || 0.0001;
        const nx = dx / d;
        const nz = dz / d;
        const extraBounce = enemy.shieldLocked ? 0.35 : 0;
        const push = minDist - d + extraBounce;
        this.position.x += nx * push;
        this.position.z += nz * push;

        if (enemy.shieldLocked && onShieldBump && this.shieldBumpCooldown <= 0) {
          this.shieldBumpCooldown = 0.45;
          onShieldBump(
            new THREE.Vector3(enemy.x + nx * enemy.radius, feetY + 1.2, enemy.z + nz * enemy.radius),
            enemy.colorHex,
          );
        }
      }
    }

    // Only block horizontally against boxes taller than stepHeight above our feet
    for (const box of colliders) {
      if (feetY + this.stepHeight >= box.maxY) continue; // Can step/stand on top!
      if (headY <= box.minY) continue; // Below elevated overhang

      const nearestX = Math.max(box.minX, Math.min(this.position.x, box.maxX));
      const nearestZ = Math.max(box.minZ, Math.min(this.position.z, box.maxZ));
      const dx = this.position.x - nearestX;
      const dz = this.position.z - nearestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < this.playerRadius * this.playerRadius) {
        const d = Math.sqrt(dSq) || 0.0001;
        const push = this.playerRadius - d;
        this.position.x += (dx / d) * push;
        this.position.z += (dz / d) * push;
      }
    }
  }
}
