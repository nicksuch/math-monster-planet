import React, { useEffect, useMemo, useState } from 'react';
import { ScanEye, ShieldOff, Sparkles, Volume2, X } from 'lucide-react';
import type { CpaTier, GradeLevel } from '../../types/curriculum';
import type { TargetedSquadInfo } from '../../types/combat';
import { formatMathNumber, generateAdditionProblem } from '../../engine/problemGenerator';
import { CpaVisual } from '../cpa/CpaVisual';
import { soundEngine } from '../../engine/audio';
import { speakText } from '../../engine/speech';

interface TacticalVisorModalProps {
  squad: TargetedSquadInfo;
  grade: GradeLevel;
  readAloud: boolean;
  onSolved: (usedScanner: boolean, tier: CpaTier) => void;
  onClose: () => void;
}

export const TacticalVisorModal: React.FC<TacticalVisorModalProps> = ({
  squad,
  grade,
  readAloud,
  onSolved,
  onClose,
}) => {
  const problem = useMemo(
    () => generateAdditionProblem(grade, squad.problemSeed),
    [grade, squad.problemSeed],
  );
  const decimals = problem.visualSpec.decimals ?? 0;

  const [tier, setTier] = useState<CpaTier>('abstract');
  const [misses, setMisses] = useState(0);
  const [usedScanner, setUsedScanner] = useState(false);
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [novaMessage, setNovaMessage] = useState(
    `Locking onto ${squad.label} (${squad.aliveCount} linked shields). Solve to shatter all ${squad.aliveCount} shields at once!`,
  );

  useEffect(() => {
    speakText(
      `Shield decoder active for ${squad.label}. What is ${problem.prompt.replace('= ?', '')}?`,
      readAloud,
    );
  }, [problem.prompt, squad.label, readAloud]);

  const stepDownTier = (manual: boolean) => {
    setUsedScanner(true);
    if (tier === 'abstract') {
      setTier('pictorial');
      const tip = `Holo-Scanner online! ${problem.decompositionHint}`;
      setNovaMessage(tip);
      if (manual) speakText(problem.decompositionHint, readAloud);
    } else if (tier === 'pictorial') {
      setTier('concrete');
      const tip = `Concrete scan active! ${problem.decompositionHint}`;
      setNovaMessage(tip);
      if (manual) speakText(problem.decompositionHint, readAloud);
    }
  };

  const handleChoice = (choice: number) => {
    const choiceKey = formatMathNumber(choice, decimals);
    const correctKey = formatMathNumber(problem.correctAnswer, decimals);

    if (choiceKey === correctKey) {
      onSolved(usedScanner, tier);
      return;
    }

    soundEngine.playWrongAnswer();
    setWrongChoice(choiceKey);
    const nextMisses = misses + 1;
    setMisses(nextMisses);

    if (nextMisses >= 2 && tier !== 'concrete') {
      stepDownTier(false);
      speakText(`Not quite. ${problem.decompositionHint}`, readAloud);
    } else {
      setNovaMessage(`Shield frequency bounced! Hint: ${problem.decompositionHint}`);
      speakText(problem.decompositionHint, readAloud);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4">
      <div
        className="w-full max-w-xl rounded-2xl border-2 bg-slate-900/95 shadow-2xl overflow-hidden"
        style={{ borderColor: squad.colorHex }}
      >
        {/* Top Tactical Visor Header */}
        <div
          className="flex items-center justify-between px-5 py-3 border-b border-slate-800"
          style={{ backgroundColor: `${squad.colorHex}22` }}
        >
          <div className="flex items-center gap-2.5">
            <ShieldOff className="w-5 h-5 text-cyan-300" />
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                Tactical Visor • Combat Paused
              </div>
              <div className="text-sm font-bold text-white">
                {squad.label} —{' '}
                <span style={{ color: squad.colorHex }}>
                  {squad.aliveCount} Linked Shields
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition"
            title="Cancel and return to combat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col items-center gap-4">
          {/* Nova AI Companion Callout */}
          <div className="w-full flex items-start gap-3 rounded-xl bg-slate-800/80 border border-cyan-500/25 px-3.5 py-2.5">
            <div className="w-8 h-8 shrink-0 rounded-full bg-cyan-500/20 border border-cyan-400 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-cyan-300" />
            </div>
            <div className="flex-1 text-xs sm:text-sm text-cyan-100 leading-snug">
              <span className="font-bold text-cyan-300 mr-1.5">NOVA:</span>
              {novaMessage}
            </div>
            <button
              onClick={() => speakText(`${problem.prompt.replace('= ?', '')}. ${problem.decompositionHint}`, true)}
              className="shrink-0 rounded-lg p-1.5 text-cyan-300 hover:bg-cyan-500/20 transition"
              title="Read aloud"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          {/* Math Equation Prompt */}
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300 mb-1">
              Grade {grade} • {problem.strategyName}
            </div>
            <div className="text-4xl sm:text-5xl font-black tracking-tight text-white">
              {problem.prompt}
            </div>
          </div>

          {/* CPA Visual Scaffolding (Pictorial / Concrete) */}
          <CpaVisual problem={problem} tier={tier} />

          {/* 4 Tactile Answer Buttons */}
          <div className="grid grid-cols-2 gap-3 w-full">
            {problem.choices.map((choice) => {
              const label = formatMathNumber(choice, decimals);
              const isWrong = wrongChoice === label;
              return (
                <button
                  key={label}
                  onClick={() => handleChoice(choice)}
                  className={`py-3.5 px-4 rounded-xl text-2xl font-extrabold border-2 transition active:scale-95 ${
                    isWrong
                      ? 'bg-rose-950/70 border-rose-500 text-rose-200'
                      : 'bg-slate-800 hover:bg-cyan-950/70 border-slate-600 hover:border-cyan-400 text-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Holo-Scanner CPA Step-Down Button */}
          <div className="w-full flex items-center justify-between pt-1">
            <button
              onClick={() => stepDownTier(true)}
              disabled={tier === 'concrete'}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold border transition ${
                tier === 'concrete'
                  ? 'bg-slate-800/50 border-slate-700 text-slate-500 cursor-not-allowed'
                  : 'bg-cyan-500/15 hover:bg-cyan-500/25 border-cyan-400/50 text-cyan-200'
              }`}
            >
              <ScanEye className="w-4 h-4" />
              {tier === 'abstract'
                ? 'Holo-Scanner (Show Visual Model)'
                : tier === 'pictorial'
                  ? 'Deep Scan (Concrete Step-by-Step)'
                  : 'Concrete Scan Active'}
            </button>

            <span className="text-xs text-slate-400">
              1 solve = {squad.aliveCount} shields shattered
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
