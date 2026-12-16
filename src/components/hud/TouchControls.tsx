import React, { useRef, useState } from 'react';
import { ArrowUp, Crosshair, ShieldOff } from 'lucide-react';
import type { TargetedSquadInfo } from '../../types/combat';

interface TouchControlsProps {
  targetedSquad: TargetedSquadInfo | null;
  onMove: (x: number, y: number) => void;
  onLook: (dx: number, dy: number) => void;
  onFireChange: (firing: boolean) => void;
  onJump: () => void;
  onDecode: () => void;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  targetedSquad,
  onMove,
  onLook,
  onFireChange,
  onJump,
  onDecode,
}) => {
  const stickRef = useRef<HTMLDivElement | null>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const lookTouchRef = useRef<{ id: number; x: number; y: number } | null>(null);

  const handleStickMove = (clientX: number, clientY: number) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, dy / maxR);
  };

  const resetStick = () => {
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  const canDecode = Boolean(targetedSquad?.shieldLocked);

  return (
    <>
      {/* Right-half invisible touch-drag look pad */}
      <div
        className="fixed top-16 right-0 bottom-0 left-1/2 z-10"
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          if (!t) return;
          lookTouchRef.current = { id: t.identifier, x: t.clientX, y: t.clientY };
        }}
        onTouchMove={(e) => {
          const cur = lookTouchRef.current;
          if (!cur) return;
          for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === cur.id) {
              onLook(t.clientX - cur.x, t.clientY - cur.y);
              cur.x = t.clientX;
              cur.y = t.clientY;
              break;
            }
          }
        }}
        onTouchEnd={(e) => {
          const cur = lookTouchRef.current;
          if (!cur) return;
          for (let i = 0; i < e.changedTouches.length; i++) {
            if (e.changedTouches[i].identifier === cur.id) {
              lookTouchRef.current = null;
              break;
            }
          }
        }}
      />

      {/* Left Virtual Thumbstick */}
      <div
        ref={stickRef}
        className="fixed bottom-8 left-8 z-20 w-32 h-32 rounded-full bg-slate-900/55 border-2 border-cyan-400/40 flex items-center justify-center touch-none"
        onTouchStart={(e) => {
          const t = e.changedTouches[0];
          if (t) handleStickMove(t.clientX, t.clientY);
        }}
        onTouchMove={(e) => {
          const t = e.changedTouches[0];
          if (t) handleStickMove(t.clientX, t.clientY);
        }}
        onTouchEnd={resetStick}
        onTouchCancel={resetStick}
      >
        <div
          className="w-12 h-12 rounded-full bg-cyan-400/75 border-2 border-white shadow-lg pointer-events-none"
          style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        />
      </div>

      {/* Right Action Buttons (Decode, Fire, Jump) */}
      <div className="fixed bottom-8 right-8 z-20 flex flex-col items-end gap-3">
        <button
          onTouchStart={(e) => {
            e.stopPropagation();
            onDecode();
          }}
          onClick={onDecode}
          className={`flex items-center gap-2 rounded-2xl px-4 py-3 font-extrabold text-sm border-2 shadow-lg transition active:scale-95 ${
            canDecode
              ? 'bg-amber-400 text-slate-950 border-amber-200 animate-pulse'
              : 'bg-slate-900/70 text-cyan-200 border-cyan-400/40'
          }`}
        >
          <ShieldOff className="w-5 h-5" />
          DECODE
        </button>

        <div className="flex items-center gap-3">
          <button
            onTouchStart={(e) => {
              e.stopPropagation();
              onJump();
            }}
            onClick={onJump}
            className="w-14 h-14 rounded-full bg-slate-900/75 border-2 border-slate-400/50 text-white flex items-center justify-center active:scale-95"
            aria-label="Jump"
          >
            <ArrowUp className="w-6 h-6" />
          </button>

          <button
            onTouchStart={(e) => {
              e.stopPropagation();
              onFireChange(true);
            }}
            onTouchEnd={(e) => {
              e.stopPropagation();
              onFireChange(false);
            }}
            onTouchCancel={() => onFireChange(false)}
            className="w-20 h-20 rounded-full bg-cyan-500/80 border-2 border-cyan-200 text-slate-950 font-black flex flex-col items-center justify-center shadow-xl active:scale-95"
            aria-label="Fire Blaster"
          >
            <Crosshair className="w-7 h-7" />
            <span className="text-[11px] tracking-wider">FIRE</span>
          </button>
        </div>
      </div>
    </>
  );
};
