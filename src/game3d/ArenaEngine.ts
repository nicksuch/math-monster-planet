import * as THREE from 'three';
import type { HudSnapshot, TargetedSquadInfo } from '../types/combat';
import { buildAddaraLandingZone, type BoxCollider, type RampCollider } from './LevelBuilder';
import { EffectsManager } from './EffectsManager';
import { EnemyManager } from './EnemyManager';
import { WeaponSystem } from './WeaponSystem';
import { PlayerController, type EnemyCollider } from './PlayerController';
import { soundEngine } from '../engine/audio';

export interface ArenaCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onRequestDecode: (squad: TargetedSquadInfo) => void;
  onMissionComplete: () => void;
  onPauseRequest: () => void;
}

export interface ArenaOptions {
  zenMode: boolean;
  calmMotion: boolean;
  touchAimAssist: boolean;
}

export class ArenaEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private effects: EffectsManager;
  private enemies: EnemyManager;
  private weapon: WeaponSystem;
  private player: PlayerController;
  private colliders: BoxCollider[];
  private ramps: RampCollider[];
  private arenaRadius: number;
  private checkpointPoints: THREE.Vector3[];

  private callbacks: ArenaCallbacks;
  private options: ArenaOptions;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsed = 0;
  private hudEmitTimer = 0;
  private paused = false;
  private missionEnded = false;

  // Halo-inspired recharging shield & armor
  private shield = 100;
  private readonly maxShield = 100;
  private armorCells = 3;
  private readonly maxArmorCells = 3;
  private timeSinceHit = 10;
  private wasRecharging = false;

  private deflectFlash = 0;
  private damageFlash = 0;
  private empFlash = 0;
  private respawnBanner: string | null = null;
  private respawnBannerTimer = 0;
  private pointerLocked = false;
  private lastTargetedSquad: TargetedSquadInfo | null = null;

  constructor(container: HTMLElement, callbacks: ArenaCallbacks, options: ArenaOptions) {
    this.container = container;
    this.callbacks = callbacks;
    this.options = options;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      72,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      360,
    );
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(this.renderer.domElement);

    const built = buildAddaraLandingZone(this.scene);
    this.colliders = built.colliders;
    this.ramps = built.ramps;
    this.arenaRadius = built.arenaRadius;
    this.checkpointPoints = built.checkpointPoints;

    this.effects = new EffectsManager(this.scene);
    this.enemies = new EnemyManager(
      this.scene,
      this.effects,
      this.colliders,
      this.ramps,
      this.arenaRadius,
    );
    this.weapon = new WeaponSystem(this.scene, this.camera);
    this.player = new PlayerController(built.spawnPoint);

    this.bindEvents();
    this.lastTime = performance.now();
    this.emitHud();
    this.loop(this.lastTime);
  }

  updateOptions(options: ArenaOptions) {
    this.options = options;
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) {
      this.player.clearInputs();
      if (document.pointerLockElement === this.renderer.domElement) {
        document.exitPointerLock();
      }
    } else {
      this.lastTime = performance.now();
    }
    this.emitHud();
  }

  requestPointerLock() {
    if (!this.paused && this.renderer.domElement.requestPointerLock) {
      try {
        const result = this.renderer.domElement.requestPointerLock() as unknown as Promise<void> | undefined;
        if (result && typeof result.catch === 'function') {
          result.catch(() => {
            // Ignore pointer lock rejection when document is unfocused or embedded
          });
        }
      } catch {
        // Ignore on touch devices
      }
    }
  }

  unlockSquadShield(squadId: string) {
    const count = this.enemies.unlockSquadShield(squadId);
    if (count > 0) {
      this.empFlash = 0.65;
    }
    this.emitHud();
  }

  triggerDecodeFromHud() {
    if (this.paused || this.missionEnded) return;
    const target = this.lastTargetedSquad ?? this.findNearestLockedSquad();
    if (target && target.shieldLocked) {
      this.setPaused(true);
      soundEngine.playVisorOpen();
      this.callbacks.onRequestDecode(target);
    }
  }

  private findNearestLockedSquad(): TargetedSquadInfo | null {
    let bestSquadId: string | null = null;
    let bestDist = Infinity;
    for (const enemy of this.enemies.enemies) {
      if (!enemy.alive) continue;
      const sq = this.enemies.squads.get(enemy.squadId);
      if (!sq || !sq.shieldLocked) continue;
      const d = enemy.group.position.distanceTo(this.player.position);
      if (d < bestDist && d < 36) {
        bestDist = d;
        bestSquadId = sq.squadId;
      }
    }
    if (!bestSquadId) return null;
    const sq = this.enemies.squads.get(bestSquadId)!;
    const aliveCount = this.enemies.enemies.filter((e) => e.squadId === sq.squadId && e.alive).length;
    return {
      squadId: sq.squadId,
      label: sq.label,
      colorHex: sq.colorCss,
      aliveCount,
      shieldLocked: sq.shieldLocked,
      problemSeed: sq.problemSeed,
    };
  }

  // Touch bridge methods
  setTouchMove(x: number, y: number) {
    this.player.setTouchMove(x, y);
  }

  applyTouchLook(dx: number, dy: number) {
    if (!this.paused) {
      this.player.applyLookDelta(dx, dy, 0.0042);
    }
  }

  setTouchFiring(firing: boolean) {
    this.player.setTouchFiring(firing);
  }

  triggerTouchJump() {
    if (!this.paused) this.player.jump();
  }

  private onKeyDown = (e: KeyboardEvent) => {
    if (this.missionEnded) return;
    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (!this.paused) {
        this.setPaused(true);
        this.callbacks.onPauseRequest();
      }
      return;
    }
    if (this.paused) return;
    if (e.code === 'KeyE') {
      e.preventDefault();
      this.triggerDecodeFromHud();
      return;
    }
    this.player.onKeyDown(e.code);
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.player.onKeyUp(e.code);
  };

  private onMouseMove = (e: MouseEvent) => {
    if (this.paused || !this.pointerLocked) return;
    this.player.applyLookDelta(e.movementX, e.movementY);
  };

  private onMouseDown = (e: MouseEvent) => {
    if (this.paused || this.missionEnded) return;
    if (e.target !== this.renderer.domElement) return;
    if (!this.pointerLocked) {
      this.requestPointerLock();
    }
    if (e.button === 0) {
      this.player.isFiring = true;
    } else if (e.button === 2) {
      e.preventDefault();
      this.triggerDecodeFromHud();
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) {
      this.player.isFiring = false;
    }
  };

  private onContextMenu = (e: MouseEvent) => {
    if (e.target === this.renderer.domElement) {
      e.preventDefault();
    }
  };

  private onPointerLockChange = () => {
    const wasLocked = this.pointerLocked;
    this.pointerLocked = document.pointerLockElement === this.renderer.domElement;
    if (!this.pointerLocked) {
      this.player.clearInputs();
      // Pressing Esc exits Pointer Lock in browsers — auto-pause so player never gets shot while inactive!
      if (wasLocked && !this.paused && !this.missionEnded) {
        this.setPaused(true);
        this.callbacks.onPauseRequest();
      }
    }
    this.emitHud();
  };

  private onResize = () => {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    window.addEventListener('contextmenu', this.onContextMenu);
    document.addEventListener('pointerlockchange', this.onPointerLockChange);
    window.addEventListener('resize', this.onResize);
  }

  private handlePlayerHit(damage: number) {
    if (this.options.zenMode) {
      // In Zen Mode, shield absorbs hits gently and never drops player
      this.shield = Math.max(25, this.shield - damage * 0.5);
      this.timeSinceHit = 0;
      this.damageFlash = 0.25;
      soundEngine.playPlayerHit();
      return;
    }

    this.timeSinceHit = 0;
    this.wasRecharging = false;
    this.damageFlash = 0.4;
    soundEngine.playPlayerHit();

    if (this.shield > 0) {
      this.shield = Math.max(0, this.shield - damage);
    } else {
      this.armorCells = Math.max(0, this.armorCells - 1);
      if (this.armorCells <= 0) {
        // Gentle Drop-Pod Stabilizer respawn at nearest checkpoint (no harsh Game Over!)
        this.shield = this.maxShield;
        this.armorCells = this.maxArmorCells;
        const cp = this.getBestCheckpoint();
        this.player.resetTo(cp);
        this.respawnBanner = 'Drop-Pod Stabilizer Active — Shields Restored!';
        this.respawnBannerTimer = 2.6;
        soundEngine.playShieldRecharge();
      }
    }
  }

  private getBestCheckpoint(): THREE.Vector3 {
    const stats = this.enemies.getStats();
    const cleared = stats.squadsTotal - stats.squadsRemaining;
    const idx = Math.min(cleared, this.checkpointPoints.length - 1);
    return this.checkpointPoints[idx];
  }

  private findAimAssistTarget(): THREE.Vector3 | null {
    if (!this.options.touchAimAssist) return null;
    const camPos = new THREE.Vector3();
    const camDir = new THREE.Vector3();
    this.camera.getWorldPosition(camPos);
    this.camera.getWorldDirection(camDir);

    let bestPos: THREE.Vector3 | null = null;
    let bestDot = 0.965;
    for (const enemy of this.enemies.enemies) {
      if (!enemy.alive) continue;
      const center = enemy.group.position.clone().add(new THREE.Vector3(0, 1.35, 0));
      const dir = center.clone().sub(camPos).normalize();
      const dot = camDir.dot(dir);
      if (dot > bestDot) {
        bestDot = dot;
        bestPos = center;
      }
    }
    return bestPos;
  }

  private loop = (now: number) => {
    this.rafId = requestAnimationFrame(this.loop);
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;

    if (!this.paused && !this.missionEnded) {
      this.elapsed += dt;
      this.timeSinceHit += dt;

      // Halo-style shield recharge after 3s out of fire
      const rechargeDelay = this.options.zenMode ? 1.5 : 3.0;
      if (this.timeSinceHit >= rechargeDelay && this.shield < this.maxShield) {
        if (!this.wasRecharging) {
          this.wasRecharging = true;
          soundEngine.playShieldRecharge();
        }
        this.shield = Math.min(this.maxShield, this.shield + 28 * dt);
      } else if (this.shield >= this.maxShield) {
        this.wasRecharging = false;
      }

      // Decay HUD flashes
      this.deflectFlash = Math.max(0, this.deflectFlash - dt * 2.2);
      this.damageFlash = Math.max(0, this.damageFlash - dt * 2.0);
      this.empFlash = Math.max(0, this.empFlash - dt * 1.6);
      if (this.respawnBannerTimer > 0) {
        this.respawnBannerTimer -= dt;
        if (this.respawnBannerTimer <= 0) this.respawnBanner = null;
      }

      // Build solid enemy colliders for alive aliens
      const enemyColliders: EnemyCollider[] = [];
      for (const enemy of this.enemies.enemies) {
        if (!enemy.alive) continue;
        const squad = this.enemies.squads.get(enemy.squadId);
        const shieldLocked = Boolean(squad?.shieldLocked);
        const baseRadius = enemy.isBrute ? 1.05 : 0.8;
        enemyColliders.push({
          x: enemy.group.position.x,
          z: enemy.group.position.z,
          minY: enemy.group.position.y,
          maxY: enemy.group.position.y + (enemy.isBrute ? 2.8 : 2.3),
          radius: shieldLocked ? baseRadius + 0.35 : baseRadius,
          shieldLocked,
          colorHex: squad?.colorHex ?? 0xf59e0b,
        });
      }

      // Update player & firing
      this.player.update(
        dt,
        this.camera,
        this.colliders,
        this.ramps,
        enemyColliders,
        this.arenaRadius,
        (bumpPos, colorHex) => {
          this.effects.spawnDeflectSparks(bumpPos, colorHex);
          soundEngine.playShieldDeflect();
          this.deflectFlash = 0.65;
        },
      );
      if (this.player.wantsFire) {
        const assist = this.findAimAssistTarget();
        this.weapon.tryFire(now, assist);
      }

      // Update weapons, enemies, and particle effects
      this.weapon.update(
        dt,
        this.elapsed,
        this.player.isMoving,
        this.options.calmMotion,
        this.enemies,
        this.colliders,
        this.ramps,
        () => {
          this.deflectFlash = 0.85;
        },
      );
      // On desktop, don't let enemies shoot the player until mouse aim is locked (controls active)
      const controlsActive = this.pointerLocked || this.options.touchAimAssist;
      if (controlsActive) {
        this.enemies.update(
          dt,
          this.elapsed,
          this.player.position,
          this.colliders,
          this.ramps,
          this.arenaRadius,
          this.options.zenMode,
          (dmg) => this.handlePlayerHit(dmg),
        );
      }
      this.effects.update(dt);

      // Update targeted squad
      this.lastTargetedSquad = this.enemies.getTargetedSquad(this.camera);

      // Check mission victory
      const stats = this.enemies.getStats();
      if (stats.enemiesRemaining === 0 && !this.missionEnded) {
        this.missionEnded = true;
        this.setPaused(true);
        soundEngine.playVictory();
        this.callbacks.onMissionComplete();
      }

      // Emit throttled HUD snapshot (~15Hz)
      this.hudEmitTimer += dt;
      if (this.hudEmitTimer >= 0.065) {
        this.hudEmitTimer = 0;
        this.emitHud();
      }
    }

    this.renderer.render(this.scene, this.camera);
  };

  private emitHud() {
    const stats = this.enemies.getStats();
    this.callbacks.onHudUpdate({
      shield: Math.round(this.shield),
      maxShield: this.maxShield,
      shieldRecharging: this.wasRecharging && this.shield < this.maxShield,
      armorCells: this.armorCells,
      maxArmorCells: this.maxArmorCells,
      enemiesRemaining: stats.enemiesRemaining,
      enemiesTotal: stats.enemiesTotal,
      squadsRemaining: stats.squadsRemaining,
      squadsTotal: stats.squadsTotal,
      targetedSquad: this.lastTargetedSquad,
      deflectFlash: this.deflectFlash,
      damageFlash: this.damageFlash,
      empFlash: this.empFlash,
      respawnBanner: this.respawnBanner,
      pointerLocked: this.pointerLocked,
    });
  }

  dispose() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('contextmenu', this.onContextMenu);
    document.removeEventListener('pointerlockchange', this.onPointerLockChange);
    window.removeEventListener('resize', this.onResize);

    if (document.pointerLockElement === this.renderer.domElement) {
      document.exitPointerLock();
    }

    this.weapon.dispose();
    this.enemies.dispose();
    this.effects.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
