import React from 'react';
import { Cpu, Zap, Activity, ShieldCheck, CheckCircle2, Layers, AlertCircle } from 'lucide-react';
import { KpiCard } from '../KpiCard';
import { TechTerm } from '../TechTerm';
import { InteractiveBarChart } from '../InteractiveCharts';
import { DataTable } from '../DataTable';
import { VECTORISATION_DATA } from '../../data/hpcData';
import { useRunMetrics } from '../../hooks/useRunMetrics';

export interface VectorisationPageProps {
  activeRunId?: string;
}

export const VectorisationPage: React.FC<VectorisationPageProps> = ({ activeRunId = '20261028T130007Z' }) => {
  const metrics = useRunMetrics(activeRunId);
  const speedupChartData = metrics.vectorisation.speedupChartData;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-display">
            Vectorisation & Compiled Numerical Processing
          </h1>
          <div className="text-xs text-slate-400 mt-1">
            Evaluating Pandas Reference, Contiguous <TechTerm term="SIMD">NumPy Vectorisation</TechTerm>, and <TechTerm term="Numba JIT">Numba JIT</TechTerm> Across 52 Numeric Columns (66.9M rows).
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-indigo-400 px-2.5 py-1 rounded bg-indigo-950/60 border border-indigo-800/40">
            Run: {metrics.runId}
          </span>
          <span className="text-xs font-mono text-emerald-400 px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-800/40">
            Correctness: {metrics.vectorisation.correctnessGatesPassed}
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Parquet Numba Speedup"
          value={metrics.vectorisation.numbaSpeedup}
          subtext={`${metrics.vectorisation.numbaWallSeconds}s vs ${metrics.vectorisation.refWallSeconds}s reference (${metrics.vectorisation.numbaThroughput})`}
          badge="Max Compute Win"
          sourceFile={`vectorisation_implementation_comparison_${metrics.sourceFileSuffix}.csv`}
          status="success"
          icon={<Zap className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="Parquet NumPy Vectorised"
          value={metrics.vectorisation.numpySpeedup}
          subtext={`${metrics.vectorisation.numpyWallSeconds}s total time (${metrics.vectorisation.numpyThroughput})`}
          badge="Vectorised"
          sourceFile={`vectorisation_implementation_comparison_${metrics.sourceFileSuffix}.csv`}
          status="info"
          icon={<Cpu className="w-4 h-4 text-indigo-400" />}
        />

        <KpiCard
          title="CSV Vectorisation Speedup"
          value={metrics.vectorisation.csvNumpySpeedup}
          subtext="Negligible gain on CSV due to 91.4% parsing bottleneck"
          badge="Amdahl Limited"
          sourceFile={`vectorisation_implementation_comparison_${metrics.sourceFileSuffix}.csv`}
          status="warning"
          icon={<Activity className="w-4 h-4 text-amber-400" />}
        />

        <KpiCard
          title="Correctness Gate Pass"
          value={`${metrics.correctness.passedGates} / ${metrics.correctness.totalGates}`}
          subtext="100% equivalence across all 52 numeric columns & 8 metrics"
          badge="Verified"
          sourceFile={`vectorisation_correctness_${metrics.sourceFileSuffix}.csv`}
          status="success"
          icon={<ShieldCheck className="w-4 h-4 text-emerald-400" />}
        />
      </div>

      {/* Speedup Chart */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-200 mb-1">Within-Format Speedup Comparison (Relative to Reference)</h3>
        <p className="text-xs text-slate-400 mb-4">Speedup = Reference Wall Time / Implementation Wall Time.</p>
        <InteractiveBarChart
          data={speedupChartData}
          yLabel="Speedup Factor (x)"
          unit="x"
          height={260}
        />
      </div>

      {/* Deep Technical Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-3">
          <h3 className="text-sm font-semibold text-slate-200">
            Why Numba Yields 7.68x on Parquet but Fails (0.94x) on CSV
          </h3>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <p>
              This result represents one of the most compelling demonstrations of <strong className="text-white">Amdahl's Law</strong> in practical HPC engineering:
            </p>
            <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
              <strong className="text-emerald-400 block mb-1">In Parquet:</strong>
              Data ingestion takes only ~13s. Once in memory, the Numba JIT single-pass kernel (<code className="text-indigo-300 font-mono">_numba_scan</code>) calculates nulls, infinities, count, min, max, and sum in a single compiled C-speed pass over contiguous <code className="text-white font-mono">float64</code> buffers, cutting batch compute time from 39.54s down to <strong className="text-emerald-400">16.23s</strong>! Total runtime plunges from 245.87s to <strong className="text-emerald-400">32.01s</strong> (7.68x speedup).
            </div>

            <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
              <strong className="text-amber-400 block mb-1">In CSV:</strong>
              Text parsing consumes over 530s of the 570s runtime. Applying Numba accelerates the compute stage, but adds function dispatch and array copying overhead on every batch. Consequently, overall runtime actually increased from 571.59s to 607.21s (<strong className="text-rose-400">0.94x slowdown</strong>).
            </div>
          </div>
        </div>

        {/* Conversion Overhead Table */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-200 mb-2">Representation Conversion Overhead</h3>
            <p className="text-xs text-slate-400 mb-3">Isolating DataFrame to contiguous float64 array conversion cost.</p>

            <div className="space-y-2.5 font-mono text-xs">
              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <div className="text-slate-400 text-[11px]">CSV Explicit Conversion:</div>
                <div className="text-white font-bold text-base mt-0.5">8.23s</div>
                <div className="text-[10px] text-slate-500 mt-1">Total scan: 622.05s (I/O & parsing: 613.82s)</div>
              </div>

              <div className="p-3 bg-slate-950 rounded border border-slate-800">
                <div className="text-slate-400 text-[11px]">Parquet Explicit Conversion:</div>
                <div className="text-emerald-400 font-bold text-base mt-0.5">7.76s</div>
                <div className="text-[10px] text-slate-500 mt-1">Total scan: 23.66s (I/O & decode: 15.90s)</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>52 Numeric Columns</span>
            <span className="font-mono text-emerald-400">Verified Equivalent</span>
          </div>
        </div>
      </div>

      {/* Implementation Comparison Table */}
      <DataTable
        title="Vectorisation Implementations Benchmark Table (All 66,935,021 Rows)"
        subtitle="Full 52-column numeric workload comparison across CSV and Parquet."
        filename="vectorisation_implementation_comparison"
        columns={[
          { key: 'storageFormat', header: 'Format', width: 'w-20' },
          { key: 'implementation', header: 'Implementation' },
          { key: 'rowsProcessed', header: 'Rows Processed', isNumeric: true, render: r => r.rowsProcessed.toLocaleString() },
          { key: 'wallSeconds', header: 'Wall Time (s)', isNumeric: true, render: r => `${r.wallSeconds.toFixed(2)}s` },
          { key: 'speedupVsReference', header: 'Speedup', isNumeric: true, render: r => (
            <span className={r.speedupVsReference > 1.5 ? 'text-emerald-400 font-bold' : r.speedupVsReference < 1.0 ? 'text-rose-400' : 'text-slate-300'}>
              {r.speedupVsReference.toFixed(2)}x
            </span>
          )},
          { key: 'rowsPerSecond', header: 'Throughput', isNumeric: true, render: r => `${Math.round(r.rowsPerSecond).toLocaleString()} rows/s` },
          { key: 'batchOpSeconds', header: 'Batch Op Time', isNumeric: true, render: r => `${r.batchOpSeconds.toFixed(2)}s` },
          { key: 'unattributedSeconds', header: 'Unattributed Time', isNumeric: true, render: r => `${r.unattributedSeconds.toFixed(2)}s` },
          { key: 'peakRssMb', header: 'Peak RSS', isNumeric: true, render: r => `${r.peakRssMb.toFixed(1)} MB` },
          { key: 'status', header: 'Status', render: r => (
            <span className="text-emerald-400 font-mono text-[11px] uppercase">{r.status}</span>
          )}
        ]}
        data={VECTORISATION_DATA}
      />
    </div>
  );
};
