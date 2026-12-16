import * as THREE from 'three';

interface Particle {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface ShockwaveRing {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  maxScale: number;
}

export class EffectsManager {
  private scene: THREE.Scene;
  private particles: Particle[] = [];
  private rings: ShockwaveRing[] = [];
  private sharedBoxGeo = new THREE.OctahedronGeometry(0.16, 0);
  private sharedRingGeo = new THREE.RingGeometry(0.5, 0.78, 24);

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  spawnDeflectSparks(pos: THREE.Vector3, colorHex: number) {
    const mat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < 6; i++) {
      const mesh = new THREE.Mesh(this.sharedBoxGeo, mat);
      mesh.position.copy(pos);
      mesh.scale.setScalar(0.65);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 9,
          Math.random() * 5 + 1.5,
          (Math.random() - 0.5) * 9,
        ),
        life: 0.28,
        maxLife: 0.28,
      });
    }
  }

  spawnShieldShatter(pos: THREE.Vector3, colorHex: number) {
    // Expanding EMP shockwave ring
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const ring = new THREE.Mesh(this.sharedRingGeo, ringMat);
    ring.position.copy(pos);
    ring.rotation.x = -Math.PI / 2;
    this.scene.add(ring);
    this.rings.push({ mesh: ring, life: 0.55, maxLife: 0.55, maxScale: 6.5 });

    // Glowing shield shards bursting outward
    const shardMat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < 12; i++) {
      const mesh = new THREE.Mesh(this.sharedBoxGeo, shardMat);
      mesh.position.copy(pos);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 12,
          Math.random() * 7 + 2,
          (Math.random() - 0.5) * 12,
        ),
        life: 0.55,
        maxLife: 0.55,
      });
    }
  }

  spawnAlienPop(pos: THREE.Vector3, colorHex: number) {
    // Kid-friendly stardust teleport pop
    const starMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const accentMat = new THREE.MeshBasicMaterial({ color: colorHex });
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(this.sharedBoxGeo, i % 2 === 0 ? starMat : accentMat);
      mesh.position.copy(pos);
      mesh.scale.setScalar(1.1);
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        velocity: new THREE.Vector3(
          (Math.random() - 0.5) * 10,
          Math.random() * 8 + 3,
          (Math.random() - 0.5) * 10,
        ),
        life: 0.65,
        maxLife: 0.65,
      });
    }
  }

  update(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.mesh.position.addScaledVector(p.velocity, dt);
      p.velocity.y -= 14 * dt;
      p.mesh.rotation.x += 6 * dt;
      p.mesh.rotation.y += 6 * dt;
      const ratio = p.life / p.maxLife;
      p.mesh.scale.setScalar(Math.max(0.05, ratio));
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      if (r.life <= 0) {
        this.scene.remove(r.mesh);
        (r.mesh.material as THREE.Material).dispose();
        this.rings.splice(i, 1);
        continue;
      }
      const progress = 1 - r.life / r.maxLife;
      const scale = 1 + progress * r.maxScale;
      r.mesh.scale.setScalar(scale);
      (r.mesh.material as THREE.MeshBasicMaterial).opacity = (1 - progress) * 0.9;
    }
  }

  dispose() {
    for (const p of this.particles) this.scene.remove(p.mesh);
    for (const r of this.rings) {
      this.scene.remove(r.mesh);
      (r.mesh.material as THREE.Material).dispose();
    }
    this.particles = [];
    this.rings = [];
    this.sharedBoxGeo.dispose();
    this.sharedRingGeo.dispose();
  }
}
