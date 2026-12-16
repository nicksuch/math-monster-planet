import React from 'react';
import { Award, Home, RotateCcw, Sparkles } from 'lucide-react';
import { useGameStore } from '../../store/gameStore';

interface MissionCompleteScreenProps {
  onReplay: () => void;
  onTitle: () => void;
}

export const MissionCompleteScreen: React.FC<MissionCompleteScreenProps> = ({
  onReplay,
  onTitle,
}) => {
  const { missionStats, starCrystals, grade } = useGameStore();

  return (
    <div className="min-h-full w-full bg-gradient-to-b from-slate-950 via-emerald-950/60 to-cyan-950/70 flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-3xl bg-slate-900/95 border-2 border-emerald-400/50 shadow-2xl p-6 sm:p-8 text-center flex flex-col items-center gap-5">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center">
          <Award className="w-9 h-9 text-emerald-300" />
        </div>

        <div>
          <div className="text-xs font-bold uppercase tracking-widest text-emerald-300">
            Planet Addara • Mission 1 Cleared
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white mt-1">
            Landing Zone Secured!
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            All Sumling squads decoded and sent packing (Grade {grade} Addition).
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

        <div className="text-xs text-slate-400">
          Total Star Crystals Banked: <strong className="text-amber-300">{starCrystals}</strong>
        </div>

        <div className="flex gap-3 w-full pt-1">
          <button
            onClick={onReplay}
            className="flex-1 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black flex items-center justify-center gap-2 transition"
          >
            <RotateCcw className="w-5 h-5" />
            Play Again
          </button>
          <button
            onClick={onTitle}
            className="flex-1 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold flex items-center justify-center gap-2 transition"
          >
            <Home className="w-5 h-5" />
            Command Deck
          </button>
        </div>
      </div>
    </div>
  );
};
