import React, { useState, useEffect } from 'react';
import { User, Compass, ChevronUp } from 'lucide-react';
import { Navbar, NAV_ITEMS } from './components/Navbar';
import { ProjectPage } from './components/pages/ProjectPage';
import { OverviewPage } from './components/pages/OverviewPage';
import { DatasetPage } from './components/pages/DatasetPage';
import { EnvironmentPage } from './components/pages/EnvironmentPage';
import { BaselinePage } from './components/pages/BaselinePage';
import { ProfilingPage } from './components/pages/ProfilingPage';
import { VectorisationPage } from './components/pages/VectorisationPage';
import { ParallelPage } from './components/pages/ParallelPage';
import { IOPage } from './components/pages/IOPage';
import { CorrectnessPage } from './components/pages/CorrectnessPage';
import { SynthesisPage } from './components/pages/SynthesisPage';
import { ExplorerPage } from './components/pages/ExplorerPage';
import { HPC_PROJECT_METADATA } from './data/hpcData';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('project');
  const [activeRunId, setActiveRunId] = useState<string>('20261028T130007Z');
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  // Clear any legacy liquid-glass class or stored UI mode
  useEffect(() => {
    localStorage.removeItem('hpc_ui_mode');
    document.documentElement.classList.remove('liquid-glass');
  }, []);

  // Monitor scroll position: show scroll-to-top button only when scrolled down past top lines (> 200px)
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans relative overflow-x-hidden">
      {/* Top Bar Navigation (Fixed permanently on viewport) */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeRunId={activeRunId}
        setActiveRunId={setActiveRunId}
      />

      {/* Main Analytical Viewport (pt-28 on mobile clears the fixed navbar and mobile stepper) */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 pt-28 sm:pt-30 lg:pt-24 pb-8 sm:pb-12">
        {activeTab === 'project' && (
          <ProjectPage onNavigate={setActiveTab} activeRunId={activeRunId} />
        )}
        {activeTab === 'overview' && (
          <OverviewPage onNavigate={setActiveTab} activeRunId={activeRunId} />
        )}
        {activeTab === 'dataset' && <DatasetPage activeRunId={activeRunId} />}
        {activeTab === 'environment' && <EnvironmentPage activeRunId={activeRunId} />}
        {activeTab === 'baseline' && <BaselinePage activeRunId={activeRunId} />}
        {activeTab === 'profiling' && <ProfilingPage activeRunId={activeRunId} />}
        {activeTab === 'vectorisation' && <VectorisationPage activeRunId={activeRunId} />}
        {activeTab === 'parallel' && <ParallelPage activeRunId={activeRunId} />}
        {activeTab === 'io' && <IOPage activeRunId={activeRunId} />}
        {activeTab === 'correctness' && <CorrectnessPage activeRunId={activeRunId} />}
        {activeTab === 'synthesis' && <SynthesisPage activeRunId={activeRunId} onNavigate={setActiveTab} />}
        {activeTab === 'explorer' && <ExplorerPage activeRunId={activeRunId} onNavigate={setActiveTab} />}
      </main>

      {/* Academic Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 px-4 sm:px-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <div className="font-semibold text-slate-300 font-display">
              {HPC_PROJECT_METADATA.title}
            </div>
            <div className="text-[11px] text-slate-400">
              Domain: Optimization of Data Pipelines for AI/ML Workloads · Dataset: BigFlow-NIDS V2 (66.9M Flows)
            </div>
            <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[11.5px] text-slate-300 font-medium pt-0.5">
              <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
              <strong className="text-slate-200 font-semibold">Sanket Saurav</strong>
              <span className="text-slate-500 font-normal">·</span>
              <a
                href="https://github.com/sanketsaurav2411/FlowPulse_v2"
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2 decoration-indigo-400/60 hover:decoration-indigo-300 transition-colors cursor-pointer"
                title="View Core HPC Repository on GitHub"
              >
                FlowPulse_v2
              </a>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <span>
              Core Repo:{' '}
              <a
                href="https://github.com/sanketsaurav2411/FlowPulse_v2"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-300 hover:text-indigo-300 underline underline-offset-2 transition-colors"
              >
                FlowPulse_v2
              </a>
            </span>
            <span>·</span>
            <button
              onClick={() => setActiveTab('explorer')}
              className="text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Artifacts (151)
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Action Controls (Bottom-Right: Scroll-to-Top & Explorer) */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col items-center gap-2.5">
        {/* Scroll To Top Button (Up hat icon, shows only when scrolled down > 200px) */}
        {showScrollTop && (
          <div className="group relative">
            <button
              onClick={scrollToTop}
              className="floating-scroll-top-btn w-11 h-11 rounded-full flex items-center justify-center shadow-xl transition-all duration-200 cursor-pointer active:scale-90 border bg-slate-900/95 hover:bg-indigo-600 text-slate-300 hover:text-white border-slate-700/80 hover:border-indigo-500 shadow-slate-950/60"
              aria-label="Scroll to top of current page"
              title="Back to top"
            >
              <ChevronUp className="w-5 h-5 transition-transform duration-200 group-hover:-translate-y-0.5" />
            </button>
            <div className="pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-2.5 px-2.5 py-1 rounded-lg bg-slate-900/95 border border-slate-700 text-slate-200 text-xs font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg">
              Back to top
            </div>
          </div>
        )}

        {/* Explorer Button (Hidden on the Explorer page itself) */}
        {activeTab !== 'explorer' && (
          <div className="group relative">
            <button
              onClick={() => {
                setActiveTab('explorer');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="floating-explorer-btn w-11 h-11 rounded-full flex items-center justify-center shadow-xl transition-all duration-200 cursor-pointer active:scale-90 border bg-slate-900/95 hover:bg-indigo-600 text-indigo-400 hover:text-white border-slate-700/80 hover:border-indigo-500 shadow-slate-950/60"
              aria-label="Navigate to Artifact Explorer"
              title="Artifact Explorer (8 Notebooks & 151 Artifacts)"
            >
              <Compass className="w-5 h-5 transition-transform duration-300 group-hover:rotate-45" />
            </button>
            <div className="pointer-events-none absolute right-full top-1/2 -translate-y-1/2 mr-2.5 px-2.5 py-1 rounded-lg bg-slate-900/95 border border-slate-700 text-slate-200 text-xs font-mono whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-lg">
              Artifact Explorer
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
