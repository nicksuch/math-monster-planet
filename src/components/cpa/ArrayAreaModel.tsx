import React from 'react';
import type { CpaTier } from '../../types/curriculum';

interface ArrayAreaModelProps {
  a: number;
  b: number;
  splitHint?: [number, number];
  tier: CpaTier;
}

export const ArrayAreaModel: React.FC<ArrayAreaModelProps> = ({ a, b, splitHint, tier }) => {
  // For Grade 1-2 small arrays (no splitHint), render a clean glowing dot array
  if (!splitHint && a <= 10 && b <= 10) {
    const cell = 22;
    const width = Math.max(120, b * cell + 30);
    const height = Math.max(76, a * cell + 24);

    return (
      <div className="flex flex-col items-center gap-1.5 py-1">
        <svg viewBox={`0 0 ${width} ${height}`} className="max-w-xs max-h-40 w-auto h-auto">
          {Array.from({ length: a }).map((_, r) => (
            <g key={r}>
              {Array.from({ length: b }).map((__, c) => (
                <circle
                  key={`${r}-${c}`}
                  cx={18 + c * cell}
                  cy={16 + r * cell}
                  r={7}
                  fill={r % 2 === 0 ? '#38bdf8' : '#34d399'}
                />
              ))}
              {tier === 'concrete' && (
                <text
                  x={18 + b * cell + 4}
                  y={20 + r * cell}
                  fontSize="11"
                  fontWeight="700"
                  fill="#fef08a"
                >
                  {(r + 1) * b}
                </text>
              )}
            </g>
          ))}
        </svg>
        <div className="text-xs font-semibold text-cyan-200">
          {a} equal rows of {b}
        </div>
      </div>
    );
  }

  // For Grade 3-5 Distributive / Place-Value Area Model
  const [part1, part2] = splitHint ?? [Math.floor(a / 2), a - Math.floor(a / 2)];
  const p1Prod = part1 * b;
  const p2Prod = part2 * b;

  return (
    <div className="flex flex-col items-center gap-2 py-2">
      <svg viewBox="0 0 360 116" className="w-full max-w-sm h-28">
        {/* Top factor labels */}
        <text x={125} y={18} textAnchor="middle" fontSize="14" fontWeight="800" fill="#38bdf8">
          {part1}
        </text>
        <text x={215} y={18} textAnchor="middle" fontSize="14" fontWeight="800" fill="#94a3b8">
          +
        </text>
        <text x={280} y={18} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fbbf24">
          {part2}
        </text>

        {/* Left factor label */}
        <text x={24} y={68} textAnchor="middle" fontSize="16" fontWeight="800" fill="#34d399">
          {b}
        </text>

        {/* Left rectangle (part1 × b) */}
        <rect
          x={46}
          y={28}
          width={160}
          height={68}
          rx={8}
          fill="#0c4a6e"
          stroke="#38bdf8"
          strokeWidth={2.2}
        />
        <text x={126} y={56} textAnchor="middle" fontSize="14" fontWeight="700" fill="#e0f2fe">
          {part1} × {b}
        </text>
        {tier === 'concrete' && (
          <text x={126} y={80} textAnchor="middle" fontSize="17" fontWeight="900" fill="#7dd3fc">
            = {p1Prod}
          </text>
        )}

        {/* Right rectangle (part2 × b) */}
        <rect
          x={214}
          y={28}
          width={126}
          height={68}
          rx={8}
          fill="#78350f"
          stroke="#fbbf24"
          strokeWidth={2.2}
        />
        <text x={277} y={56} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fef3c7">
          {part2} × {b}
        </text>
        {tier === 'concrete' && (
          <text x={277} y={80} textAnchor="middle" fontSize="17" fontWeight="900" fill="#fde047">
            = {p2Prod}
          </text>
        )}
      </svg>

      {tier === 'concrete' && (
        <div className="rounded-lg bg-sky-950/80 border border-sky-400/40 px-3 py-1 text-sm font-bold text-sky-200">
          Add Partial Products: <span className="text-cyan-300">{p1Prod}</span> +{' '}
          <span className="text-amber-300">{p2Prod}</span> = ?
        </div>
      )}
    </div>
  );
};
