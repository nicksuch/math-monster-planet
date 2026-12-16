import React from 'react';
import { Pause, Shield, ShieldAlert, ShieldOff, Sparkles } from 'lucide-react';
import type { HudSnapshot } from '../../types/combat';

interface CombatHudProps {
  hud: HudSnapshot;
  planetName: string;
  missionTitle: string;
  showTouchControls: boolean;
  onRequestDecode: () => void;
  onPause: () => void;
  onLockPointer: () => void;
}

export const CombatHud: React.FC<CombatHudProps> = ({
  hud,
  planetName,
  missionTitle,
  showTouchControls,
  onRequestDecode,
  onPause,
  onLockPointer,
}) => {
  const shieldPct = Math.max(0, Math.min(100, (hud.shield / hud.maxShield) * 100));
  const targetLocked = Boolean(hud.targetedSquad?.shieldLocked);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
      {/* Damage / EMP / Deflect subtle edge flashes */}
      {hud.damageFlash > 0.02 && (
        <div
          className="fixed inset-0 border-8 border-rose-500/70 bg-rose-500/15 transition-opacity"
          style={{ opacity: hud.damageFlash }}
        />
      )}
      {hud.empFlash > 0.02 && (
        <div
          className="fixed inset-0 bg-cyan-400/20 transition-opacity"
          style={{ opacity: hud.empFlash }}
        />
      )}

      {/* Top Bar: Halo-style Shield Meter + Mission Progress + Pause */}
      <div className="flex items-start justify-between p-4 gap-4">
        {/* Left: Planet & Objective */}
        <div className="rounded-xl bg-slate-950/70 border border-emerald-400/35 px-3.5 py-2 backdrop-blur-xs">
          <div className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
            {planetName} • {missionTitle}
          </div>
          <div className="text-sm font-extrabold text-white">
            Aliens Left: <span className="text-cyan-300">{hud.enemiesRemaining}</span> /{' '}
            {hud.enemiesTotal}
          </div>
          <div className="text-xs text-slate-300">
            Squads Active: {hud.squadsRemaining} / {hud.squadsTotal}
          </div>
        </div>

        {/* Center: Halo-style Recharging Energy Shield Bar */}
        <div className="flex flex-col items-center w-64 sm:w-80">
          <div className="flex items-center justify-between w-full text-xs font-bold uppercase tracking-wider mb-1">
            <span className="flex items-center gap-1 text-cyan-300">
              <Shield className="w-3.5 h-3.5" />
              Energy Shield
            </span>
            <span className={hud.shieldRecharging ? 'text-emerald-300 animate-pulse' : 'text-cyan-200'}>
              {hud.shieldRecharging ? 'RECHARGING' : `${hud.shield}%`}
            </span>
          </div>
          <div className="w-full h-4 rounded-full bg-slate-950/80 border-2 border-cyan-400/60 p-0.5 shadow-lg">
            <div
              className={`h-full rounded-full transition-all duration-75 ${
                shieldPct > 35
                  ? 'bg-gradient-to-r from-cyan-500 to-sky-300'
                  : 'bg-gradient-to-r from-rose-500 to-amber-400'
              }`}
              style={{ width: `${shieldPct}%` }}
            />
          </div>
          {/* Reserve Armor Cells */}
          <div className="flex items-center gap-1.5 mt-1.5">
            {Array.from({ length: hud.maxArmorCells }).map((_, idx) => (
              <div
                key={idx}
                className={`h-2 w-8 rounded-sm border ${
                  idx < hud.armorCells
                    ? 'bg-emerald-400 border-emerald-200'
                    : 'bg-slate-900/80 border-slate-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Right: Pause Button */}
        <button
          onClick={onPause}
          className="pointer-events-auto rounded-xl bg-slate-950/75 hover:bg-slate-800 border border-slate-600 px-3 py-2 text-slate-200 flex items-center gap-1.5 text-xs font-bold"
        >
          <Pause className="w-4 h-4" />
          Menu
        </button>
      </div>

      {/* Drop-Pod Respawn Banner */}
      {hud.respawnBanner && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 rounded-xl bg-emerald-950/90 border border-emerald-400 px-4 py-2 text-sm font-bold text-emerald-200 shadow-xl flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-300" />
          {hud.respawnBanner}
        </div>
      )}

      {/* Center Reticle + Squad Shield Lock Callout */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
        <div
          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-transform ${
            targetLocked
              ? 'border-amber-400 scale-125'
              : hud.targetedSquad
                ? 'border-emerald-400 scale-110'
                : 'border-cyan-300/80'
          }`}
        >
          <div
            className={`w-1.5 h-1.5 rounded-full ${
              targetLocked ? 'bg-amber-300' : 'bg-cyan-200'
            }`}
          />
        </div>

        {/* Squad Target Callout */}
        {hud.targetedSquad && (
          <div className="mt-4 flex flex-col items-center gap-1">
            {hud.targetedSquad.shieldLocked ? (
              <button
                onClick={onRequestDecode}
                className="pointer-events-auto rounded-xl bg-slate-950/90 border-2 border-amber-400 px-3.5 py-1.5 text-xs sm:text-sm font-extrabold text-amber-200 shadow-lg flex items-center gap-2"
              >
                <ShieldOff className="w-4 h-4 text-amber-300" />
                {hud.targetedSquad.label} ({hud.targetedSquad.aliveCount} Shields) — Press [E] or
                Right-Click to Decode
              </button>
            ) : (
              <div className="rounded-lg bg-emerald-950/85 border border-emerald-400/70 px-3 py-1 text-xs font-bold text-emerald-200">
                {hud.targetedSquad.label} — SHIELDS DOWN! FIRE!
              </div>
            )}
          </div>
        )}

        {/* Deflect Hint when player shoots a shielded alien */}
        {hud.deflectFlash > 0.15 && !hud.targetedSquad && (
          <div className="mt-4 rounded-lg bg-amber-950/90 border border-amber-400 px-3 py-1 text-xs font-bold text-amber-200 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" />
            Shields Locked! Aim at squad & press [E] / Right-Click to Decode
          </div>
        )}
      </div>

      {/* Bottom Desktop Controls Hint / Click-to-Aim Prompt */}
      {!showTouchControls && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
          {!hud.pointerLocked && (
            <button
              onClick={onLockPointer}
              className="pointer-events-auto rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm px-5 py-2.5 shadow-xl transition active:scale-95"
            >
              Click Arena to Lock Mouse Aim
            </button>
          )}
          <div className="rounded-xl bg-slate-950/75 border border-slate-700/80 px-4 py-1.5 text-xs text-slate-300 flex flex-wrap items-center justify-center gap-3">
            <span>
              <strong className="text-cyan-300">WASD</strong> Move
            </span>
            <span>
              <strong className="text-cyan-300">Space</strong> Jump
            </span>
            <span>
              <strong className="text-cyan-300">Left-Click</strong> Fire Blaster
            </span>
            <span>
              <strong className="text-amber-300">E / Right-Click</strong> Decode Squad Shield
            </span>
            <span>
              <strong className="text-slate-200">Esc</strong> Pause
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
