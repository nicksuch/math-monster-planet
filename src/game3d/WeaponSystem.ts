import * as THREE from 'three';
import { WEAPONS, type WeaponDef, type WeaponId } from '../types/combat';
import type { AlienEnemy, EnemyManager } from './EnemyManager';
import type { BoxCollider, RampCollider } from './LevelBuilder';
import { pointHitsRamp } from './LevelBuilder';
import { EffectsManager } from './EffectsManager';
import { soundEngine } from '../engine/audio';

interface PlayerBolt {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
  damage: number;
  splashRadius: number;
  bossMultiplier: number;
  colorHex: number;
}

export class WeaponSystem {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private effects: EffectsManager;
  private viewModel: THREE.Group;
  private muzzleFlash: THREE.Mesh;
  private bodyMat: THREE.MeshStandardMaterial;
  private glowMat: THREE.MeshBasicMaterial;
  private bolts: PlayerBolt[] = [];
  private boltGeo = new THREE.CapsuleGeometry(0.06, 0.55, 4, 6);
  private orbGeo = new THREE.SphereGeometry(0.18, 10, 10);
  private weapon: WeaponDef = WEAPONS.pulse_rifle;
  private skinColorHex: number | null = null;
  private lastFireTime = 0;
  private recoilOffset = 0;
  private muzzleTimer = 0;

  constructor(
    scene: THREE.Scene,
    camera: THREE.PerspectiveCamera,
    effects: EffectsManager,
    initialWeapon: WeaponId = 'pulse_rifle',
    skinColorHex?: number,
  ) {
    this.scene = scene;
    this.camera = camera;
    this.effects = effects;
    this.weapon = WEAPONS[initialWeapon];
    this.skinColorHex = skinColorHex ?? null;
    this.bodyMat = new THREE.MeshStandardMaterial({
      color: this.skinColorHex ?? this.weapon.bodyColorHex,
      metalness: 0.65,
      roughness: 0.35,
    });
    this.glowMat = new THREE.MeshBasicMaterial({ color: this.weapon.boltColorHex });
    this.viewModel = new THREE.Group();
    this.muzzleFlash = this.buildViewModel();
    this.camera.add(this.viewModel);
  }

  setWeapon(weaponId: WeaponId) {
    this.weapon = WEAPONS[weaponId];
    this.bodyMat.color.setHex(this.skinColorHex ?? this.weapon.bodyColorHex);
    this.glowMat.color.setHex(this.weapon.boltColorHex);
    (this.muzzleFlash.material as THREE.MeshBasicMaterial).color.setHex(this.weapon.boltColorHex);
  }

  private buildViewModel(): THREE.Mesh {
    const accentMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.5,
      roughness: 0.4,
    });

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.62), this.bodyMat);
    this.viewModel.add(receiver);

    const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.42), accentMat);
    shroud.position.set(0, 0.1, -0.05);
    this.viewModel.add(shroud);

    const hudStrip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.05), this.glowMat);
    hudStrip.position.set(0, 0.12, 0.15);
    this.viewModel.add(hudStrip);

    const leftRail = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.44), this.glowMat);
    leftRail.position.set(-0.075, 0.02, -0.08);
    this.viewModel.add(leftRail);

    const rightRail = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.03, 0.44), this.glowMat);
    rightRail.position.set(0.075, 0.02, -0.08);
    this.viewModel.add(rightRail);

    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.24, 8), accentMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.01, -0.38);
    this.viewModel.add(barrel);

    const flash = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.09, 0),
      new THREE.MeshBasicMaterial({ color: this.weapon.boltColorHex, transparent: true, opacity: 0.9 }),
    );
    flash.position.set(0, 0.01, -0.54);
    flash.visible = false;
    this.viewModel.add(flash);

    this.viewModel.position.set(0.28, -0.24, -0.48);
    return flash;
  }

  tryFire(nowMs: number, aimAssistTarget?: THREE.Vector3 | null): boolean {
    if (nowMs - this.lastFireTime < this.weapon.fireRateMs) return false;
    this.lastFireTime = nowMs;
    this.recoilOffset = this.weapon.pellets > 1 || this.weapon.splashRadius > 0 ? 0.1 : 0.065;
    this.muzzleTimer = 0.055;
    this.muzzleFlash.visible = true;
    soundEngine.playBlaster();

    const startPos = new THREE.Vector3();
    this.muzzleFlash.getWorldPosition(startPos);

    const baseDir = new THREE.Vector3();
    if (aimAssistTarget) {
      baseDir.copy(aimAssistTarget).sub(startPos).normalize();
    } else {
      this.camera.getWorldDirection(baseDir);
    }

    const isOrb = this.weapon.splashRadius > 0;
    for (let i = 0; i < this.weapon.pellets; i++) {
      const dir = baseDir.clone();
      dir.x += (Math.random() - 0.5) * this.weapon.spreadRad * 2;
      dir.y += (Math.random() - 0.5) * this.weapon.spreadRad * 2;
      dir.z += (Math.random() - 0.5) * this.weapon.spreadRad * 2;
      dir.normalize();

      const mat = new THREE.MeshBasicMaterial({ color: this.weapon.boltColorHex });
      const mesh = new THREE.Mesh(isOrb ? this.orbGeo : this.boltGeo, mat);
      mesh.position.copy(startPos);
      if (!isOrb) {
        mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      }
      this.scene.add(mesh);

      this.bolts.push({
        mesh,
        velocity: dir.multiplyScalar(this.weapon.projectileSpeed),
        life: 1.5,
        damage: this.weapon.damage,
        splashRadius: this.weapon.splashRadius,
        bossMultiplier: this.weapon.bossMultiplier,
        colorHex: this.weapon.boltColorHex,
      });
    }
    return true;
  }

  update(
    dt: number,
    elapsed: number,
    isMoving: boolean,
    calmMotion: boolean,
    enemies: EnemyManager,
    colliders: BoxCollider[],
    ramps: RampCollider[],
    arenaRadius: number,
    onDeflect: () => void,
  ) {
    this.recoilOffset = Math.max(0, this.recoilOffset - dt * 0.45);
    const bobX = !calmMotion && isMoving ? Math.sin(elapsed * 9) * 0.012 : 0;
    const bobY = !calmMotion && isMoving ? Math.abs(Math.cos(elapsed * 9)) * 0.012 : 0;
    this.viewModel.position.set(0.28 + bobX, -0.24 - bobY, -0.48 + this.recoilOffset);

    if (this.muzzleTimer > 0) {
      this.muzzleTimer -= dt;
      if (this.muzzleTimer <= 0) this.muzzleFlash.visible = false;
    }

    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.life -= dt;
      b.mesh.position.addScaledVector(b.velocity, dt);

      let hit = false;
      const p = b.mesh.position;

      for (const enemy of enemies.enemies) {
        if (!enemy.alive) continue;
        if (this.checkBoltEnemyHit(p, enemy)) {
          const outcome = enemies.handleHit(
            enemy,
            b.damage,
            p.clone(),
            b.bossMultiplier,
            colliders,
            ramps,
            arenaRadius,
          );
          if (outcome === 'deflected') onDeflect();
          if (b.splashRadius > 0) {
            this.effects.spawnShieldShatter(p.clone(), b.colorHex);
            enemies.handleSplashDamage(
              p,
              b.splashRadius,
              b.damage,
              b.bossMultiplier,
              colliders,
              ramps,
              arenaRadius,
            );
          }
          hit = true;
          break;
        }
      }

      if (!hit) {
        for (const box of colliders) {
          if (
            p.x >= box.minX &&
            p.x <= box.maxX &&
            p.z >= box.minZ &&
            p.z <= box.maxZ &&
            p.y >= box.minY &&
            p.y <= box.maxY
          ) {
            hit = true;
            break;
          }
        }
        if (!hit) {
          for (const ramp of ramps) {
            if (pointHitsRamp(p, ramp)) {
              hit = true;
              break;
            }
          }
        }
        if (hit && b.splashRadius > 0) {
          this.effects.spawnShieldShatter(p.clone(), b.colorHex);
          enemies.handleSplashDamage(
            p,
            b.splashRadius,
            b.damage,
            b.bossMultiplier,
            colliders,
            ramps,
            arenaRadius,
          );
        }
      }

      if (hit || b.life <= 0) {
        this.scene.remove(b.mesh);
        (b.mesh.material as THREE.Material).dispose();
        this.bolts.splice(i, 1);
      }
    }
  }

  private checkBoltEnemyHit(pos: THREE.Vector3, enemy: AlienEnemy): boolean {
    const center = enemy.group.position
      .clone()
      .add(new THREE.Vector3(0, enemy.isBoss ? 2.8 : 1.35, 0));
    const hitRadius = enemy.isBoss ? 3.5 : enemy.isBrute ? 1.55 : 1.25;
    return pos.distanceTo(center) <= hitRadius;
  }

  dispose() {
    this.camera.remove(this.viewModel);
    for (const b of this.bolts) {
      this.scene.remove(b.mesh);
      (b.mesh.material as THREE.Material).dispose();
    }
    this.bolts = [];
    this.boltGeo.dispose();
    this.orbGeo.dispose();
    this.bodyMat.dispose();
    this.glowMat.dispose();
  }
}
