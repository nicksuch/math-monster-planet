import React from 'react';
import type { CpaTier } from '../../types/curriculum';
import { formatMathNumber } from '../../engine/problemGenerator';

interface BarModelProps {
  a: number;
  b: number;
  mode: 'subtraction' | 'division';
  splitHint?: [number, number];
  decimals?: number;
  tier: CpaTier;
}

export const BarModel: React.FC<BarModelProps> = ({
  a,
  b,
  mode,
  splitHint,
  decimals = 0,
  tier,
}) => {
  if (mode === 'subtraction') {
    const fA = formatMathNumber(a, decimals);
    const fB = formatMathNumber(b, decimals);
    const removedRatio = Math.max(0.24, Math.min(0.7, b / Math.max(1, a)));
    const removedW = Math.round(290 * removedRatio);
    const leftW = 290 - removedW;

    return (
      <div className="flex flex-col items-center gap-2 py-2">
        <svg viewBox="0 0 340 94" className="w-full max-w-sm h-24">
          {/* Top Whole Bracket */}
          <text x={170} y={18} textAnchor="middle" fontSize="14" fontWeight="800" fill="#e2e8f0">
            Whole = {fA}
          </text>
          <path d="M 25 28 L 25 23 L 315 23 L 315 28" fill="none" stroke="#94a3b8" strokeWidth={1.6} />

          {/* Removed Part */}
          <rect
            x={25}
            y={34}
            width={removedW}
            height={42}
            rx={6}
            fill="#881337"
            stroke="#fb7185"
            strokeWidth={2}
          />
          <text
            x={25 + removedW / 2}
            y={60}
            textAnchor="middle"
            fontSize="14"
            fontWeight="800"
            fill="#ffe4e6"
          >
            −{fB}
          </text>

          {/* Remaining Unknown Part */}
          <rect
            x={25 + removedW}
            y={34}
            width={leftW}
            height={42}
            rx={6}
            fill="#0c4a6e"
            stroke="#38bdf8"
            strokeWidth={2}
          />
          <text
            x={25 + removedW + leftW / 2}
            y={60}
            textAnchor="middle"
            fontSize="16"
            fontWeight="900"
            fill="#bae6fd"
          >
            ?
          </text>
        </svg>

        {tier === 'concrete' && splitHint && (
          <div className="rounded-lg bg-rose-950/70 border border-rose-400/40 px-3 py-1 text-xs sm:text-sm font-semibold text-rose-100">
            {splitHint[0] === 10
              ? `Split ${fA} → 10 + ${splitHint[1]}, then (10 − ${fB}) + ${splitHint[1]} = ?`
              : `Friendly Jump: (${fA} − ${formatMathNumber(splitHint[0], decimals)}) + ${formatMathNumber(splitHint[1], decimals)} = ?`}
          </div>
        )}
      </div>
    );
  }

  // Division equal-parts tape diagram
  const shownParts = Math.min(8, Math.max(2, Math.round(b)));
  const totalW = 300;
  const segW = totalW / shownParts;

  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <svg viewBox="0 0 340 94" className="w-full max-w-sm h-24">
        <text x={170} y={18} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fef08a">
          Total = {a} shared into {b} equal parts
        </text>
        <path d="M 20 28 L 20 23 L 320 23 L 320 28" fill="none" stroke="#fbbf24" strokeWidth={1.6} />

        {Array.from({ length: shownParts }).map((_, i) => (
          <g key={i}>
            <rect
              x={20 + i * segW}
              y={34}
              width={segW - 2}
              height={42}
              rx={5}
              fill="#78350f"
              stroke="#fbbf24"
              strokeWidth={1.8}
            />
            <text
              x={20 + i * segW + (segW - 2) / 2}
              y={60}
              textAnchor="middle"
              fontSize="14"
              fontWeight="800"
              fill="#fef3c7"
            >
              ?
            </text>
          </g>
        ))}
      </svg>

      {tier === 'concrete' && (
        <div className="rounded-lg bg-amber-950/75 border border-amber-400/40 px-3 py-1 text-xs sm:text-sm font-semibold text-amber-100">
          {splitHint
            ? `Split ${a} = ${splitHint[0]} + ${splitHint[1]} → (${splitHint[0]} ÷ ${b} = ${splitHint[0] / b}) + (${splitHint[1]} ÷ ${b} = ${splitHint[1] / b})`
            : `Think Multiplication: ${b} × ? = ${a}`}
        </div>
      )}
    </div>
  );
};
