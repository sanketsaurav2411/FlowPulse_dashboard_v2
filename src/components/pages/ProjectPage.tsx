import React, { useState } from 'react';
import { 
  ArrowRight, Database, Cpu, HardDrive, 
  Layers, ShieldAlert, Zap, GitBranch, Target, Terminal, 
  BarChart3, ShieldCheck, Clock, FileText, ChevronDown, ChevronRight, Sparkles, CheckCircle2, User 
} from 'lucide-react';
import { TechTerm } from '../TechTerm';
import { ProjectFlowchart } from '../ProjectFlowchart';
import { HPC_PROJECT_METADATA } from '../../data/hpcData';

import { useRunMetrics } from '../../hooks/useRunMetrics';

interface ProjectPageProps {
  onNavigate: (tabId: string) => void;
  activeRunId?: string;
}

export const ProjectPage: React.FC<ProjectPageProps> = ({ onNavigate, activeRunId = '20261028T130007Z' }) => {
  const [showHardwareDetails, setShowHardwareDetails] = useState(false);
  const metrics = useRunMetrics(activeRunId);

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Project Domain & Executive Briefing */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/50 border border-slate-800 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-xl">
        <div className="relative z-10 w-full">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-indigo-400 mb-3">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-800/60 font-semibold text-indigo-300">
              OPTIMIZATION OF DATA PIPELINES FOR AI/ML WORKLOADS
            </span>
            <span>·</span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-slate-950/80 border border-slate-800 text-slate-300 font-medium">
              <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <strong className="text-white font-semibold">Sanket Saurav</strong>
            </span>
            <span>·</span>
            <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-mono text-[11px]">
              Run: {metrics.runId}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display">
            High Performance Data Ingestion & Analytics Pipeline
          </h1>
          <p className="text-xs sm:text-[13px] font-semibold text-indigo-400 dark:text-indigo-300 font-mono mt-1.5">
            Evaluating Vectorisation, OpenMP Parallel Processing, and Columnar Storage on BigFlow-NIDS V2 ({metrics.dataset.totalRecordsFormatted} Flows)
          </p>

          <div className="mt-4 text-sm sm:text-[15px] text-slate-300 leading-relaxed w-full">
            An empirical performance engineering investigation into eliminating the critical data-loading bottleneck in AI/ML network security architectures. Evaluates <TechTerm term="SIMD">SIMD vectorisation</TechTerm>, <TechTerm term="OpenMP">shared-memory OpenMP multi-threading</TechTerm>, <TechTerm term="Columnar Projection">Parquet columnar projection</TechTerm>, and <TechTerm term="Amdahl's Law">Amdahl's Law scaling bounds</TechTerm> across <strong className="text-white">{metrics.dataset.totalRecordsFormatted} real-world network flows</strong> without artificial downsampling.
          </div>

          {/* Quick Stats Grid with distinct semantic tints spanning full width */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mt-6 pt-5 border-t border-slate-800/80 text-xs w-full">
            <div className="p-3 sm:p-3.5 bg-indigo-950/30 rounded-xl border border-indigo-900/50 flex flex-col justify-between">
              <span className="text-[10.5px] uppercase tracking-wider font-mono text-slate-500 dark:text-slate-400 block">Engineering Domain</span>
              <span className="font-semibold text-indigo-400 dark:text-indigo-300 text-xs sm:text-[13px] block mt-1">
                Optimization of Data Pipelines for AI/ML Workloads
              </span>
            </div>
            <div className="p-3 sm:p-3.5 bg-emerald-950/30 rounded-xl border border-emerald-900/50 flex flex-col justify-between">
              <span className="text-[10.5px] uppercase tracking-wider font-mono text-slate-500 dark:text-slate-400 block">Dataset Volume</span>
              <span className="font-semibold text-emerald-400 font-mono text-xs sm:text-[13px] block mt-1">
                {metrics.dataset.totalRecordsFormatted} Flows ({metrics.dataset.csvSizeGiB.toFixed(2)} GiB)
              </span>
            </div>
            <div className="p-3 sm:p-3.5 bg-sky-950/30 rounded-xl border border-sky-900/50 flex flex-col justify-between">
              <span className="text-[10.5px] uppercase tracking-wider font-mono text-slate-500 dark:text-slate-400 block">Peak Scan Throughput</span>
              <span className="font-semibold text-sky-400 font-mono text-xs sm:text-[13px] block mt-1">
                {metrics.io.projThroughputFormatted}
              </span>
            </div>
            <div className="p-3 sm:p-3.5 bg-teal-950/30 rounded-xl border border-teal-900/50 flex flex-col justify-between">
              <span className="text-[10.5px] uppercase tracking-wider font-mono text-slate-500 dark:text-slate-400 block">Verification Status</span>
              <span className="font-semibold text-teal-400 font-mono text-xs sm:text-[13px] block mt-1">
                {metrics.correctness.passedGates} / {metrics.correctness.totalGates} Gates ({metrics.correctness.passPercent} Pass)
              </span>
            </div>
          </div>

          {/* CTAs */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate('overview')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-semibold flex items-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <span>Explore KPI Dashboard & Indicators</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onNavigate('explorer')}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-full text-xs font-medium flex items-center gap-2 transition-colors border border-slate-700 cursor-pointer"
            >
              <Terminal className="w-4 h-4 text-slate-400" />
              <span>Browse 8 Executed Notebooks & 151 Artifacts</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. End-to-End Pipeline Flowchart Component */}
      <ProjectFlowchart onNavigate={onNavigate} />

      {/* 3. Problem Statement & Central Research Question */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-lg space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2 font-display">
              <ShieldAlert className="w-4 h-4 text-rose-400" />
              <span>Problem Statement: The Enterprise "Data Ingestion Wall"</span>
            </h3>
            <span className="text-[11px] font-mono text-slate-400">91.4% Wall Time</span>
          </div>

          <p className="text-xs sm:text-[13.5px] text-slate-300 leading-relaxed">
            In production cyber-defense systems, intrusion detection algorithms process massive telemetry streams in real time. The <strong className="text-white">BigFlow-NIDS V2 dataset</strong> contains 66.9M flows spanning 55 attributes (~13.03 GiB CSV). Standard data architectures suffer from three critical bottlenecks:
          </p>

          <div className="space-y-2.5 text-xs sm:text-[13px] text-slate-300">
            <div className="p-3 bg-rose-950/30 rounded-xl border border-rose-900/50">
              <strong className="text-rose-400 block mb-1">1. Text Ingestion Bottleneck (91.4% Wall Time):</strong>
              Reading text CSVs requires character-by-character delimiter parsing, line splitting, and string-to-float conversions (<code className="text-indigo-300 font-mono">strtod</code>), wasting over 521s of CPU time before computation even starts.
            </div>

            <div className="p-3 bg-amber-950/30 rounded-xl border border-amber-900/50">
              <strong className="text-amber-400 block mb-1">2. Memory Bandwidth & Object Overhead:</strong>
              Standard Python object allocation creates memory fragmentation, causing high cache miss rates and unbounded RSS growth (&gt;16 GiB) without strict streaming chunk boundaries.
            </div>

            <div className="p-3 bg-indigo-950/30 rounded-xl border border-indigo-900/50">
              <strong className="text-indigo-400 block mb-1">3. Amdahl's Law Scaling Paradox:</strong>
              Naive multi-threaded acceleration of numerical classification kernels produces near-zero end-to-end speedup if data loading remains serial and unoptimized.
            </div>
          </div>
        </div>

        {/* Central Research Question Panel */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2 font-display">
                <Target className="w-4 h-4 text-emerald-400" />
                <span>Central Research Question</span>
              </h3>
              <span className="text-[11px] font-mono text-indigo-400">Measure-First</span>
            </div>

            <div className="mt-3.5 p-3.5 bg-indigo-950/40 border border-indigo-900/60 rounded-xl text-xs sm:text-[13px]">
              <p className="italic text-indigo-200 font-medium leading-relaxed">
                "{HPC_PROJECT_METADATA.researchQuestion}"
              </p>
            </div>

            <div className="mt-4 space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span><strong>Measure First:</strong> Ground every conclusion in measured clock cycles, not theoretical assumptions.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span><strong>No Subsampling:</strong> All 66,935,021 rows are processed in every benchmark to test true scale.</span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span><strong>Correctness Locked:</strong> Strict IEEE 754 float drift gates (&le; 10⁻⁵) across all 52 numeric attributes.</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 font-mono flex items-center justify-between">
            <span>Validation: 8 Notebook Stages</span>
            <span className="text-emerald-400">100% Reproducible</span>
          </div>
        </div>
      </div>

      {/* 4. Six Project Engineering Objectives */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-lg space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2 font-display">
            <Target className="w-4 h-4 text-indigo-400" />
            <span>Project Objectives & HPC Implementation Milestones</span>
          </h3>
          <span className="text-xs font-mono text-slate-400">6 Core Milestones</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs sm:text-[13px]">
          <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800">
            <span className="font-mono text-indigo-400 font-bold text-[10.5px]">OBJ 01</span>
            <h5 className="font-semibold text-slate-200 mt-1">Full-Scale Working Baseline</h5>
            <p className="text-[12px] text-slate-400 mt-1 leading-relaxed">
              Establish unoptimized baseline across all 66.9M records without artificial downsampling or truncation.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800">
            <span className="font-mono text-indigo-400 font-bold text-[10.5px]">OBJ 02</span>
            <h5 className="font-semibold text-slate-200 mt-1">Deterministic Profiling</h5>
            <p className="text-[12px] text-slate-400 mt-1 leading-relaxed">
              Decompose runtime across 7 pipeline stages with <TechTerm term="cProfile & perf">cProfile and perf</TechTerm> to locate true bottlenecks.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800">
            <span className="font-mono text-indigo-400 font-bold text-[10.5px]">OBJ 03</span>
            <h5 className="font-semibold text-slate-200 mt-1">SIMD & Compiled Kernels</h5>
            <p className="text-[12px] text-slate-400 mt-1 leading-relaxed">
              Evaluate <TechTerm term="SIMD">NumPy SIMD</TechTerm> and <TechTerm term="Numba JIT">Numba JIT</TechTerm> machine code over scalar Python loops.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800">
            <span className="font-mono text-indigo-400 font-bold text-[10.5px]">OBJ 04</span>
            <h5 className="font-semibold text-slate-200 mt-1">Shared-Memory Parallelism</h5>
            <p className="text-[12px] text-slate-400 mt-1 leading-relaxed">
              Implement <TechTerm term="OpenMP">native C with OpenMP</TechTerm> (1, 2, 4, 8 threads) and model Amdahl speedup.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800">
            <span className="font-mono text-indigo-400 font-bold text-[10.5px]">OBJ 05</span>
            <h5 className="font-semibold text-slate-200 mt-1">High-Throughput Columnar I/O</h5>
            <p className="text-[12px] text-slate-400 mt-1 leading-relaxed">
              Leverage <TechTerm term="Columnar Projection">Parquet columnar projection</TechTerm> and <TechTerm term="mmap">mmap</TechTerm> to achieve 22.6M rows/s.
            </p>
          </div>

          <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800">
            <span className="font-mono text-indigo-400 font-bold text-[10.5px]">OBJ 06</span>
            <h5 className="font-semibold text-slate-200 mt-1">Numerical Correctness Gates</h5>
            <p className="text-[12px] text-slate-400 mt-1 leading-relaxed">
              Enforce 416 mathematical verification checks with precision drift bounded &le; 10⁻⁵.
            </p>
          </div>
        </div>
      </div>

      {/* 5. Dataset Architecture & Partitioning */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-lg space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div>
            <h3 className="text-sm sm:text-base font-semibold text-slate-100 flex items-center gap-2 font-display">
              <Database className="w-4 h-4 text-indigo-400" />
              <span>BigFlow-NIDS Version 2: Dataset Architecture & Partitioning</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Comprehensive telemetry benchmark for high-throughput network flow intrusion analytics.
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400">SHA-256 Verified Match</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 bg-sky-950/30 rounded-xl border border-sky-900/50">
            <span className="text-[10.5px] font-mono text-sky-400 uppercase font-semibold">Total Records</span>
            <div className="text-lg sm:text-xl font-bold font-mono text-white mt-0.5">66,935,021</div>
            <span className="text-[11px] text-slate-400">100% full dataset</span>
          </div>

          <div className="p-3.5 bg-indigo-950/30 rounded-xl border border-indigo-900/50">
            <span className="text-[10.5px] font-mono text-indigo-400 uppercase font-semibold">Features & Attributes</span>
            <div className="text-lg sm:text-xl font-bold font-mono text-indigo-400 mt-0.5">55 Total</div>
            <span className="text-[11px] text-slate-400">52 float64 numeric + 3 meta</span>
          </div>

          <div className="p-3.5 bg-amber-950/30 rounded-xl border border-amber-900/50">
            <span className="text-[10.5px] font-mono text-amber-400 uppercase font-semibold">Raw CSV Size</span>
            <div className="text-lg sm:text-xl font-bold font-mono text-amber-400 mt-0.5">13.03 GiB</div>
            <span className="text-[11px] text-slate-400">Uncompressed text</span>
          </div>

          <div className="p-3.5 bg-emerald-950/30 rounded-xl border border-emerald-900/50">
            <span className="text-[10.5px] font-mono text-emerald-400 uppercase font-semibold">Parquet Partitions</span>
            <div className="text-lg sm:text-xl font-bold font-mono text-emerald-400 mt-0.5">2.83 GiB (67 files)</div>
            <span className="text-[11px] text-slate-400">78.3% storage compression</span>
          </div>
        </div>

        {/* 8-Stage Experimental Methodology */}
        <div className="pt-3">
          <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-2.5">
            Eight-Stage Experimental Execution Roadmap (Notebooks 00 to 07)
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {HPC_PROJECT_METADATA.methodologySteps.map(step => (
              <div key={step.step} className="methodology-card p-3 bg-slate-950/70 border border-slate-800 rounded-xl text-xs hover:border-indigo-400/50 transition-all">
                <div className="flex items-center justify-between font-mono text-[10.5px] text-indigo-400 mb-1">
                  <span className="font-semibold">NOTEBOOK 0{step.step - 1}</span>
                  <span className="text-slate-500 font-medium">Stage 0{step.step}</span>
                </div>
                <div className="methodology-title font-semibold text-slate-200 text-xs sm:text-[13px]">{step.name}</div>
                <p className="text-[11.5px] text-slate-400 mt-1 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 6. Collapsed Hardware & HPC Implementation Details Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <button
          onClick={() => setShowHardwareDetails(!showHardwareDetails)}
          className="w-full p-5 flex items-center justify-between text-left hover:bg-slate-800/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-950/70 border border-indigo-800/60 text-indigo-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-slate-100 font-display">
                Hardware Topology & HPC Implementation Specifications
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Inspect CPU microarchitecture, memory hierarchy, compiler flags, and NUMA node configuration.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 shrink-0">
            <span>{showHardwareDetails ? 'Hide Specifications' : 'Show Specifications'}</span>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showHardwareDetails ? 'rotate-180' : ''}`} />
          </div>
        </button>

        {showHardwareDetails && (
          <div className="p-5 pt-1 border-t border-slate-800 space-y-4 text-xs animate-fadeIn">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Processor & Cores</span>
                <div className="font-semibold text-slate-200 text-xs">8-vCPU x86_64 Architecture</div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  AMD EPYC / Intel Xeon 64-bit with AVX2 and AVX-512 vector extensions.
                </p>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Host Memory & Bandwidth</span>
                <div className="font-semibold text-slate-200 text-xs">54.75 GiB Total RAM</div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Stream memory bandwidth ceiling: ~34.8 GB/s; L3 cache: 32 MiB shared.
                </p>
              </div>

              <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Compiler & Toolchain</span>
                <div className="font-semibold text-slate-200 text-xs">GCC 13.3.0 · Python 3.13</div>
                <p className="text-[11px] text-slate-400 font-mono text-[10.5px]">
                  -O3 -march=native -mavx2 -fopenmp -std=c11
                </p>
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1 text-slate-300">
              <strong className="text-white text-xs block">NUMA & OpenMP Runtime Environment:</strong>
              <div className="font-mono text-[11px] text-indigo-300 space-y-0.5">
                <div>OMP_NUM_THREADS: 1, 2, 4, 8 (Matrix sweeps)</div>
                <div>OMP_PROC_BIND: CLOSE · OMP_PLACES: CORES</div>
                <div>PyArrow Version: 23.0.1 · Numba JIT Version: 0.61.2</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation Footer CTA */}
      <div className="cta-results-banner flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-gradient-to-r from-indigo-950/40 via-slate-900 to-slate-900 border border-indigo-900/40 rounded-2xl">
        <div>
          <h4 className="cta-title text-sm sm:text-base font-semibold text-white font-display">Ready to inspect performance results?</h4>
          <p className="cta-sub text-xs text-slate-400 mt-0.5">
            Proceed to the Overview page to inspect primary KPIs, Amdahl analysis, and verified performance indicators.
          </p>
        </div>

        <button
          onClick={() => onNavigate('overview')}
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-semibold flex items-center gap-2 transition-all shadow-md shrink-0 active:scale-95 cursor-pointer"
        >
          <span>Go to Overview & KPIs</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
