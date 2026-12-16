import React, { useEffect, useMemo, useState } from 'react';
import { Compass, Navigation, Rocket, ScanEye, Sparkles, Volume2 } from 'lucide-react';
import { PLANET_MAP } from '../../curriculum/planets';
import { formatMathNumber, generateStarMapWordProblems } from '../../engine/problemGenerator';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../../engine/audio';
import { speakText } from '../../engine/speech';

export const StarMapNavigation: React.FC = () => {
  const {
    activePlanet,
    grade,
    readAloud,
    completeCurrentBeat,
    advanceToNextBeat,
    setScreen,
    recordMathOutcome,
  } = useGameStore();

  const planet = PLANET_MAP[activePlanet];
  const [seed] = useState(() => Math.floor(Math.random() * 90000) + 1000);
  const problems = useMemo(
    () => generateStarMapWordProblems(activePlanet, grade, seed),
    [activePlanet, grade, seed],
  );

  const [stepIndex, setStepIndex] = useState(0);
  const [showBarModel, setShowBarModel] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const current = problems[stepIndex];

  useEffect(() => {
    if (!done && current) {
      speakText(`${current.story} ${current.question}`, readAloud);
    }
  }, [current, done, readAloud]);

  const handleChoice = (choice: number) => {
    const key = formatMathNumber(choice, current.decimals);
    const correctKey = formatMathNumber(current.correctAnswer, current.decimals);

    if (key === correctKey) {
      soundEngine.playShieldShatter();
      recordMathOutcome({
        operation: planet.operation,
        grade,
        skillId: `starmap_${planet.operation}`,
        correct: true,
        usedScanner: showBarModel,
        tier: showBarModel ? 'pictorial' : 'abstract',
      });
      setWrongChoice(null);
      setShowBarModel(false);

      if (stepIndex + 1 < problems.length) {
        setStepIndex(stepIndex + 1);
      } else {
        completeCurrentBeat(40);
        setDone(true);
        soundEngine.playVictory();
      }
    } else {
      soundEngine.playWrongAnswer();
      setWrongChoice(key);
      setShowBarModel(true);
      recordMathOutcome({
        operation: planet.operation,
        grade,
        skillId: `starmap_${planet.operation}`,
        correct: false,
        usedScanner: showBarModel,
        tier: 'pictorial',
        misconceptionTag: 'word_problem_setup',
      });
      speakText(current.strategyTip, readAloud);
    }
  };

  return (
    <div
      className={`h-full w-full overflow-y-auto touch-pan-y bg-gradient-to-b ${planet.bgGradient} flex items-start sm:items-center justify-center p-4 sm:p-6`}
    >
      <div className="w-full max-w-2xl rounded-3xl bg-slate-900/95 border-2 border-cyan-400/40 shadow-2xl p-6 sm:p-8 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center">
              <Compass className="w-6 h-6 text-cyan-300" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                Transition Stage • Star Map Navigation
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Plotting Warp Jump to {planet.name}
              </h2>
            </div>
          </div>

          <button
            onClick={() => setScreen('galaxy_map')}
            className="rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 px-3 py-1.5 text-xs font-bold text-slate-300"
          >
            Galaxy Map
          </button>
        </div>

        {/* Warp Route Progress Bar */}
        <div className="flex items-center gap-2">
          {problems.map((p, idx) => (
            <div
              key={p.id}
              className={`flex-1 h-2.5 rounded-full transition-colors ${
                done || idx < stepIndex
                  ? 'bg-emerald-400'
                  : idx === stepIndex
                    ? 'bg-cyan-400 animate-pulse'
                    : 'bg-slate-800'
              }`}
            />
          ))}
        </div>

        {done ? (
          <div className="py-6 text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center">
              <Navigation className="w-8 h-8 text-emerald-300" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              Warp Coordinates Locked!
            </h3>
            <p className="text-sm text-slate-300 max-w-md">
              Dropship trajectory to <strong style={{ color: planet.accentHex }}>{planet.name}</strong>{' '}
              ({planet.biome}) is confirmed. Earned <strong className="text-amber-300">+40 Star Crystals</strong>!
            </p>
            <button
              onClick={advanceToNextBeat}
              className="mt-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-slate-950 font-black text-lg flex items-center gap-2 shadow-xl transition"
            >
              <Rocket className="w-5 h-5" />
              Launch Mission 1: Landing Zone
            </button>
          </div>
        ) : (
          <>
            {/* Story Card */}
            <div className="rounded-2xl bg-slate-950/85 border border-slate-700 p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Waypoint {stepIndex + 1} of {problems.length} • {current.title}
                </span>
                <button
                  onClick={() => speakText(`${current.story} ${current.question}`, true)}
                  className="rounded-lg p-1.5 text-cyan-300 hover:bg-cyan-500/20 transition"
                  title="Read aloud"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
              <p className="text-base sm:text-lg text-slate-100 leading-relaxed">{current.story}</p>
              <p className="text-lg sm:text-xl font-extrabold text-cyan-300">{current.question}</p>
            </div>

            {/* Optional Singapore Math Bar Model Visual */}
            {showBarModel && (
              <div className="rounded-2xl bg-slate-950/80 border border-cyan-500/40 p-4 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300">
                  <Sparkles className="w-4 h-4" />
                  Nova&apos;s Bar Model Breakdown
                </div>
                <div className="text-center text-xs font-bold text-slate-300">
                  Total:{' '}
                  {current.barTotal === '?'
                    ? '?'
                    : formatMathNumber(current.barTotal, current.decimals)}
                </div>
                <div className="flex w-full h-11 rounded-xl overflow-hidden border border-slate-600">
                  {current.barParts.map((part, i) => (
                    <div
                      key={i}
                      className="flex-1 flex items-center justify-center font-extrabold text-sm text-slate-950 border-r last:border-r-0 border-slate-900/40"
                      style={{ backgroundColor: part.color }}
                    >
                      {part.label}
                    </div>
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-cyan-100 mt-1">{current.strategyTip}</p>
              </div>
            )}

            {/* 4 Choices */}
            <div className="grid grid-cols-2 gap-3">
              {current.choices.map((choice) => {
                const label = formatMathNumber(choice, current.decimals);
                const isWrong = wrongChoice === label;
                return (
                  <button
                    key={label}
                    onClick={() => handleChoice(choice)}
                    className={`py-3.5 px-4 rounded-xl text-xl sm:text-2xl font-black border-2 transition active:scale-95 ${
                      isWrong
                        ? 'bg-rose-950/70 border-rose-500 text-rose-200'
                        : 'bg-slate-800 hover:bg-cyan-950/70 border-slate-600 hover:border-cyan-400 text-white'
                    }`}
                  >
                    {label}{' '}
                    <span className="text-xs font-semibold text-slate-400">
                      {current.unitLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={() => setShowBarModel((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 transition"
              >
                <ScanEye className="w-4 h-4" />
                {showBarModel ? 'Hide Bar Model' : 'Holo-Scanner (Bar Model)'}
              </button>
              <span className="text-xs text-slate-400">
                Grade {grade} • {planet.operationLabel}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
