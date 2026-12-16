import React from 'react';
import { CheckCircle2, Compass, Home, Play, Shield, Sparkles } from 'lucide-react';
import type { GradeLevel } from '../../types/curriculum';
import { CAMPAIGN_BEATS, PLANETS } from '../../curriculum/planets';
import { useGameStore } from '../../store/gameStore';

export const GalaxyMapScreen: React.FC = () => {
  const {
    grade,
    setGrade,
    starCrystals,
    planetProgress,
    selectPlanetAndBeat,
    setScreen,
  } = useGameStore();

  return (
    <div className="h-full w-full overflow-y-auto touch-pan-y bg-gradient-to-b from-slate-950 via-indigo-950/50 to-slate-950 p-3 sm:p-5">
      <div className="max-w-5xl mx-auto flex flex-col gap-3.5 pb-6">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-cyan-300">
              <Compass className="w-3.5 h-3.5" />
              Galactic Campaign Map
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Choose Your Planet
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-slate-900 border border-amber-400/40 px-3.5 py-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="text-sm font-black text-amber-200">{starCrystals} Crystals</span>
            </div>
            <button
              onClick={() => setScreen('armory')}
              className="rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/60 px-3.5 py-2 text-sm font-bold text-amber-200 flex items-center gap-1.5"
            >
              <Shield className="w-4 h-4" />
              Armory
            </button>
            <button
              onClick={() => setScreen('title')}
              className="rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 px-3.5 py-2 text-sm font-bold text-slate-200 flex items-center gap-1.5"
            >
              <Home className="w-4 h-4" />
              Deck
            </button>
          </div>
        </div>

        {/* Grade Switcher */}
        <div className="rounded-xl bg-slate-900/90 border border-slate-800 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
            Active Math Grade (Scales All 4 Planets):
          </span>
          <div className="flex gap-1.5">
            {([1, 2, 3, 4, 5] as GradeLevel[]).map((g) => (
              <button
                key={g}
                onClick={() => setGrade(g)}
                className={`px-3 py-1 rounded-lg text-xs sm:text-sm font-extrabold border transition ${
                  grade === g
                    ? 'bg-cyan-500 text-slate-950 border-cyan-200'
                    : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-cyan-500/60'
                }`}
              >
                G{g}
              </button>
            ))}
          </div>
        </div>

        {/* 4 Operation Planets Grid */}
        <div className="grid md:grid-cols-2 gap-3.5">
          {PLANETS.map((planet) => {
            const bestCompleted = planetProgress[planet.id] ?? -1;
            const nextBeat = Math.min(CAMPAIGN_BEATS.length - 1, bestCompleted + 1);
            const completedCount = Math.max(0, bestCompleted + 1);

            return (
              <div
                key={planet.id}
                className={`rounded-2xl bg-gradient-to-br ${planet.bgGradient} border-2 p-4 flex flex-col justify-between gap-3 shadow-xl`}
                style={{ borderColor: `${planet.accentHex}66` }}
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-[11px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-slate-950/70 border"
                      style={{ color: planet.accentHex, borderColor: `${planet.accentHex}66` }}
                    >
                      {planet.operationLabel}
                    </span>
                    <span className="text-xs font-bold text-slate-300">
                      {completedCount} / {CAMPAIGN_BEATS.length} Stages
                    </span>
                  </div>

                  <h2 className="text-xl font-black text-white">{planet.name}</h2>
                  <p className="text-xs text-slate-300 leading-snug">{planet.tagline}</p>

                  <div className="text-[11px] text-slate-400 flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>
                      <strong className="text-slate-200">Biome:</strong> {planet.biome}
                    </span>
                    <span>
                      <strong className="text-slate-200">Aliens:</strong> {planet.alienRace}
                    </span>
                    <span>
                      <strong className="text-slate-200">Boss:</strong> {planet.bossName}
                    </span>
                  </div>
                </div>

                {/* 6-Beat Campaign Pills */}
                <div className="grid grid-cols-3 gap-1.5">
                  {CAMPAIGN_BEATS.map((beat) => {
                    const isDone = beat.index <= bestCompleted;
                    return (
                      <button
                        key={beat.index}
                        onClick={() => selectPlanetAndBeat(planet.id, beat.index)}
                        className={`rounded-lg px-2 py-1.5 text-[11px] font-bold border text-left truncate flex items-center gap-1 transition hover:brightness-125 ${
                          isDone
                            ? 'bg-emerald-950/70 border-emerald-400/50 text-emerald-200'
                            : beat.index === nextBeat
                              ? 'bg-slate-900 border-cyan-400 text-white'
                              : 'bg-slate-950/60 border-slate-700/80 text-slate-300'
                        }`}
                        title={beat.title}
                      >
                        {isDone && <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />}
                        <span className="truncate">{beat.title.replace('Mission ', 'M')}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Primary Launch CTA */}
                <button
                  onClick={() => selectPlanetAndBeat(planet.id, nextBeat)}
                  className="w-full py-2.5 rounded-xl font-black text-sm text-slate-950 flex items-center justify-center gap-2 transition hover:brightness-110 active:scale-[0.99]"
                  style={{ backgroundColor: planet.accentHex }}
                >
                  <Play className="w-4 h-4 fill-current" />
                  {bestCompleted >= CAMPAIGN_BEATS.length - 1
                    ? `Replay ${planet.name}`
                    : `Continue: ${CAMPAIGN_BEATS[nextBeat].title}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
