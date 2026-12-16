# Math Monster Planet

**A 3D sci-fi first-person shooter inspired by *Halo: Combat Evolved*, powered by Singapore Math pedagogy** (Concrete–Pictorial–Abstract scaffolding, number bonds, mental math strategies, area models, and bar modeling) for elementary school students (Grades 1–5).

**Play live:** https://nicksuch.github.io/math-monster-planet/

---

## Highlights

- **Tactical Visor Shield Decoding (1 Solve = 3–5 Shields Shattered):** Aliens patrol in linked squads of 3–5 protected by synchronized hexagonal shields. Aim at a squad and press `E` / `Right-Click` (or tap **DECODE**) to pause combat, solve one Singapore Math problem with optional **Holo-Scanner** CPA visual scaffolding (`Abstract → Pictorial → Concrete`), and shatter every shield in the squad at once!
- **4 Operation Planets × Grades 1–5 Adaptive Scaling (12 3D Missions):**
  - **Planet Addara (Addition):** Emerald Ring-Canyon • *Sumlings & Bond-Brutes* • Boss: *Arch-Synthesizer Suma*
  - **Planet Subterra (Subtraction):** Crimson Volcanic Mesa • *Void-Skirmishers & Rift-Stalkers* • Boss: *Commander Null-Vex*
  - **Planet Multiplix (Multiplication):** Sapphire Ice Spires • *Array-Drones & Swarm-Weavers* • Boss: *Overlord Matrix-9*
  - **Planet Dividia (Division):** Golden Ancient Monoliths • *Shard-Sentinels & Split-Titans* • Boss: *The Grand Divisor*
- **3-Phase Giant Planet Bosses:** Bosses hover inside a glowing **Stasis Capsule** until their underlings are cleared, then release for 3 dramatic shield-decode phases with reinforcement waves.
- **3 Shipboard Transition Stages:**
  1. **Star Map Navigation** — Singapore Math word problems & bar-model breakdowns to plot warp jumps.
  2. **Transmission Decoder** — Mental-math decryption terminal between Missions 1 & 2.
  3. **Cargo Bay Packer** — Interactive equal-groups & part-whole bar-model workbench granting a **150-point Boss Over-Shield**.
- **5 Unlockable Sci-Fi Blasters & 3D Spartan Armory:** Unlock the *Nova Plasma Pistol*, *Tri-Scatter Blaster*, *EMP Pulse Launcher*, and *Prism Beam Carbine*, and customize armor, visor tints, blaster skins, and Nova AI holos on a rotating 3D turntable.
- **Parent & Educator Dashboard:** Adult-gated Grades 1–5 × 4-Operation CPA mastery heatmap, misconception tracker, Homework Skill Pinning, configurable *"Armor Recharging"* session cap, and local JSON export/import.
- **Desktop FPS First, iPad PWA Ready & COPPA-Safe:** WASD + Mouse Pointer-Lock + `Esc` auto-pause on desktop, dual-zone touch controls with aim-assist on iPad, Zen Mode, Read-Aloud TTS, Wide Text, High Contrast, Calm Motion, offline service worker, and 100% local `IndexedDB` persistence.

---

## Install on iPad (Offline PWA)

1. Open https://nicksuch.github.io/math-monster-planet/ in **Safari** on your iPad.
2. Tap **Share → Add to Home Screen → Add**.
3. Open it once while online so the service worker caches all assets for offline play.

---

## Local Development

```bash
npm install
npm run dev          # http://localhost:5173
npm run dev -- --host # Expose on local Wi-Fi for iPad testing
npm test             # Run 2,400+ seeded Singapore Math & mastery checks
npm run build        # Type-check and build production bundle
```

For full design details and roadmap (including upcoming Milestone 5 Land & Air Vehicles), see [spec.md](./spec.md).
