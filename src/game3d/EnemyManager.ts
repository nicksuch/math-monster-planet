import * as THREE from 'three';
import type { TargetedSquadInfo } from '../types/combat';
import type { BoxCollider, RampCollider } from './LevelBuilder';
import { pointHitsRamp } from './LevelBuilder';
import { EffectsManager } from './EffectsManager';
import { soundEngine } from '../engine/audio';

export interface AlienEnemy {
  id: string;
  squadId: string;
  isBrute: boolean;
  group: THREE.Group;
  shieldMesh: THREE.Mesh;
  bodyMat: THREE.MeshStandardMaterial;
  hp: number;
  maxHp: number;
  homePos: THREE.Vector3;
  strafeAngle: number;
  strafeDir: 1 | -1;
  strafeRadius: number;
  fireCooldown: number;
  staggerTimer: number;
  hitFlashTimer: number;
  alive: boolean;
}

export interface AlienSquadState {
  squadId: string;
  label: string;
  colorHex: number;
  colorCss: string;
  shieldLocked: boolean;
  problemSeed: number;
  memberIds: string[];
  tetherLines: THREE.Line[];
}

export interface EnemyProjectile {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
  damage: number;
}

interface SquadSpawnConfig {
  squadId: string;
  label: string;
  colorHex: number;
  colorCss: string;
  center: [number, number];
  count: number;
  seed: number;
}

const ADDARA_M1_SQUADS: SquadSpawnConfig[] = [
  {
    squadId: 'alpha',
    label: 'Alpha Squad',
    colorHex: 0xf59e0b,
    colorCss: '#f59e0b',
    center: [-10, 17],
    count: 3,
    seed: 101,
  },
  {
    squadId: 'beta',
    label: 'Beta Squad',
    colorHex: 0x10b981,
    colorCss: '#10b981',
    center: [10, 16],
    count: 4,
    seed: 202,
  },
  {
    squadId: 'gamma',
    label: 'Gamma Squad',
    colorHex: 0x06b6d4,
    colorCss: '#06b6d4',
    center: [-18, -14],
    count: 4,
    seed: 303,
  },
  {
    squadId: 'delta',
    label: 'Delta Squad',
    colorHex: 0xa855f7,
    colorCss: '#a855f7',
    center: [16, -16],
    count: 4,
    seed: 404,
  },
];

export class EnemyManager {
  private scene: THREE.Scene;
  private effects: EffectsManager;
  public squads = new Map<string, AlienSquadState>();
  public enemies: AlienEnemy[] = [];
  public projectiles: EnemyProjectile[] = [];
  private totalEnemyCount = 0;
  private orbGeo = new THREE.SphereGeometry(0.24, 10, 10);

  constructor(
    scene: THREE.Scene,
    effects: EffectsManager,
    colliders: BoxCollider[],
    ramps: RampCollider[],
    arenaRadius: number,
  ) {
    this.scene = scene;
    this.effects = effects;
    this.spawnAddaraSquads(colliders, ramps, arenaRadius);
  }

  private spawnAddaraSquads(colliders: BoxCollider[], ramps: RampCollider[], arenaRadius: number) {
    for (const cfg of ADDARA_M1_SQUADS) {
      const memberIds: string[] = [];

      for (let i = 0; i < cfg.count; i++) {
        const angle = (i / cfg.count) * Math.PI * 2;
        const spread = 3.2;
        const x = cfg.center[0] + Math.cos(angle) * spread;
        const z = cfg.center[1] + Math.sin(angle) * spread;
        const isBrute = i === 0;
        const id = `${cfg.squadId}-${i}`;
        memberIds.push(id);

        const spawnPos = new THREE.Vector3(x, 0, z);
        const radius = (isBrute ? 1.05 : 0.8) + 0.35;
        this.resolveEnemyWorldCollision(spawnPos, radius, colliders, ramps, arenaRadius);

        const alien = this.createAlienMesh(id, cfg.squadId, isBrute, cfg.colorHex, spawnPos, angle);
        this.enemies.push(alien);
        this.scene.add(alien.group);
      }

      // Visual energy tether lines linking squad members while shield is locked
      const tetherLines: THREE.Line[] = [];
      const squadMembers = this.enemies.filter((e) => e.squadId === cfg.squadId);
      const lineMat = new THREE.LineBasicMaterial({
        color: cfg.colorHex,
        transparent: true,
        opacity: 0.55,
      });
      for (let i = 0; i < squadMembers.length; i++) {
        const next = squadMembers[(i + 1) % squadMembers.length];
        const geo = new THREE.BufferGeometry().setFromPoints([
          squadMembers[i].group.position.clone().add(new THREE.Vector3(0, 1.3, 0)),
          next.group.position.clone().add(new THREE.Vector3(0, 1.3, 0)),
        ]);
        const line = new THREE.Line(geo, lineMat);
        this.scene.add(line);
        tetherLines.push(line);
      }

      this.squads.set(cfg.squadId, {
        squadId: cfg.squadId,
        label: cfg.label,
        colorHex: cfg.colorHex,
        colorCss: cfg.colorCss,
        shieldLocked: true,
        problemSeed: cfg.seed + Math.floor(Math.random() * 5000),
        memberIds,
        tetherLines,
      });
    }

    this.totalEnemyCount = this.enemies.length;
  }

  private createAlienMesh(
    id: string,
    squadId: string,
    isBrute: boolean,
    squadColorHex: number,
    homePos: THREE.Vector3,
    startAngle: number,
  ): AlienEnemy {
    const group = new THREE.Group();
    group.position.copy(homePos);

    const scale = isBrute ? 1.25 : 0.95;
    const bodyMat = new THREE.MeshStandardMaterial({
      color: isBrute ? 0x15803d : 0x22c55e,
      roughness: 0.45,
      metalness: 0.2,
      flatShading: true,
    });

    // Torso (stylized crystalline Sumling / Bond-Brute)
    const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.68 * scale, 0), bodyMat);
    torso.position.y = 1.15 * scale;
    group.add(torso);

    // Head
    const head = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.42 * scale, 0),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.35, flatShading: true }),
    );
    head.position.y = 1.95 * scale;
    group.add(head);

    // Glowing alien visor eyes
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.5 * scale, 0.16 * scale, 0.25 * scale),
      new THREE.MeshBasicMaterial({ color: 0x0f172a }),
    );
    visor.position.set(0, 1.98 * scale, 0.32 * scale);
    group.add(visor);

    const eyeGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.36 * scale, 0.08 * scale, 0.06 * scale),
      new THREE.MeshBasicMaterial({ color: squadColorHex }),
    );
    eyeGlow.position.set(0, 1.98 * scale, 0.43 * scale);
    group.add(eyeGlow);

    // Translucent hexagonal-look energy shield dome
    const shieldMat = new THREE.MeshStandardMaterial({
      color: squadColorHex,
      emissive: squadColorHex,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.34,
      wireframe: false,
      roughness: 0.15,
    });
    const shieldMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25 * scale, 1), shieldMat);
    shieldMesh.position.y = 1.35 * scale;
    group.add(shieldMesh);

    // Wireframe hex overlay on shield
    const hexWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.27 * scale, 1),
      new THREE.MeshBasicMaterial({
        color: squadColorHex,
        wireframe: true,
        transparent: true,
        opacity: 0.55,
      }),
    );
    shieldMesh.add(hexWire);

    return {
      id,
      squadId,
      isBrute,
      group,
      shieldMesh,
      bodyMat,
      hp: isBrute ? 100 : 65,
      maxHp: isBrute ? 100 : 65,
      homePos: homePos.clone(),
      strafeAngle: startAngle,
      strafeDir: 1,
      strafeRadius: 2.2,
      fireCooldown: 1.5 + Math.random() * 2.5,
      staggerTimer: 0,
      hitFlashTimer: 0,
      alive: true,
    };
  }

  /**
   * Unlocks shields for ALL 3-5 aliens in the given squad simultaneously!
   */
  unlockSquadShield(squadId: string): number {
    const squad = this.squads.get(squadId);
    if (!squad || !squad.shieldLocked) return 0;

    squad.shieldLocked = false;
    for (const line of squad.tetherLines) {
      this.scene.remove(line);
      line.geometry.dispose();
    }
    squad.tetherLines = [];

    let unlockedCount = 0;
    for (const enemy of this.enemies) {
      if (enemy.squadId === squadId && enemy.alive) {
        enemy.shieldMesh.visible = false;
        enemy.staggerTimer = 1.6;
        unlockedCount++;
        const burstPos = enemy.group.position.clone().add(new THREE.Vector3(0, 1.35, 0));
        this.effects.spawnShieldShatter(burstPos, squad.colorHex);
      }
    }

    soundEngine.playShieldShatter();
    return unlockedCount;
  }

  /**
   * Finds the squad currently under or near the player's crosshair.
   */
  getTargetedSquad(camera: THREE.Camera): TargetedSquadInfo | null {
    const camPos = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    camera.getWorldPosition(camPos);
    camera.getWorldDirection(camDir);

    let bestEnemy: AlienEnemy | null = null;
    let bestScore = Infinity;

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const targetPos = enemy.group.position.clone().add(new THREE.Vector3(0, 1.35, 0));
      const toEnemy = targetPos.sub(camPos);
      const dist = toEnemy.length();
      if (dist > 62) continue;

      const dir = toEnemy.normalize();
      const dot = camDir.dot(dir);
      // Generous cone (~15 degrees) so aiming at a squad to decode feels snappy
      if (dot > 0.962) {
        const anglePenalty = (1 - dot) * 120;
        const score = anglePenalty + dist * 0.05;
        if (score < bestScore) {
          bestScore = score;
          bestEnemy = enemy;
        }
      }
    }

    if (!bestEnemy) return null;
    const squad = this.squads.get(bestEnemy.squadId);
    if (!squad) return null;

    const aliveCount = this.enemies.filter((e) => e.squadId === squad.squadId && e.alive).length;
    return {
      squadId: squad.squadId,
      label: squad.label,
      colorHex: squad.colorCss,
      aliveCount,
      shieldLocked: squad.shieldLocked,
      problemSeed: squad.problemSeed,
    };
  }

  /**
   * Handles a player blaster hit on an alien.
   * Returns 'deflected' if shield is still locked, 'hit' if damaged, or 'destroyed' if popped.
   */
  handleHit(enemy: AlienEnemy, damage: number, hitPos: THREE.Vector3): 'deflected' | 'hit' | 'destroyed' {
    const squad = this.squads.get(enemy.squadId);
    if (!squad) return 'deflected';

    if (squad.shieldLocked) {
      this.effects.spawnDeflectSparks(hitPos, squad.colorHex);
      soundEngine.playShieldDeflect();
      return 'deflected';
    }

    enemy.hp -= damage;
    enemy.hitFlashTimer = 0.14;
    if (enemy.hp <= 0) {
      enemy.alive = false;
      enemy.group.visible = false;
      this.effects.spawnAlienPop(
        enemy.group.position.clone().add(new THREE.Vector3(0, 1.3, 0)),
        squad.colorHex,
      );
      soundEngine.playAlienPop();
      return 'destroyed';
    }

    this.effects.spawnDeflectSparks(hitPos, 0xfef08a);
    return 'hit';
  }

  update(
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    colliders: BoxCollider[],
    ramps: RampCollider[],
    arenaRadius: number,
    zenMode: boolean,
    onPlayerHit: (damage: number) => void,
  ) {
    // Update aliens
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;

      const squad = this.squads.get(enemy.squadId);
      const bodyRadius = (enemy.isBrute ? 1.05 : 0.8) + (squad?.shieldLocked ? 0.35 : 0);

      if (enemy.staggerTimer > 0) {
        enemy.staggerTimer -= dt;
        enemy.group.rotation.z = Math.sin(elapsed * 26) * 0.22;
      } else {
        enemy.group.rotation.z = 0;
        enemy.strafeAngle += dt * (enemy.isBrute ? 0.55 : 0.85) * enemy.strafeDir;
        enemy.group.position.x = enemy.homePos.x + Math.cos(enemy.strafeAngle) * enemy.strafeRadius;
        enemy.group.position.z = enemy.homePos.z + Math.sin(enemy.strafeAngle) * enemy.strafeRadius;
      }

      // Resolve solid collision against world cover boxes, ramps & arena perimeter
      const hitWall = this.resolveEnemyWorldCollision(
        enemy.group.position,
        bodyRadius,
        colliders,
        ramps,
        arenaRadius,
      );
      if (hitWall && enemy.staggerTimer <= 0) {
        enemy.strafeDir = enemy.strafeDir === 1 ? -1 : 1;
      }

      // Gentle hover bob + face player
      enemy.group.position.y = Math.sin(elapsed * 3.2 + enemy.strafeAngle) * 0.18;
      enemy.group.lookAt(playerPos.x, enemy.group.position.y, playerPos.z);

      // Rotate shield dome gently
      if (enemy.shieldMesh.visible) {
        enemy.shieldMesh.rotation.y += dt * 0.8;
      }

      // Hit flash feedback
      if (enemy.hitFlashTimer > 0) {
        enemy.hitFlashTimer -= dt;
        enemy.bodyMat.emissive.setHex(0xffffff);
        enemy.bodyMat.emissiveIntensity = 0.65;
      } else {
        enemy.bodyMat.emissive.setHex(0x000000);
        enemy.bodyMat.emissiveIntensity = 0;
      }

      // Enemy plasma fire when player is within 34m and not staggered
      const dist = enemy.group.position.distanceTo(playerPos);
      if (dist < 34 && enemy.staggerTimer <= 0) {
        enemy.fireCooldown -= dt * (zenMode ? 0.5 : 1);
        if (enemy.fireCooldown <= 0) {
          enemy.fireCooldown = (zenMode ? 3.8 : 2.3) + Math.random() * 1.6;
          this.spawnEnemyOrb(enemy, playerPos, zenMode);
        }
      }
    }

    // Update squad energy tether line positions
    for (const squad of this.squads.values()) {
      if (!squad.shieldLocked || squad.tetherLines.length === 0) continue;
      const members = this.enemies.filter((e) => e.squadId === squad.squadId && e.alive);
      for (let i = 0; i < squad.tetherLines.length && i < members.length; i++) {
        const a = members[i].group.position;
        const b = members[(i + 1) % members.length].group.position;
        const posAttr = squad.tetherLines[i].geometry.getAttribute('position') as THREE.BufferAttribute;
        posAttr.setXYZ(0, a.x, a.y + 1.3, a.z);
        posAttr.setXYZ(1, b.x, b.y + 1.3, b.z);
        posAttr.needsUpdate = true;
      }
    }

    // Update enemy plasma orbs (blocked by cover boxes!)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const proj = this.projectiles[i];
      proj.life -= dt;
      proj.mesh.position.addScaledVector(proj.velocity, dt);

      const p = proj.mesh.position;
      let hitCover = false;
      for (const box of colliders) {
        if (
          p.x >= box.minX &&
          p.x <= box.maxX &&
          p.z >= box.minZ &&
          p.z <= box.maxZ &&
          p.y >= box.minY &&
          p.y <= box.maxY
        ) {
          hitCover = true;
          break;
        }
      }

      if (!hitCover) {
        for (const ramp of ramps) {
          if (pointHitsRamp(p, ramp)) {
            hitCover = true;
            break;
          }
        }
      }

      if (hitCover) {
        this.effects.spawnDeflectSparks(p.clone(), 0x94a3b8);
        this.scene.remove(proj.mesh);
        (proj.mesh.material as THREE.Material).dispose();
        this.projectiles.splice(i, 1);
        continue;
      }

      const distToPlayer = p.distanceTo(playerPos);
      if (distToPlayer < 1.15) {
        this.scene.remove(proj.mesh);
        (proj.mesh.material as THREE.Material).dispose();
        this.projectiles.splice(i, 1);
        onPlayerHit(proj.damage);
        continue;
      }

      if (proj.life <= 0) {
        this.scene.remove(proj.mesh);
        (proj.mesh.material as THREE.Material).dispose();
        this.projectiles.splice(i, 1);
      }
    }
  }

  private resolveEnemyWorldCollision(
    pos: THREE.Vector3,
    radius: number,
    colliders: BoxCollider[],
    ramps: RampCollider[],
    arenaRadius: number,
  ): boolean {
    let collided = false;

    // Keep inside canyon perimeter
    const dist = Math.hypot(pos.x, pos.z);
    if (dist > arenaRadius - radius) {
      const scale = (arenaRadius - radius) / dist;
      pos.x *= scale;
      pos.z *= scale;
      collided = true;
    }

    // Push out of solid ground-level cover boxes & platform walls
    for (const box of colliders) {
      if (box.minY > 2.2) continue;
      const nearestX = Math.max(box.minX, Math.min(pos.x, box.maxX));
      const nearestZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
      const dx = pos.x - nearestX;
      const dz = pos.z - nearestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        const d = Math.sqrt(dSq) || 0.0001;
        const push = radius - d;
        pos.x += (dx / d) * push;
        pos.z += (dz / d) * push;
        collided = true;
      }
    }

    // Keep enemies from clipping into ramps
    for (const ramp of ramps) {
      const nearestX = Math.max(ramp.minX, Math.min(pos.x, ramp.maxX));
      const nearestZ = Math.max(ramp.minZ, Math.min(pos.z, ramp.maxZ));
      const dx = pos.x - nearestX;
      const dz = pos.z - nearestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        const d = Math.sqrt(dSq) || 0.0001;
        const push = radius - d;
        pos.x += (dx / d) * push;
        pos.z += (dz / d) * push;
        collided = true;
      }
    }

    return collided;
  }

  private spawnEnemyOrb(enemy: AlienEnemy, playerPos: THREE.Vector3, zenMode: boolean) {
    const squad = this.squads.get(enemy.squadId);
    const color = squad ? squad.colorHex : 0xf97316;
    const mat = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(this.orbGeo, mat);
    const startPos = enemy.group.position.clone().add(new THREE.Vector3(0, 1.5, 0));
    mesh.position.copy(startPos);
    this.scene.add(mesh);

    const dir = playerPos.clone().sub(startPos).normalize();
    // Slight kid-friendly inaccuracy so strafing works great
    dir.x += (Math.random() - 0.5) * 0.08;
    dir.z += (Math.random() - 0.5) * 0.08;
    dir.normalize();

    const speed = zenMode ? 11 : 17;
    this.projectiles.push({
      mesh,
      velocity: dir.multiplyScalar(speed),
      life: 3.5,
      damage: zenMode ? 6 : 12,
    });
  }

  getStats() {
    const enemiesRemaining = this.enemies.filter((e) => e.alive).length;
    let squadsRemaining = 0;
    for (const squad of this.squads.values()) {
      const hasAlive = this.enemies.some((e) => e.squadId === squad.squadId && e.alive);
      if (hasAlive) squadsRemaining++;
    }
    return {
      enemiesRemaining,
      enemiesTotal: this.totalEnemyCount,
      squadsRemaining,
      squadsTotal: this.squads.size,
    };
  }

  dispose() {
    for (const e of this.enemies) this.scene.remove(e.group);
    for (const s of this.squads.values()) {
      for (const l of s.tetherLines) {
        this.scene.remove(l);
        l.geometry.dispose();
      }
    }
    for (const p of this.projectiles) {
      this.scene.remove(p.mesh);
      (p.mesh.material as THREE.Material).dispose();
    }
    this.orbGeo.dispose();
  }
}
