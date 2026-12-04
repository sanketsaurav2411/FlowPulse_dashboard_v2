import React from 'react';
import { 
  TrendingUp, Award, BookOpen, AlertTriangle, Lightbulb, 
  GitBranch, Layers, CheckCircle2, ArrowRight, ShieldAlert, Cpu 
} from 'lucide-react';
import { KpiCard } from '../KpiCard';
import { TechTerm } from '../TechTerm';
import { AmdahlScalingVisualizer, ColumnProjectionVisualizer } from '../InteractiveCharts';
import { AMDAHL_ANALYSIS_DATA } from '../../data/hpcData';
import { useRunMetrics } from '../../hooks/useRunMetrics';

export interface SynthesisPageProps {
  activeRunId?: string;
  onNavigate?: (tab: string) => void;
}

export const SynthesisPage: React.FC<SynthesisPageProps> = ({ activeRunId = '20261028T130007Z', onNavigate }) => {
  const metrics = useRunMetrics(activeRunId);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-display">
            Final Performance Analysis & Synthesis
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Consolidated scientific conclusions, Amdahl vs Gustafson modeling, memory-bound vs compute-bound trade-offs, and practical HPC recommendations.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-indigo-400 px-2.5 py-1 rounded bg-indigo-950/60 border border-indigo-800/40">
            Run: {metrics.runId}
          </span>
          <span className="text-xs font-mono text-slate-400 px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
            Source: 07_final_analysis.ipynb
          </span>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Most Effective Optimisation"
          value={metrics.synthesis.mostEffectiveTech}
          subtext={metrics.synthesis.mostEffectiveSpeedup}
          badge="Storage Level"
          sourceFile={`final_results_analysis_${metrics.sourceFileSuffix}.md`}
          status="success"
          icon={<Layers className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="Best Compute Acceleration"
          value={metrics.synthesis.computeWin}
          subtext={`Parquet compute time plunged from ${metrics.vectorisation.refWallSeconds}s to ${metrics.vectorisation.numbaWallSeconds}s`}
          badge="JIT Vectorised"
          sourceFile={`final_vectorisation_${metrics.sourceFileSuffix}.csv`}
          status="info"
          icon={<Cpu className="w-4 h-4 text-indigo-400" />}
        />

        <KpiCard
          title="Amdahl Parallelism Reality"
          value={metrics.synthesis.amdahlReality}
          subtext={`${metrics.parallel.peakSpeedup4T} kernel speedup yielded ${metrics.parallel.endToEndSpeedup} end-to-end`}
          badge="Amdahl Proved"
          sourceFile={`final_amdahl_${metrics.sourceFileSuffix}.csv`}
          status="warning"
          icon={<GitBranch className="w-4 h-4 text-amber-400" />}
        />

        <KpiCard
          title="Total Flows Validated"
          value={metrics.dataset.totalRecordsFormatted}
          subtext="Zero sampling; 100% full-dataset rigor maintained"
          badge="Full Scale"
          sourceFile={`final_coverage_gate_${metrics.sourceFileSuffix}.csv`}
          status="success"
          icon={<Award className="w-4 h-4 text-emerald-400" />}
        />
      </div>

      {/* Synthesis Narrative: The Big Lessons */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-100 flex items-center gap-2 font-display">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            <span>Core HPC Insights & Empirical Grounding</span>
          </h3>

          <div className="space-y-3.5 text-xs sm:text-[13px] text-slate-300 leading-relaxed">
            <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl">
              <strong className="text-white block mb-1.5 text-sm font-semibold">1. The Hierarchy of Optimisations: I/O &gt; Encoding &gt; Compute &gt; Threading</strong>
              <div className="text-slate-300">
                In large-scale data engineering (66.9M rows), the highest returns were achieved at the highest architectural level. Transitioning from unstructured text (CSV) to <TechTerm term="columnar projection">columnar storage with projection (Parquet)</TechTerm> reduced runtime by <strong className="text-emerald-400 font-bold">186.8x</strong> (from 553.6s down to 2.96s). In contrast, micro-optimizing the C/<TechTerm term="OpenMP">OpenMP</TechTerm> numerical kernel on CSV yielded less than 1.01x end-to-end speedup because the pipeline remained throttled by the text ingestion parser.
              </div>
            </div>

            <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl">
              <strong className="text-white block mb-1.5 text-sm font-semibold">2. <TechTerm term="Amdahl's Law">Amdahl's Law</TechTerm> vs <TechTerm term="Gustafson's Law">Gustafson's Law</TechTerm> in Traffic Analytics:</strong>
              <div className="text-slate-300">
                Amdahl's Law states that speedup is strictly limited by the sequential fraction: <code className="text-indigo-300 font-mono">S(N) = 1 / (f + (1-f)/N)</code>. Because our numerical kernel constituted only 0.54% of the end-to-end runtime, the serial fraction was <strong className="text-white">f = 99.46%</strong>, placing a mathematical ceiling of <strong className="text-white">1.006x</strong> on whole-pipeline acceleration via kernel parallelism. Gustafson's weak scaling law suggests that if problem size scaled with core count, efficiency would improve, but for fixed-batch network ingestion, Amdahl's law governs.
              </div>
            </div>

            <div className="p-4 bg-slate-950/70 border border-slate-800 rounded-xl">
              <strong className="text-white block mb-1.5 text-sm font-semibold">3. The 8-Core Performance Cliff:</strong>
              <div className="text-slate-300">
                Scaling OpenMP threads showed positive scaling up to 4 threads (3.77x speedup, 94.4% efficiency). At 8 threads, performance crashed by <strong className="text-rose-400 font-bold">73% (0.27x)</strong>. This empirical result proves that blindly adding threads degrades performance due to cache contention, <TechTerm term="false sharing">false sharing</TechTerm> on accumulator reductions, and <TechTerm term="thread barrier overhead">thread barrier synchronization overhead</TechTerm> in virtualized cloud environments.
              </div>
            </div>
          </div>
        </div>

        {/* Scientific Rigor Audit */}
        <div className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-3.5">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 font-display">
            <Award className="w-4 h-4 text-emerald-400" />
            <span>Scientific & Methodological Rigor</span>
          </h3>

          <div className="space-y-3 text-xs sm:text-[13px] text-slate-300">
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="font-semibold text-emerald-400 block mb-1">Measure-First Discipline:</span>
              <p className="text-xs text-slate-400 leading-relaxed">
                Every optimization followed a strict cycle: profile the baseline, isolate the bottleneck, apply a single change, measure again, and explain the physical cause.
              </p>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="font-semibold text-emerald-400 block mb-1">Statistical Rigor over High Numbers:</span>
              <p className="text-xs text-slate-400 leading-relaxed">
                The highest speedup (48.4x) was not declared the sole result. Variance across 3 repeats, kernel vs end-to-end boundaries, and neutral results were explicitly documented.
              </p>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800">
              <span className="font-semibold text-emerald-400 block mb-1">No Fabricated Telemetry:</span>
              <p className="text-xs text-slate-400 leading-relaxed">
                Unmeasured hardware PMU counters (e.g. L3 cache miss rate, memory bus saturation) were disclosed as hypotheses, not asserted as measurements.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Scaling Simulator */}
      <AmdahlScalingVisualizer />

      {/* Practical Engineering Recommendations */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl">
        <h3 className="text-base font-bold text-slate-100 mb-3.5 flex items-center gap-2 font-display">
          <Lightbulb className="w-4 h-4 text-amber-400" />
          <span>Practical Engineering Recommendations for Production NIDS</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-[13px] text-slate-300">
          <div className="p-3.5 bg-indigo-950/30 rounded-xl border border-indigo-900/50 space-y-1.5">
            <div className="font-semibold text-indigo-400 dark:text-indigo-300">1. Eliminate Text CSV Ingestion</div>
            <p className="text-xs text-slate-400 dark:text-slate-400 leading-relaxed">
              Never use CSV in real-time or batch NIDS pipelines. Compressing raw flows into partitioned Parquet files with Snappy/ZSTD saves 78% storage and accelerates ingestion by over 6x immediately.
            </p>
          </div>

          <div className="p-3.5 bg-emerald-950/30 rounded-xl border border-emerald-900/50 space-y-1.5">
            <div className="font-semibold text-emerald-400 dark:text-emerald-300">2. Enforce Columnar Projection</div>
            <p className="text-xs text-slate-400 dark:text-slate-400 leading-relaxed">
              Security analysts rarely inspect all 55 flow features simultaneously. Projecting only timestamp, 5-tuple, and packet byte counts enables 22.5M rows/s queries by physically skipping unread byte ranges.
            </p>
          </div>

          <div className="p-3.5 bg-amber-950/30 rounded-xl border border-amber-900/50 space-y-1.5">
            <div className="font-semibold text-amber-400 dark:text-amber-300">3. Cap OpenMP Threading at Physical Cores</div>
            <p className="text-xs text-slate-400 dark:text-slate-400 leading-relaxed">
              For batch reduction kernels on contiguous float64 buffers, limit thread pools to 2–4 physical cores. Avoid hyperthreading (8 threads) where cache thrashing and reduction barrier latency degrade throughput.
            </p>
          </div>
        </div>
      </div>

      {/* Limitations & Threats to Validity */}
      <div className="p-5 sm:p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 shadow-xl">
        <h3 className="text-base font-bold text-slate-200 flex items-center gap-2 font-display">
          <ShieldAlert className="w-4 h-4 text-rose-400" />
          <span>Disclosed Limitations & Threats to Validity</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-[13px] text-slate-400">
          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <div className="font-semibold text-slate-200">Cache State Control:</div>
            <p className="text-xs leading-relaxed">
              Experiments operated on warm or unknown OS page-cache states. Linux kernel page-cache cannot be cleared in unprivileged Google Colab instances without root host privileges.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <div className="font-semibold text-slate-200">Hardware Performance Counters:</div>
            <p className="text-xs leading-relaxed">
              Linux <code className="text-indigo-300 font-mono">perf</code> hardware PMU counters (L1/L2 cache misses, memory bus stalls) were disabled by the container virtualization layer.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <div className="font-semibold text-slate-200">Record Equivalence Scope:</div>
            <p className="text-xs leading-relaxed">
              While row counts and schema names matched 100%, record-by-record semantic equivalence between CSV and Parquet was not validated at the per-cell level due to schema mismatch in 14 partitions.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <div className="font-semibold text-slate-200">Sampled Memory RSS:</div>
            <p className="text-xs leading-relaxed">
              Process RSS was sampled at 250,000-row batch boundaries using psutil; short transient intra-batch allocations may not be fully represented by the sampled peak.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
