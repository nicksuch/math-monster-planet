import React from 'react';
import type { CpaTier } from '../../types/curriculum';
import { formatMathNumber } from '../../engine/problemGenerator';

interface NumberBondProps {
  a: number;
  b: number;
  splitHint?: [number, number];
  decimals?: number;
  tier: CpaTier;
}

export const NumberBond: React.FC<NumberBondProps> = ({
  a,
  b,
  splitHint,
  decimals = 0,
  tier,
}) => {
  const part1 = splitHint ? splitHint[0] : 0;
  const part2 = splitHint ? splitHint[1] : b;
  const friendlyA = a + part1;

  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <svg viewBox="0 0 360 135" className="w-full max-w-sm h-32">
        {/* Left operand (a) */}
        <circle cx={68} cy={42} r={28} fill="#065f46" stroke="#34d399" strokeWidth={2.5} />
        <text x={68} y={48} textAnchor="middle" fontSize="17" fontWeight="700" fill="#ecfdf5">
          {formatMathNumber(a, decimals)}
        </text>

        {/* Plus sign */}
        <text x={135} y={48} textAnchor="middle" fontSize="22" fontWeight="800" fill="#38bdf8">
          +
        </text>

        {/* Right operand (b) */}
        <circle cx={215} cy={42} r={28} fill="#1e293b" stroke="#fbbf24" strokeWidth={2.5} />
        <text x={215} y={48} textAnchor="middle" fontSize="17" fontWeight="700" fill="#fef3c7">
          {formatMathNumber(b, decimals)}
        </text>

        {/* Split bond lines from b to part1 and part2 */}
        <line x1={202} y1={67} x2={165} y2={95} stroke="#fbbf24" strokeWidth={2.2} />
        <line x1={228} y1={67} x2={268} y2={95} stroke="#fbbf24" strokeWidth={2.2} />

        {/* Part 1 (goes to make friendly number) */}
        <circle cx={155} cy={106} r={22} fill="#78350f" stroke="#fbbf24" strokeWidth={2} />
        <text x={155} y={111} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fef3c7">
          {formatMathNumber(part1, decimals)}
        </text>

        {/* Part 2 (remainder) */}
        <circle cx={278} cy={106} r={22} fill="#0f172a" stroke="#38bdf8" strokeWidth={2} />
        <text x={278} y={111} textAnchor="middle" fontSize="14" fontWeight="700" fill="#e0f2fe">
          {formatMathNumber(part2, decimals)}
        </text>

        {/* Curved arrow showing a + part1 -> friendlyA */}
        <path
          d="M 68 72 Q 105 112 132 106"
          fill="none"
          stroke="#34d399"
          strokeWidth={2.2}
          strokeDasharray="4 3"
        />
      </svg>

      {tier === 'concrete' && (
        <div className="rounded-lg bg-emerald-950/80 border border-emerald-400/40 px-3 py-1.5 text-sm font-semibold text-emerald-200">
          Step 1: {formatMathNumber(a, decimals)} + {formatMathNumber(part1, decimals)} ={' '}
          <span className="text-amber-300">{formatMathNumber(friendlyA, decimals)}</span>
          {'  →  '}
          Step 2: <span className="text-amber-300">{formatMathNumber(friendlyA, decimals)}</span> +{' '}
          {formatMathNumber(part2, decimals)} = ?
        </div>
      )}
    </div>
  );
};
