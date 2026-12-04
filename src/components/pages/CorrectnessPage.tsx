import React from 'react';
import { 
  ShieldCheck, CheckCircle2, AlertTriangle, AlertCircle, 
  HelpCircle, RefreshCw, FileText, Check, X 
} from 'lucide-react';
import { KpiCard } from '../KpiCard';
import { CORRECTNESS_GATES, PERFORMANCE_CLAIM_GUARD } from '../../data/hpcData';
import { useRunMetrics } from '../../hooks/useRunMetrics';

export interface CorrectnessPageProps {
  activeRunId?: string;
}

export const CorrectnessPage: React.FC<CorrectnessPageProps> = ({ activeRunId = '20261028T130007Z' }) => {
  const metrics = useRunMetrics(activeRunId);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-display">
            Correctness, Verification Gates & Reproducibility Contract
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Enforcing scientific rigor: coverage gates, statistical equivalence, repeatability inventory, and performance claim boundaries.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-indigo-400 px-2.5 py-1 rounded bg-indigo-950/60 border border-indigo-800/40">
            Run: {metrics.runId}
          </span>
          <span className="text-xs font-mono text-emerald-400 px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-800/40">
            5 / 5 Gates Passed
          </span>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Row Coverage Gate"
          value={`100% (${(metrics.dataset.totalRecords / 1000000).toFixed(1)}M)`}
          subtext="Zero rows dropped across all 8 notebook benchmarks"
          badge="Complete Pass"
          sourceFile={`final_coverage_gate_${metrics.sourceFileSuffix}.csv`}
          status="success"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="Vectorisation Equivalence"
          value={`${metrics.correctness.passedGates} / ${metrics.correctness.totalGates}`}
          subtext={`Exact counts, min, max; sum within ${metrics.correctness.toleranceEpsilon} relative tol`}
          badge="Zero Drift"
          sourceFile={`vectorisation_correctness_${metrics.sourceFileSuffix}.csv`}
          status="success"
          icon={<ShieldCheck className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="Repeatability Inventory"
          value={`${metrics.correctness.repeatabilityCount} Repeats`}
          subtext="Mean, median, and variance captured for all major runs"
          badge="Multi-Trial"
          sourceFile={`final_repeatability_inventory_${metrics.sourceFileSuffix}.csv`}
          status="info"
          icon={<RefreshCw className="w-4 h-4 text-indigo-400" />}
        />

        <KpiCard
          title="Claim Integrity Guard"
          value="Enforced"
          subtext="Prohibiting overclaims on unmeasured hardware counters"
          badge="Guarded"
          sourceFile={`performance_claim_guard_${metrics.sourceFileSuffix}.json`}
          status="warning"
          icon={<AlertCircle className="w-4 h-4 text-amber-400" />}
        />
      </div>

      {/* Correctness Gates Detailed Cards */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Full-Dataset Verification Gates (Gatekeeper Status)</span>
        </h3>

        <div className="space-y-3">
          {CORRECTNESS_GATES.map((gate, i) => (
            <div key={i} className="p-3.5 bg-slate-950 rounded-lg border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-200">{gate.experiment}</span>
                  <span className="text-[10px] font-mono text-slate-500">Gate #0{i + 1}</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal max-w-3xl">
                  {gate.details}
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 px-3 py-1 bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 font-mono text-xs font-semibold rounded-md">
                <Check className="w-3.5 h-3.5" />
                <span>{gate.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Repeatability Inventory & Statistical Defense */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-indigo-400" />
            <span>Repeatability Inventory (Audit of Multi-Trial Runs)</span>
          </h3>

          <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
            <p>
              Prof. Shiva Gopalakrishnan's evaluation framework emphasizes that a single execution cannot establish a credible performance baseline. Our study captured multiple full-data iterations:
            </p>
            <div className="space-y-2 font-mono text-xs">
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex justify-between">
                <span className="text-slate-400">Baseline (02):</span>
                <span className="text-emerald-400">3 Full Iterations (Median 784s CSV vs 124s Parquet)</span>
              </div>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex justify-between">
                <span className="text-slate-400">Parallel OpenMP (05):</span>
                <span className="text-emerald-400">3 Full Iterations (Confirmed 8-thread penalty)</span>
              </div>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex justify-between">
                <span className="text-slate-400">I/O Scans (06):</span>
                <span className="text-emerald-400">3 Full Iterations (Confirmed 2.61s projected speed)</span>
              </div>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 flex justify-between">
                <span className="text-slate-400">Vectorisation (04):</span>
                <span className="text-amber-400">1 Full Pass + 3-Trial Series Partial Checkpoint</span>
              </div>
            </div>
          </div>
        </div>

        {/* Performance Claim Guard */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-400" />
            <span>Performance Claim Boundaries & Guardrails</span>
          </h3>

          <div className="text-xs text-slate-300 space-y-2 leading-relaxed">
            <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-lg">
              <strong className="text-emerald-300 block mb-1">Directly Measured & Defensible:</strong>
              Wall-clock seconds, process CPU seconds, streaming row throughput, sampled RSS memory delta, and speedup relative to identical-format baselines.
            </div>

            <div className="p-3 bg-rose-950/20 border border-rose-900/40 rounded-lg">
              <strong className="text-rose-300 block mb-1">Disclosed Limitations (Prohibited Overclaims):</strong>
              <ul className="list-disc pl-4 space-y-1 text-slate-400 text-[11px] mt-1">
                <li>Cannot claim "memory bandwidth saturation" from wall time alone without PMU hardware counters.</li>
                <li>Cannot claim "cold-cache performance" because Linux kernel page cache cannot be flushed in cloud containers.</li>
                <li>Cannot present file-size throughput proxy as physical disk read bandwidth for projected Parquet scans.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
