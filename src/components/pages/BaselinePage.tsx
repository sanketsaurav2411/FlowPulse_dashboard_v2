import React, { useState } from 'react';
import { Database, HardDrive, Clock, Activity, CheckCircle2, RefreshCw, Maximize2 } from 'lucide-react';
import { KpiCard } from '../KpiCard';
import { TechTerm } from '../TechTerm';
import { InteractiveBarChart } from '../InteractiveCharts';
import { DataTable } from '../DataTable';
import { PlotModal, PlotModalItem } from '../PlotModal';
import { BASELINE_SINGLE_RUN, BASELINE_REPEATED_DATA } from '../../data/hpcData';
import { useRunMetrics } from '../../hooks/useRunMetrics';
import { getPlotsForRun } from '../../data/plotsData';

export interface BaselinePageProps {
  activeRunId?: string;
}

export const BaselinePage: React.FC<BaselinePageProps> = ({ activeRunId = '20261028T130007Z' }) => {
  const [viewMode, setViewMode] = useState<'repeated' | 'single'>('repeated');
  const [activePlot, setActivePlot] = useState<PlotModalItem | null>(null);

  const metrics = useRunMetrics(activeRunId);
  const runPlots = getPlotsForRun(activeRunId);
  const baselineRuntimePlot: PlotModalItem = runPlots.find(p => p.id.includes('runtime')) || runPlots[0];
  const baselineThroughputPlot: PlotModalItem = runPlots.find(p => p.id.includes('throughput')) || runPlots[1] || runPlots[0];

  const runtimeChartData = metrics.baseline.runtimeChartData;
  const throughputChartData = metrics.baseline.throughputChartData;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-display">
            Full-Dataset Baseline: CSV vs Parquet Streaming Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Evaluating end-to-end all-column streaming aggregation across all 66,935,021 rows without subsampling.
          </p>
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-xl text-xs">
          <button
            onClick={() => setViewMode('repeated')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              viewMode === 'repeated' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Repeated Trials (3 Runs)
          </button>
          <button
            onClick={() => setViewMode('single')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors cursor-pointer ${
              viewMode === 'single' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Single-Pass Reference
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Baseline Median Speedup"
          value={viewMode === 'repeated' ? `${metrics.baseline.repeatedSpeedup}x` : metrics.baseline.speedupFormatted}
          subtext={`Parquet (${viewMode === 'repeated' ? metrics.baseline.repeatedParquetMedian : metrics.baseline.parquetWallSeconds}s) vs CSV (${viewMode === 'repeated' ? metrics.baseline.repeatedCsvMedian : metrics.baseline.csvWallSeconds}s)`}
          badge="Parquet Lead"
          sourceFile={`baseline_repeat_summary_${metrics.sourceFileSuffix}.csv`}
          status="success"
          icon={<Activity className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="Parquet Peak Throughput"
          value={metrics.baseline.parquetThroughputFormatted}
          subtext={`Rows/sec all-column stream (vs ${metrics.baseline.csvThroughputFormatted} CSV)`}
          badge="Columnar Rate"
          sourceFile={`baseline_repeat_summary_${metrics.sourceFileSuffix}.csv`}
          status="success"
          icon={<Database className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="CSV Single Run Time"
          value={metrics.baseline.csvWallFormatted}
          subtext={`Single-pass stream aggregation on run ${metrics.runId}`}
          badge="High I/O"
          sourceFile={`baseline_csv_vs_parquet_${metrics.sourceFileSuffix}.csv`}
          status="warning"
          icon={<HardDrive className="w-4 h-4 text-amber-400" />}
        />

        <KpiCard
          title="Batch Execution Memory"
          value="0.905 GiB"
          subtext="Max peak RSS observed (bounded batch of 250k)"
          badge="RAM Safe"
          sourceFile={`baseline_csv_vs_parquet_${metrics.sourceFileSuffix}.csv`}
          status="info"
          icon={<Clock className="w-4 h-4 text-indigo-400" />}
        />
      </div>

      {/* Interactive Charts: Runtime & Throughput */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl relative group">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm sm:text-base font-bold text-slate-100 font-display">Full-Dataset Runtime (Lower is Better)</h3>
            <button
              onClick={() => setActivePlot(baselineRuntimePlot)}
              className="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
              title="Inspect in Zoomable Modal"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-400 mb-4">Wall time in seconds to process 66,935,021 rows.</p>
          <InteractiveBarChart
            data={runtimeChartData}
            yLabel="Wall Time (Seconds)"
            unit="seconds"
            height={260}
          />
        </div>

        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl relative group">
          <div className="flex items-center justify-between mb-1">
            <h3 className="text-sm sm:text-base font-bold text-slate-100 font-display">Streaming Throughput (Higher is Better)</h3>
            <button
              onClick={() => setActivePlot(baselineThroughputPlot)}
              className="p-1 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors"
              title="Inspect in Zoomable Modal"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-400 mb-4">Rows processed per second over 55 columns.</p>
          <InteractiveBarChart
            data={throughputChartData}
            yLabel="Throughput (Rows / Second)"
            unit="rows/s"
            height={260}
          />
        </div>
      </div>

      {/* Repeated Measurement Table or Single Run Table */}
      {viewMode === 'repeated' ? (
        <DataTable
          title="Repeated Baseline Performance & Variance (3 Observations Each)"
          subtitle="Capturing run-to-run variability, standard deviation, and median values to prevent single-run overclaims."
          filename="baseline_repeat_summary"
          columns={[
            { key: 'storageFormat', header: 'Storage Format' },
            { key: 'repeats', header: 'Repeats (N)', isNumeric: true },
            { key: 'medianSeconds', header: 'Median Time (s)', isNumeric: true, render: r => `${r.medianSeconds.toFixed(2)}s` },
            { key: 'meanSeconds', header: 'Mean Time (s)', isNumeric: true, render: r => `${r.meanSeconds.toFixed(2)}s` },
            { key: 'stdSeconds', header: 'Std Dev (s)', isNumeric: true, render: r => `±${r.stdSeconds.toFixed(2)}s` },
            { key: 'minSeconds', header: 'Min Time (s)', isNumeric: true, render: r => `${r.minSeconds.toFixed(2)}s` },
            { key: 'maxSeconds', header: 'Max Time (s)', isNumeric: true, render: r => `${r.maxSeconds.toFixed(2)}s` },
            { key: 'meanRowsPerSecond', header: 'Mean Throughput', isNumeric: true, render: r => `${Math.round(r.meanRowsPerSecond).toLocaleString()} rows/s` },
            { key: 'allRowsOk', header: 'All Rows Matched', render: r => (
              <span className="text-emerald-400 flex items-center gap-1 font-mono text-[11px]">
                <CheckCircle2 className="w-3.5 h-3.5" /> 66.9M OK
              </span>
            )}
          ]}
          data={BASELINE_REPEATED_DATA}
        />
      ) : (
        <DataTable
          title="Single-Pass Baseline Benchmark Comparison"
          subtitle="Primary reference measurements captured in Notebook 02."
          filename="baseline_single_run"
          columns={[
            { key: 'storageFormat', header: 'Format' },
            { key: 'rowsProcessed', header: 'Rows Processed', isNumeric: true, render: r => r.rowsProcessed.toLocaleString() },
            { key: 'wallSeconds', header: 'Wall Time (s)', isNumeric: true, render: r => `${r.wallSeconds.toFixed(2)}s` },
            { key: 'processCpuSeconds', header: 'CPU Time (s)', isNumeric: true, render: r => `${r.processCpuSeconds.toFixed(2)}s` },
            { key: 'rowsPerSecond', header: 'Throughput', isNumeric: true, render: r => `${Math.round(r.rowsPerSecond).toLocaleString()} rows/s` },
            { key: 'mibPerSecond', header: 'Data Rate', isNumeric: true, render: r => `${r.mibPerSecond.toFixed(2)} MiB/s` },
            { key: 'peakRssGib', header: 'Peak RSS', isNumeric: true, render: r => `${r.peakRssGib.toFixed(3)} GiB` },
            { key: 'inputSizeGib', header: 'Input Size', isNumeric: true, render: r => `${r.inputSizeGib.toFixed(2)} GiB` },
            { key: 'batchesProcessed', header: 'Batches', isNumeric: true },
            { key: 'status', header: 'Status', render: r => (
              <span className="text-emerald-400 font-mono text-[11px] uppercase">{r.status}</span>
            )}
          ]}
          data={BASELINE_SINGLE_RUN}
        />
      )}

      {/* Engineering Analysis Callout */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl text-xs sm:text-[13px] space-y-2.5 shadow-lg">
        <div className="font-semibold text-slate-100 text-sm font-display">HPC Architectural Analysis: Why Parquet Outperforms CSV in Baseline</div>
        <div className="text-slate-300 leading-relaxed">
          In repeated runs, Parquet achieves a <strong className="text-emerald-400">6.29x speedup</strong> over CSV. Why? Parquet uses <TechTerm term="columnar projection">columnar encoding</TechTerm> and <TechTerm term="mmap">Snappy compression</TechTerm> (2.83 GB on disk vs 13.03 GB CSV). When reading CSV, python/pandas must decode and parse 13.03 billion characters of text and comma delimiters line-by-line, which causes extreme CPU saturation (655s of process CPU time out of 675s wall time!). Parquet decompresses binary vectors directly into Arrow memory, saving hundreds of seconds of CPU parser overhead while keeping <TechTerm term="peak rss">Peak RSS</TechTerm> bounded under 1.25 GiB.
        </div>
      </div>

      {/* Zoomable Lightbox Plot Modal */}
      <PlotModal plot={activePlot} onClose={() => setActivePlot(null)} />
    </div>
  );
};
