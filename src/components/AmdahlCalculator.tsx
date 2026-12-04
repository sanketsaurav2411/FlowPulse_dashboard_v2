import React, { useState } from 'react';
import { Sliders, HelpCircle, AlertTriangle, ArrowRight } from 'lucide-react';

export const AmdahlCalculator: React.FC = () => {
  const [parallelFraction, setParallelFraction] = useState<number>(0.98); // 98% for kernel
  const [threads, setThreads] = useState<number>(4);
  const [preset, setPreset] = useState<'kernel' | 'end_to_end' | 'custom'>('kernel');

  // BigFlow-NIDS real values
  // Kernel scope: kernel is ~98% parallelizable C code
  // End-to-end scope: kernel is 0.283s out of 51.95s = 0.54% parallelizable!
  const applyPreset = (p: 'kernel' | 'end_to_end') => {
    setPreset(p);
    if (p === 'kernel') {
      setParallelFraction(0.98);
      setThreads(4);
    } else {
      setParallelFraction(0.0054);
      setThreads(4);
    }
  };

  const f = 1 - parallelFraction; // Serial fraction
  const p = parallelFraction;
  const N = threads;

  // Amdahl's formula: S(N) = 1 / (f + p/N)
  const theoreticalSpeedup = 1 / (f + p / N);
  const theoreticalMaxSpeedup = 1 / Math.max(0.0001, f);
  const parallelEfficiency = (theoreticalSpeedup / N) * 100;

  // Gustafson's law: S_G(N) = N - f*(N - 1)
  const gustafsonSpeedup = N - f * (N - 1);

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sliders className="w-5 h-5 text-indigo-400" />
          <h3 className="text-base font-semibold text-slate-100">Interactive Amdahl's Law & Scaling Simulator</h3>
        </div>

        {/* Preset selectors */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-950 rounded-lg border border-slate-800 text-xs">
          <span className="text-slate-400 px-2 font-mono">Preset:</span>
          <button
            onClick={() => applyPreset('kernel')}
            className={`px-3 py-1 rounded transition-colors ${
              preset === 'kernel' ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Kernel Scope (p=98%)
          </button>
          <button
            onClick={() => applyPreset('end_to_end')}
            className={`px-3 py-1 rounded transition-colors ${
              preset === 'end_to_end' ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            End-to-End Scope (p=0.5%)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sliders and Controls */}
        <div className="lg:col-span-6 space-y-4">
          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-medium">Parallel Portion (p)</span>
              <span className="text-indigo-400 font-mono font-semibold">{(p * 100).toFixed(2)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.001"
              value={parallelFraction}
              onChange={e => {
                setParallelFraction(parseFloat(e.target.value));
                setPreset('custom');
              }}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 mt-1">
              <span>0% (Fully Serial)</span>
              <span>Serial fraction (f): {(f * 100).toFixed(2)}%</span>
              <span>100% (Embarrassingly Parallel)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1.5">
              <span className="text-slate-300 font-medium">Worker Threads / Cores (N)</span>
              <span className="text-emerald-400 font-mono font-semibold">{N} Core{N > 1 ? 's' : ''}</span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {[1, 2, 4, 8, 16, 32].map(core => (
                <button
                  key={core}
                  onClick={() => setThreads(core)}
                  className={`py-1.5 text-xs font-mono rounded border transition-all ${
                    threads === core
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-semibold'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {core}T
                </button>
              ))}
            </div>
          </div>

          {/* Formula Display */}
          <div className="p-3 bg-slate-950/80 border border-slate-800 rounded-lg font-mono text-xs text-slate-300 space-y-1">
            <div className="text-slate-500 text-[11px] mb-1">Mathematical Formula:</div>
            <div>S(N) = 1 / [f + (1 - f) / N]</div>
            <div className="text-slate-400">
              S({N}) = 1 / [{f.toFixed(4)} + {p.toFixed(4)} / {N}] = <span className="text-indigo-400 font-bold">{theoreticalSpeedup.toFixed(2)}x</span>
            </div>
          </div>
        </div>

        {/* Calculated Results */}
        <div className="lg:col-span-6 grid grid-cols-2 gap-3">
          <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] text-slate-400">Amdahl Speedup S(N)</div>
            <div className="text-2xl font-bold font-mono text-indigo-400 mt-1">
              {theoreticalSpeedup.toFixed(2)}x
            </div>
            <div className="text-[11px] text-slate-500 mt-1">At N = {N} threads</div>
          </div>

          <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] text-slate-400">Theoretical Ceiling (N → ∞)</div>
            <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
              {theoreticalMaxSpeedup > 1000 ? '∞' : `${theoreticalMaxSpeedup.toFixed(2)}x`}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Limit = 1 / f</div>
          </div>

          <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] text-slate-400">Parallel Efficiency E(N)</div>
            <div className={`text-2xl font-bold font-mono mt-1 ${parallelEfficiency < 50 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {parallelEfficiency.toFixed(1)}%
            </div>
            <div className="text-[11px] text-slate-500 mt-1">E = S / N</div>
          </div>

          <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-lg">
            <div className="text-[11px] text-slate-400">Gustafson Weak Scaling</div>
            <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">
              {gustafsonSpeedup.toFixed(2)}x
            </div>
            <div className="text-[11px] text-slate-500 mt-1">Scaled-size model</div>
          </div>

          {/* Academic HPC Takeaway box */}
          <div className="col-span-2 p-3 bg-indigo-950/30 border border-indigo-900/60 rounded-lg text-xs text-indigo-200">
            <div className="font-semibold text-indigo-300 flex items-center gap-1.5 mb-1">
              <HelpCircle className="w-4 h-4" /> Why BigFlow-NIDS End-to-End Speedup is ~1.0x:
            </div>
            <p className="text-[11px] leading-relaxed text-indigo-200/90">
              In our full-pipeline experiments, the C/OpenMP numerical kernel accounts for only <strong className="text-white">~0.28s</strong> out of <strong className="text-white">51.95s</strong> total Parquet runtime (<strong className="text-white">p = 0.54%</strong>). Even with infinite cores, Amdahl's Law caps whole-pipeline speedup at <strong className="text-white">1.006x</strong>! To achieve 10x end-to-end acceleration, one must optimize I/O and parsing, not the compute kernel alone.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
