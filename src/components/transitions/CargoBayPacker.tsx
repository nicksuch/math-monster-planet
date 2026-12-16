import React, { useEffect, useMemo, useState } from 'react';
import { Box, CheckCircle2, Flame, Minus, Plus, Rocket, Shield, Sparkles, Volume2 } from 'lucide-react';
import { PLANET_MAP } from '../../curriculum/planets';
import { generateCargoPackPuzzles } from '../../engine/problemGenerator';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../../engine/audio';
import { speakText } from '../../engine/speech';

export const CargoBayPacker: React.FC = () => {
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
  const [seed] = useState(() => Math.floor(Math.random() * 90000) + 9000);
  const puzzles = useMemo(
    () => generateCargoPackPuzzles(planet.operation, grade, seed),
    [planet.operation, grade, seed],
  );

  const [step, setStep] = useState(0);
  const [packedUnits, setPackedUnits] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const current = puzzles[step];
  const packedTotal = packedUnits * current.unitValue;

  useEffect(() => {
    if (!done) {
      speakText(current.prompt, readAloud);
    }
  }, [current.prompt, done, readAloud]);

  const handleVerify = () => {
    if (packedTotal === current.targetTotal) {
      soundEngine.playShieldShatter();
      recordMathOutcome({
        operation: planet.operation,
        grade,
        skillId: `cargo_${current.mode}`,
        correct: true,
        usedScanner: false,
        tier: 'pictorial',
      });
      setFeedback(null);
      setPackedUnits(0);

      if (step + 1 < puzzles.length) {
        setStep(step + 1);
      } else {
        completeCurrentBeat(60, true);
        setDone(true);
        soundEngine.playVictory();
      }
    } else {
      soundEngine.playWrongAnswer();
      const diffMsg =
        packedTotal < current.targetTotal
          ? `Too light! You packed ${packedTotal}, need more. Hint: ${current.hint}`
          : `Overloaded! You packed ${packedTotal}, try removing some crates. Hint: ${current.hint}`;
      setFeedback(diffMsg);
      speakText(current.hint, readAloud);
    }
  };

  const renderIcon = (kind: 'shield' | 'ammo' | 'fuel') => {
    if (kind === 'shield') return <Shield className="w-5 h-5 text-cyan-300" />;
    if (kind === 'ammo') return <Box className="w-5 h-5 text-emerald-300" />;
    return <Flame className="w-5 h-5 text-amber-300" />;
  };

  return (
    <div
      className={`h-full w-full overflow-y-auto touch-pan-y bg-gradient-to-b ${planet.bgGradient} flex items-start sm:items-center justify-center p-4 sm:p-6`}
    >
      <div className="w-full max-w-2xl rounded-3xl bg-slate-900/95 border-2 border-amber-400/45 shadow-2xl p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center">
              <Box className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-amber-300">
                Transition Stage • Cargo Bay Packer
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Boss Citadel Dropship Prep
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

        {/* Cargo Progress */}
        <div className="flex items-center gap-2">
          {puzzles.map((p, idx) => (
            <div
              key={p.id}
              className={`flex-1 h-2.5 rounded-full ${
                done || idx < step
                  ? 'bg-emerald-400'
                  : idx === step
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-slate-800'
              }`}
            />
          ))}
        </div>

        {done ? (
          <div className="py-5 text-center flex flex-col items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-amber-300" />
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-white">
              Dropship Loaded + Over-Shield Ready!
            </h3>
            <p className="text-sm text-slate-300 max-w-md">
              You packed the exact cargo for <strong style={{ color: planet.accentHex }}>{planet.bossName}</strong>&apos;s
              Citadel! Earned <strong className="text-amber-300">+60 Star Crystals</strong> and a{' '}
              <strong className="text-cyan-300">Bonus Over-Shield</strong>.
            </p>
            <button
              onClick={advanceToNextBeat}
              className="mt-1 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:brightness-110 text-slate-950 font-black text-lg flex items-center gap-2 shadow-xl transition"
            >
              <Rocket className="w-5 h-5" />
              Assault Mission 3: Boss Citadel
            </button>
          </div>
        ) : (
          <>
            {/* Manifest Prompt */}
            <div className="rounded-2xl bg-slate-950/85 border border-slate-700 p-4 flex items-start gap-3">
              {renderIcon(current.itemIcon)}
              <div className="flex-1">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  Manifest {step + 1} of 3 • {current.itemName}
                </div>
                <p className="text-base sm:text-lg font-bold text-white mt-0.5">{current.prompt}</p>
              </div>
              <button
                onClick={() => speakText(current.prompt, true)}
                className="p-1.5 text-cyan-300 hover:bg-cyan-500/20 rounded-lg"
                title="Read aloud"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* Interactive Singapore Math Bar Model Workbench */}
            <div className="rounded-2xl bg-slate-950/90 border border-amber-400/30 p-5 flex flex-col gap-4">
              {current.mode === 'equal_groups' ? (
                <>
                  <div className="text-center text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Equal-Groups Cargo Bar ({packedUnits} bays packed × {current.unitValue} ={' '}
                    <span className="text-amber-300 text-sm">{packedTotal}</span>)
                  </div>
                  <div className="flex flex-wrap justify-center gap-2 min-h-[60px] items-center">
                    {Array.from({ length: Math.max(current.groups, packedUnits) }).map((_, i) => {
                      const filled = i < packedUnits;
                      return (
                        <div
                          key={i}
                          className={`h-14 min-w-[68px] px-3 rounded-xl border-2 flex flex-col items-center justify-center font-black transition ${
                            filled
                              ? 'bg-amber-400/25 border-amber-400 text-amber-200'
                              : 'bg-slate-900 border-dashed border-slate-700 text-slate-600'
                          }`}
                        >
                          <span className="text-lg">{filled ? current.unitValue : '—'}</span>
                          <span className="text-[10px] uppercase">Bay {i + 1}</span>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : (
                <>
                  <div className="text-center text-xs font-bold uppercase tracking-wider text-cyan-300">
                    Part-Whole Cargo Bar (Target Total ={' '}
                    {(current.knownPart ?? 0) + (current.missingPart ?? 0)})
                  </div>
                  <div className="flex w-full h-14 rounded-xl overflow-hidden border-2 border-slate-600">
                    <div className="flex-1 bg-emerald-600/80 flex items-center justify-center font-black text-white text-lg">
                      Loaded: {current.knownPart}
                    </div>
                    <div className="flex-1 bg-amber-500/25 border-l-2 border-amber-400 flex items-center justify-center font-black text-amber-200 text-lg">
                      Your Crates: +{packedTotal}
                    </div>
                  </div>
                </>
              )}

              {/* Tactile Pack / Unpack Controls */}
              <div className="flex items-center justify-center gap-4 pt-1">
                <button
                  onClick={() => setPackedUnits((u) => Math.max(0, u - 1))}
                  className="w-12 h-12 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white flex items-center justify-center active:scale-95"
                  aria-label="Remove crate"
                >
                  <Minus className="w-5 h-5" />
                </button>

                <div className="text-center min-w-[140px]">
                  <div className="text-2xl font-black text-white">{packedTotal}</div>
                  <div className="text-xs text-slate-400">
                    +{current.unitValue} per crate
                  </div>
                </div>

                <button
                  onClick={() => setPackedUnits((u) => Math.min(12, u + 1))}
                  className="w-12 h-12 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black flex items-center justify-center active:scale-95"
                  aria-label="Add crate"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            {feedback && (
              <div className="rounded-xl bg-rose-950/75 border border-rose-400/50 px-4 py-2.5 text-xs sm:text-sm text-rose-100 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                <span>{feedback}</span>
              </div>
            )}

            <button
              onClick={handleVerify}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-emerald-400 hover:brightness-110 text-slate-950 font-black text-lg transition active:scale-[0.99]"
            >
              Verify Cargo Load ({packedTotal} {current.itemName})
            </button>
          </>
        )}
      </div>
    </div>
  );
};
