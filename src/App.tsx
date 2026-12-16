import React, { useEffect, useRef, useState } from 'react';
import { ArenaEngine } from './game3d/ArenaEngine';
import type { HudSnapshot, TargetedSquadInfo } from './types/combat';
import { useGameStore } from './store/gameStore';
import { TitleScreen } from './components/screens/TitleScreen';
import { MissionCompleteScreen } from './components/screens/MissionCompleteScreen';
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
  deflectFlash: 0,
  damageFlash: 0,
  empFlash: 0,
  respawnBanner: null,
  pointerLocked: false,
};

const MissionArenaView: React.FC<{ onExitToTitle: () => void }> = ({ onExitToTitle }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<ArenaEngine | null>(null);

  const {
    grade,
    zenMode,
    readAloud,
    calmMotion,
    showTouchControls,
    setScreen,
    recordDecodeAttempt,
  } = useGameStore();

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
        onMissionComplete: () => setScreen('victory'),
        onPauseRequest: () => {
          engine.setPaused(true);
          setPausedMenu(true);
        },
      },
      {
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
    });
  }, [zenMode, calmMotion, showTouchControls]);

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
        showTouchControls={showTouchControls}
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
          grade={grade}
          readAloud={readAloud}
          onSolved={(usedScanner, tier) => {
            recordDecodeAttempt(true, usedScanner, tier, activeSquad.aliveCount);
            const squadId = activeSquad.squadId;
            setActiveSquad(null);
            engineRef.current?.unlockSquadShield(squadId);
            engineRef.current?.setPaused(false);
            if (!showTouchControls) {
              engineRef.current?.requestPointerLock();
            }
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
              Planet Addara — Landing Zone (Grade {grade} Addition)
            </p>
            <button
              onClick={handleResume}
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black transition"
            >
              Resume Mission
            </button>
            <button
              onClick={onExitToTitle}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold transition"
            >
              Return to Command Deck
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  const { screen, setScreen, resetMissionStats, dyslexiaFont } = useGameStore();
  const [missionRunId, setMissionRunId] = useState(1);

  const startMission = () => {
    resetMissionStats();
    setMissionRunId((n) => n + 1);
    setScreen('mission');
  };

  return (
    <div className={`w-full h-full ${dyslexiaFont ? 'dyslexia-font' : ''}`}>
      {screen === 'title' && <TitleScreen onDeploy={startMission} />}
      {screen === 'mission' && (
        <MissionArenaView key={missionRunId} onExitToTitle={() => setScreen('title')} />
      )}
      {screen === 'victory' && (
        <MissionCompleteScreen onReplay={startMission} onTitle={() => setScreen('title')} />
      )}
    </div>
  );
};

export default App;
