import React from 'react';
import { Pause, Shield, ShieldAlert, ShieldOff, Skull, Sparkles } from 'lucide-react';
import { WEAPON_ORDER, WEAPONS, type HudSnapshot, type WeaponId } from '../../types/combat';

interface CombatHudProps {
  hud: HudSnapshot;
  planetName: string;
  missionTitle: string;
  unlockedWeapons: WeaponId[];
  showTouchControls: boolean;
  onSelectWeapon: (id: WeaponId) => void;
  onRequestDecode: () => void;
  onPause: () => void;
  onLockPointer: () => void;
}

export const CombatHud: React.FC<CombatHudProps> = ({
  hud,
  planetName,
  missionTitle,
  unlockedWeapons,
  showTouchControls,
  onSelectWeapon,
  onRequestDecode,
  onPause,
  onLockPointer,
}) => {
  const shieldPct = Math.max(0, Math.min(100, (hud.shield / hud.maxShield) * 100));
  const targetLocked = Boolean(hud.targetedSquad?.shieldLocked);
  const bossPct = hud.boss ? Math.max(0, Math.min(100, (hud.boss.hp / hud.boss.maxHp) * 100)) : 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 select-none">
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

      {/* Top Bar */}
      <div className="flex items-start justify-between p-4 gap-4">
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

        {/* Center: Player Energy Shield + Optional Boss Health Bar */}
        <div className="flex flex-col items-center gap-2.5 w-64 sm:w-96">
          <div className="w-full flex flex-col items-center">
            <div className="flex items-center justify-between w-full text-xs font-bold uppercase tracking-wider mb-1">
              <span className="flex items-center gap-1 text-cyan-300">
                <Shield className="w-3.5 h-3.5" />
                {hud.maxShield > 100 ? 'Over-Shield' : 'Energy Shield'}
              </span>
              <span className={hud.shieldRecharging ? 'text-emerald-300 animate-pulse' : 'text-cyan-200'}>
                {hud.shieldRecharging ? 'RECHARGING' : `${hud.shield}/${hud.maxShield}`}
              </span>
            </div>
            <div className="w-full h-4 rounded-full bg-slate-950/80 border-2 border-cyan-400/60 p-0.5 shadow-lg">
              <div
                className={`h-full rounded-full transition-all duration-75 ${
                  hud.maxShield > 100 && hud.shield > 100
                    ? 'bg-gradient-to-r from-amber-400 to-emerald-300'
                    : shieldPct > 35
                      ? 'bg-gradient-to-r from-cyan-500 to-sky-300'
                      : 'bg-gradient-to-r from-rose-500 to-amber-400'
                }`}
                style={{ width: `${shieldPct}%` }}
              />
            </div>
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

          {/* Giant Planet Boss Bar */}
          {hud.boss && (
            <div className="w-full rounded-xl bg-slate-950/85 border-2 border-rose-500/70 px-3 py-2 shadow-2xl">
              <div className="flex items-center justify-between text-xs font-black uppercase tracking-wider mb-1">
                <span className="text-rose-300 flex items-center gap-1.5">
                  <Skull className="w-4 h-4 text-amber-300" />
                  {hud.boss.name}
                </span>
                <span
                  className={
                    hud.boss.encapsulated
                      ? 'text-cyan-300'
                      : hud.boss.shieldLocked
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                  }
                >
                  Phase {hud.boss.phase}/3 •{' '}
                  {hud.boss.encapsulated
                    ? `STASIS SEALED (Clear ${hud.boss.underlingsRemaining} Underlings)`
                    : hud.boss.shieldLocked
                      ? 'SHIELD LOCKED'
                      : 'CORE EXPOSED!'}
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-slate-900 border border-rose-400/50 overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 ${
                    hud.boss.shieldLocked
                      ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
                      : 'bg-gradient-to-r from-rose-600 to-orange-400'
                  }`}
                  style={{ width: `${bossPct}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <button
          onClick={onPause}
          className="pointer-events-auto rounded-xl bg-slate-950/75 hover:bg-slate-800 border border-slate-600 px-3 py-2 text-slate-200 flex items-center gap-1.5 text-xs font-bold"
        >
          <Pause className="w-4 h-4" />
          Menu
        </button>
      </div>

      {hud.respawnBanner && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 rounded-xl bg-emerald-950/90 border border-emerald-400 px-4 py-2 text-sm font-bold text-emerald-200 shadow-xl flex items-center gap-2">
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

        {hud.targetedSquad && (
          <div className="mt-4 flex flex-col items-center gap-1">
            {hud.targetedSquad.encapsulated ? (
              <div className="rounded-xl bg-slate-950/90 border-2 border-cyan-400 px-3.5 py-1.5 text-xs sm:text-sm font-extrabold text-cyan-200 shadow-lg">
                {hud.targetedSquad.label} — STASIS SEALED! Clear{' '}
                {hud.targetedSquad.underlingsRemaining} Underlings to Release
              </div>
            ) : hud.targetedSquad.shieldLocked ? (
              <button
                onClick={onRequestDecode}
                className="pointer-events-auto rounded-xl bg-slate-950/90 border-2 border-amber-400 px-3.5 py-1.5 text-xs sm:text-sm font-extrabold text-amber-200 shadow-lg flex items-center gap-2"
              >
                <ShieldOff className="w-4 h-4 text-amber-300" />
                {hud.targetedSquad.isBoss
                  ? `${hud.targetedSquad.label} — Press [E] or Right-Click to Crack Boss Shield!`
                  : `${hud.targetedSquad.label} (${hud.targetedSquad.aliveCount} Shields) — Press [E] or Right-Click to Decode`}
              </button>
            ) : (
              <div className="rounded-lg bg-emerald-950/85 border border-emerald-400/70 px-3 py-1 text-xs font-bold text-emerald-200">
                {hud.targetedSquad.label} — SHIELDS DOWN! FIRE!
              </div>
            )}
          </div>
        )}

        {hud.deflectFlash > 0.15 && !hud.targetedSquad && (
          <div className="mt-4 rounded-lg bg-amber-950/90 border border-amber-400 px-3 py-1 text-xs font-bold text-amber-200 flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4" />
            Shields Locked! Aim & press [E] / Right-Click to Decode
          </div>
        )}
      </div>

      {/* Bottom: Blaster Selector + Desktop Controls */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        {!showTouchControls && !hud.pointerLocked && (
          <button
            onClick={onLockPointer}
            className="pointer-events-auto rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm px-5 py-2.5 shadow-xl transition active:scale-95"
          >
            Click Arena to Lock Mouse Aim
          </button>
        )}

        {unlockedWeapons.length > 1 && (
          <div className="pointer-events-auto flex items-center gap-1.5 bg-slate-950/80 border border-slate-700 rounded-xl p-1">
            {WEAPON_ORDER.filter((id) => unlockedWeapons.includes(id)).map((wId, idx) => {
              const active = hud.equippedWeapon === wId;
              return (
                <button
                  key={wId}
                  onClick={() => onSelectWeapon(wId)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                    active
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  [{idx + 1}] {WEAPONS[wId].shortName}
                </button>
              );
            })}
          </div>
        )}

        {!showTouchControls && (
          <div className="rounded-xl bg-slate-950/75 border border-slate-700/80 px-4 py-1.5 text-xs text-slate-300 flex flex-wrap items-center justify-center gap-3">
            <span>
              <strong className="text-cyan-300">WASD</strong> Move
            </span>
            <span>
              <strong className="text-cyan-300">Space</strong> Jump
            </span>
            <span>
              <strong className="text-cyan-300">Left-Click</strong> Fire
            </span>
            <span>
              <strong className="text-amber-300">E / Right-Click</strong> Decode Shield
            </span>
            <span>
              <strong className="text-slate-200">Esc</strong> Pause
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
