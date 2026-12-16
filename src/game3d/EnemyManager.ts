import * as THREE from 'three';
import type { MissionType, PlanetId } from '../types/curriculum';
import type { BossHudInfo, TargetedSquadInfo } from '../types/combat';
import type { BoxCollider, RampCollider } from './LevelBuilder';
import { pointHitsRamp } from './LevelBuilder';
import { PLANET_MAP } from '../curriculum/planets';
import { EffectsManager } from './EffectsManager';
import { soundEngine } from '../engine/audio';

export interface AlienEnemy {
  id: string;
  squadId: string;
  isBrute: boolean;
  isBoss: boolean;
  group: THREE.Group;
  shieldMesh: THREE.Mesh;
  bodyMat: THREE.MeshStandardMaterial;
  orbitRings?: THREE.Mesh[];
  hp: number;
  maxHp: number;
  bossPhase?: 1 | 2 | 3;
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
  isBossSquad: boolean;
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

const LANDING_ZONE_SQUADS: SquadSpawnConfig[] = [
  { squadId: 'alpha', label: 'Alpha Squad', colorHex: 0xf59e0b, colorCss: '#f59e0b', center: [-10, 17], count: 3, seed: 101 },
  { squadId: 'beta', label: 'Beta Squad', colorHex: 0x10b981, colorCss: '#10b981', center: [10, 16], count: 4, seed: 202 },
  { squadId: 'gamma', label: 'Gamma Squad', colorHex: 0x06b6d4, colorCss: '#06b6d4', center: [-18, -14], count: 4, seed: 303 },
  { squadId: 'delta', label: 'Delta Squad', colorHex: 0xa855f7, colorCss: '#a855f7', center: [16, -16], count: 4, seed: 404 },
];

const OUTPOST_SQUADS: SquadSpawnConfig[] = [
  { squadId: 'alpha', label: 'Gate Squad', colorHex: 0xf59e0b, colorCss: '#f59e0b', center: [-14, 18], count: 4, seed: 511 },
  { squadId: 'beta', label: 'East Guard', colorHex: 0x10b981, colorCss: '#10b981', center: [14, 18], count: 4, seed: 622 },
  { squadId: 'gamma', label: 'West Flank', colorHex: 0x06b6d4, colorCss: '#06b6d4', center: [-16, -8], count: 4, seed: 733 },
  { squadId: 'delta', label: 'East Flank', colorHex: 0xa855f7, colorCss: '#a855f7', center: [16, -8], count: 3, seed: 844 },
  { squadId: 'omega', label: 'Citadel Guard', colorHex: 0xf43f5e, colorCss: '#f43f5e', center: [0, -24], count: 4, seed: 955 },
];

export class EnemyManager {
  private scene: THREE.Scene;
  private effects: EffectsManager;
  private planetId: PlanetId;
  private missionType: MissionType;
  public squads = new Map<string, AlienSquadState>();
  public enemies: AlienEnemy[] = [];
  public projectiles: EnemyProjectile[] = [];
  private bossEnemy: AlienEnemy | null = null;
  private bossStasisCapsule: THREE.Group | null = null;
  private bossWasEncapsulated = true;
  private totalEnemyCount = 0;
  private minionWaveCounter = 0;
  private orbGeo = new THREE.SphereGeometry(0.26, 10, 10);

  constructor(
    scene: THREE.Scene,
    effects: EffectsManager,
    planetId: PlanetId,
    missionType: MissionType,
    colliders: BoxCollider[],
    ramps: RampCollider[],
    arenaRadius: number,
  ) {
    this.scene = scene;
    this.effects = effects;
    this.planetId = planetId;
    this.missionType = missionType;

    if (missionType === 'boss_citadel') {
      this.spawnBossEncounter(colliders, ramps, arenaRadius);
    } else {
      const list = missionType === 'alien_outpost' ? OUTPOST_SQUADS : LANDING_ZONE_SQUADS;
      for (const cfg of list) {
        this.spawnSquad(cfg, colliders, ramps, arenaRadius);
      }
    }

    this.totalEnemyCount = this.enemies.length;
  }

  private spawnSquad(
    cfg: SquadSpawnConfig,
    colliders: BoxCollider[],
    ramps: RampCollider[],
    arenaRadius: number,
  ) {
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
      isBossSquad: false,
      problemSeed: cfg.seed + Math.floor(Math.random() * 5000),
      memberIds,
      tetherLines,
    });
  }

  private spawnBossEncounter(
    colliders: BoxCollider[],
    ramps: RampCollider[],
    arenaRadius: number,
  ) {
    const planet = PLANET_MAP[this.planetId];
    const bossColorHex = parseInt(planet.accentHex.replace('#', ''), 16);
    const bossGroup = new THREE.Group();
    bossGroup.position.set(0, 0, -4);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.3,
      metalness: 0.65,
      flatShading: true,
    });

    // Towering 4.6m Boss Core + Armor Chassis
    const lowerCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.9, 0), bodyMat);
    lowerCore.position.y = 2.6;
    bossGroup.add(lowerCore);

    const glowingHeart = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.15, 0),
      new THREE.MeshBasicMaterial({ color: bossColorHex }),
    );
    glowingHeart.position.y = 2.6;
    bossGroup.add(glowingHeart);

    // Crown / Head Unit
    const crown = new THREE.Mesh(
      new THREE.DodecahedronGeometry(1.15, 0),
      new THREE.MeshStandardMaterial({ color: bossColorHex, roughness: 0.35, metalness: 0.4, flatShading: true }),
    );
    crown.position.y = 4.65;
    bossGroup.add(crown);

    // Glowing Boss Visor
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.38, 0.5),
      new THREE.MeshBasicMaterial({ color: 0xfef08a }),
    );
    visor.position.set(0, 4.7, 0.95);
    bossGroup.add(visor);

    // Twin Orbiting Forerunner Energy Rings
    const ringMat = new THREE.MeshBasicMaterial({ color: bossColorHex, wireframe: true });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.14, 8, 24), ringMat);
    ring1.position.y = 2.8;
    bossGroup.add(ring1);

    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.12, 8, 24), ringMat);
    ring2.position.y = 2.8;
    ring2.rotation.x = Math.PI / 2;
    bossGroup.add(ring2);

    // Massive Boss Hexagonal Energy Shield Dome
    const shieldMat = new THREE.MeshStandardMaterial({
      color: bossColorHex,
      emissive: bossColorHex,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.32,
      roughness: 0.1,
    });
    const shieldMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(3.65, 1), shieldMat);
    shieldMesh.position.y = 3.0;
    const shieldWire = new THREE.Mesh(
      new THREE.IcosahedronGeometry(3.7, 1),
      new THREE.MeshBasicMaterial({
        color: bossColorHex,
        wireframe: true,
        transparent: true,
        opacity: 0.65,
      }),
    );
    shieldMesh.add(shieldWire);
    bossGroup.add(shieldMesh);

    // Translucent Stasis Capsule enclosing the Boss while underlings remain alive
    const capsuleGroup = new THREE.Group();
    const capsuleWall = new THREE.Mesh(
      new THREE.CylinderGeometry(4.1, 4.1, 6.8, 12, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
      }),
    );
    capsuleWall.position.y = 3.4;
    const capsuleWire = new THREE.Mesh(
      new THREE.CylinderGeometry(4.15, 4.15, 6.85, 12, 2, true),
      new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      }),
    );
    capsuleWire.position.y = 3.4;
    const capTop = new THREE.Mesh(
      new THREE.TorusGeometry(4.12, 0.14, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    capTop.rotation.x = Math.PI / 2;
    capTop.position.y = 6.8;
    const capBot = new THREE.Mesh(
      new THREE.TorusGeometry(4.12, 0.14, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    capBot.rotation.x = Math.PI / 2;
    capBot.position.y = 0.2;
    capsuleGroup.add(capsuleWall, capsuleWire, capTop, capBot);
    bossGroup.add(capsuleGroup);
    this.bossStasisCapsule = capsuleGroup;
    this.bossWasEncapsulated = true;

    const boss: AlienEnemy = {
      id: 'planet-boss',
      squadId: 'boss-squad',
      isBrute: true,
      isBoss: true,
      group: bossGroup,
      shieldMesh,
      bodyMat,
      orbitRings: [ring1, ring2],
      hp: 450,
      maxHp: 450,
      bossPhase: 1,
      homePos: new THREE.Vector3(0, 0, -4),
      strafeAngle: 0,
      strafeDir: 1,
      strafeRadius: 5.2,
      fireCooldown: 1.6,
      staggerTimer: 0,
      hitFlashTimer: 0,
      alive: true,
    };

    this.bossEnemy = boss;
    this.enemies.push(boss);
    this.scene.add(boss.group);

    this.squads.set('boss-squad', {
      squadId: 'boss-squad',
      label: `${planet.bossName} (Phase 1/3)`,
      colorHex: bossColorHex,
      colorCss: planet.accentHex,
      shieldLocked: true,
      isBossSquad: true,
      problemSeed: 7001 + Math.floor(Math.random() * 5000),
      memberIds: ['planet-boss'],
      tetherLines: [],
    });

    // Spawn 1 initial 3-alien honor guard squad
    this.spawnSquad(
      {
        squadId: 'guard-0',
        label: 'Boss Guard Squad',
        colorHex: 0xf59e0b,
        colorCss: '#f59e0b',
        center: [-14, 12],
        count: 3,
        seed: 8100,
      },
      colliders,
      ramps,
      arenaRadius,
    );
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
    let bodyColor = isBrute ? 0x15803d : 0x22c55e;
    let headColor = 0xfde047;

    if (this.planetId === 'subterra') {
      bodyColor = isBrute ? 0x9f1239 : 0xe11d48;
      headColor = 0xc084fc;
    } else if (this.planetId === 'multiplix') {
      bodyColor = isBrute ? 0x1d4ed8 : 0x0ea5e9;
      headColor = 0xa5f3fc;
    } else if (this.planetId === 'dividia') {
      bodyColor = isBrute ? 0xb45309 : 0xeab308;
      headColor = 0x2dd4bf;
    }

    const bodyMat = new THREE.MeshStandardMaterial({
      color: bodyColor,
      roughness: 0.42,
      metalness: 0.25,
      flatShading: true,
    });

    // Planet-specific alien silhouette!
    if (this.planetId === 'subterra') {
      // Void-Skirmishers: sleek inverted cone torso + horned crest
      const torso = new THREE.Mesh(new THREE.ConeGeometry(0.68 * scale, 1.45 * scale, 6), bodyMat);
      torso.rotation.x = Math.PI;
      torso.position.y = 1.15 * scale;
      group.add(torso);
    } else if (this.planetId === 'multiplix') {
      // Array-Drones: geometric cube core + shoulder cubes
      const torso = new THREE.Mesh(new THREE.BoxGeometry(1.05 * scale, 1.05 * scale, 0.9 * scale), bodyMat);
      torso.position.y = 1.15 * scale;
      group.add(torso);
    } else if (this.planetId === 'dividia') {
      // Shard-Sentinels: tall golden prism + floating halo
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * scale, 0.65 * scale, 1.5 * scale, 6), bodyMat);
      torso.position.y = 1.15 * scale;
      group.add(torso);
    } else {
      // Addara Sumlings: crystalline octahedron
      const torso = new THREE.Mesh(new THREE.OctahedronGeometry(0.68 * scale, 0), bodyMat);
      torso.position.y = 1.15 * scale;
      group.add(torso);
    }

    const head = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.42 * scale, 0),
      new THREE.MeshStandardMaterial({ color: headColor, roughness: 0.35, flatShading: true }),
    );
    head.position.y = 1.95 * scale;
    group.add(head);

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

    // Hexagonal energy shield dome
    const shieldMat = new THREE.MeshStandardMaterial({
      color: squadColorHex,
      emissive: squadColorHex,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.34,
      roughness: 0.15,
    });
    const shieldMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25 * scale, 1), shieldMat);
    shieldMesh.position.y = 1.35 * scale;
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
    group.add(shieldMesh);

    return {
      id,
      squadId,
      isBrute,
      isBoss: false,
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

  getAliveUnderlingCount(): number {
    return this.enemies.filter((e) => e.alive && !e.isBoss).length;
  }

  isBossEncapsulated(): boolean {
    return Boolean(this.bossEnemy?.alive && this.getAliveUnderlingCount() > 0);
  }

  unlockSquadShield(squadId: string): number {
    const squad = this.squads.get(squadId);
    if (!squad || !squad.shieldLocked) return 0;
    if (squad.isBossSquad && this.isBossEncapsulated()) return 0;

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
        enemy.staggerTimer = enemy.isBoss ? 2.2 : 1.6;
        unlockedCount++;
        const burstPos = enemy.group.position.clone().add(new THREE.Vector3(0, enemy.isBoss ? 2.8 : 1.35, 0));
        this.effects.spawnShieldShatter(burstPos, squad.colorHex);
      }
    }

    soundEngine.playShieldShatter();
    return unlockedCount;
  }

  getTargetedSquad(camera: THREE.Camera): TargetedSquadInfo | null {
    const camPos = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    camera.getWorldPosition(camPos);
    camera.getWorldDirection(camDir);

    let bestEnemy: AlienEnemy | null = null;
    let bestScore = Infinity;

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const targetPos = enemy.group.position
        .clone()
        .add(new THREE.Vector3(0, enemy.isBoss ? 2.8 : 1.35, 0));
      const toEnemy = targetPos.sub(camPos);
      const dist = toEnemy.length();
      if (dist > 68) continue;

      const dir = toEnemy.normalize();
      const dot = camDir.dot(dir);
      const cone = enemy.isBoss ? 0.945 : 0.962;
      if (dot > cone) {
        const score = (1 - dot) * 120 + dist * 0.05;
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
    const encapsulated = squad.isBossSquad ? this.isBossEncapsulated() : false;
    return {
      squadId: squad.squadId,
      label: squad.label,
      colorHex: squad.colorCss,
      aliveCount,
      shieldLocked: squad.shieldLocked,
      problemSeed: squad.problemSeed,
      isBoss: squad.isBossSquad,
      encapsulated,
      underlingsRemaining: encapsulated ? this.getAliveUnderlingCount() : 0,
    };
  }

  handleHit(
    enemy: AlienEnemy,
    damage: number,
    hitPos: THREE.Vector3,
    bossMultiplier = 1,
    colliders?: BoxCollider[],
    ramps?: RampCollider[],
    arenaRadius?: number,
  ): 'deflected' | 'hit' | 'destroyed' {
    const squad = this.squads.get(enemy.squadId);
    if (!squad) return 'deflected';

    if (enemy.isBoss && this.isBossEncapsulated()) {
      this.effects.spawnDeflectSparks(hitPos, 0x38bdf8);
      soundEngine.playShieldDeflect();
      return 'deflected';
    }

    if (squad.shieldLocked) {
      this.effects.spawnDeflectSparks(hitPos, squad.colorHex);
      soundEngine.playShieldDeflect();
      return 'deflected';
    }

    const appliedDamage = enemy.isBoss ? damage * bossMultiplier : damage;
    enemy.hp -= appliedDamage;
    enemy.hitFlashTimer = 0.14;

    // Boss 3-Phase Shield Re-Lock & Minion Summon!
    if (enemy.isBoss && enemy.bossPhase) {
      const planet = PLANET_MAP[this.planetId];
      if (enemy.bossPhase === 1 && enemy.hp <= 300) {
        enemy.hp = 300;
        enemy.bossPhase = 2;
        this.triggerBossPhaseShift(enemy, squad, `${planet.bossName} (Phase 2/3)`, colliders, ramps, arenaRadius);
        return 'hit';
      }
      if (enemy.bossPhase === 2 && enemy.hp <= 150) {
        enemy.hp = 150;
        enemy.bossPhase = 3;
        this.triggerBossPhaseShift(enemy, squad, `${planet.bossName} (Phase 3/3)`, colliders, ramps, arenaRadius);
        return 'hit';
      }
    }

    if (enemy.hp <= 0) {
      enemy.alive = false;
      enemy.group.visible = false;
      const popCenter = enemy.group.position.clone().add(new THREE.Vector3(0, enemy.isBoss ? 2.8 : 1.3, 0));
      this.effects.spawnAlienPop(popCenter, squad.colorHex);
      if (enemy.isBoss) {
        // Mega stardust burst on Boss defeat
        this.effects.spawnShieldShatter(popCenter, 0xfef08a);
      }
      soundEngine.playAlienPop();
      return 'destroyed';
    }

    this.effects.spawnDeflectSparks(hitPos, 0xfef08a);
    return 'hit';
  }

  private triggerBossPhaseShift(
    boss: AlienEnemy,
    squad: AlienSquadState,
    newLabel: string,
    colliders?: BoxCollider[],
    ramps?: RampCollider[],
    arenaRadius?: number,
  ) {
    squad.shieldLocked = true;
    squad.label = newLabel;
    squad.problemSeed = squad.problemSeed + 1337;
    boss.shieldMesh.visible = true;
    boss.staggerTimer = 1.0;
    this.effects.spawnShieldShatter(boss.group.position.clone().add(new THREE.Vector3(0, 2.8, 0)), squad.colorHex);
    soundEngine.playShieldRecharge();

    if (colliders && ramps && arenaRadius) {
      this.minionWaveCounter++;
      const side = this.minionWaveCounter % 2 === 1 ? 14 : -14;
      this.spawnSquad(
        {
          squadId: `guard-${this.minionWaveCounter}`,
          label: `Phase ${boss.bossPhase} Reinforcements`,
          colorHex: 0x06b6d4,
          colorCss: '#06b6d4',
          center: [side, 10],
          count: 3,
          seed: 8500 + this.minionWaveCounter * 211,
        },
        colliders,
        ramps,
        arenaRadius,
      );
      this.totalEnemyCount = this.enemies.length;
    }
  }

  handleSplashDamage(
    center: THREE.Vector3,
    radius: number,
    damage: number,
    bossMultiplier: number,
    colliders: BoxCollider[],
    ramps: RampCollider[],
    arenaRadius: number,
  ) {
    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;
      const ePos = enemy.group.position.clone().add(new THREE.Vector3(0, enemy.isBoss ? 2.5 : 1.3, 0));
      if (ePos.distanceTo(center) <= radius + (enemy.isBoss ? 2.2 : 0)) {
        const sq = this.squads.get(enemy.squadId);
        if (sq && !sq.shieldLocked) {
          this.handleHit(enemy, damage * 0.6, ePos, bossMultiplier, colliders, ramps, arenaRadius);
        }
      }
    }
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
    onBossReleased?: (bossName: string) => void,
  ) {
    const encapsulated = this.isBossEncapsulated();
    if (this.bossStasisCapsule) {
      this.bossStasisCapsule.visible = encapsulated;
      if (encapsulated) {
        this.bossStasisCapsule.rotation.y += dt * 0.55;
      }
    }
    if (this.bossEnemy?.alive && this.bossWasEncapsulated && !encapsulated) {
      // Stasis capsule just shattered — Boss is released!
      const pos = this.bossEnemy.group.position.clone().add(new THREE.Vector3(0, 3.0, 0));
      this.effects.spawnShieldShatter(pos, 0x38bdf8);
      soundEngine.playShieldShatter();
      onBossReleased?.(PLANET_MAP[this.planetId].bossName);
    }
    this.bossWasEncapsulated = encapsulated;

    for (const enemy of this.enemies) {
      if (!enemy.alive) continue;

      const squad = this.squads.get(enemy.squadId);
      const bodyRadius = enemy.isBoss
        ? 3.2
        : (enemy.isBrute ? 1.05 : 0.8) + (squad?.shieldLocked ? 0.35 : 0);

      if (enemy.isBoss && encapsulated) {
        // Stay suspended inside the stasis capsule at the central dais
        enemy.group.position.x = enemy.homePos.x;
        enemy.group.position.z = enemy.homePos.z;
        enemy.group.position.y = Math.sin(elapsed * 2.0) * 0.25;
        enemy.group.lookAt(playerPos.x, enemy.group.position.y, playerPos.z);
        if (enemy.orbitRings) {
          enemy.orbitRings[0].rotation.z += dt * 0.6;
          enemy.orbitRings[1].rotation.y -= dt * 0.5;
        }
        continue;
      }

      if (enemy.staggerTimer > 0) {
        enemy.staggerTimer -= dt;
        enemy.group.rotation.z = Math.sin(elapsed * 26) * (enemy.isBoss ? 0.1 : 0.22);
      } else {
        enemy.group.rotation.z = 0;
        const speed = enemy.isBoss ? 0.45 : enemy.isBrute ? 0.55 : 0.85;
        enemy.strafeAngle += dt * speed * enemy.strafeDir;
        enemy.group.position.x = enemy.homePos.x + Math.cos(enemy.strafeAngle) * enemy.strafeRadius;
        enemy.group.position.z = enemy.homePos.z + Math.sin(enemy.strafeAngle) * enemy.strafeRadius;
      }

      if (!enemy.isBoss) {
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
      }

      enemy.group.position.y = Math.sin(elapsed * (enemy.isBoss ? 2.1 : 3.2) + enemy.strafeAngle) * (enemy.isBoss ? 0.4 : 0.18);
      enemy.group.lookAt(playerPos.x, enemy.group.position.y, playerPos.z);

      if (enemy.orbitRings) {
        enemy.orbitRings[0].rotation.z += dt * 1.3;
        enemy.orbitRings[1].rotation.y -= dt * 1.1;
      }

      if (enemy.shieldMesh.visible) {
        enemy.shieldMesh.rotation.y += dt * 0.8;
      }

      if (enemy.hitFlashTimer > 0) {
        enemy.hitFlashTimer -= dt;
        enemy.bodyMat.emissive.setHex(0xffffff);
        enemy.bodyMat.emissiveIntensity = 0.65;
      } else {
        enemy.bodyMat.emissive.setHex(0x000000);
        enemy.bodyMat.emissiveIntensity = 0;
      }

      const dist = enemy.group.position.distanceTo(playerPos);
      const range = enemy.isBoss ? 52 : 34;
      if (dist < range && enemy.staggerTimer <= 0) {
        enemy.fireCooldown -= dt * (zenMode ? 0.5 : 1);
        if (enemy.fireCooldown <= 0) {
          if (enemy.isBoss) {
            enemy.fireCooldown = zenMode ? 2.8 : 1.7;
            // Boss fires a 3-orb plasma fan!
            this.spawnEnemyOrb(enemy, playerPos, zenMode, -0.14);
            this.spawnEnemyOrb(enemy, playerPos, zenMode, 0);
            this.spawnEnemyOrb(enemy, playerPos, zenMode, 0.14);
          } else {
            enemy.fireCooldown = (zenMode ? 3.8 : 2.3) + Math.random() * 1.6;
            this.spawnEnemyOrb(enemy, playerPos, zenMode, 0);
          }
        }
      }
    }

    // Update squad tether lines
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

    // Update enemy plasma orbs (blocked by boxes & ramps!)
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

      if (p.distanceTo(playerPos) < 1.15) {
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
    const dist = Math.hypot(pos.x, pos.z);
    if (dist > arenaRadius - radius) {
      const scale = (arenaRadius - radius) / dist;
      pos.x *= scale;
      pos.z *= scale;
      collided = true;
    }

    for (const box of colliders) {
      if (box.minY > 2.2) continue;
      const nearestX = Math.max(box.minX, Math.min(pos.x, box.maxX));
      const nearestZ = Math.max(box.minZ, Math.min(pos.z, box.maxZ));
      const dx = pos.x - nearestX;
      const dz = pos.z - nearestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        const d = Math.sqrt(dSq) || 0.0001;
        pos.x += (dx / d) * (radius - d);
        pos.z += (dz / d) * (radius - d);
        collided = true;
      }
    }

    for (const ramp of ramps) {
      const nearestX = Math.max(ramp.minX, Math.min(pos.x, ramp.maxX));
      const nearestZ = Math.max(ramp.minZ, Math.min(pos.z, ramp.maxZ));
      const dx = pos.x - nearestX;
      const dz = pos.z - nearestZ;
      const dSq = dx * dx + dz * dz;
      if (dSq < radius * radius) {
        const d = Math.sqrt(dSq) || 0.0001;
        pos.x += (dx / d) * (radius - d);
        pos.z += (dz / d) * (radius - d);
        collided = true;
      }
    }

    return collided;
  }

  private spawnEnemyOrb(enemy: AlienEnemy, playerPos: THREE.Vector3, zenMode: boolean, yawSpread: number) {
    const squad = this.squads.get(enemy.squadId);
    const color = squad ? squad.colorHex : 0xf97316;
    const mat = new THREE.MeshBasicMaterial({ color });
    const mesh = new THREE.Mesh(this.orbGeo, mat);
    if (enemy.isBoss) mesh.scale.setScalar(1.45);
    const startPos = enemy.group.position.clone().add(new THREE.Vector3(0, enemy.isBoss ? 2.8 : 1.5, 0));
    mesh.position.copy(startPos);
    this.scene.add(mesh);

    const dir = playerPos.clone().sub(startPos).normalize();
    if (yawSpread !== 0) {
      dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), yawSpread);
    } else {
      dir.x += (Math.random() - 0.5) * 0.07;
      dir.z += (Math.random() - 0.5) * 0.07;
      dir.normalize();
    }

    const speed = zenMode ? 11 : enemy.isBoss ? 19 : 17;
    this.projectiles.push({
      mesh,
      velocity: dir.multiplyScalar(speed),
      life: 3.8,
      damage: zenMode ? 6 : enemy.isBoss ? 14 : 12,
    });
  }

  getBossHudInfo(): BossHudInfo | null {
    if (!this.bossEnemy || !this.bossEnemy.alive) return null;
    const squad = this.squads.get('boss-squad');
    const planet = PLANET_MAP[this.planetId];
    const encapsulated = this.isBossEncapsulated();
    return {
      name: planet.bossName,
      hp: Math.max(0, Math.round(this.bossEnemy.hp)),
      maxHp: this.bossEnemy.maxHp,
      phase: this.bossEnemy.bossPhase ?? 1,
      shieldLocked: Boolean(squad?.shieldLocked),
      encapsulated,
      underlingsRemaining: this.getAliveUnderlingCount(),
    };
  }

  getStats() {
    const enemiesRemaining = this.enemies.filter((e) => e.alive).length;
    let squadsRemaining = 0;
    for (const squad of this.squads.values()) {
      if (this.enemies.some((e) => e.squadId === squad.squadId && e.alive)) {
        squadsRemaining++;
      }
    }
    return {
      enemiesRemaining,
      enemiesTotal: this.totalEnemyCount,
      squadsRemaining,
      squadsTotal: this.squads.size,
      missionType: this.missionType,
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
