# Math Monster Planet — Game Design & Technical Specification

> **A 3D sci-fi first-person shooter inspired by *Halo: Combat Evolved*, powered by Singapore Math pedagogy** (Concrete–Pictorial–Abstract scaffolding, number bonds, mental math strategies, and bar modeling) for elementary school students (Grades 1–5).

---

## 1. Product Overview & Design Pillars

### Concept
Players step into the boots of a young **Star Ranger** traveling across four alien worlds—each dedicated to a core arithmetic operation (**Addition**, **Subtraction**, **Multiplication**, **Division**)—to push back quirky, colorful alien monster factions.

Aliens patrol in squads of **3–5** protected by synchronized energy shields. Standard blaster fire bounces harmlessly off locked shields; to break them, the player aims at a squad and activates their **Tactical Visor (Shield Decoder)**, pausing combat to solve **one** Singapore Math problem. Solving it triggers an EMP shatter wave that drops the shields of all 3–5 aliens in that squad at once, snapping back into real-time 3D Halo-style action. Between 3D missions, players complete interactive shipboard transition stages—plotting warp jumps, decoding alien transmissions, and packing dropship cargo using bar models and number bonds.

### Core Design Pillars
1. **Tactical Math, Zero Panic:** Activating the Shield Decoder pauses 3D combat cleanly so learners can think through Singapore Math strategies (Make-a-Ten, compensation, distributive arrays, equal-groups sharing) without being shot or rushed.
2. **One Problem → Squad-Wide Payoff:** Solving a single math problem shatters shields for 3–5 enemies at once, making math feel like a powerful sci-fi tactical superpower rather than a tedious tollgate on every enemy.
3. **Classic *Halo: CE* Feel, Kid-Friendly Tone:** Stylized low-poly alien ring-canyons, ice spires, volcanic mesas, and ancient monoliths; recharging energy shields; glowing plasma bolts; distinct unlockable sci-fi blasters; aliens that pop into sparkling stardust/teleport beams when defeated; and gentle checkpoint respawns with zero harsh "Game Over" screens.
4. **Grades 1–5 Adaptive Depth Across All 4 Operations:** Players can visit any planet in any order; problem generators scale smoothly to the pilot's selected Grade (1–5) and adaptive CPA mastery—even introducing Grade 1 learners to concrete equal-groups multiplication and fair-sharing division.
5. **Desktop FPS First, iPad Touch Ready & Offline-First:** Crisp WASD + Pointer-Lock mouse controls on desktop, paired with dual-zone touch controls + aim-assist for iPad/tablets, full offline PWA support, and local-only `IndexedDB` persistence (zero ads, COPPA-safe).

---

## 2. Pedagogical Architecture (Singapore Math Engine)

### 2.1 The CPA Tier System (Holo-Scanner Scaffolding)
Every Shield Decode problem and transition puzzle supports three visual scaffolding tiers:
- **Abstract (Tier 3):** Pure symbolic equation or mental-math decomposition prompt (e.g., `7 × 8 = ?`, `43 − 18 = ?`).
- **Pictorial (Tier 2):** Interactive SVG Singapore Math visual models overlaid inside the Tactical Visor:
  - *Number Bonds* (part-part-whole decomposition, e.g., splitting `8 + 5` into `8 + 2 + 3`)
  - *Ten-Frames & Place-Value Discs* (regrouping tens/ones for addition & subtraction)
  - *Area Models & Dot Arrays* (distributive multiplication, e.g., `7 × 8 = (5 × 8) + (2 × 8)`)
  - *Bar Models / Tape Diagrams* (part-whole, comparison, and equal-parts sharing for division & Cargo Bay Packer)
- **Concrete (Tier 1):** Manipulable visual counters/energy cells where the student groups, splits, or counts glowing alien shield cores directly to discover the answer.

**Dynamic Step-Down Rule:** Missing a problem twice—or tapping the **Holo-Scanner** button inside the Tactical Visor—automatically steps down one tier (`Abstract → Pictorial → Concrete`) with a coaching tip from the suit AI companion (**Nova**).

### 2.2 Four Operation Planets × Grades 1–5 Scaling

Players can travel freely between all four planets from the Star Map. Each planet focuses on one operation, with math complexity scaling dynamically by the player's **Grade Level (1–5)** and **Mastery State**:

| Planet | Operation | Biome (Halo-Inspired) | Alien Race | Planet Boss | Grade 1 | Grade 2 | Grade 3 | Grade 4 | Grade 5 |
|---|---|---|---|---|---|---|---|---|---|
| **Planet Addara** | **Addition** | Emerald Ring-Canyon (lush grass, sky-ring arc, forerunner bridges) | **Sumlings & Bond-Brutes** (amber/emerald crystalline creatures) | **Arch-Synthesizer Suma** | Make-a-Ten within 20 (`8 + 5`) | 2-digit mental addition & compensation (`48 + 27`) | 3-digit regrouping & friendly-number jumps (`295 + 148`) | Multi-digit & decimal tenths (`3.8 + 2.5`) | Multi-step decimals & fractions with like/related denominators |
| **Planet Subterra** | **Subtraction** | Crimson Volcanic Mesa (basalt canyons, glowing magma vents) | **Void-Skirmishers & Rift-Stalkers** (violet/crimson sleek aliens) | **Commander Null-Vex** | Subtract within 20 via ten-frames (`14 − 6`) | 2-digit compensation & count-up (`62 − 29`) | 3-digit subtraction across zeros (`402 − 158`) | Multi-digit & decimal subtraction (`7.4 − 2.8`) | Fraction & decimal difference word problems |
| **Planet Multiplix** | **Multiplication** | Sapphire Ice Spires (glacial valleys, glowing crystal towers) | **Array-Drones & Swarm-Weavers** (cobalt/cyan geometric bots in array packs) | **Overlord Matrix-9** | Concrete equal groups (`3 groups of 2`) | Facts `2, 3, 4, 5, 10` with dot arrays | Distributive `6–9` (`7 × 8 → 5×8 + 2×8`) | 2-digit × 1-digit & 2-digit × 2-digit area models | Multi-digit & decimal scaling (`0.6 × 40`, order of ops) |
| **Planet Dividia** | **Division** | Golden Ancient Monoliths (sunlit sandstone ruins, hovering prism rings) | **Shard-Sentinels & Split-Titans** (gold/teal prism guardians) | **The Grand Divisor** | Fair-sharing concrete groups (`12 shared by 3`) | Inverse multiplication facts (`÷ 2, 5, 10`) | Partitive & quotitive division facts (`56 ÷ 7`) | Long division via partial quotients (`96 ÷ 4`, remainders) | Division with decimals, unit rates, & unitary bar models |

### 2.3 Adaptive Mastery & Misconception Tracking
- Each `(planet, grade, skillId)` tracks a mastery score (`0–100`), streak, average CPA tier needed, and logged misconception tags (e.g., `off_by_ten`, `forgot_regroup`, `added_instead_of_multiplied`, `distributive_split_error`, `remainder_misread`).
- Wrong answers in the Tactical Visor never end the mission; they log the misconception, trigger a brief shield-static fizzle + Nova strategy hint, and step down the CPA tier if needed.
- Spaced repetition surfaces previously missed skills during Transition Stages and Boss phases.

---

## 3. Core Gameplay Loop, 3D Combat & Transition Stages

### 3.1 Campaign Structure (12 Missions Total — 3 per Planet)
Every planet follows a cinematic 6-beat campaign loop pairing 3D FPS missions with shipboard math transition stages:

```mermaid
flowchart LR
    A["Star Map Navigation<br/>(Transition: Word Problems)"] --> B["Mission 1: Landing Zone<br/>(3D FPS — 3–4 Squads)"]
    B --> C["Transmission Decoder<br/>(Transition: Mental Math)"]
    C --> D["Mission 2: Alien Outpost<br/>(3D FPS — 4–5 Squads)"]
    D --> E["Cargo Bay Packer<br/>(Transition: Bar Models)"]
    E --> F["Mission 3: Boss Citadel<br/>(3D FPS — 3-Phase Boss)"]
    F --> G["Planet Liberated!<br/>Unlock Blaster + Crystals"]
```

### 3.2 3D FPS Combat Mechanics (*Halo: CE* Inspired)
- **Movement & Feel:** Smooth first-person movement with crisp strafing, Halo-style jump, subtle weapon bob (disabled in Calm Motion), and multi-level 3D arenas featuring climbable Forerunner stairs, glowing walkable ramps, elevated lookout decks, and jumpable cover walls/boulders.
- **Solid World & Combat Physics:** Height-aware collision lets players step up stairs, climb ramps, and stand on platforms; solid player–enemy collision prevents clipping (with a shield bounce-back spark when bumping a shielded alien); enemies and both player/enemy projectiles collide solidly with walls, cover boxes, and sloped ramp slabs.
- **Safe Pause & Inactive-Control Protection:** Pressing `Esc` (or exiting Pointer Lock on desktop) immediately pauses combat and opens the Pause Menu; enemies do not fire while desktop mouse controls are inactive.
- **Synchronized Squad Shields (3–5 Aliens per Squad):**
  - Aliens spawn in color-coded squads of 3–5 connected by faint energy tethers and surrounded by translucent hexagonal energy shields.
  - Firing at a shielded alien deflects bolts with sparks and a clear HUD prompt: `SHIELD LOCKED — [E / Right-Click] DECODE SQUAD (4)`.
- **On-Demand Tactical Visor (Shield Decoder):**
  - Aiming near any member of a shielded squad and pressing `E` / `Right-Click` (or tapping the **Decode** button on iPad) freezes 3D physics/AI and slides a sleek sci-fi Tactical Visor HUD over the viewport.
  - The Visor highlights the targeted squad count (e.g., *"4 Linked Shields Detected"*) and presents **one** Singapore Math problem with an optional **Holo-Scanner** CPA button.
  - **Correct Answer:** Visor retracts, an EMP wave ripples across all 3–5 aliens in that squad, their shields shatter with a resonant chime, and they stagger briefly—now vulnerable to blaster fire!
  - **Incorrect Answer:** No harsh penalty; shield frequency stays locked, Nova gives a targeted Singapore Math hint, and after 2 misses the Holo-Scanner automatically reveals a Pictorial/Concrete visual aid.
- **Recharging Energy Shield & Gentle Checkpoints:**
  - Classic Halo recharging shield bar at the top of the HUD (auto-recharges after 3 seconds without taking a hit, accompanied by a rising harmonic hum) plus 3 reserve Armor Cells.
  - If shields and armor deplete, the player's **Drop-Pod Stabilizer** teleports them safely to the most recent arena checkpoint with full shields and all already-cleared squads remaining cleared.
- **Unlockable Sci-Fi Arsenal:**
  1. **M-10 Pulse Rifle** *(Starter)* — Reliable automatic cyan energy bolts; crisp mid-range accuracy.
  2. **Nova Plasma Pistol** *(Unlocked: Planet Addara)* — Rapid-fire emerald bolts; holding fire charges a stun bolt that slows unshielded aliens.
  3. **Tri-Scatter Blaster** *(Unlocked: Planet Subterra)* — Wide 5-bolt spread; shreds unshielded squads at close range.
  4. **EMP Pulse Launcher** *(Unlocked: Planet Multiplix)* — Launches an arcing plasma orb that splashes unshielded enemies and deals bonus damage to Boss cores.
  5. **Prism Beam Carbine** *(Unlocked: Planet Dividia)* — High-precision golden beam rifle rewarded for completing all 4 planets.
- **Mission 3: Boss Citadel (Multi-Phase Boss Fight):**
  - Each Planet Boss hovers/strides in a bespoke 3D Citadel arena with **3 Shield Phases**.
  - Each phase requires triggering the Tactical Visor to crack a multi-step or strategy-focused Boss Shield problem, followed by dodging telegraphed plasma patterns and blasting the exposed Boss Core. Between phases, the Boss summons a small shielded minion squad (3 aliens).

### 3.3 Transition Stages (Between 3D Missions)
1. **Star Map Navigation** *(Before Mission 1 / Inter-Planet Travel)*
   - Interactive 3D/SVG galactic star chart where the player solves **2–3 multi-step Singapore Math word problems** to calculate warp fuel, jump distance, and beacon coordinates to lock onto the target planet.
   - Features Read-Aloud TTS narration and optional bar-model breakdown.
2. **Transmission Decoder** *(Between Mission 1 & Mission 2)*
   - Incoming scrambled alien radio transmission from the Outpost.
   - Players solve **3–4 number-bond / mental-math decomposition puzzles** (e.g., filling missing parts of a number bond or matching equivalent strategy expressions like `6 × 7 = (5 × 7) + (1 × 7)`) to unscramble the alien message, revealing Outpost intel and a bonus Star Crystal cache.
3. **Cargo Bay Packer** *(Between Mission 2 & Mission 3)*
   - Untimed interactive Singapore Math **bar-model & equal-groups workbench** inside the player's dropship cargo bay.
   - Players pack exact quantities of **Shield Cells, Plasma Crates, and Fuel Rods** using drag/tap unit bars and place-value crates (part-whole, comparison, and equal-groups bar models) to prep for the Boss Citadel. Completing it grants a mission-start Over-Shield boost!

### 3.4 Meta-Game: Spartan Armory & Companion AI ("Nova")
- **Star Crystals** earned from clearing squads, solving problems at higher CPA tiers (bonus for Abstract, zero penalty for using Holo-Scanner), and completing transition stages.
- **Spartan Armory (3D Turntable Preview):** Spend Star Crystals to unlock and equip:
  - Armor primary/accent colors (e.g., Ranger Olive, Cobalt Star, Solar Gold, Nebula Violet)
  - Visor tints (Gold Reflective, Cyan Holo, Emerald Pulse, Sunset Chrome)
  - Blaster skins & energy bolt colors
  - Companion AI (**Nova**) avatar holo-styles & encouragement voice presets

---

## 4. Technical Architecture & Project Structure

### Tech Stack
- **Build & Language:** Vite 6 + TypeScript (strict mode)
- **3D Engine:** Three.js (`three` + `@types/three`) — direct, lightweight, 60fps procedural low-poly 3D rendering with instanced geometry, dynamic lighting, particle bursts, and custom first-person controller (avoiding heavy engine overhead so iPad Safari runs smoothly at 60fps)
- **UI, HUD & SVG CPA Models:** React 19 + Tailwind CSS v4 + `lucide-react`
- **State & Local Persistence:** Zustand 5 + Dexie.js 4 (`IndexedDB`)
- **Audio & Narration:** Web Audio API (synthesized sci-fi blaster SFX, shield shatter chimes, Halo-inspired recharging hum, ambient planet pads) + Web Speech API (`speechSynthesis` for Read-Aloud)
- **Offline PWA:** Web App Manifest + Service Worker caching (`public/sw.js`)
- **Testing & Deployment:** Vitest 3 (seeded generator, CPA mastery, & collision/squad-shield unit tests) + GitHub Actions → GitHub Pages

### Repository Layout
```text
math-monster-planet/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── spec.md
├── public/
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── icons/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── types/
│   │   ├── curriculum.ts        # Planets, grades 1-5, operations, CPA tiers, problems
│   │   ├── combat.ts            # Weapons, enemy archetypes, squad shields, arena defs
│   │   └── profile.ts           # Pilot profiles, mastery records, armory unlocks, settings
│   ├── curriculum/
│   │   ├── planets.ts           # 4 planets, 12 missions, alien races, bosses
│   │   ├── skills.ts            # Operation × Grade 1-5 skill tree
│   │   ├── wordProblems.ts      # Star Map & Cargo Bay templates
│   │   └── cosmetics.ts         # Armory armor, visor, blaster skins, Nova holos
│   ├── engine/
│   │   ├── rng.ts               # Seeded PRNG (deterministic testing)
│   │   ├── problemGenerator.ts  # Singapore Math generators + smart distractors
│   │   ├── masteryEngine.ts     # CPA tier adaptation, misconception logging, spaced rep
│   │   ├── audio.ts             # Synthesized Web Audio SFX & shield recharge hum
│   │   └── speech.ts            # Web Speech API Read-Aloud helper
│   ├── game3d/
│   │   ├── ArenaEngine.ts       # Three.js scene, renderer, 60fps loop, resize/dispose
│   │   ├── PlayerController.ts  # WASD + PointerLock + Dual-Stick Touch + Jump + Collisions
│   │   ├── WeaponSystem.ts      # 3D viewmodel blaster, recoil, projectiles, 5 weapons
│   │   ├── EnemyManager.ts      # Alien meshes, AI steering, squad shield links, Boss AI
│   │   ├── LevelBuilder.ts      # Procedural 3D arenas for all 4 biomes & 12 missions
│   │   ├── EffectsManager.ts    # Shield shatter EMP waves, stardust pops, plasma bolts
│   │   └── VehicleManager.ts    # (Milestone 5) Land Rover (Warthog-style) & Sky Skiff (Banshee-style)
│   ├── components/
│   │   ├── cpa/                 # SVG CPA models (NumberBond, TenFrame, PlaceValueDiscs, ArrayAreaModel, BarModel)
│   │   ├── hud/                 # 3D FPS HUD (Shield bar, crosshair, squad lock indicator, TouchControls)
│   │   ├── visor/               # TacticalVisorModal (Shield Decoder + Holo-Scanner + Nova tips)
│   │   ├── transitions/         # StarMapNavigation, TransmissionDecoder, CargoBayPacker
│   │   ├── armory/              # SpartanArmoryScreen (with Three.js preview)
│   │   ├── parent/              # Adult-gated Parent & Educator Dashboard
│   │   └── screens/             # TitleScreen, GalaxyMapScreen, MissionBriefing, MissionComplete
│   └── store/
│       ├── db.ts                # Dexie IndexedDB schema
│       └── gameStore.ts         # Zustand state (profile, campaign, combat HUD bridge)
└── tests/
    ├── problemGenerator.test.ts # 2,000+ seeded checks across 4 ops × 5 grades
    ├── masteryEngine.test.ts    # CPA step-down, mastery progression, misconception rules
    └── squadShield.test.ts      # Squad shield linking & boss phase state transitions
```

---

## 5. Core Data Schemas (TypeScript)

```ts
export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division';
export type GradeLevel = 1 | 2 | 3 | 4 | 5;
export type CpaTier = 'concrete' | 'pictorial' | 'abstract';

export type PlanetId = 'addara' | 'subterra' | 'multiplix' | 'dividia';
export type MissionType = 'landing_zone' | 'alien_outpost' | 'boss_citadel';
export type TransitionType = 'star_map' | 'transmission_decoder' | 'cargo_packer';

export interface MathProblem {
  id: string;
  operation: Operation;
  grade: GradeLevel;
  skillId: string;
  strategyName: string;           // e.g. "Make-a-Ten", "Distributive Split", "Fair Sharing"
  prompt: string;                 // e.g. "7 × 8 = ?"
  correctAnswer: number;
  choices: number[];              // 4 choices (1 correct + 3 diagnostic distractors)
  distractorTags: Record<number, string>; // maps wrong choice -> misconception tag
  decompositionHint: string;      // Nova's spoken/text strategy tip
  visualSpec: {
    model: 'number_bond' | 'ten_frame' | 'place_value' | 'array_area' | 'bar_model' | 'equal_groups';
    operands: number[];
    splitHint?: [number, number]; // e.g. [5, 2] for 7 × 8
  };
}

export interface AlienSquad {
  squadId: string;
  colorHex: number;
  shieldLocked: boolean;
  memberIds: string[];            // 3 to 5 alien entity IDs
  problemSeed: number;
}

export interface WeaponDef {
  id: 'pulse_rifle' | 'plasma_pistol' | 'scatter_blaster' | 'emp_launcher' | 'prism_carbine';
  name: string;
  unlockPlanet: PlanetId | 'starter';
  fireRateMs: number;
  damage: number;
  projectileSpeed: number;
  pellets: number;
  spreadRad: number;
  boltColorHex: number;
}

export interface PilotProfile {
  id: string;
  name: string;
  grade: GradeLevel;
  starCrystals: number;
  unlockedWeapons: WeaponDef['id'][];
  equippedWeapon: WeaponDef['id'];
  completedMissions: string[];    // e.g. ["addara-1", "addara-2"]
  armory: {
    armorColor: string;
    visorTint: string;
    blasterSkin: string;
    novaStyle: string;
    unlockedIds: string[];
  };
  settings: {
    zenMode: boolean;             // slower enemy fire + optional invulnerable shield
    readAloud: boolean;
    dyslexiaFont: boolean;
    highContrast: boolean;
    calmMotion: boolean;          // disables view bob & screen shake
    touchAimAssist: boolean;
    sessionCapMinutes: number | null;
  };
}
```

---

## 6. Procedural Problem Generator & Distractor Rules

- **Zero Pure-Random Guesses:** Every wrong multiple-choice option is generated from a real elementary math misconception (e.g., off-by-10 regrouping error, adding instead of multiplying, wrong place-value carry, off-by-one array row) and tagged for the Parent Dashboard.
- **Deterministic Seeding:** All generators accept a seeded PRNG so unit tests can fuzz-verify thousands of problems across all `4 operations × 5 grades` for valid ranges, distinct choices, integer/clean-decimal answers, and valid CPA visual specs.
- **Input Modes:** Students can answer via 4 large tactile choice buttons (fast on iPad & desktop) OR an optional keypad mode for older grades (Grades 4–5) in settings.

---

## 7. UX, Controls, Accessibility & Parent Dashboard

### Controls
- **Desktop (Primary):**
  - `W A S D` / Arrow keys: Move
  - `Mouse` (Pointer Lock): Look & Aim
  - `Left-Click`: Fire Blaster
  - `Right-Click` or `E`: Activate **Tactical Visor (Shield Decoder)** on targeted shielded squad
  - `Space`: Jump
  - `1–5` or Mouse Wheel: Switch Blasters
  - `Esc` / `P`: Pause Menu (releases pointer lock cleanly)
- **iPad / Tablet (Touch Support):**
  - Left floating thumbstick: Move
  - Right screen drag: Look & Aim (with gentle magnetic Aim-Assist onto enemies)
  - Dedicated ergonomic buttons: **FIRE**, **DECODE SHIELD** (glows/pulses when aiming at a shielded squad), **JUMP**, and **WEAPON SWAP**.
  - Automatic responsive layout that works cleanly in landscape on iPad Safari & PWA Home Screen mode.

### Accessibility
- **Zen Mode:** Slows alien plasma projectiles by 50% and makes the player's energy shield regenerate continuously (ideal for younger players or stress-free math practice).
- **Read-Aloud TTS:** Nova reads word problems, transmission messages, and strategy tips aloud via Web Speech API.
- **Wide Text / Dyslexia-Friendly Font:** Clean high-legibility font & generous letter spacing toggle.
- **High Contrast HUD:** Crisp high-contrast outlines on crosshairs, shield bars, and math modals.
- **Calm Motion:** Disables weapon bob, FOV kick, and EMP camera shake.

### Parent & Educator Dashboard
- Protected by an adult math/hold gate on the Title/Galaxy screen.
- **4-Operation × Grade CPA Mastery Heatmap:** Shows current mastery percentage and dominant CPA tier (`Concrete / Pictorial / Abstract`) per operation and skill.
- **Misconception Breakdown:** Summarizes the top logged error patterns with concrete parent-friendly coaching tips.
- **Homework Skill Pinning:** Pin a specific operation or skill (e.g., *"Grade 3 Distributive Multiplication"*) so all Shield Decoders prioritize that skill during the next session.
- **Session Cap ("Armor Recharging"):** Optional 15 / 20 / 30-minute timer that ends cleanly after the current mission.
- **Local JSON Export / Import:** Back up or transfer pilot profiles across devices without any cloud account.

---

## 8. Phased Build Roadmap & Acceptance Criteria

### Milestone 1 — Playable 3D Vertical Slice (Planet Addara: Mission 1) ✅
- Scaffold Vite + React 19 + TypeScript + Tailwind v4 + Three.js + Vitest in `math-monster-planet`.
- Build core Three.js 3D FPS engine (`ArenaEngine`, `PlayerController`, `WeaponSystem`, `EnemyManager`, `EffectsManager`) with both Desktop WASD+Mouse and iPad touch controls.
- Multi-level Emerald Ring-Canyon arena with climbable stairs, walkable ramps (`RampCollider`), elevated lookout decks, solid player–enemy & enemy–world/ramp collisions, cover-blocking projectiles, and `Esc`/Pointer-Lock auto-pause.
- Implement **Squad Shield Linking (3–5 aliens)** + **On-Demand Tactical Visor (Shield Decoder)** pausing combat + CPA Holo-Scanner SVG models (`NumberBond`, `TenFrame`, `PlaceValueDiscs`).
- Playable **Planet Addara — Mission 1 (Landing Zone)** with recharging shield, Pulse Rifle, Sumling squad AI, EMP shield shatter effect, Web Audio SFX, and Mission Complete screen.
- **Acceptance:** Smooth 60fps 3D playtest in browser; decoding 1 problem shatters 3–5 alien shields; Vitest suite passes for Addition Grades 1–5.

### Milestone 2 — Full 4-Operation Curriculum & 3 Transition Stages ✅
- Implement procedural Singapore Math generators for all **4 operations × Grades 1–5** + `ArrayAreaModel` and `BarModel` SVG components.
- Build the 3 Transition Stages: **Star Map Navigation**, **Transmission Decoder**, and **Cargo Bay Packer**.
- Wire the full 6-beat campaign loop per planet + Dexie `IndexedDB` persistence & Zustand store.
- **Acceptance:** 2,000+ seeded Vitest problem-generator & mastery tests pass; complete flow from Star Map → Mission 1 → Decoder → Mission 2 → Cargo Packer → Mission 3.

### Milestone 3 — All 4 Planets, 12 Missions, Boss Citadels & Arsenal ✅
- Build all 4 bespoke 3D biomes (**Addara**, **Subterra**, **Multiplix**, **Dividia**), distinct stylized alien race meshes/behaviors, and 4 multi-phase **Boss Citadel** encounters (with translucent **Stasis Capsule** sealing the Boss until underlings/reinforcements are cleared).
- Implement all 5 unlockable sci-fi blasters + **Spartan Armory** with 3D preview and Star Crystal economy.
- **Acceptance:** Every planet is playable start-to-finish with unique visuals, alien squads, Boss phases, and weapon unlocks.

### Milestone 4 — Parent Dashboard, Accessibility, Offline PWA & GitHub Pages ✅
- Build Adult-Gated **Parent & Educator Dashboard** (mastery heatmap, misconception log, skill pinning, session cap, JSON export/import).
- Add Accessibility suite (Zen Mode, Read-Aloud TTS, dyslexia font, high contrast, calm motion) and Offline PWA manifest + service worker.
- Final performance tuning, iPad Safari touch verification, and production build/deploy setup.

### Milestone 5 — Vehicles (Land & Air) *(Unlock Mechanic TBD / Stubbed)*
- **Land Vehicle — Ranger Rover (Warthog-inspired):** Third-person/cockpit 4-wheel sci-fi scout rover with springy suspension, boost, mounted plasma turret, and open-canyon driving physics.
- **Air Vehicle — Star Glider (Banshee-inspired):** Agile hovering alien-tech flyer with pitch/yaw flight controls, vertical hover/dive, and twin plasma cannons for aerial arena traversal.
- **Tactical Visor Integration:** Entering the Shield Decoder while piloting a vehicle freezes vehicle physics and enemy AI cleanly, then resumes momentum once the squad shields shatter.
- **Access & Unlock Mechanic *(Stubbed for Later)*:** Add a clean `VehicleAccessStub` interface / unlock hook in `VehicleManager` and `PilotProfile` (e.g., future math-gated Vehicle Bay assembly, garage fuel/parts challenge, or planet mastery unlock — exact progression mechanic to be designed later).
- **Acceptance:** Both land and air vehicles can be boarded/exited smoothly on desktop and iPad touch controls in supported arenas, with Tactical Visor pause/resume working seamlessly.
