import React from 'react';
import { Compass, Crosshair, Rocket, Shield, ShieldCheck, ShieldOff, Sparkles, Volume2 } from 'lucide-react';
import type { GradeLevel } from '../../types/curriculum';
import { useGameStore } from '../../store/gameStore';

interface TitleScreenProps {
  onOpenGalaxyMap: () => void;
  onQuickDeploy: () => void;
}

const GRADE_DESCRIPTIONS: Record<GradeLevel, string> = {
  1: 'Make-a-Ten within 20 (8 + 5 → 10 + 3)',
  2: '2-Digit Friendly-Ten Compensation (48 + 27)',
  3: '3-Digit Friendly-Hundred Jumps (295 + 148)',
  4: 'Make-a-Whole Decimals (3.8 + 2.5)',
  5: 'Multi-Digit Decimal Compensation (14.8 + 8.7)',
};

export const TitleScreen: React.FC<TitleScreenProps> = ({ onOpenGalaxyMap, onQuickDeploy }) => {
  const {
    grade,
    setGrade,
    starCrystals,
    zenMode,
    toggleZenMode,
    readAloud,
    toggleReadAloud,
    calmMotion,
    toggleCalmMotion,
    dyslexiaFont,
    toggleDyslexiaFont,
    highContrast,
    toggleHighContrast,
    showTouchControls,
    toggleTouchControls,
    setScreen,
  } = useGameStore();

  return (
    <div className="h-full w-full overflow-y-auto touch-pan-y bg-gradient-to-b from-slate-950 via-cyan-950/60 to-emerald-950/70 flex items-start sm:items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl rounded-3xl bg-slate-900/90 border border-cyan-400/35 shadow-2xl p-6 sm:p-8 flex flex-col gap-6">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 px-3 py-1 text-xs font-bold uppercase tracking-widest text-emerald-300 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              Singapore Math 3D Sci-Fi FPS
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
              Math Monster <span className="text-cyan-400">Planet</span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 mt-1.5">
              Drop onto <strong className="text-emerald-300">Planet Addara</strong>, crack alien
              squad shields with your Tactical Visor, and blast the Sumlings back to orbit!
            </p>
          </div>

          <div className="rounded-2xl bg-slate-950/80 border border-amber-400/40 px-4 py-2 text-right">
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Star Crystals
            </div>
            <div className="text-2xl font-black text-amber-200">{starCrystals}</div>
          </div>
        </div>

        {/* Grade 1-5 Selector */}
        <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4">
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-300 mb-2.5">
            Select Ranger Math Grade (Planet Addara — Addition)
          </div>
          <div className="grid grid-cols-5 gap-2">
            {([1, 2, 3, 4, 5] as GradeLevel[]).map((g) => (
              <button
                key={g}
                onClick={() => setGrade(g)}
                className={`py-2.5 rounded-xl font-extrabold text-sm sm:text-base border-2 transition ${
                  grade === g
                    ? 'bg-cyan-500 text-slate-950 border-cyan-200 shadow-lg'
                    : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-cyan-500/60'
                }`}
              >
                Grade {g}
              </button>
            ))}
          </div>
          <div className="mt-2.5 text-xs sm:text-sm text-emerald-300 font-medium">
            Strategy Focus: <span className="text-slate-200">{GRADE_DESCRIPTIONS[grade]}</span>
          </div>
        </div>

        {/* How Combat Works */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="rounded-xl bg-slate-800/60 border border-slate-700 p-3.5 flex items-start gap-3">
            <ShieldOff className="w-6 h-6 text-amber-300 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-200">
              <strong className="text-amber-300 block mb-0.5">1 Solve = 3–5 Shields Down</strong>
              Aim at a shielded alien squad and press <strong>E</strong> or{' '}
              <strong>Right-Click</strong> (or tap <strong>Decode</strong>) to pause combat and
              shatter the whole squad&apos;s shields at once.
            </div>
          </div>
          <div className="rounded-xl bg-slate-800/60 border border-slate-700 p-3.5 flex items-start gap-3">
            <Crosshair className="w-6 h-6 text-cyan-300 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-200">
              <strong className="text-cyan-300 block mb-0.5">Recharging Ranger Shield</strong>
              Move with <strong>WASD</strong>, jump with <strong>Space</strong>, and fire with{' '}
              <strong>Left-Click</strong>. Take cover for 3 seconds to recharge shields!
            </div>
          </div>
        </div>

        {/* Quick Accessibility & Control Toggles */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={toggleZenMode}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
              zenMode
                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            Zen Mode: {zenMode ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={toggleReadAloud}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition inline-flex items-center gap-1 ${
              readAloud
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            <Volume2 className="w-3.5 h-3.5" />
            Read-Aloud: {readAloud ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={toggleCalmMotion}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
              calmMotion
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            Calm Motion: {calmMotion ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={toggleDyslexiaFont}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
              dyslexiaFont
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            Wide Text: {dyslexiaFont ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={toggleHighContrast}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
              highContrast
                ? 'bg-amber-400 text-slate-950 border-white'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            High Contrast: {highContrast ? 'ON' : 'OFF'}
          </button>
          <button
            onClick={toggleTouchControls}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
              showTouchControls
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-slate-900 border-slate-700 text-slate-400'
            }`}
          >
            Touch Controls: {showTouchControls ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Utility row: Armory & Parent Dashboard */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800">
          <button
            onClick={() => setScreen('armory')}
            className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/50 text-amber-200 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <Shield className="w-4 h-4" />
            Spartan Armory
          </button>
          <button
            onClick={() => setScreen('parent_dashboard')}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-cyan-300" />
            Parent &amp; Educator Dashboard
          </button>
        </div>

        {/* Deploy CTAs */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={onOpenGalaxyMap}
            className="flex-1 py-4 rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 hover:brightness-110 text-slate-950 font-black text-lg shadow-xl flex items-center justify-center gap-2.5 transition active:scale-[0.99]"
          >
            <Compass className="w-6 h-6" />
            Open Galaxy Star Map (4 Planets)
          </button>
          <button
            onClick={onQuickDeploy}
            className="sm:w-56 py-4 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-cyan-400/40 text-cyan-200 font-extrabold text-sm flex items-center justify-center gap-2 transition"
          >
            <Rocket className="w-5 h-5" />
            Quick 3D Drop
          </button>
        </div>
      </div>
    </div>
  );
};
