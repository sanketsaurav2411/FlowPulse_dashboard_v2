import React from 'react';
import { GitBranch, Cpu, Activity, AlertTriangle, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { KpiCard } from '../KpiCard';
import { TechTerm } from '../TechTerm';
import { InteractiveLineChart, AmdahlScalingVisualizer } from '../InteractiveCharts';
import { AmdahlCalculator } from '../AmdahlCalculator';
import { DataTable } from '../DataTable';
import { PARALLEL_SCALING_DATA } from '../../data/hpcData';
import { useRunMetrics } from '../../hooks/useRunMetrics';

export interface ParallelPageProps {
  activeRunId?: string;
}

export const ParallelPage: React.FC<ParallelPageProps> = ({ activeRunId = '20261028T130007Z' }) => {
  const metrics = useRunMetrics(activeRunId);

  const parquetKernelPoints = metrics.parallel.parquetKernelPoints;
  const parquetEndToEndPoints = metrics.parallel.parquetEndToEndPoints;
  const csvKernelPoints = metrics.parallel.csvKernelPoints;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-display">
            C, OpenMP Parallel Processing & Thread Scaling
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Shared-Memory Multithreading across 1, 2, 4, 8 Cores on 66,935,021 Records (Column: IN_BYTES).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-indigo-400 px-2.5 py-1 rounded bg-indigo-950/60 border border-indigo-800/40">
            Run: {metrics.runId}
          </span>
          <span className="text-xs font-mono text-emerald-400 px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-800/40">
            OpenMP 4.5 Verified (10/10 PASS)
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Peak Kernel Speedup (4T)"
          value={metrics.parallel.peakSpeedup4T}
          subtext={`${metrics.parallel.peakKernelSeconds4T}s vs ${metrics.parallel.cSerialSeconds}s C Serial (Parquet IN_BYTES)`}
          badge="Kernel Only"
          sourceFile={`parallel_thread_scaling_${metrics.sourceFileSuffix}.csv`}
          status="success"
          icon={<Cpu className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="End-to-End Speedup (4T)"
          value={metrics.parallel.endToEndSpeedup}
          subtext="52.48s vs 51.95s C Serial (Amdahl bottleneck)"
          badge="Pipeline Flat"
          sourceFile={`parallel_thread_scaling_${metrics.sourceFileSuffix}.csv`}
          status="warning"
          icon={<Activity className="w-4 h-4 text-amber-400" />}
        />

        <KpiCard
          title="8-Thread Scaling Slowdown"
          value={metrics.parallel.penalty8TSlowdown}
          subtext="Kernel time ballooned from 0.075s to 1.062s"
          badge="Overhead Penalty"
          sourceFile={`parallel_thread_scaling_${metrics.sourceFileSuffix}.csv`}
          status="warning"
          icon={<AlertTriangle className="w-4 h-4 text-rose-400" />}
        />

        <KpiCard
          title="Parallel Efficiency (4T)"
          value={metrics.parallel.efficiency4T}
          subtext="E = S / N = 3.77 / 4 (drops to 3.3% at 8T)"
          badge="Efficiency Metric"
          sourceFile={`parallel_thread_scaling_${metrics.sourceFileSuffix}.csv`}
          status="info"
          icon={<GitBranch className="w-4 h-4 text-indigo-400" />}
        />
      </div>

      {/* Interactive Scaling Curves */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <h3 className="text-sm font-semibold text-slate-200 mb-1">Kernel-Only Scaling vs C Serial (Speedup x)</h3>
          <p className="text-xs text-slate-400 mb-4">Speedup = C_serial_seconds / OpenMP_seconds. Peaks at 4T, crashes at 8T.</p>
          <InteractiveLineChart
            series={[
              { name: 'Parquet Kernel', points: parquetKernelPoints, color: '#10b981' },
              { name: 'CSV Kernel', points: csvKernelPoints, color: '#6366f1', dashed: true }
            ]}
            xLabel="OpenMP Threads (N)"
            yLabel="Kernel Speedup vs C Serial"
            height={260}
            baselineY={1.0}
          />
        </div>

        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
          <h3 className="text-sm font-semibold text-slate-200 mb-1">End-to-End Pipeline Scaling (Amdahl Effect)</h3>
          <p className="text-xs text-slate-400 mb-4">Whole-pipeline wall time including I/O, decode, conversion, and loops.</p>
          <InteractiveLineChart
            series={[
              { name: 'Parquet End-to-End', points: parquetEndToEndPoints, color: '#38bdf8' }
            ]}
            xLabel="OpenMP Threads (N)"
            yLabel="End-to-End Speedup vs C Serial"
            height={260}
            baselineY={1.0}
          />
        </div>
      </div>

      {/* Embedded Interactive Amdahl Calculator */}
      <AmdahlCalculator />

      {/* Technical HPC Explanations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Root Cause: Why 8 Threads Suffer a Severe Slowdown</span>
          </h3>
          <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
            <p>
              In both CSV and Parquet, 8 threads resulted in a massive performance penalty (<strong className="text-rose-400">0.27x speedup on Parquet, 0.15x on CSV</strong>), taking over 1.0s to 2.0s compared to 0.075s on 4 threads. Why?
            </p>
            <ul className="list-disc pl-4 space-y-1 text-slate-400">
              <li><strong className="text-slate-200">Thread Barrier & Reduction Overhead:</strong> At 250k-element batch sizes, the time spent for 8 threads to fork, synchronize, and execute OpenMP tree reductions exceeds the actual loop computation.</li>
              <li><strong className="text-slate-200">Hyperthreading & Cache Thrashing:</strong> The VM exposes 8 virtual CPUs (4 physical cores with hyperthreading). At 8 threads, competing hyperthreads contend for L1/L2 caches and memory bus bandwidth.</li>
              <li><strong className="text-slate-200">Virtualization Scheduling:</strong> Cgroups CPU quota scheduling in cloud containers introduces context-switch latency when all 8 vCPUs are saturated.</li>
            </ul>
          </div>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-400" />
            <span>Kernel vs End-to-End Speedup Distinction</span>
          </h3>
          <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
            <p>
              A core tenet emphasized by <strong className="text-white">Prof. Shiva Gopalakrishnan</strong> is that a performance engineer must never confuse a kernel speedup with an end-to-end application win:
            </p>
            <p className="text-slate-400">
              Our C/OpenMP kernel achieved <strong className="text-emerald-400">3.77x speedup</strong>, but because the kernel execution time is only <strong className="text-white">0.28s</strong> out of <strong className="text-white">51.95s</strong> total Parquet runtime (&lt;0.6%), the overall pipeline speedup is exactly <strong className="text-amber-400">0.99x</strong>.
            </p>
            <p className="text-slate-400">
              Reporting "3.77x pipeline speedup" would be scientifically dishonest. Our dashboard preserves this boundary with total rigor.
            </p>
          </div>
        </div>
      </div>

      {/* Scaling Table */}
      <DataTable
        title="Parallel Thread Scaling Benchmark Table (All 66,935,021 Rows)"
        subtitle="Representative column: IN_BYTES. Kernel vs End-to-End timings across 1, 2, 4, 8 threads."
        filename="parallel_thread_scaling"
        columns={[
          { key: 'storageFormat', header: 'Format', width: 'w-20' },
          { key: 'implementation', header: 'Mode' },
          { key: 'threads', header: 'Threads (N)', isNumeric: true },
          { key: 'kernelSeconds', header: 'Kernel Time (s)', isNumeric: true, render: r => `${r.kernelSeconds.toFixed(3)}s` },
          { key: 'endToEndSeconds', header: 'End-to-End Time (s)', isNumeric: true, render: r => `${r.endToEndSeconds.toFixed(2)}s` },
          { key: 'kernelSpeedupVsCSerial', header: 'Kernel Speedup', isNumeric: true, render: r => (
            <span className={r.kernelSpeedupVsCSerial > 2.0 ? 'text-emerald-400 font-bold' : r.kernelSpeedupVsCSerial < 1.0 ? 'text-rose-400' : 'text-slate-300'}>
              {r.kernelSpeedupVsCSerial.toFixed(2)}x
            </span>
          )},
          { key: 'endToEndSpeedupVsCSerial', header: 'E2E Speedup', isNumeric: true, render: r => `${r.endToEndSpeedupVsCSerial.toFixed(2)}x` },
          { key: 'parallelEfficiency', header: 'Efficiency (E)', isNumeric: true, render: r => (
            r.parallelEfficiency ? `${(r.parallelEfficiency * 100).toFixed(1)}%` : '—'
          )},
          { key: 'status', header: 'Status', render: r => (
            <span className="text-emerald-400 font-mono text-[11px] uppercase">{r.status}</span>
          )}
        ]}
        data={PARALLEL_SCALING_DATA}
      />
    </div>
  );
};
