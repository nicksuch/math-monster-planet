import React, { useEffect, useMemo, useState } from 'react';
import { Radio, Rocket, ScanEye, Sparkles, Unlock, Volume2 } from 'lucide-react';
import type { CpaTier } from '../../types/curriculum';
import { PLANET_MAP } from '../../curriculum/planets';
import { formatMathNumber, generateProblem } from '../../engine/problemGenerator';
import { CpaVisual } from '../cpa/CpaVisual';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../../engine/audio';
import { speakText } from '../../engine/speech';

const INTEL_SNIPPETS = [
  'OUTPOST SHIELD FREQUENCY DETECTED...',
  'ALIEN SQUADS PATROLLING UPPER RAMPS...',
  'WEAK POINT CONFIRMED — READY FOR ASSAULT!',
];

export const TransmissionDecoder: React.FC = () => {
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
  const [seed] = useState(() => Math.floor(Math.random() * 90000) + 5000);
  const puzzles = useMemo(
    () => [
      generateProblem(planet.operation, grade, seed + 13),
      generateProblem(planet.operation, grade, seed + 47),
      generateProblem(planet.operation, grade, seed + 89),
    ],
    [planet.operation, grade, seed],
  );

  const [step, setStep] = useState(0);
  const [tier, setTier] = useState<CpaTier>('abstract');
  const [misses, setMisses] = useState(0);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const current = puzzles[step];
  const decimals = current.visualSpec.decimals ?? 0;

  useEffect(() => {
    if (!done) {
      speakText(
        `Decrypting alien transmission ${step + 1}. What is ${current.prompt.replace('= ?', '')}?`,
        readAloud,
      );
    }
  }, [current.prompt, done, readAloud, step]);

  const handleStepDown = () => {
    if (tier === 'abstract') setTier('pictorial');
    else if (tier === 'pictorial') setTier('concrete');
    speakText(current.decompositionHint, readAloud);
  };

  const handleChoice = (choice: number) => {
    const key = formatMathNumber(choice, decimals);
    const correctKey = formatMathNumber(current.correctAnswer, decimals);

    if (key === correctKey) {
      soundEngine.playShieldShatter();
      recordMathOutcome({
        operation: planet.operation,
        grade,
        skillId: current.skillId,
        correct: true,
        usedScanner: tier !== 'abstract',
        tier,
      });
      setWrongChoice(null);
      setTier('abstract');
      setMisses(0);

      if (step + 1 < puzzles.length) {
        setStep(step + 1);
      } else {
        completeCurrentBeat(50);
        setDone(true);
        soundEngine.playVictory();
      }
    } else {
      soundEngine.playWrongAnswer();
      setWrongChoice(key);
      const nextMiss = misses + 1;
      setMisses(nextMiss);
      recordMathOutcome({
        operation: planet.operation,
        grade,
        skillId: current.skillId,
        correct: false,
        usedScanner: tier !== 'abstract',
        tier,
        misconceptionTag: current.distractorTags[key],
      });
      if (nextMiss >= 2 && tier !== 'concrete') {
        handleStepDown();
      } else {
        speakText(current.decompositionHint, readAloud);
      }
    }
  };

  return (
    <div
      className={`h-full w-full overflow-y-auto touch-pan-y bg-gradient-to-b ${planet.bgGradient} flex items-start sm:items-center justify-center p-4 sm:p-6`}
    >
      <div className="w-full max-w-2xl rounded-3xl bg-slate-900/95 border-2 border-emerald-400/40 shadow-2xl p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center">
              <Radio className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-emerald-300">
                Transition Stage • Transmission Decoder
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Decrypting {planet.alienRace} Comms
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

        {/* Decrypted Message Terminal */}
        <div className="rounded-2xl bg-slate-950 border border-emerald-500/30 p-4 font-mono text-xs sm:text-sm flex flex-col gap-1.5">
          {INTEL_SNIPPETS.map((line, i) => {
            const unlocked = done || i < step;
            return (
              <div
                key={line}
                className={unlocked ? 'text-emerald-300 font-bold' : 'text-slate-600'}
              >
                {unlocked ? `✓ ${line}` : `░ ▓▒░ [ENCRYPTED SIGNAL ${i + 1}] ░▒▓`}
              </div>
            );
          })}
        </div>

        {done ? (
          <div className="py-5 text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center">
              <Unlock className="w-8 h-8 text-emerald-300" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              Outpost Intel Decrypted!
            </h3>
            <p className="text-sm text-slate-300 max-w-md">
              Nova located the {planet.alienRace} outpost on {planet.name}. Earned{' '}
              <strong className="text-amber-300">+50 Star Crystals</strong>!
            </p>
            <button
              onClick={advanceToNextBeat}
              className="mt-1 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-slate-950 font-black text-lg flex items-center gap-2 shadow-xl transition"
            >
              <Rocket className="w-5 h-5" />
              Deploy to Mission 2: Alien Outpost
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-3 rounded-xl bg-slate-800/80 border border-cyan-500/25 px-3.5 py-2.5">
              <Sparkles className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
              <div className="flex-1 text-xs sm:text-sm text-cyan-100">
                <strong className="text-cyan-300 mr-1.5">NOVA:</strong>
                {current.decompositionHint}
              </div>
              <button
                onClick={() => speakText(`${current.prompt.replace('= ?', '')}. ${current.decompositionHint}`, true)}
                className="p-1 text-cyan-300 hover:bg-cyan-500/20 rounded-lg"
                title="Read aloud"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="text-center">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-1">
                Signal {step + 1} of 3 • {current.strategyName}
              </div>
              <div className="text-4xl sm:text-5xl font-black text-white">{current.prompt}</div>
            </div>

            <CpaVisual problem={current} tier={tier} />

            <div className="grid grid-cols-2 gap-3">
              {current.choices.map((choice) => {
                const label = formatMathNumber(choice, decimals);
                const isWrong = wrongChoice === label;
                return (
                  <button
                    key={label}
                    onClick={() => handleChoice(choice)}
                    className={`py-3.5 px-4 rounded-xl text-2xl font-black border-2 transition active:scale-95 ${
                      isWrong
                        ? 'bg-rose-950/70 border-rose-500 text-rose-200'
                        : 'bg-slate-800 hover:bg-emerald-950/70 border-slate-600 hover:border-emerald-400 text-white'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="flex justify-between items-center">
              <button
                onClick={handleStepDown}
                disabled={tier === 'concrete'}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold border transition ${
                  tier === 'concrete'
                    ? 'bg-slate-800/50 border-slate-700 text-slate-500'
                    : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-400/50 text-cyan-200'
                }`}
              >
                <ScanEye className="w-4 h-4" />
                {tier === 'abstract'
                  ? 'Holo-Scanner (Visual Model)'
                  : tier === 'pictorial'
                    ? 'Deep Scan (Concrete)'
                    : 'Concrete Scan Active'}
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
