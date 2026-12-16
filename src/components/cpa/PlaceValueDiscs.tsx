import React from 'react';
import type { CpaTier } from '../../types/curriculum';

interface PlaceValueDiscsProps {
  a: number;
  b: number;
  splitHint?: [number, number];
  tier: CpaTier;
}

function splitPlaceValues(n: number) {
  const hundreds = Math.floor(n / 100);
  const tens = Math.floor((n % 100) / 10);
  const ones = n % 10;
  return { hundreds, tens, ones };
}

export const PlaceValueDiscs: React.FC<PlaceValueDiscsProps> = ({
  a,
  b,
  splitHint,
  tier,
}) => {
  const pvA = splitPlaceValues(a);
  const pvB = splitPlaceValues(b);
  const friendlyA = splitHint ? a + splitHint[0] : a;
  const leftoverB = splitHint ? splitHint[1] : b;

  const renderColumn = (
    title: string,
    countA: number,
    countB: number,
    chipLabel: string,
    colorClass: string,
  ) => (
    <div className="flex flex-col items-center rounded-lg bg-slate-900/90 border border-slate-700 px-2.5 py-2 min-w-[82px]">
      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
        {title}
      </div>
      <div className="flex flex-wrap justify-center gap-1 max-w-[78px]">
        {Array.from({ length: countA }).map((_, i) => (
          <span
            key={`a-${i}`}
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold ${colorClass}`}
          >
            {chipLabel}
          </span>
        ))}
      </div>
      {countB > 0 && (
        <div className="mt-1.5 pt-1.5 border-t border-slate-700/80 flex flex-wrap justify-center gap-1 max-w-[78px]">
          {Array.from({ length: countB }).map((_, i) => (
            <span
              key={`b-${i}`}
              className="inline-flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold bg-amber-400 text-slate-950"
            >
              {chipLabel}
            </span>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col items-center gap-2 py-1">
      <div className="flex items-start justify-center gap-2">
        {renderColumn('Hundreds', pvA.hundreds, pvB.hundreds, '100', 'bg-emerald-400 text-slate-950')}
        {renderColumn('Tens', pvA.tens, pvB.tens, '10', 'bg-cyan-400 text-slate-950')}
        {renderColumn('Ones', pvA.ones, pvB.ones, '1', 'bg-violet-400 text-slate-950')}
      </div>
      {tier === 'concrete' && splitHint && (
        <div className="rounded-lg bg-emerald-950/80 border border-emerald-400/40 px-3 py-1.5 text-sm font-semibold text-emerald-200">
          Friendly Jump: {a} + {splitHint[0]} ={' '}
          <span className="text-amber-300">{friendlyA}</span> → {friendlyA} + {leftoverB} = ?
        </div>
      )}
    </div>
  );
};
