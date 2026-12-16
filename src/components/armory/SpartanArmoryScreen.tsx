import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Check, Compass, Crosshair, Lock, Shield, Sparkles } from 'lucide-react';
import { COSMETICS, getCosmeticById, type CosmeticCategory } from '../../curriculum/cosmetics';
import { WEAPON_ORDER, WEAPONS } from '../../types/combat';
import { PLANET_MAP } from '../../curriculum/planets';
import { useGameStore } from '../../store/gameStore';

const SpartanTurntable3D: React.FC<{
  armorHex: number;
  visorHex: number;
  blasterHex: number;
  boltHex: number;
  novaHex: number;
}> = ({ armorHex, visorHex, blasterHex, boltHex, novaHex }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const matsRef = useRef<{
    armor: THREE.MeshStandardMaterial;
    visor: THREE.MeshStandardMaterial;
    blaster: THREE.MeshStandardMaterial;
    bolt: THREE.MeshBasicMaterial;
    nova: THREE.MeshBasicMaterial;
  } | null>(null);

  useEffect(() => {
    const el = mountRef.current;
    if (!el) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x091221);

    const camera = new THREE.PerspectiveCamera(42, el.clientWidth / Math.max(1, el.clientHeight), 0.1, 50);
    camera.position.set(0, 1.85, 5.2);
    camera.lookAt(0, 1.45, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 1.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    // Pedestal
    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.55, 0.25, 24),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.35 }),
    );
    ped.position.y = 0.12;
    scene.add(ped);

    const pedRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.36, 0.04, 8, 32),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    pedRing.rotation.x = Math.PI / 2;
    pedRing.position.y = 0.25;
    scene.add(pedRing);

    const armorMat = new THREE.MeshStandardMaterial({ color: armorHex, roughness: 0.38, metalness: 0.45 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 });
    const visorMat = new THREE.MeshStandardMaterial({
      color: visorHex,
      emissive: visorHex,
      emissiveIntensity: 0.35,
      metalness: 0.85,
      roughness: 0.15,
    });
    const blasterMat = new THREE.MeshStandardMaterial({ color: blasterHex, metalness: 0.6, roughness: 0.35 });
    const boltMat = new THREE.MeshBasicMaterial({ color: boltHex });
    const novaMat = new THREE.MeshBasicMaterial({ color: novaHex });

    matsRef.current = { armor: armorMat, visor: visorMat, blaster: blasterMat, bolt: boltMat, nova: novaMat };

    const ranger = new THREE.Group();
    ranger.position.y = 0.25;

    // Legs
    for (const sx of [-0.26, 0.26]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.95, 0.3), armorMat);
      leg.position.set(sx, 0.48, 0);
      ranger.add(leg);
    }

    // Chestplate
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.92, 0.46), armorMat);
    torso.position.y = 1.42;
    ranger.add(torso);

    // Undersuit waist
    const waist = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.2, 0.36), darkMat);
    waist.position.y = 0.96;
    ranger.add(waist);

    // Pauldrons (Halo Spartan shoulders)
    for (const sx of [-0.56, 0.56]) {
      const pauldron = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), armorMat);
      pauldron.position.set(sx, 1.72, 0);
      ranger.add(pauldron);
    }

    // Helmet + Reflective Visor
    const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.48, 0.5), armorMat);
    helmet.position.y = 2.18;
    ranger.add(helmet);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.2, 0.12), visorMat);
    visor.position.set(0, 2.2, 0.23);
    ranger.add(visor);

    // Held Blaster
    const gun = new THREE.Group();
    const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, 0.85), blasterMat);
    const gunGlow = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.05, 0.55), boltMat);
    gunGlow.position.y = 0.04;
    gun.add(gunBody, gunGlow);
    gun.position.set(0.42, 1.38, 0.48);
    gun.rotation.y = -0.15;
    ranger.add(gun);

    // Floating Nova AI Orb
    const nova = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), novaMat);
    nova.position.set(-0.85, 2.35, 0.2);
    ranger.add(nova);

    scene.add(ranger);

    let rafId = 0;
    let t = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      t += 0.016;
      ranger.rotation.y += 0.008;
      nova.position.y = 2.35 + Math.sin(t * 3) * 0.1;
      nova.rotation.y += 0.04;
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!el) return;
      camera.aspect = el.clientWidth / Math.max(1, el.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === el) el.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const mats = matsRef.current;
    if (!mats) return;
    mats.armor.color.setHex(armorHex);
    mats.visor.color.setHex(visorHex);
    mats.visor.emissive.setHex(visorHex);
    mats.blaster.color.setHex(blasterHex);
    mats.bolt.color.setHex(boltHex);
    mats.nova.color.setHex(novaHex);
  }, [armorHex, visorHex, blasterHex, boltHex, novaHex]);

  return <div ref={mountRef} className="w-full h-72 sm:h-96 rounded-2xl overflow-hidden border border-cyan-500/30" />;
};

export const SpartanArmoryScreen: React.FC = () => {
  const {
    starCrystals,
    unlockedWeapons,
    equippedWeapon,
    armory,
    setEquippedWeapon,
    buyOrEquipCosmetic,
    setScreen,
  } = useGameStore();

  const [tab, setTab] = useState<'blasters' | CosmeticCategory>('blasters');

  const armorItem = getCosmeticById(armory.armorId);
  const visorItem = getCosmeticById(armory.visorId);
  const blasterSkin = getCosmeticById(armory.blasterSkinId);
  const novaItem = getCosmeticById(armory.novaId);
  const weaponDef = WEAPONS[equippedWeapon];

  const categories: Array<{ id: 'blasters' | CosmeticCategory; label: string }> = [
    { id: 'blasters', label: 'Blasters' },
    { id: 'armor', label: 'Armor' },
    { id: 'visor', label: 'Visor' },
    { id: 'blaster', label: 'Blaster Skin' },
    { id: 'nova', label: 'Nova AI' },
  ];

  return (
    <div className="h-full w-full overflow-y-auto touch-pan-y bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950/70 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-5 pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Shield className="w-4 h-4" />
              Star Ranger Hangar
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">Spartan Armory</h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-slate-900 border border-amber-400/40 px-3.5 py-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="text-sm font-black text-amber-200">{starCrystals} Crystals</span>
            </div>
            <button
              onClick={() => setScreen('galaxy_map')}
              className="rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-4 py-2 text-sm flex items-center gap-1.5 transition"
            >
              <Compass className="w-4 h-4" />
              Galaxy Map
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-start">
          {/* Left: 3D Turntable */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            <SpartanTurntable3D
              armorHex={armorItem.hexNum}
              visorHex={visorItem.hexNum}
              blasterHex={blasterSkin.hexNum}
              boltHex={weaponDef.boltColorHex}
              novaHex={novaItem.hexNum}
            />
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3 text-xs text-slate-300 flex flex-wrap justify-between gap-2">
              <span>
                <strong className="text-cyan-300">Weapon:</strong> {weaponDef.name}
              </span>
              <span>
                <strong className="text-emerald-300">Armor:</strong> {armorItem.name}
              </span>
            </div>
          </div>

          {/* Right: Loadout & Cosmetics Shop */}
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setTab(c.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold border transition ${
                    tab === c.id
                      ? 'bg-cyan-500 text-slate-950 border-cyan-200'
                      : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-500/50'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {tab === 'blasters' ? (
              <div className="grid sm:grid-cols-2 gap-3">
                {WEAPON_ORDER.map((wId) => {
                  const w = WEAPONS[wId];
                  const unlocked = unlockedWeapons.includes(wId);
                  const equipped = equippedWeapon === wId;
                  const planetName =
                    w.unlockPlanet === 'starter' ? 'Starter' : PLANET_MAP[w.unlockPlanet].name;

                  return (
                    <button
                      key={wId}
                      onClick={() => unlocked && setEquippedWeapon(wId)}
                      disabled={!unlocked}
                      className={`text-left rounded-2xl p-4 border-2 transition flex flex-col justify-between gap-2 ${
                        equipped
                          ? 'bg-cyan-950/60 border-cyan-400'
                          : unlocked
                            ? 'bg-slate-900/90 border-slate-700 hover:border-cyan-500/60'
                            : 'bg-slate-950/70 border-slate-800 opacity-75 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black text-white flex items-center gap-1.5 text-sm">
                          <Crosshair className="w-4 h-4 text-cyan-300" />
                          {w.name}
                        </span>
                        {equipped ? (
                          <span className="text-[11px] font-bold bg-cyan-500 text-slate-950 px-2 py-0.5 rounded-full">
                            Equipped
                          </span>
                        ) : !unlocked ? (
                          <Lock className="w-4 h-4 text-slate-500" />
                        ) : null}
                      </div>
                      <p className="text-xs text-slate-300">{w.description}</p>
                      <div className="text-[11px] font-semibold text-amber-300">
                        {unlocked ? 'Unlocked' : `Beat Boss on ${planetName} to unlock`}
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {COSMETICS.filter((c) => c.category === tab).map((item) => {
                  const owned = armory.unlockedCosmeticIds.includes(item.id);
                  const equipped =
                    armory.armorId === item.id ||
                    armory.visorId === item.id ||
                    armory.blasterSkinId === item.id ||
                    armory.novaId === item.id;
                  const canAfford = starCrystals >= item.cost;

                  return (
                    <button
                      key={item.id}
                      onClick={() => buyOrEquipCosmetic(item.id, item.category)}
                      disabled={!owned && !canAfford}
                      className={`rounded-2xl p-4 border-2 flex items-center justify-between gap-3 transition ${
                        equipped
                          ? 'bg-emerald-950/50 border-emerald-400'
                          : owned
                            ? 'bg-slate-900 border-slate-700 hover:border-cyan-400'
                            : canAfford
                              ? 'bg-slate-900 border-amber-400/50 hover:border-amber-300'
                              : 'bg-slate-950/60 border-slate-800 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className="w-8 h-8 rounded-full border-2 border-white/50 shrink-0"
                          style={{ backgroundColor: item.hex }}
                        />
                        <div className="text-left">
                          <div className="text-sm font-black text-white">{item.name}</div>
                          <div className="text-xs text-slate-400">
                            {equipped ? 'Equipped' : owned ? 'Owned — Tap to equip' : `${item.cost} Crystals`}
                          </div>
                        </div>
                      </div>
                      {equipped ? (
                        <Check className="w-5 h-5 text-emerald-400" />
                      ) : !owned ? (
                        <span className="text-xs font-black text-amber-300">{item.cost} ★</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
