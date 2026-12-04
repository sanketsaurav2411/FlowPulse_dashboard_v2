import React from 'react';
import { 
  Cpu, Terminal, HardDrive, CheckCircle2, ShieldCheck, 
  Layers, Package, AlertCircle, RefreshCw 
} from 'lucide-react';
import { KpiCard } from '../KpiCard';
import { ENVIRONMENT_DATA } from '../../data/hpcData';

import { useRunMetrics } from '../../hooks/useRunMetrics';

export interface EnvironmentPageProps {
  activeRunId?: string;
}

export const EnvironmentPage: React.FC<EnvironmentPageProps> = ({ activeRunId = '20261028T130007Z' }) => {
  const metrics = useRunMetrics(activeRunId);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-display">
            Execution Environment & Toolchains
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Validated Linux kernel, CPU affinity, cgroups v2 quotas, compiler flags, and OpenMP smoke-test evidence.
          </p>
        </div>
        <span className="text-xs font-mono text-indigo-400 px-2.5 py-1 rounded bg-indigo-950/60 border border-indigo-800/40">
          Run ID: {activeRunId || metrics.runId}
        </span>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Logical CPU Cores"
          value="8 Cores"
          subtext="Affinity: [0, 1, 2, 3, 4, 5, 6, 7]"
          badge="x86_64 Haswell"
          sourceFile="environment_snapshot_20261028_075446.json"
          status="info"
          icon={<Cpu className="w-4 h-4 text-indigo-400" />}
        />

        <KpiCard
          title="Physical System RAM"
          value="51.0 GiB"
          subtext="54,750,392,320 Bytes (53.1 GB free)"
          badge="2.9% Used at Start"
          sourceFile="environment_snapshot_20261028_075446.json"
          status="success"
          icon={<Layers className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="cgroups v2 Quota"
          value="Uncapped"
          subtext="cpu.max: max 100000 (100ms period)"
          badge="No Throttling"
          sourceFile="resource_quota_evidence_20261028_075549.json"
          status="success"
          icon={<ShieldCheck className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="OpenMP Smoke Check"
          value="47,999,055"
          subtext="Checksum matches across Serial & OpenMP"
          badge="PASS (v201511)"
          sourceFile="build_smoke_test_checks_20261028_075446.json"
          status="success"
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-400" />}
        />
      </div>

      {/* Hardware & System Quotas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            <span>Compute, Affinity & Memory Limits</span>
          </h3>

          <div className="space-y-2.5 font-mono text-xs">
            <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">Operating System:</span>
              <span className="text-slate-200">{ENVIRONMENT_DATA.os}</span>
            </div>
            <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">Linux Kernel:</span>
              <span className="text-slate-200 text-[11px] truncate max-w-[280px]">{ENVIRONMENT_DATA.kernel}</span>
            </div>
            <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">cgroups v2 CPU Limit:</span>
              <span className="text-emerald-400 font-semibold">{ENVIRONMENT_DATA.cgroupCpuMax}</span>
            </div>
            <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">cgroups v2 Memory Limit:</span>
              <span className="text-emerald-400 font-semibold">{ENVIRONMENT_DATA.cgroupMemoryMax}</span>
            </div>
            <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">Available Storage (NVMe / Drive):</span>
              <span className="text-slate-200">194.5 GiB free / 242.5 GiB total (19.8% used)</span>
            </div>
          </div>

          <div className="p-3 bg-indigo-950/20 border border-indigo-900/50 rounded-lg text-xs text-indigo-300">
            <span className="font-semibold block mb-0.5">CPU Affinity Note:</span>
            Process affinity confirms that the Colab runtime allowed scheduling across all 8 logical cores, preventing synthetic pinning to a single hyperthread.
          </div>
        </div>

        {/* Compiler Toolchain & Smoke Test */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-emerald-400" />
            <span>Compiler Toolchain & Verification Evidence</span>
          </h3>

          <div className="space-y-2.5 font-mono text-xs">
            <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">C Compiler (cc / gcc):</span>
              <span className="text-slate-200">{ENVIRONMENT_DATA.toolchain.gcc}</span>
            </div>
            <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">OpenMP Version:</span>
              <span className="text-emerald-400 font-semibold">201511 (OpenMP 4.5)</span>
            </div>
            <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">MPI Compiler & Launcher:</span>
              <span className="text-slate-200">mpicc (Open MPI 4.1.6)</span>
            </div>
            <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">mpi4py Python Wrapper:</span>
              <span className="text-amber-400 font-semibold">Not Installed (Solo CPU scope)</span>
            </div>
            <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between">
              <span className="text-slate-400">Build Flags:</span>
              <span className="text-slate-200 text-[11px]">-O2 -std=c11 -Wall -Wextra -pedantic -fopenmp</span>
            </div>
          </div>

          <div className="p-3 bg-emerald-950/30 border border-emerald-900/60 rounded-lg text-xs text-emerald-200 flex items-center justify-between">
            <div>
              <div className="font-semibold text-emerald-300">Deterministic Smoke Test Result:</div>
              <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                Checksum: <strong className="text-white">47999055</strong> (Exact match for Serial, 8T, 4T)
              </div>
            </div>
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          </div>
        </div>
      </div>

      {/* Software Libraries Package Inventory */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
          <Package className="w-4 h-4 text-indigo-400" />
          <span>Python & Data Engineering Package Environment</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {Object.entries(ENVIRONMENT_DATA.packages).map(([pkg, ver]) => (
            <div key={pkg} className="p-2.5 bg-slate-950 border border-slate-800 rounded-lg text-xs">
              <div className="text-slate-400 font-medium">{pkg}</div>
              <div className="font-mono text-indigo-400 font-semibold mt-0.5">{ver}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
