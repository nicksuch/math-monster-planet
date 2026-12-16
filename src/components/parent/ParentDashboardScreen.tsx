import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Download,
  Home,
  Lock,
  Pin,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { GradeLevel, Operation } from '../../types/curriculum';
import { useGameStore } from '../../store/gameStore';

const OPERATIONS: Array<{ id: Operation; label: string }> = [
  { id: 'addition', label: 'Addition' },
  { id: 'subtraction', label: 'Subtraction' },
  { id: 'multiplication', label: 'Multiplication' },
  { id: 'division', label: 'Division' },
];

const MISCONCEPTION_TIPS: Record<string, string> = {
  counting_off_by_one: 'Practice Make-a-Ten bonds so students decompose rather than counting by ones.',
  forgot_regroup_ten: 'Use Place-Value Discs to visualize trading 10 ones for 1 ten.',
  compensation_direction_error: 'Remind learners: when you subtract extra to reach a friendly ten, add that extra back at the end.',
  added_instead_of_multiplied: 'Sketch quick dot arrays to contrast equal groups (×) with combining (+).',
  distributive_forgot_second_mult: 'Use the split Area Model box so both parts get multiplied by the side factor.',
  partial_quotient_tens_error: 'Break dividends into friendly multiples of the divisor (e.g., 80 + 16 for ÷ 4).',
  word_problem_setup: 'Draw a quick Part-Whole or Comparison Bar Model before picking the operation.',
};

export const ParentDashboardScreen: React.FC = () => {
  const {
    masteryMap,
    pinnedOperation,
    sessionCapMinutes,
    setPinnedOperation,
    setSessionCapMinutes,
    resetSessionTimer,
    exportProfileJson,
    importProfileJson,
    setScreen,
  } = useGameStore();

  // Simple adult gate
  const [gateNums] = useState(() => {
    const a = 12 + Math.floor(Math.random() * 7);
    const b = 6 + Math.floor(Math.random() * 4);
    return { a, b, ans: a * b };
  });
  const [gateInput, setGateInput] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [gateError, setGateError] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const heatmap = useMemo(() => {
    const map: Record<string, { score: number; tier: string; attempts: number }> = {};
    for (const rec of Object.values(masteryMap)) {
      const cellKey = `${rec.operation}:${rec.grade}`;
      const existing = map[cellKey];
      if (!existing) {
        map[cellKey] = { score: rec.score, tier: rec.dominantTier, attempts: rec.attempts };
      } else {
        const totalAtt = existing.attempts + rec.attempts;
        map[cellKey] = {
          score: Math.round((existing.score + rec.score) / 2),
          tier: rec.dominantTier,
          attempts: totalAtt,
        };
      }
    }
    return map;
  }, [masteryMap]);

  const topMisconceptions = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const rec of Object.values(masteryMap)) {
      for (const [tag, count] of Object.entries(rec.misconceptions)) {
        counts[tag] = (counts[tag] ?? 0) + count;
      }
    }
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [masteryMap]);

  const handleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(gateInput.trim(), 10) === gateNums.ans) {
      setUnlocked(true);
      setGateError(false);
    } else {
      setGateError(true);
    }
  };

  const handleExport = () => {
    const json = exportProfileJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `math-monster-planet-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const ok = await importProfileJson(text);
    setImportStatus(ok ? 'Profile restored successfully!' : 'Invalid backup JSON file.');
  };

  if (!unlocked) {
    return (
      <div className="h-full w-full overflow-y-auto touch-pan-y bg-slate-950 flex items-center justify-center p-4">
        <form
          onSubmit={handleGateSubmit}
          className="w-full max-w-sm rounded-3xl bg-slate-900 border border-slate-700 p-6 flex flex-col gap-4 text-center shadow-2xl"
        >
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6 text-cyan-300" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white">Parent &amp; Educator Gate</h2>
            <p className="text-xs text-slate-400 mt-1">
              Solve to open mastery analytics and settings:
            </p>
          </div>
          <div className="text-3xl font-black text-cyan-300">
            {gateNums.a} × {gateNums.b} = ?
          </div>
          <input
            type="number"
            inputMode="numeric"
            value={gateInput}
            onChange={(e) => setGateInput(e.target.value)}
            placeholder="Enter answer"
            className="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-center text-xl font-bold text-white focus:outline-none focus:border-cyan-400"
            autoFocus
          />
          {gateError && (
            <p className="text-xs font-bold text-rose-400">Not quite — try again.</p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setScreen('title')}
              className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm"
            >
              Unlock
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="h-full w-full overflow-y-auto touch-pan-y bg-slate-950 p-4 sm:p-6">
      <div className="max-w-5xl mx-auto flex flex-col gap-5 pb-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-300">
              <ShieldCheck className="w-4 h-4" />
              Local-Only • COPPA-Safe Analytics
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">
              Parent &amp; Educator Dashboard
            </h1>
          </div>

          <button
            onClick={() => setScreen('title')}
            className="rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 px-4 py-2 text-sm font-bold text-white flex items-center gap-1.5"
          >
            <Home className="w-4 h-4" />
            Command Deck
          </button>
        </div>

        {/* 4-Operation × Grades 1-5 CPA Mastery Heatmap */}
        <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 sm:p-5">
          <h2 className="text-sm font-black uppercase tracking-wider text-cyan-300 mb-3">
            4-Operation × Grades 1–5 CPA Mastery Heatmap
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800">
                  <th className="py-2 pr-3">Operation</th>
                  {([1, 2, 3, 4, 5] as GradeLevel[]).map((g) => (
                    <th key={g} className="py-2 px-2 text-center">
                      Grade {g}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {OPERATIONS.map((op) => (
                  <tr key={op.id} className="border-b border-slate-800/60">
                    <td className="py-2.5 pr-3 font-bold text-white">{op.label}</td>
                    {([1, 2, 3, 4, 5] as GradeLevel[]).map((g) => {
                      const cell = heatmap[`${op.id}:${g}`];
                      const bg = !cell
                        ? 'bg-slate-950 text-slate-600'
                        : cell.score >= 75
                          ? 'bg-emerald-900/70 text-emerald-200 border-emerald-500/40'
                          : cell.score >= 45
                            ? 'bg-amber-900/60 text-amber-200 border-amber-500/40'
                            : 'bg-rose-950/70 text-rose-200 border-rose-500/40';
                      return (
                        <td key={g} className="p-1.5 text-center">
                          <div className={`rounded-lg border border-slate-800 px-2 py-1.5 ${bg}`}>
                            {cell ? (
                              <>
                                <div className="font-black">{cell.score}%</div>
                                <div className="text-[10px] uppercase opacity-80">{cell.tier}</div>
                              </>
                            ) : (
                              <span className="text-[11px]">—</span>
                            )}
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Homework Skill Pinning + Session Timer */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-amber-300">
              <Pin className="w-4 h-4" />
              Homework Skill Pinning
            </div>
            <p className="text-xs text-slate-400">
              Pin one operation so all Tactical Visor Shield Decoders practice that skill regardless
              of planet.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setPinnedOperation(null)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                  pinnedOperation === null
                    ? 'bg-cyan-500 text-slate-950 border-cyan-200'
                    : 'bg-slate-950 text-slate-300 border-slate-700'
                }`}
              >
                Planet Default (Off)
              </button>
              {OPERATIONS.map((op) => (
                <button
                  key={op.id}
                  onClick={() => setPinnedOperation(op.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    pinnedOperation === op.id
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-950 text-slate-300 border-slate-700'
                  }`}
                >
                  Pin {op.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-emerald-300">
              <Clock className="w-4 h-4" />
              Session Cap (&quot;Armor Recharging&quot;)
            </div>
            <p className="text-xs text-slate-400">
              Gently pauses play after the current mission when the time limit is reached.
            </p>
            <div className="flex flex-wrap gap-2">
              {[null, 15, 20, 30].map((mins) => (
                <button
                  key={String(mins)}
                  onClick={() => setSessionCapMinutes(mins)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border ${
                    sessionCapMinutes === mins
                      ? 'bg-emerald-400 text-slate-950 border-emerald-200'
                      : 'bg-slate-950 text-slate-300 border-slate-700'
                  }`}
                >
                  {mins === null ? 'Unlimited' : `${mins} min`}
                </button>
              ))}
              <button
                onClick={resetSessionTimer}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600"
              >
                Reset Timer
              </button>
            </div>
          </div>
        </div>

        {/* Misconceptions + JSON Backup */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col gap-2.5">
            <div className="flex items-center gap-2 text-sm font-black uppercase tracking-wider text-rose-300">
              <AlertTriangle className="w-4 h-4" />
              Top Logged Misconceptions
            </div>
            {topMisconceptions.length === 0 ? (
              <p className="text-xs text-slate-400">
                No misconceptions logged yet. Play a few missions to populate insights!
              </p>
            ) : (
              <div className="flex flex-col gap-2">
                {topMisconceptions.map(([tag, count]) => (
                  <div
                    key={tag}
                    className="rounded-xl bg-slate-950 border border-slate-800 p-2.5 text-xs"
                  >
                    <div className="flex justify-between font-bold text-rose-200">
                      <span>{tag.replace(/_/g, ' ')}</span>
                      <span>{count}×</span>
                    </div>
                    <p className="text-slate-400 mt-0.5">
                      {MISCONCEPTION_TIPS[tag] ??
                        'Try stepping down to the Pictorial or Concrete Holo-Scanner model together.'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col gap-3">
            <div className="text-sm font-black uppercase tracking-wider text-cyan-300">
              Local Profile Backup (JSON)
            </div>
            <p className="text-xs text-slate-400">
              All progress stays 100% on this device. Export a JSON file to back up or transfer to
              an iPad.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleExport}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                Export JSON
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Upload className="w-4 h-4" />
                Import JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
            {importStatus && <p className="text-xs font-bold text-emerald-300">{importStatus}</p>}
          </div>
        </div>
      </div>
    </div>
  );
};
