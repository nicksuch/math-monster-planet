import * as THREE from 'three';
import type { MissionType, PlanetId } from '../types/curriculum';

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  minY: number;
  maxY: number;
}

export interface RampCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  axis: 'x' | 'z';
  lowCoord: number;
  highCoord: number;
  lowY: number;
  highY: number;
}

export function getRampSurfaceY(ramp: RampCollider, x: number, z: number): number {
  const coord = ramp.axis === 'z' ? z : x;
  const t = Math.max(
    0,
    Math.min(1, (coord - ramp.lowCoord) / (ramp.highCoord - ramp.lowCoord)),
  );
  return ramp.lowY + t * (ramp.highY - ramp.lowY);
}

export function pointHitsRamp(p: THREE.Vector3, ramp: RampCollider, thickness = 0.5): boolean {
  if (p.x < ramp.minX || p.x > ramp.maxX || p.z < ramp.minZ || p.z > ramp.maxZ) {
    return false;
  }
  const surfaceY = getRampSurfaceY(ramp, p.x, p.z);
  return p.y <= surfaceY + 0.12 && p.y >= surfaceY - thickness;
}

export interface ArenaBuildResult {
  colliders: BoxCollider[];
  ramps: RampCollider[];
  arenaRadius: number;
  spawnPoint: THREE.Vector3;
  checkpointPoints: THREE.Vector3[];
}

interface BiomePalette {
  sky: number;
  fog: number;
  hemiSky: number;
  hemiGround: number;
  sun: number;
  ground: number;
  pad: number;
  ringOuter: number;
  ringInner: number;
  cliff: number;
  metal: number;
  deck: number;
  glowTrim: number;
  rampGlow: number;
  rock: number;
  spireMode: 'crag' | 'volcano' | 'ice' | 'monolith';
}

const BIOME_PALETTES: Record<PlanetId, BiomePalette> = {
  addara: {
    sky: 0x0b253c,
    fog: 0x10354b,
    hemiSky: 0x8be9fd,
    hemiGround: 0x1b4332,
    sun: 0xfff4d6,
    ground: 0x1e563f,
    pad: 0x2b6e52,
    ringOuter: 0x38bdf8,
    ringInner: 0x6ee7b7,
    cliff: 0x2a4549,
    metal: 0x475569,
    deck: 0x334155,
    glowTrim: 0x34d399,
    rampGlow: 0x38bdf8,
    rock: 0x38575b,
    spireMode: 'crag',
  },
  subterra: {
    sky: 0x240b18,
    fog: 0x35101b,
    hemiSky: 0xfb7185,
    hemiGround: 0x450a0a,
    sun: 0xffb38a,
    ground: 0x3b1d24,
    pad: 0x5c242b,
    ringOuter: 0xf43f5e,
    ringInner: 0xfb923c,
    cliff: 0x29171e,
    metal: 0x3f2d38,
    deck: 0x2d1e29,
    glowTrim: 0xf97316,
    rampGlow: 0xf43f5e,
    rock: 0x4a242b,
    spireMode: 'volcano',
  },
  multiplix: {
    sky: 0x081e3b,
    fog: 0x0e2d52,
    hemiSky: 0xbae6fd,
    hemiGround: 0x1e3a5f,
    sun: 0xe0f2fe,
    ground: 0x2b5073,
    pad: 0x3a6a96,
    ringOuter: 0x38bdf8,
    ringInner: 0xa5f3fc,
    cliff: 0x1d4e78,
    metal: 0x334155,
    deck: 0x1e3a5f,
    glowTrim: 0x38bdf8,
    rampGlow: 0x818cf8,
    rock: 0x2e648f,
    spireMode: 'ice',
  },
  dividia: {
    sky: 0x261c0b,
    fog: 0x382811,
    hemiSky: 0xfde68a,
    hemiGround: 0x452b0c,
    sun: 0xfff3c4,
    ground: 0x6b4f2a,
    pad: 0x856334,
    ringOuter: 0xfbbf24,
    ringInner: 0x2dd4bf,
    cliff: 0x543c1e,
    metal: 0x5c4732,
    deck: 0x423322,
    glowTrim: 0xfbbf24,
    rampGlow: 0x2dd4bf,
    rock: 0x735630,
    spireMode: 'monolith',
  },
};

/**
 * Builds any of the 4 Planet Biomes × 3 Mission Layouts (12 distinct arenas!).
 */
export function buildPlanetArena(
  scene: THREE.Scene,
  planetId: PlanetId,
  missionType: MissionType,
): ArenaBuildResult {
  const pal = BIOME_PALETTES[planetId];
  const colliders: BoxCollider[] = [];
  const ramps: RampCollider[] = [];
  const arenaRadius = missionType === 'boss_citadel' ? 48 : 56;

  // Sky & atmospheric fog
  scene.background = new THREE.Color(pal.sky);
  scene.fog = new THREE.FogExp2(pal.fog, 0.0085);

  // Lighting
  const hemiLight = new THREE.HemisphereLight(pal.hemiSky, pal.hemiGround, 0.95);
  hemiLight.position.set(0, 60, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(pal.sun, 1.35);
  sunLight.position.set(42, 68, 28);
  scene.add(sunLight);

  // Ground terrain
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(arenaRadius + 6, arenaRadius + 8, 2, 48),
    new THREE.MeshStandardMaterial({ color: pal.ground, roughness: 0.86, metalness: 0.06 }),
  );
  ground.position.y = -1;
  scene.add(ground);

  const centerPad = new THREE.Mesh(
    new THREE.CylinderGeometry(missionType === 'boss_citadel' ? 12 : 9, 12.6, 0.16, 28),
    new THREE.MeshStandardMaterial({ color: pal.pad, roughness: 0.85 }),
  );
  centerPad.position.set(0, 0.05, 0);
  scene.add(centerPad);

  if (missionType === 'boss_citadel') {
    const bossRing = new THREE.Mesh(
      new THREE.RingGeometry(11.4, 12.2, 36),
      new THREE.MeshBasicMaterial({ color: pal.glowTrim, side: THREE.DoubleSide }),
    );
    bossRing.rotation.x = -Math.PI / 2;
    bossRing.position.y = 0.16;
    scene.add(bossRing);
  }

  // Halo-style orbital sky ring
  const haloRing = new THREE.Mesh(
    new THREE.TorusGeometry(190, 9, 12, 80),
    new THREE.MeshBasicMaterial({ color: pal.ringOuter, transparent: true, opacity: 0.35 }),
  );
  haloRing.position.set(0, 25, -40);
  haloRing.rotation.x = Math.PI * 0.42;
  haloRing.rotation.y = Math.PI * 0.18;
  scene.add(haloRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(188, 2.2, 8, 80),
    new THREE.MeshBasicMaterial({ color: pal.ringInner, transparent: true, opacity: 0.65 }),
  );
  innerRing.position.copy(haloRing.position);
  innerRing.rotation.copy(haloRing.rotation);
  scene.add(innerRing);

  // Starfield
  const starPositions: number[] = [];
  for (let i = 0; i < 240; i++) {
    const theta = (i * 137.5 * Math.PI) / 180;
    const phi = 0.25 + ((i * 29) % 100) / 160;
    const r = 155;
    starPositions.push(
      r * Math.cos(theta) * Math.sin(phi),
      Math.abs(r * Math.cos(phi)) + 25,
      r * Math.sin(theta) * Math.sin(phi),
    );
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xe0f2fe, size: 1.4 })));

  // Biome-specific perimeter cliffs / ice spires / volcanic crags / ancient monoliths
  const cliffMat = new THREE.MeshStandardMaterial({
    color: pal.cliff,
    roughness: pal.spireMode === 'ice' ? 0.25 : 0.9,
    metalness: pal.spireMode === 'ice' ? 0.35 : 0.05,
    flatShading: true,
  });
  const cliffCount = 28;
  for (let i = 0; i < cliffCount; i++) {
    const angle = (i / cliffCount) * Math.PI * 2;
    const h = 12 + ((i * 7) % 12);
    const w = 12 + ((i * 3) % 5);
    let mesh: THREE.Mesh;
    if (pal.spireMode === 'ice') {
      mesh = new THREE.Mesh(new THREE.ConeGeometry(w * 0.45, h * 1.6, 5), cliffMat);
      mesh.position.y = h * 0.7;
    } else if (pal.spireMode === 'monolith') {
      mesh = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, h * 1.4, w * 0.45), cliffMat);
      mesh.position.y = h * 0.65;
    } else {
      mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(w * 0.65, 0), cliffMat);
      mesh.scale.set(1.2, h / (w * 0.65), 0.9);
      mesh.position.y = h * 0.35;
    }
    mesh.position.x = Math.cos(angle) * (arenaRadius + 4);
    mesh.position.z = Math.sin(angle) * (arenaRadius + 4);
    mesh.rotation.y = angle;
    scene.add(mesh);
  }

  // Materials
  const metalMat = new THREE.MeshStandardMaterial({ color: pal.metal, roughness: 0.45, metalness: 0.55 });
  const deckMat = new THREE.MeshStandardMaterial({ color: pal.deck, roughness: 0.5, metalness: 0.5 });
  const glowTrimMat = new THREE.MeshBasicMaterial({ color: pal.glowTrim });
  const rampGlowMat = new THREE.MeshBasicMaterial({ color: pal.rampGlow });
  const rockMat = new THREE.MeshStandardMaterial({ color: pal.rock, roughness: 0.88, flatShading: true });

  const addBox = (
    x: number,
    z: number,
    w: number,
    h: number,
    d: number,
    isForerunner = true,
    baseY = 0,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      isForerunner ? metalMat : rockMat,
    );
    mesh.position.set(x, baseY + h / 2, z);
    scene.add(mesh);

    if (isForerunner) {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.16, d + 0.08), glowTrimMat);
      trim.position.set(x, baseY + h - 0.18, z);
      scene.add(trim);
    }

    colliders.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      minY: baseY,
      maxY: baseY + h,
    });
  };

  const addRamp = (
    x: number,
    z: number,
    w: number,
    d: number,
    lowY: number,
    highY: number,
    direction: 'north' | 'south' | 'east' | 'west',
  ) => {
    const height = highY - lowY;
    const isZ = direction === 'north' || direction === 'south';
    const run = isZ ? d : w;
    const slopeLen = Math.hypot(run, height);
    const angle = Math.atan2(height, run);

    const slabThickness = 0.36;
    const slabGeo = isZ
      ? new THREE.BoxGeometry(w, slabThickness, slopeLen)
      : new THREE.BoxGeometry(slopeLen, slabThickness, d);
    const slab = new THREE.Mesh(slabGeo, deckMat);
    slab.position.set(x, lowY + height / 2 - slabThickness / 2, z);

    const railGeo = isZ
      ? new THREE.BoxGeometry(0.14, 0.14, slopeLen)
      : new THREE.BoxGeometry(slopeLen, 0.14, 0.14);
    const railL = new THREE.Mesh(railGeo, rampGlowMat);
    const railR = new THREE.Mesh(railGeo, rampGlowMat);

    if (direction === 'north') {
      slab.rotation.x = angle;
      railL.position.set(-w / 2 + 0.1, 0.22, 0);
      railR.position.set(w / 2 - 0.1, 0.22, 0);
    } else if (direction === 'south') {
      slab.rotation.x = -angle;
      railL.position.set(-w / 2 + 0.1, 0.22, 0);
      railR.position.set(w / 2 - 0.1, 0.22, 0);
    } else if (direction === 'east') {
      slab.rotation.z = angle;
      railL.position.set(0, 0.22, -d / 2 + 0.1);
      railR.position.set(0, 0.22, d / 2 - 0.1);
    } else {
      slab.rotation.z = -angle;
      railL.position.set(0, 0.22, -d / 2 + 0.1);
      railR.position.set(0, 0.22, d / 2 - 0.1);
    }

    slab.add(railL, railR);
    scene.add(slab);

    ramps.push({
      minX: x - w / 2,
      maxX: x + w / 2,
      minZ: z - d / 2,
      maxZ: z + d / 2,
      axis: isZ ? 'z' : 'x',
      lowCoord:
        direction === 'north'
          ? z + d / 2
          : direction === 'south'
            ? z - d / 2
            : direction === 'east'
              ? x - w / 2
              : x + w / 2,
      highCoord:
        direction === 'north'
          ? z - d / 2
          : direction === 'south'
            ? z + d / 2
            : direction === 'east'
              ? x + w / 2
              : x - w / 2,
      lowY,
      highY,
    });
  };

  const addStairs = (
    x: number,
    z: number,
    w: number,
    d: number,
    totalHeight: number,
    steps: number,
    direction: 'north' | 'south',
  ) => {
    const stepD = d / steps;
    const stepH = totalHeight / steps;
    for (let i = 0; i < steps; i++) {
      const h = stepH * (i + 1);
      const offsetZ =
        direction === 'north'
          ? d / 2 - stepD * (i + 0.5)
          : -d / 2 + stepD * (i + 0.5);
      addBox(x, z + offsetZ, w, h, stepD + 0.02, true, 0);
    }
  };

  if (missionType === 'landing_zone') {
    // Mission 1: Open Canyon with twin elevated lookout decks + center stair platform
    addBox(-7, 26, 4.4, 1.5, 1.5, true);
    addBox(7, 26, 4.4, 1.5, 1.5, true);

    addBox(0, 4, 8.5, 2.6, 6.0, true);
    addStairs(0, 9.5, 4.2, 5.0, 2.6, 6, 'north');
    addStairs(0, -1.5, 4.2, 5.0, 2.6, 6, 'south');

    addBox(-17, 10, 7.0, 3.2, 7.0, true);
    addRamp(-17, 17.5, 4.2, 8.0, 0, 3.2, 'north');
    addBox(-14.2, 10, 0.9, 1.1, 4.4, true, 3.2);

    addBox(17, 10, 7.0, 3.2, 7.0, true);
    addRamp(17, 17.5, 4.2, 8.0, 0, 3.2, 'north');
    addBox(14.2, 10, 0.9, 1.1, 4.4, true, 3.2);

    addBox(-10, -7, 3.8, 1.4, 3.4, false);
    addBox(-12.5, -9, 3.4, 2.6, 3.2, false);
    addBox(10, -8, 3.8, 1.4, 3.4, false);
    addBox(12.5, -10, 3.4, 2.6, 3.2, false);

    addBox(0, -25, 12.0, 3.4, 5.5, true);
    addRamp(-10.0, -25, 8.0, 4.0, 0, 3.4, 'east');
    addRamp(10.0, -25, 8.0, 4.0, 0, 3.4, 'west');
  } else if (missionType === 'alien_outpost') {
    // Mission 2: Fortified Multi-Level Alien Outpost with central high fortress & 4 ramps
    addBox(0, 0, 11.0, 3.6, 11.0, true);
    addRamp(0, 9.5, 4.4, 8.0, 0, 3.6, 'north');
    addRamp(0, -9.5, 4.4, 8.0, 0, 3.6, 'south');
    addRamp(-9.5, 0, 8.0, 4.4, 0, 3.6, 'east');
    addRamp(9.5, 0, 8.0, 4.4, 0, 3.6, 'west');

    // Four flanking watchtowers
    addBox(-22, 16, 6.0, 2.6, 6.0, true);
    addStairs(-22, 21.5, 3.6, 5.0, 2.6, 6, 'north');
    addBox(22, 16, 6.0, 2.6, 6.0, true);
    addStairs(22, 21.5, 3.6, 5.0, 2.6, 6, 'north');

    addBox(-22, -16, 6.0, 2.6, 6.0, true);
    addBox(22, -16, 6.0, 2.6, 6.0, true);

    // Tactical cover barriers
    addBox(-10, 24, 5.0, 1.6, 1.5, true);
    addBox(10, 24, 5.0, 1.6, 1.5, true);
    addBox(-14, -24, 5.0, 1.8, 1.8, false);
    addBox(14, -24, 5.0, 1.8, 1.8, false);
  } else {
    // Mission 3: Boss Citadel Colosseum — open central Boss Dais + 4 elevated ring bunkers
    addBox(-18, 18, 7.5, 2.8, 6.0, true);
    addRamp(-18, 25.0, 4.0, 8.0, 0, 2.8, 'north');
    addBox(-14.7, 18, 0.9, 1.1, 4.4, true, 2.8);

    addBox(18, 18, 7.5, 2.8, 6.0, true);
    addRamp(18, 25.0, 4.0, 8.0, 0, 2.8, 'north');
    addBox(14.7, 18, 0.9, 1.1, 4.4, true, 2.8);

    addBox(-18, -18, 7.5, 2.8, 6.0, true);
    addRamp(-18, -25.0, 4.0, 8.0, 0, 2.8, 'south');

    addBox(18, -18, 7.5, 2.8, 6.0, true);
    addRamp(18, -25.0, 4.0, 8.0, 0, 2.8, 'south');

    // Ring of jumpable cover pillars around the central Boss arena
    addBox(-12, 0, 2.6, 2.2, 4.8, true);
    addBox(12, 0, 2.6, 2.2, 4.8, true);
    addBox(0, 15, 5.2, 1.6, 1.8, true);
    addBox(0, -15, 5.2, 1.6, 1.8, true);
  }

  // Drop-Pod behind spawn
  const spawnZ = missionType === 'boss_citadel' ? 32 : 35;
  const podGroup = new THREE.Group();
  const podBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 2.2, 4.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 }),
  );
  podBody.position.y = 2.1;
  podGroup.add(podBody);
  const podGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.6, 0.35, 8),
    new THREE.MeshBasicMaterial({ color: pal.glowTrim }),
  );
  podGlow.position.y = 3.2;
  podGroup.add(podGlow);
  podGroup.position.set(0, 0, spawnZ + 7);
  scene.add(podGroup);
  colliders.push({
    minX: -2.3,
    maxX: 2.3,
    minZ: spawnZ + 4.7,
    maxZ: spawnZ + 9.3,
    minY: 0,
    maxY: 4.5,
  });

  return {
    colliders,
    ramps,
    arenaRadius: arenaRadius - 2.5,
    spawnPoint: new THREE.Vector3(0, 1.75, spawnZ),
    checkpointPoints: [
      new THREE.Vector3(0, 1.75, spawnZ),
      new THREE.Vector3(0, 1.75, 20),
      new THREE.Vector3(0, 1.75, -18),
    ],
  };
}
