import React from 'react';
import { ArrowRight, Award, Compass, Crosshair, RotateCcw, Sparkles } from 'lucide-react';
import { CAMPAIGN_BEATS, PLANET_MAP } from '../../curriculum/planets';
import { WEAPONS } from '../../types/combat';
import { useGameStore } from '../../store/gameStore';

interface MissionCompleteScreenProps {
  onReplay: () => void;
  onContinue: () => void;
  onGalaxyMap: () => void;
}

export const MissionCompleteScreen: React.FC<MissionCompleteScreenProps> = ({
  onReplay,
  onContinue,
  onGalaxyMap,
}) => {
  const { missionStats, starCrystals, grade, activePlanet, activeBeatIndex } = useGameStore();
  const planet = PLANET_MAP[activePlanet];
  const beat = CAMPAIGN_BEATS[activeBeatIndex];
  const nextBeat = CAMPAIGN_BEATS[activeBeatIndex + 1];

  return (
    <div
      className={`h-full w-full overflow-y-auto touch-pan-y bg-gradient-to-b ${planet.bgGradient} flex items-start sm:items-center justify-center p-4`}
    >
      <div className="w-full max-w-lg rounded-3xl bg-slate-900/95 border-2 border-emerald-400/50 shadow-2xl p-6 sm:p-8 text-center flex flex-col items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center">
          <Award className="w-9 h-9 text-emerald-300" />
        </div>

        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-300">
            {planet.name} • {beat?.title ?? 'Mission Cleared'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-1">
            Sector Secured!
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            All {planet.alienRace} squads decoded (Grade {grade} {planet.operationLabel}).
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 w-full">
          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3.5">
            <div className="text-xs text-slate-400">Squads Decoded</div>
            <div className="text-2xl font-black text-cyan-300">{missionStats.squadsDecoded}</div>
          </div>
          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3.5">
            <div className="text-xs text-slate-400">Abstract First-Try</div>
            <div className="text-2xl font-black text-emerald-300">
              {missionStats.firstTryDecodes}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-950/80 border border-slate-800 p-3.5">
            <div className="text-xs text-slate-400">Holo-Scanner Assists</div>
            <div className="text-2xl font-black text-sky-300">{missionStats.holoScannerUses}</div>
          </div>
          <div className="rounded-2xl bg-slate-950/80 border border-amber-400/40 p-3.5">
            <div className="text-xs text-amber-300 flex items-center justify-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              Crystals Earned
            </div>
            <div className="text-2xl font-black text-amber-200">
              +{missionStats.crystalsEarned}
            </div>
          </div>
        </div>

        {missionStats.unlockedWeaponId && (
          <div className="w-full rounded-2xl bg-cyan-950/80 border-2 border-cyan-400 px-4 py-3 flex items-center justify-center gap-2.5 text-cyan-200 font-black text-sm">
            <Crosshair className="w-5 h-5 text-amber-300" />
            New Blaster Unlocked: {WEAPONS[missionStats.unlockedWeaponId].name}!
          </div>
        )}

        <div className="text-xs text-slate-400">
          Total Star Crystals Banked: <strong className="text-amber-300">{starCrystals}</strong>
        </div>

        <button
          onClick={onContinue}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-slate-950 font-black text-lg flex items-center justify-center gap-2 shadow-xl transition"
        >
          {nextBeat ? `Next: ${nextBeat.title}` : `Planet Liberated! Back to Galaxy Map`}
          <ArrowRight className="w-5 h-5" />
        </button>

        <div className="flex gap-3 w-full">
          <button
            onClick={onReplay}
            className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold flex items-center justify-center gap-2 transition text-sm"
          >
            <RotateCcw className="w-4 h-4" />
            Replay Mission
          </button>
          <button
            onClick={onGalaxyMap}
            className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold flex items-center justify-center gap-2 transition text-sm"
          >
            <Compass className="w-4 h-4" />
            Galaxy Map
          </button>
        </div>
      </div>
    </div>
  );
};
