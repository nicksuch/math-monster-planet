import React, { useEffect, useRef, useState } from 'react';
import { ArenaEngine } from './game3d/ArenaEngine';
import type { HudSnapshot, TargetedSquadInfo } from './types/combat';
import { CAMPAIGN_BEATS, PLANET_MAP } from './curriculum/planets';
import { getCosmeticById } from './curriculum/cosmetics';
import { useGameStore } from './store/gameStore';
import { TitleScreen } from './components/screens/TitleScreen';
import { GalaxyMapScreen } from './components/screens/GalaxyMapScreen';
import { SpartanArmoryScreen } from './components/armory/SpartanArmoryScreen';
import { ParentDashboardScreen } from './components/parent/ParentDashboardScreen';
import { MissionCompleteScreen } from './components/screens/MissionCompleteScreen';
import { StarMapNavigation } from './components/transitions/StarMapNavigation';
import { TransmissionDecoder } from './components/transitions/TransmissionDecoder';
import { CargoBayPacker } from './components/transitions/CargoBayPacker';
import { CombatHud } from './components/hud/CombatHud';
import { TouchControls } from './components/hud/TouchControls';
import { TacticalVisorModal } from './components/visor/TacticalVisorModal';

const INITIAL_HUD: HudSnapshot = {
  shield: 100,
  maxShield: 100,
  shieldRecharging: false,
  armorCells: 3,
  maxArmorCells: 3,
  enemiesRemaining: 15,
  enemiesTotal: 15,
  squadsRemaining: 4,
  squadsTotal: 4,
  targetedSquad: null,
  boss: null,
  equippedWeapon: 'pulse_rifle',
  deflectFlash: 0,
  damageFlash: 0,
  empFlash: 0,
  respawnBanner: null,
  pointerLocked: false,
};

const MissionArenaView: React.FC<{ onExitToMap: () => void }> = ({ onExitToMap }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ArenaEngine | null>(null);

  const {
    grade,
    activePlanet,
    activeBeatIndex,
    equippedWeapon,
    unlockedWeapons,
    armory,
    overShieldReady,
    pinnedOperation,
    zenMode,
    readAloud,
    calmMotion,
    showTouchControls,
    setScreen,
    setEquippedWeapon,
    completeCurrentBeat,
    recordMathOutcome,
  } = useGameStore();

  const planet = PLANET_MAP[activePlanet];
  const effectiveOperation = pinnedOperation ?? planet.operation;
  const beat = CAMPAIGN_BEATS[activeBeatIndex];
  const missionType = beat?.kind === 'mission' ? beat.type : 'landing_zone';
  const blasterSkin = getCosmeticById(armory.blasterSkinId);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [activeSquad, setActiveSquad] = useState<TargetedSquadInfo | null>(null);
  const [pausedMenu, setPausedMenu] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const engine = new ArenaEngine(
      el,
      {
        onHudUpdate: (snapshot) => setHud(snapshot),
        onRequestDecode: (squad) => setActiveSquad(squad),
        onWeaponChange: (wId) => setEquippedWeapon(wId),
        onMissionComplete: () => {
          completeCurrentBeat(missionType === 'boss_citadel' ? 80 : 35);
          setScreen('victory');
        },
        onPauseRequest: () => {
          engine.setPaused(true);
          setPausedMenu(true);
        },
      },
      {
        planetId: activePlanet,
        missionType,
        equippedWeapon,
        unlockedWeapons,
        blasterSkinHex: blasterSkin.hexNum,
        overShield: overShieldReady,
        zenMode,
        calmMotion,
        touchAimAssist: showTouchControls,
      },
    );

    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // Mount once per mission launch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.updateOptions({
      zenMode,
      calmMotion,
      touchAimAssist: showTouchControls,
      equippedWeapon,
      unlockedWeapons,
    });
  }, [zenMode, calmMotion, showTouchControls, equippedWeapon, unlockedWeapons]);

  const handleResume = () => {
    setPausedMenu(false);
    engineRef.current?.setPaused(false);
    if (!showTouchControls) {
      engineRef.current?.requestPointerLock();
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-950">
      <div ref={containerRef} className="w-full h-full" />

      <CombatHud
        hud={hud}
        planetName={planet.name}
        missionTitle={beat?.title ?? 'Mission 1'}
        unlockedWeapons={unlockedWeapons}
        showTouchControls={showTouchControls}
        onSelectWeapon={(wId) => engineRef.current?.switchWeapon(wId)}
        onRequestDecode={() => engineRef.current?.triggerDecodeFromHud()}
        onPause={() => {
          engineRef.current?.setPaused(true);
          setPausedMenu(true);
        }}
        onLockPointer={() => engineRef.current?.requestPointerLock()}
      />

      {showTouchControls && !activeSquad && !pausedMenu && (
        <TouchControls
          targetedSquad={hud.targetedSquad}
          onMove={(x, y) => engineRef.current?.setTouchMove(x, y)}
          onLook={(dx, dy) => engineRef.current?.applyTouchLook(dx, dy)}
          onFireChange={(f) => engineRef.current?.setTouchFiring(f)}
          onJump={() => engineRef.current?.triggerTouchJump()}
          onDecode={() => engineRef.current?.triggerDecodeFromHud()}
        />
      )}

      {activeSquad && (
        <TacticalVisorModal
          squad={activeSquad}
          operation={effectiveOperation}
          grade={grade}
          readAloud={readAloud}
          onSolved={(skillId, usedScanner, tier) => {
            recordMathOutcome({
              operation: effectiveOperation,
              grade,
              skillId,
              correct: true,
              usedScanner,
              tier,
              squadSize: activeSquad.isBoss ? 5 : activeSquad.aliveCount,
            });
            const squadId = activeSquad.squadId;
            setActiveSquad(null);
            engineRef.current?.unlockSquadShield(squadId);
            engineRef.current?.setPaused(false);
            if (!showTouchControls) {
              engineRef.current?.requestPointerLock();
            }
          }}
          onMiss={(skillId, tier, misconceptionTag) => {
            recordMathOutcome({
              operation: effectiveOperation,
              grade,
              skillId,
              correct: false,
              usedScanner: tier !== 'abstract',
              tier,
              misconceptionTag,
            });
          }}
          onClose={() => {
            setActiveSquad(null);
            engineRef.current?.setPaused(false);
          }}
        />
      )}

      {pausedMenu && !activeSquad && (
        <div className="fixed inset-0 z-40 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-2xl bg-slate-900 border border-cyan-400/40 p-6 flex flex-col gap-3 text-center">
            <h2 className="text-2xl font-black text-white">Mission Paused</h2>
            <p className="text-xs text-slate-400">
              {planet.name} — {beat?.title} (Grade {grade} {planet.operationLabel})
            </p>
            <button
              onClick={handleResume}
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black transition"
            >
              Resume Mission
            </button>
            <button
              onClick={onExitToMap}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold transition"
            >
              Return to Galaxy Map
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  const {
    screen,
    setScreen,
    hydrate,
    selectPlanetAndBeat,
    advanceToNextBeat,
    resetMissionStats,
    isSessionExpired,
    dyslexiaFont,
    highContrast,
  } = useGameStore();
  const [missionRunId, setMissionRunId] = useState(1);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const replayCurrentMission = () => {
    resetMissionStats();
    setMissionRunId((n) => n + 1);
    setScreen('mission');
  };

  const sessionLocked =
    screen !== 'mission' && screen !== 'parent_dashboard' && isSessionExpired();

  return (
    <div
      className={`w-full h-full ${dyslexiaFont ? 'dyslexia-font' : ''} ${
        highContrast ? 'high-contrast' : ''
      }`}
    >
      {sessionLocked ? (
        <div className="h-full w-full bg-slate-950 flex items-center justify-center p-4">
          <div className="max-w-md rounded-3xl bg-slate-900 border-2 border-cyan-400/50 p-8 text-center flex flex-col items-center gap-4 shadow-2xl">
            <div className="text-xs font-bold uppercase tracking-widest text-cyan-300">
              Session Timer Complete
            </div>
            <h2 className="text-3xl font-black text-white">Armor Recharging!</h2>
            <p className="text-sm text-slate-300">
              Great work today, Star Ranger! Your armor shields are recharging for your next
              mission.
            </p>
            <button
              onClick={() => setScreen('parent_dashboard')}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs font-bold text-slate-200"
            >
              Parent Dashboard (Adjust Timer)
            </button>
          </div>
        </div>
      ) : (
        <>
          {screen === 'title' && (
            <TitleScreen
              onOpenGalaxyMap={() => setScreen('galaxy_map')}
              onQuickDeploy={() => {
                setMissionRunId((n) => n + 1);
                selectPlanetAndBeat('addara', 1);
              }}
            />
          )}
          {screen === 'galaxy_map' && <GalaxyMapScreen />}
          {screen === 'armory' && <SpartanArmoryScreen />}
          {screen === 'parent_dashboard' && <ParentDashboardScreen />}
          {screen === 'star_map' && <StarMapNavigation />}
          {screen === 'transmission_decoder' && <TransmissionDecoder />}
          {screen === 'cargo_packer' && <CargoBayPacker />}
          {screen === 'mission' && (
            <MissionArenaView key={missionRunId} onExitToMap={() => setScreen('galaxy_map')} />
          )}
          {screen === 'victory' && (
            <MissionCompleteScreen
              onReplay={replayCurrentMission}
              onContinue={() => {
                setMissionRunId((n) => n + 1);
                advanceToNextBeat();
              }}
              onGalaxyMap={() => setScreen('galaxy_map')}
            />
          )}
        </>
      )}
    </div>
  );
};

export default App;
