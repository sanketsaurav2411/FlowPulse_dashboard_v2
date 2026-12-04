import React from 'react';
import { Activity, Clock, Terminal, AlertTriangle, Layers, ArrowRight, CheckCircle2 } from 'lucide-react';
import { KpiCard } from '../KpiCard';
import { TechTerm } from '../TechTerm';
import { StageDecompositionBar, RooflineModelChart } from '../InteractiveCharts';
import { DataTable } from '../DataTable';
import { PROFILING_STAGES_DATA } from '../../data/hpcData';
import { useRunMetrics } from '../../hooks/useRunMetrics';

export interface ProfilingPageProps {
  activeRunId?: string;
}

export const ProfilingPage: React.FC<ProfilingPageProps> = ({ activeRunId = '20261028T130007Z' }) => {
  const metrics = useRunMetrics(activeRunId);
  const csvStages = metrics.profiling.csvStages;
  const parquetStages = metrics.profiling.parquetStages;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-display">
            Profiling & Bottleneck Decomposition
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Isolating where time is spent: Raw Disk I/O vs File Decode vs Type Conversion vs Numerical Processing vs Aggregation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-indigo-400 px-2.5 py-1 rounded bg-indigo-950/60 border border-indigo-800/40">
            Run: {metrics.runId}
          </span>
          <span className="text-xs font-mono text-slate-400 px-2.5 py-1 rounded bg-slate-900 border border-slate-800">
            Source: 03_profiling.ipynb
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="CSV Parser Bottleneck"
          value={metrics.profiling.csvBottleneckPercent}
          subtext={`${metrics.profiling.csvBottleneckSeconds}s out of ${metrics.profiling.csvTotalSeconds}s spent in text parsing / I/O`}
          badge="Severe Wall"
          sourceFile={`profiling_stage_timings_${metrics.sourceFileSuffix}.csv`}
          status="warning"
          icon={<AlertTriangle className="w-4 h-4 text-rose-400" />}
        />

        <KpiCard
          title="Parquet Read & Decode"
          value={`${metrics.profiling.parquetReadSeconds}s`}
          subtext={`${metrics.profiling.parquetReadThroughput} decode rate across 67 partitions`}
          badge="High Bandwidth"
          sourceFile={`profiling_stage_timings_${metrics.sourceFileSuffix}.csv`}
          status="success"
          icon={<Clock className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="Parquet Compute Fraction"
          value="78.66%"
          subtext="Conversion + Kernel + Aggregation = 49.07s of 62.39s"
          badge="Compute Bound"
          sourceFile={`profiling_decision_record_${metrics.sourceFileSuffix}.json`}
          status="info"
          icon={<Activity className="w-4 h-4 text-indigo-400" />}
        />

        <KpiCard
          title="In-Memory CPU Probe"
          value="0.026s"
          subtext="Median runtime for 8M float in-memory reduction"
          badge="Pure Compute"
          sourceFile="cpu_kernel_probe_20261028T075827Z.json"
          status="neutral"
          icon={<Terminal className="w-4 h-4 text-slate-400" />}
        />
      </div>

      {/* Visual Stacked Stage Decomposition */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <StageDecompositionBar
          title="CSV Staged Pipeline (Total: 570.41s)"
          totalSeconds={570.41}
          stages={csvStages}
        />

        <StageDecompositionBar
          title="Parquet Staged Pipeline (Total: 62.39s)"
          totalSeconds={62.39}
          stages={parquetStages}
        />
      </div>

      {/* Roofline Model Integration in Profiling */}
      <RooflineModelChart height={280} />

      {/* Bottleneck Analysis & Decision Record */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400" />
            <span>The Diagnostic Revelation: Why Optimisation Targets Differ</span>
          </h3>

          <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
            <div className="text-slate-300 leading-relaxed">
              Before applying <TechTerm term="SIMD">vectorisation</TechTerm> or <TechTerm term="OpenMP">parallelism</TechTerm>, the HPC performance engineering methodology mandates measuring <em>where</em> time is spent. Guided by the <TechTerm term="Roofline Model">Roofline Model</TechTerm> and <TechTerm term="Amdahl's Law">Amdahl's Law</TechTerm>, our 7-stage decomposition revealed fundamentally different bottlenecks between storage formats:
            </div>

            <div className="p-3 bg-rose-950/20 border border-rose-900/50 rounded-lg">
              <strong className="text-rose-300 block mb-1">CSV Pipeline is I/O & Ingestion Bound:</strong>
              The numerical kernel takes only 14.27s and aggregation takes 25.81s. Meanwhile, pandas' text reader consumes 521.51s (91.4%) just converting ASCII text and delimiters into in-memory structures. Speeding up the compute kernel in CSV yields negligible real-world returns.
            </div>

            <div className="p-3 bg-emerald-950/20 border border-emerald-900/50 rounded-lg">
              <strong className="text-emerald-300 block mb-1">Parquet Pipeline is Compute & Conversion Bound:</strong>
              Because PyArrow decompresses <TechTerm term="columnar projection">columnar data</TechTerm> in just 13.45s, the subsequent computation (conversion 13.02s + kernel 11.24s + aggregation 24.81s = 49.07s) constitutes <strong className="text-white">78.7%</strong> of total pipeline execution! Here, <TechTerm term="SIMD">vectorisation</TechTerm> and <TechTerm term="Numba JIT">Numba JIT compilation</TechTerm> will unlock dramatic accelerations.
            </div>
          </div>
        </div>

        {/* Profiling Decision Record */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Evidence-Based Decision Record</span>
            </h3>

            <div className="space-y-2.5 text-xs">
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800">
                <div className="font-semibold text-slate-200">1. Storage Format Decision:</div>
                <div className="text-slate-400 text-[11px] mt-0.5">Parquet selected as primary substrate for advanced compute optimizations.</div>
              </div>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800">
                <div className="font-semibold text-slate-200">2. Vectorisation Target:</div>
                <div className="text-slate-400 text-[11px] mt-0.5">Replace scalar DataFrame loops with contiguous float64 arrays and Numba JIT.</div>
              </div>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800">
                <div className="font-semibold text-slate-200">3. Parallelism Strategy:</div>
                <div className="text-slate-400 text-[11px] mt-0.5">Isolate numerical kernel into C/OpenMP to study thread scaling and parallel overhead.</div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-mono">
            Source: profiling_decision_record_20261028T075827Z.json
          </div>
        </div>
      </div>

      {/* Stage Breakdown Table */}
      <DataTable
        title="Stage-Level Timing & Scope Table (All 66,935,021 Rows)"
        subtitle="Comparing measured wall time and scope across individual pipeline stages."
        filename="profiling_stage_timings"
        columns={[
          { key: 'format', header: 'Format', width: 'w-20' },
          { key: 'stageDisplayName', header: 'Pipeline Stage' },
          { key: 'wallSeconds', header: 'Wall Time (s)', isNumeric: true, render: r => `${r.wallSeconds.toFixed(2)}s` },
          { key: 'percentageOfStaged', header: '% of Staged Pipeline', isNumeric: true, render: r => `${r.percentageOfStaged.toFixed(1)}%` },
          { key: 'scope', header: 'Measurement Scope' },
          { key: 'notes', header: 'Engineering Notes' }
        ]}
        data={PROFILING_STAGES_DATA}
      />
    </div>
  );
};
