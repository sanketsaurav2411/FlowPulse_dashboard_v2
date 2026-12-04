import React, { useState } from 'react';
import { 
  Database, ShieldCheck, Clock, Activity, Cpu, 
  HardDrive, BarChart3, ArrowRight, ArrowDown, ChevronRight, CheckCircle2 
} from 'lucide-react';

interface ProjectFlowchartProps {
  onNavigate?: (tabId: string) => void;
}

export const ProjectFlowchart: React.FC<ProjectFlowchartProps> = ({ onNavigate }) => {
  const [activeStage, setActiveStage] = useState<number>(0);

  const stages = [
    {
      id: 'ingestion',
      step: 1,
      name: '1. Ingestion',
      subtitle: 'Raw Data Streaming',
      tabTarget: 'dataset',
      icon: <Database className="w-4 h-4 text-sky-400" />,
      color: 'border-sky-500/40 bg-sky-950/20 text-sky-300',
      badge: '66,935,021 Flows',
      details: 'Dual-format ingestion testing raw uncompressed text CSV (13.03 GiB) versus Snappy-compressed columnar Parquet (2.83 GiB in 67 partitions). Implements memory-bounded streaming chunks (10k–500k rows).'
    },
    {
      id: 'validation',
      step: 2,
      name: '2. Validation',
      subtitle: 'Integrity & Gates',
      tabTarget: 'correctness',
      icon: <ShieldCheck className="w-4 h-4 text-emerald-400" />,
      color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300',
      badge: '416 Gates Passed',
      details: 'Strict mathematical correctness verification. Enforces IEEE 754 precision drift bounded at <= 10⁻⁵ across all 52 numerical attributes, SHA-256 partition hash matching, and zero corrupted flow records.'
    },
    {
      id: 'baseline',
      step: 3,
      name: '3. Baseline',
      subtitle: 'Unoptimized Pipeline',
      tabTarget: 'baseline',
      icon: <Clock className="w-4 h-4 text-slate-400" />,
      color: 'border-slate-600/40 bg-slate-900/40 text-slate-300',
      badge: '675.7s (CSV Baseline)',
      details: 'Full-dataset single-threaded sequential baseline. Establishes empirical reference wall time (675.73s on CSV, 332.25s on Parquet) and throughput (99,055 rows/s) across the complete dataset.'
    },
    {
      id: 'profiling',
      step: 4,
      name: '4. Profiling',
      subtitle: 'Bottleneck Isolation',
      tabTarget: 'profiling',
      icon: <Activity className="w-4 h-4 text-amber-400" />,
      color: 'border-amber-500/40 bg-amber-950/20 text-amber-300',
      badge: '91.4% Ingestion Wall',
      details: 'Deterministic breakdown with cProfile and Linux perf across 7 pipeline stages. Reveals that text delimiter parsing and string tokenization consume 521s (91.4%), while numerical kernels take only 0.6%.'
    },
    {
      id: 'optimisation',
      step: 5,
      name: '5. Optimisation',
      subtitle: 'SIMD, OpenMP & I/O',
      tabTarget: 'vectorisation',
      icon: <Cpu className="w-4 h-4 text-indigo-400" />,
      color: 'border-indigo-500/40 bg-indigo-950/20 text-indigo-300',
      badge: '48.4x I/O & 7.68x JIT',
      details: 'Three-tiered performance acceleration: (A) SIMD AVX2 & Numba JIT (7.68x speedup); (B) C OpenMP shared-memory multi-threading (3.77x kernel speedup at 4 threads); (C) Columnar Parquet projection (2.96s total time).'
    },
    {
      id: 'benchmarking',
      step: 6,
      name: '6. Benchmarking',
      subtitle: 'Scaling Matrix',
      tabTarget: 'parallel',
      icon: <HardDrive className="w-4 h-4 text-purple-400" />,
      color: 'border-purple-500/40 bg-purple-950/20 text-purple-300',
      badge: '1, 2, 4, 8 Threads',
      details: 'Empirical scaling experiments testing thread count (1 to 8), chunk size sensitivity (10k to 500k), and memory bandwidth saturation on 8 vCPUs. Uncovers the severe 8-thread synchronization penalty (0.27x slowdown).'
    },
    {
      id: 'analysis',
      step: 7,
      name: '7. Analysis',
      subtitle: 'Amdahl & Synthesis',
      tabTarget: 'synthesis',
      icon: <BarChart3 className="w-4 h-4 text-emerald-400" />,
      color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300',
      badge: '0.99x Paradox Explained',
      details: 'Theoretical synthesis applying Amdahl\'s Law. Formally proves why accelerating a 0.6% computational kernel yields 0.99x end-to-end speedup when text CSV I/O is unoptimized, and why columnar storage is mandatory.'
    }
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
            <span>End-to-End HPC Pipeline Architecture & Execution Flow</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Rigorous seven-stage pipeline applied across all 66,935,021 network flow records without subsampling.
          </p>
        </div>

        <span className="text-xs font-mono px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 font-semibold">
          100% Reproducible Evidence
        </span>
      </div>

      {/* Horizontal Scrollable Flowchart Grid */}
      <div className="grid grid-cols-1 md:grid-cols-7 gap-2.5 relative">
        {stages.map((st, idx) => {
          const isSelected = activeStage === idx;
          return (
            <div
              key={st.id}
              onClick={() => {
                setActiveStage(idx);
              }}
              className={`flowchart-stage-card flowchart-stage-${st.id} p-3.5 rounded-xl border text-left cursor-pointer transition-all relative flex flex-col justify-between group ${
                isSelected
                  ? 'flowchart-selected-stage border-indigo-500 bg-indigo-950/60 shadow-lg ring-2 ring-indigo-500 scale-[1.02]'
                  : `${st.color} hover:brightness-105`
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="flowchart-icon-box p-1.5 rounded-lg bg-slate-900/80 border border-slate-800/80 group-hover:border-slate-700">
                    {st.icon}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 font-bold">
                    0{st.step}
                  </span>
                </div>

                <div className="stage-name text-xs font-bold text-white font-display leading-tight group-hover:text-indigo-300 transition-colors">
                  {st.name}
                </div>
                <div className="stage-sub text-[11px] text-slate-400 mt-0.5">
                  {st.subtitle}
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800/60 stage-badge-divider">
                <span className="flowchart-badge inline-block text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-900/70 border border-slate-800/70 text-slate-300 truncate max-w-full">
                  {st.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Stage Deep-Dive Detail Callout */}
      <div className="flowchart-callout-panel p-4 bg-slate-950/80 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-indigo-400 font-bold">Stage 0{stages[activeStage].step}:</span>
            <strong className="text-white text-sm">{stages[activeStage].name} &mdash; {stages[activeStage].subtitle}</strong>
          </div>
          <p className="text-slate-300 leading-relaxed text-[12.5px] max-w-3xl">
            {stages[activeStage].details}
          </p>
        </div>

        {onNavigate && (
          <button
            onClick={() => onNavigate(stages[activeStage].tabTarget)}
            className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 active:scale-95 cursor-pointer shadow-sm"
          >
            <span>Jump to {stages[activeStage].name.split('. ')[1]}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
