import React from 'react';
import type { CpaTier } from '../../types/curriculum';

interface TenFrameProps {
  a: number;
  b: number;
  splitHint?: [number, number];
  tier: CpaTier;
}

export const TenFrame: React.FC<TenFrameProps> = ({ a, b, splitHint, tier }) => {
  const toTen = splitHint ? splitHint[0] : Math.max(0, 10 - a);
  const remainder = splitHint ? splitHint[1] : Math.max(0, b - toTen);

  const renderFrame = (
    filledPrimary: number,
    filledSecondary: number,
    label: string,
    startIndex: number,
  ) => (
    <div className="flex flex-col items-center gap-1">
      <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300/80">
        {label}
      </div>
      <svg viewBox="0 0 210 88" className="w-44 h-20">
        {Array.from({ length: 10 }).map((_, idx) => {
          const col = idx % 5;
          const row = Math.floor(idx / 5);
          const x = 6 + col * 40;
          const y = 6 + row * 40;
          const isPrimary = idx < filledPrimary;
          const isSecondary = !isPrimary && idx < filledPrimary + filledSecondary;

          return (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width={34}
                height={34}
                rx={7}
                fill="#0f172a"
                stroke="#38bdf8"
                strokeOpacity={0.45}
                strokeWidth={1.5}
              />
              {isPrimary && (
                <circle cx={x + 17} cy={y + 17} r={11} fill="#34d399" />
              )}
              {isSecondary && (
                <circle
                  cx={x + 17}
                  cy={y + 17}
                  r={11}
                  fill="#fbbf24"
                  stroke="#fef08a"
                  strokeWidth={2}
                />
              )}
              {tier === 'concrete' && (isPrimary || isSecondary) && (
                <text
                  x={x + 17}
                  y={y + 21}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {startIndex + idx + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );

  return (
    <div className="flex flex-wrap items-center justify-center gap-4 py-2">
      {renderFrame(a, toTen, `Make 10 (${a} + ${toTen})`, 0)}
      <div className="text-xl font-bold text-cyan-300">+</div>
      {renderFrame(0, remainder, `Extra (${remainder})`, 10)}
    </div>
  );
};
