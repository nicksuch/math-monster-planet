import * as THREE from 'three';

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
  /** Axis along which elevation rises */
  axis: 'x' | 'z';
  /** Coordinate where height == lowY */
  lowCoord: number;
  /** Coordinate where height == highY */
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

/**
 * Builds Planet Addara — Mission 1: Emerald Ring-Canyon (Halo: CE inspired)
 * with multi-level Forerunner platforms, ramps, stairs, and jumpable cover.
 */
export function buildAddaraLandingZone(scene: THREE.Scene): ArenaBuildResult {
  const colliders: BoxCollider[] = [];
  const ramps: RampCollider[] = [];
  const arenaRadius = 56;

  // Sky & atmospheric fog
  scene.background = new THREE.Color(0x0b253c);
  scene.fog = new THREE.FogExp2(0x10354b, 0.0085);

  // Lighting: bright alien sun + emerald/cyan hemisphere bounce
  const hemiLight = new THREE.HemisphereLight(0x8be9fd, 0x1b4332, 0.95);
  hemiLight.position.set(0, 60, 0);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff4d6, 1.35);
  sunLight.position.set(42, 68, 28);
  scene.add(sunLight);

  // Ground terrain
  const groundGeo = new THREE.CylinderGeometry(arenaRadius + 6, arenaRadius + 8, 2, 48);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x1e563f,
    roughness: 0.88,
    metalness: 0.05,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.y = -1;
  scene.add(ground);

  // Subtle decorative path rings on canyon floor
  const pathMat = new THREE.MeshStandardMaterial({
    color: 0x2b6e52,
    roughness: 0.9,
  });
  const centerPad = new THREE.Mesh(new THREE.CylinderGeometry(9, 9.6, 0.14, 24), pathMat);
  centerPad.position.set(0, 0.05, 0);
  scene.add(centerPad);

  // Iconic Halo-style orbital ring arcing high across the sky
  const ringGeo = new THREE.TorusGeometry(190, 9, 12, 80);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.35,
  });
  const haloRing = new THREE.Mesh(ringGeo, ringMat);
  haloRing.position.set(0, 25, -40);
  haloRing.rotation.x = Math.PI * 0.42;
  haloRing.rotation.y = Math.PI * 0.18;
  scene.add(haloRing);

  const innerRingGeo = new THREE.TorusGeometry(188, 2.2, 8, 80);
  const innerRingMat = new THREE.MeshBasicMaterial({
    color: 0x6ee7b7,
    transparent: true,
    opacity: 0.65,
  });
  const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
  innerRing.position.copy(haloRing.position);
  innerRing.rotation.copy(haloRing.rotation);
  scene.add(innerRing);

  // Starfield speckles in upper sky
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
  const starMat = new THREE.PointsMaterial({ color: 0xe0f2fe, size: 1.4 });
  scene.add(new THREE.Points(starGeo, starMat));

  // Perimeter canyon rock cliffs
  const cliffMat = new THREE.MeshStandardMaterial({
    color: 0x2a4549,
    roughness: 0.92,
    flatShading: true,
  });
  const cliffCount = 28;
  for (let i = 0; i < cliffCount; i++) {
    const angle = (i / cliffCount) * Math.PI * 2;
    const h = 11 + ((i * 7) % 10);
    const w = 13 + ((i * 3) % 5);
    const cliff = new THREE.Mesh(new THREE.DodecahedronGeometry(w * 0.65, 0), cliffMat);
    cliff.scale.set(1.2, h / (w * 0.65), 0.9);
    cliff.position.set(
      Math.cos(angle) * (arenaRadius + 4),
      h * 0.35,
      Math.sin(angle) * (arenaRadius + 4),
    );
    cliff.rotation.y = angle;
    scene.add(cliff);
  }

  // Materials
  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.45,
    metalness: 0.55,
  });
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.5,
    metalness: 0.5,
  });
  const glowTrimMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  const rampGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x38575b,
    roughness: 0.9,
    flatShading: true,
  });

  // Helper: solid climbable/jumpable box from baseY to baseY + h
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

  // Helper: smooth walkable ramp (rendered as a sleek sloped Forerunner wedge)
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

    // Build visual ramp slab tilted along the slope
    const slabThickness = 0.36;
    const slabGeo = isZ
      ? new THREE.BoxGeometry(w, slabThickness, slopeLen)
      : new THREE.BoxGeometry(slopeLen, slabThickness, d);
    const slab = new THREE.Mesh(slabGeo, deckMat);
    slab.position.set(x, lowY + height / 2 - slabThickness / 2, z);

    // Side glowing guide rails so players immediately spot climbable ramps
    const railGeo = isZ
      ? new THREE.BoxGeometry(0.14, 0.14, slopeLen)
      : new THREE.BoxGeometry(slopeLen, 0.14, 0.14);
    const railL = new THREE.Mesh(railGeo, rampGlowMat);
    const railR = new THREE.Mesh(railGeo, rampGlowMat);

    if (direction === 'north') {
      // Rises toward -Z
      slab.rotation.x = angle;
      railL.position.set(-w / 2 + 0.1, 0.22, 0);
      railR.position.set(w / 2 - 0.1, 0.22, 0);
    } else if (direction === 'south') {
      // Rises toward +Z
      slab.rotation.x = -angle;
      railL.position.set(-w / 2 + 0.1, 0.22, 0);
      railR.position.set(w / 2 - 0.1, 0.22, 0);
    } else if (direction === 'east') {
      // Rises toward +X
      slab.rotation.z = angle;
      railL.position.set(0, 0.22, -d / 2 + 0.1);
      railR.position.set(0, 0.22, d / 2 - 0.1);
    } else {
      // Rises toward -X
      slab.rotation.z = -angle;
      railL.position.set(0, 0.22, -d / 2 + 0.1);
      railR.position.set(0, 0.22, d / 2 - 0.1);
    }

    slab.add(railL, railR);
    scene.add(slab);

    // Register analytical ramp collider
    const minX = x - w / 2;
    const maxX = x + w / 2;
    const minZ = z - d / 2;
    const maxZ = z + d / 2;
    ramps.push({
      minX,
      maxX,
      minZ,
      maxZ,
      axis: isZ ? 'z' : 'x',
      lowCoord:
        direction === 'north'
          ? maxZ
          : direction === 'south'
            ? minZ
            : direction === 'east'
              ? minX
              : maxX,
      highCoord:
        direction === 'north'
          ? minZ
          : direction === 'south'
            ? maxZ
            : direction === 'east'
              ? maxX
              : minX,
      lowY,
      highY,
    });
  };

  // Helper: Forerunner staircase (built from real step colliders + glowing risers)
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

  // === MULTI-LEVEL CANYON ARCHITECTURE ===

  // 1. Near Landing Zone: Jumpable low cover walls (height 1.5 — easy to hop onto!)
  addBox(-7, 26, 4.4, 1.5, 1.5, true);
  addBox(7, 26, 4.4, 1.5, 1.5, true);

  // 2. Center Forerunner Command Platform (elevated y = 2.6) with front & back stairs
  addBox(0, 4, 8.5, 2.6, 6.0, true);
  addStairs(0, 9.5, 4.2, 5.0, 2.6, 6, 'north'); // Climb up from player side (+Z -> -Z)
  addStairs(0, -1.5, 4.2, 5.0, 2.6, 6, 'south'); // Descend toward far canyon

  // 3. West Elevated Lookout Deck (y = 3.2) + long glowing ramp from the south
  addBox(-17, 10, 7.0, 3.2, 7.0, true);
  addRamp(-17, 17.5, 4.2, 8.0, 0, 3.2, 'north');
  // Low parapet cover on top of West Deck
  addBox(-14.2, 10, 0.9, 1.1, 4.4, true, 3.2);

  // 4. East Elevated Lookout Deck (y = 3.2) + long glowing ramp from the south
  addBox(17, 10, 7.0, 3.2, 7.0, true);
  addRamp(17, 17.5, 4.2, 8.0, 0, 3.2, 'north');
  // Low parapet cover on top of East Deck
  addBox(14.2, 10, 0.9, 1.1, 4.4, true, 3.2);

  // 5. Mid-Canyon Stepped Alien Boulders (jumpable 1.4m -> 2.6m rock ledges)
  addBox(-10, -7, 3.8, 1.4, 3.4, false);
  addBox(-12.5, -9, 3.4, 2.6, 3.2, false);
  addBox(10, -8, 3.8, 1.4, 3.4, false);
  addBox(12.5, -10, 3.4, 2.6, 3.2, false);

  // 6. Far Canyon Outpost Overlook (elevated y = 3.4) with twin side ramps
  addBox(0, -25, 12.0, 3.4, 5.5, true);
  addRamp(-10.0, -25, 8.0, 4.0, 0, 3.4, 'east');
  addRamp(10.0, -25, 8.0, 4.0, 0, 3.4, 'west');

  // Drop-Pod behind player spawn
  const podGroup = new THREE.Group();
  const podBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 2.2, 4.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.4 }),
  );
  podBody.position.y = 2.1;
  podGroup.add(podBody);
  const podGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.6, 0.35, 8),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
  );
  podGlow.position.y = 3.2;
  podGroup.add(podGlow);
  podGroup.position.set(0, 0, 42);
  scene.add(podGroup);
  colliders.push({ minX: -2.3, maxX: 2.3, minZ: 39.7, maxZ: 44.3, minY: 0, maxY: 4.5 });

  return {
    colliders,
    ramps,
    arenaRadius: arenaRadius - 2.5,
    spawnPoint: new THREE.Vector3(0, 1.75, 35),
    checkpointPoints: [
      new THREE.Vector3(0, 1.75, 35),
      new THREE.Vector3(0, 4.35, 4), // Respawn right on top of the Center Command Platform!
      new THREE.Vector3(0, 1.75, -12),
    ],
  };
}
