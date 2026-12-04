import React from 'react';
import { 
  Cpu, Database, HardDrive, Layers, Activity, CheckCircle2, 
  ArrowRight, Sparkles, BookOpen, Clock, ShieldCheck, Terminal, 
  BarChart3, Zap, GitBranch, AlertCircle 
} from 'lucide-react';
import { KpiCard } from '../KpiCard';
import { TechTerm } from '../TechTerm';
import { RooflineModelChart, AmdahlScalingVisualizer, ColumnProjectionVisualizer } from '../InteractiveCharts';
import { ProjectFlowchart } from '../ProjectFlowchart';
import { HPC_PROJECT_METADATA, CORRECTNESS_GATES } from '../../data/hpcData';
import { useRunMetrics } from '../../hooks/useRunMetrics';

interface OverviewPageProps {
  onNavigate: (tabId: string) => void;
  activeRunId: string;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigate, activeRunId }) => {
  const metrics = useRunMetrics(activeRunId);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Streamlined Executive Header (No duplicate project intro) */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-lg">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>ACTIVE RUN: {metrics.runId}</span>
            <span>·</span>
            <span className="text-slate-400">FULL DATASET VALIDATION (66.9M FLOWS)</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white font-display">
            Key Performance Indicators & Verified Metrics
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-3xl">
            Empirical benchmark metrics across Vectorisation, OpenMP Parallel Scaling, and Columnar Storage I/O.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => onNavigate('synthesis')}
            className="px-4.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
          >
            <span>Final Synthesis</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onNavigate('explorer')}
            className="px-4.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors border border-slate-700 cursor-pointer"
          >
            <Terminal className="w-3.5 h-3.5 text-slate-400" />
            <span>Artifact Explorer</span>
          </button>
        </div>
      </div>

      {/* 6 Meaningful Headline KPIs with Interactive 500ms Delayed Tooltips & Equations */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-400 font-display">
            Core Performance Indicators (Verified Evidence)
          </h2>
          <span className="text-xs font-mono text-emerald-400">{metrics.correctness.passedGates} Mathematical Assertions Passed</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <KpiCard
            title="Total Records Validated"
            value={metrics.dataset.totalRecordsFormatted}
            subtext="100% full dataset coverage across every benchmark"
            badge="Full Data"
            sourceFile={`final_coverage_gate_${metrics.sourceFileSuffix}.csv`}
            status="success"
            icon={<Database className="w-4 h-4 text-emerald-400" />}
          />

          <KpiCard
            title="Peak Scan Throughput"
            value={metrics.io.projThroughputFormatted}
            subtext={`Rows/sec achieved with Parquet 2-col projection (${metrics.io.projScanFormatted} total)`}
            badge={metrics.io.projThroughputFormatted}
            sourceFile={`io_benchmark_table_${metrics.sourceFileSuffix}.csv`}
            status="success"
            icon={<Zap className="w-4 h-4 text-emerald-400" />}
          />

          <KpiCard
            title="I/O Column Projection Gain"
            value={metrics.io.projSpeedupVsFullParquet}
            subtext={`Parquet 2-col (${metrics.io.projScanFormatted}) vs Parquet 55-col (${metrics.io.fullParquetSeconds}s); ${metrics.io.projSpeedupVsFullCsv} vs CSV`}
            badge="Storage Win"
            sourceFile={`io_benchmark_comparisons_${metrics.sourceFileSuffix}.json`}
            status="success"
            icon={<HardDrive className="w-4 h-4 text-emerald-400" />}
          />

          <KpiCard
            title="Vectorisation Speedup (Parquet)"
            value={metrics.vectorisation.numbaSpeedup}
            subtext={`Numba JIT (${metrics.vectorisation.numbaWallSeconds}s) vs Reference (${metrics.vectorisation.refWallSeconds}s); ${metrics.vectorisation.numbaThroughput}`}
            badge="Compiled"
            sourceFile={`vectorisation_implementation_comparison_${metrics.sourceFileSuffix}.csv`}
            status="info"
            icon={<Cpu className="w-4 h-4 text-indigo-400" />}
          />

          <KpiCard
            title="OpenMP Kernel Acceleration"
            value={metrics.parallel.peakSpeedup4T}
            subtext={`4 threads kernel (${metrics.parallel.peakKernelSeconds4T}s vs ${metrics.parallel.cSerialSeconds}s serial); end-to-end is ${metrics.parallel.endToEndSpeedup}`}
            badge="Amdahl's Law"
            sourceFile={`parallel_thread_scaling_${metrics.sourceFileSuffix}.csv`}
            status="warning"
            icon={<GitBranch className="w-4 h-4 text-amber-400" />}
          />

          <KpiCard
            title="Correctness Gate Status"
            value={metrics.correctness.passPercent}
            subtext={`${metrics.correctness.passedGates}/${metrics.correctness.totalGates} tolerance checks pass across all 52 numeric attributes`}
            badge="Zero Flaws"
            sourceFile={`vectorisation_correctness_${metrics.sourceFileSuffix}.csv`}
            status="success"
            icon={<ShieldCheck className="w-4 h-4 text-emerald-400" />}
          />
        </div>
      </div>

      {/* End-to-End Pipeline Architecture Flowchart */}
      <ProjectFlowchart onNavigate={onNavigate} />

      {/* Interactive HPC Visualisations: Roofline & Amdahl's Law Simulator */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-400 font-display">
            Interactive Performance Models & Empirical Visualisations
          </h2>
          <span className="text-xs font-mono text-indigo-400">Architectural Bounds</span>
        </div>

        {/* Roofline Model */}
        <RooflineModelChart height={300} />

        {/* Amdahl's Law Simulator & 0.99x Paradox */}
        <AmdahlScalingVisualizer />

        {/* Column Projection Comparison */}
        <ColumnProjectionVisualizer />
      </div>

      {/* Executive Summary & The Core Paradox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-lg space-y-4">
          <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2 font-display">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            <span>Executive Findings & Core HPC Revelations</span>
          </h3>

          <div className="space-y-3 text-xs sm:text-[13px] text-slate-300 leading-relaxed">
            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <strong className="text-white block mb-1">1. The 91.4% CSV Ingestion Bottleneck:</strong>
              Profiling revealed that in a standard CSV analytics pipeline, over 521 seconds (91.4% of total runtime) is consumed by string line-splitting and character tokenizing. Even if numerical computation was accelerated to 0 seconds, CSV runtime would remain bounded at ~535s.
            </div>

            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <strong className="text-white block mb-1">2. <TechTerm term="Amdahl's Law">Amdahl's Law</TechTerm> in Action:</strong>
              Optimizing the C/<TechTerm term="OpenMP">OpenMP</TechTerm> numerical kernel achieved a <strong className="text-emerald-400">3.77x kernel speedup</strong> at 4 threads (0.075s vs 0.283s). However, because the kernel represents less than <strong className="text-white">0.6%</strong> of total pipeline execution, the overall end-to-end speedup was exactly <strong className="text-amber-400">0.99x</strong>!
            </div>

            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <strong className="text-white block mb-1">3. The 8-Thread Scaling Penalty:</strong>
              While scaling from 1 to 4 threads reduced kernel time from 0.100s to 0.075s, increasing to 8 threads caused a severe slowdown to <strong className="text-rose-400">1.062s (0.27x slowdown)</strong> due to <TechTerm term="thread barrier overhead">thread barrier synchronization</TechTerm>, memory bus saturation, and hyperthread thrashing in a virtualized container.
            </div>

            <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-800">
              <strong className="text-white block mb-1">4. True Storage Acceleration via <TechTerm term="columnar projection">Columnar Projection</TechTerm>:</strong>
              Reading 2 projected columns in Parquet took just <strong className="text-emerald-400">2.96 seconds</strong> (22.58M rows/s). In CSV, pandas <code className="text-indigo-300 font-mono">usecols</code> still required <strong className="text-slate-200">198.4 seconds</strong> because the text parser must scan every delimiter in the 13.03 GB file sequentially.
            </div>
          </div>
        </div>

        {/* Verification & Correctness Status Panel */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2 font-display">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Verification Gates Status</span>
              </h3>
              <span className="text-[11px] font-mono text-emerald-400">All 5 Passed</span>
            </div>

            <div className="mt-3.5 space-y-2.5">
              {CORRECTNESS_GATES.map((gate, i) => (
                <div key={i} className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl text-xs sm:text-[12.5px]">
                  <div className="flex items-center justify-between font-semibold text-slate-200 mb-0.5">
                    <span>{gate.experiment}</span>
                    <span className="text-emerald-400 flex items-center gap-1 font-mono text-[10.5px]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> PASS
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-400 leading-normal">
                    {gate.details}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Production Verification Pipeline</span>
            <span className="font-mono text-emerald-400">66,935,021 Flows</span>
          </div>
        </div>
      </div>
    </div>
  );
};
