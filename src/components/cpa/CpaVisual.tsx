import React from 'react';
import type { CpaTier, MathProblem } from '../../types/curriculum';
import { TenFrame } from './TenFrame';
import { NumberBond } from './NumberBond';
import { PlaceValueDiscs } from './PlaceValueDiscs';
import { ArrayAreaModel } from './ArrayAreaModel';
import { BarModel } from './BarModel';

interface CpaVisualProps {
  problem: MathProblem;
  tier: CpaTier;
}

export const CpaVisual: React.FC<CpaVisualProps> = ({ problem, tier }) => {
  if (tier === 'abstract') return null;

  const { model, operands, splitHint, decimals } = problem.visualSpec;

  return (
    <div className="w-full rounded-xl bg-slate-950/80 border border-cyan-500/30 px-3 py-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-bold uppercase tracking-wider text-cyan-300">
          Holo-Scanner • {tier === 'pictorial' ? 'Pictorial Model' : 'Concrete Step-by-Step'}
        </span>
        <span className="text-xs text-emerald-300 font-medium">
          {problem.strategyName}
        </span>
      </div>

      {model === 'ten_frame' && (
        <TenFrame a={operands[0]} b={operands[1]} splitHint={splitHint} tier={tier} />
      )}
      {model === 'number_bond' && (
        <NumberBond
          a={operands[0]}
          b={operands[1]}
          splitHint={splitHint}
          decimals={decimals}
          tier={tier}
        />
      )}
      {model === 'place_value' && (
        <PlaceValueDiscs a={operands[0]} b={operands[1]} splitHint={splitHint} tier={tier} />
      )}
      {model === 'array_area' && (
        <ArrayAreaModel a={operands[0]} b={operands[1]} splitHint={splitHint} tier={tier} />
      )}
      {(model === 'bar_model' || model === 'equal_groups') && (
        <BarModel
          a={operands[0]}
          b={operands[1]}
          mode={model === 'equal_groups' ? 'division' : 'subtraction'}
          splitHint={splitHint}
          decimals={decimals}
          tier={tier}
        />
      )}

      {tier === 'concrete' && (
        <p className="text-xs text-slate-300 text-center mt-1">{problem.concretePrompt}</p>
      )}
    </div>
  );
};
