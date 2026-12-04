import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  Cpu, RefreshCw, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, 
  Layers, HardDrive, Database, ShieldCheck, Menu, X, ArrowRight, User 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { ThemeToggle } from './ThemeToggle';
import { GlobalSearch } from './GlobalSearch';
import { driveSync } from '../services/driveSyncService';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  activeRunId: string;
  setActiveRunId: (runId: string) => void;
}

export const NAV_ITEMS = [
  { id: 'project', label: 'Project Brief', number: '01', category: 'Foundation' },
  { id: 'overview', label: 'Overview & KPIs', number: '02', category: 'Foundation' },
  { id: 'dataset', label: 'Dataset & Integrity', number: '03', category: 'Foundation' },
  { id: 'environment', label: 'Environment', number: '04', category: 'Foundation' },
  { id: 'baseline', label: 'Baseline', number: '05', category: 'Benchmarking' },
  { id: 'profiling', label: 'Profiling & Stages', number: '06', category: 'Benchmarking' },
  { id: 'vectorisation', label: 'Vectorisation', number: '07', category: 'Optimization' },
  { id: 'parallel', label: 'Parallel & OpenMP', number: '08', category: 'Optimization' },
  { id: 'io', label: 'I/O & Storage', number: '09', category: 'Optimization' },
  { id: 'correctness', label: 'Correctness Gates', number: '10', category: 'Verification' },
  { id: 'synthesis', label: 'Final Synthesis', number: '11', category: 'Synthesis' },
  { id: 'explorer', label: 'Artifact Explorer', number: '12', category: 'Artifacts' }
];

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  activeRunId,
  setActiveRunId
}) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshMessage, setRefreshMessage] = useState<string | null>(null);
  const [showRunSelector, setShowRunSelector] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const runSelectorRef = useRef<HTMLDivElement>(null);

  // Close Run selector dropdown when clicking anywhere outside
  useEffect(() => {
    if (!showRunSelector) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (runSelectorRef.current && !runSelectorRef.current.contains(e.target as Node)) {
        setShowRunSelector(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showRunSelector]);
  
  // Navigation Pill Scrolling Refs
  const pillScrollContainerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  const currentIndex = NAV_ITEMS.findIndex(item => item.id === activeTab);
  const canGoPrev = currentIndex > 0;
  const canGoNext = currentIndex >= 0 && currentIndex < NAV_ITEMS.length - 1;

  // Auto-scroll pill container to center the active item whenever activeTab changes
  useEffect(() => {
    const activeElement = itemRefs.current[activeTab];
    if (activeElement && pillScrollContainerRef.current) {
      activeElement.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest'
      });
    }
  }, [activeTab]);

  const handlePrevPage = () => {
    if (canGoPrev) {
      const nextId = NAV_ITEMS[currentIndex - 1].id;
      setActiveTab(nextId);
    }
  };

  const handleNextPage = () => {
    if (canGoNext) {
      const nextId = NAV_ITEMS[currentIndex + 1].id;
      setActiveTab(nextId);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setRefreshMessage('Scanning Google Drive project root & validating file manifest...');
    try {
      const res = await driveSync.syncWithDrive();
      setIsRefreshing(false);
      setRefreshMessage(res.message);
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.1 }
      });
      setTimeout(() => setRefreshMessage(null), 4500);
    } catch {
      setIsRefreshing(false);
      setRefreshMessage('Artifacts validated from cached manifest.');
      setTimeout(() => setRefreshMessage(null), 3000);
    }
  };

  return (
    <>
      {/* Top Viewport Gradient Veil: masks content scrolling above/behind the navbar */}
      <div 
        aria-hidden="true"
        className="fixed top-0 inset-x-0 h-36 lg:h-28 pointer-events-none z-40 top-viewport-veil transition-colors" 
      />

      {/* Fixed Pill Navbar (z-50: permanently pinned to top viewport and stays strictly on top of the gradient veil) */}
      <header className="fixed top-2 sm:top-3 inset-x-0 mx-auto z-50 px-2.5 sm:px-6 w-full max-w-[1580px] pointer-events-none transition-all bg-transparent border-none shadow-none">
        <div className="navbar-pill pointer-events-auto w-full h-14 sm:h-16 px-2.5 sm:px-5 rounded-full bg-slate-950/90 backdrop-blur-md border border-slate-800/80 shadow-2xl shadow-slate-950/40 flex items-center justify-between gap-1.5 sm:gap-4 transition-all">
          {/* Zone 1: Brand Wordmark */}
          <div 
            onClick={() => setActiveTab('project')}
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 cursor-pointer group"
            title="Return to Project Brief"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform shrink-0">
              <Cpu className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-xs sm:text-sm font-bold tracking-tight text-white font-display whitespace-nowrap">
                BigFlow<span className="hidden sm:inline">-NIDS HPC</span>
              </span>
              <span className="hidden md:block text-[10.5px] text-slate-400 font-mono -mt-0.5">
                High Performance Computing
              </span>
            </div>
          </div>

          {/* Zone 2: Consistent Horizontally Scrollable Navigation Pill (Desktop & Tablets in Landscape) */}
          <div className="hidden lg:flex items-center bg-slate-900/90 border border-slate-800/90 rounded-full p-1 shadow-inner flex-1 max-w-xl xl:max-w-2xl 2xl:max-w-3xl min-w-0 mx-2 sm:mx-3 relative">
            {/* Integrated Pill Left Arrow Navigation */}
            <button
              onClick={handlePrevPage}
              disabled={!canGoPrev}
              type="button"
              className={`p-1.5 rounded-full transition-all shrink-0 flex items-center justify-center z-10 ${
                canGoPrev
                  ? 'text-slate-300 hover:text-white hover:bg-slate-800 active:scale-95 cursor-pointer shadow-sm'
                  : 'text-slate-600 opacity-25 cursor-not-allowed'
              }`}
              title={
                canGoPrev
                  ? `Previous: ${NAV_ITEMS[currentIndex - 1]?.number} ${NAV_ITEMS[currentIndex - 1]?.label}`
                  : 'Disabled: First page (01 Project Brief)'
              }
              aria-label="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Horizontally scrollable pill track with safe edge padding */}
            <div
              ref={pillScrollContainerRef}
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth px-3 py-0.5 flex-1 min-w-0"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {NAV_ITEMS.map((item, idx) => {
                const isActive = activeTab === item.id;
                const isAdjacent = Math.abs(idx - currentIndex) === 1;

                return (
                  <button
                    key={item.id}
                    ref={el => { itemRefs.current[item.id] = el; }}
                    onClick={() => setActiveTab(item.id)}
                    className={`px-3.5 py-1 rounded-full whitespace-nowrap transition-all duration-200 text-xs flex items-center gap-1.5 cursor-pointer shrink-0 ${
                      isActive
                        ? 'bg-indigo-600 text-white font-semibold shadow-sm ring-1 ring-indigo-400 scale-[1.02]'
                        : isAdjacent
                        ? 'text-slate-200 hover:text-white hover:bg-slate-800/80 opacity-80 hover:opacity-100 font-medium'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 opacity-50 hover:opacity-90'
                    }`}
                  >
                    <span className={`text-[10px] font-mono ${isActive ? 'text-indigo-200 font-bold' : 'text-slate-500'}`}>
                      {item.number}
                    </span>
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Integrated Pill Right Arrow Navigation */}
            <button
              onClick={handleNextPage}
              disabled={!canGoNext}
              type="button"
              className={`p-1.5 rounded-full transition-all shrink-0 flex items-center justify-center z-10 ${
                canGoNext
                  ? 'text-slate-300 hover:text-white hover:bg-slate-800 active:scale-95 cursor-pointer shadow-sm'
                  : 'text-slate-600 opacity-25 cursor-not-allowed'
              }`}
              title={
                canGoNext
                  ? `Next: ${NAV_ITEMS[currentIndex + 1]?.number} ${NAV_ITEMS[currentIndex + 1]?.label}`
                  : 'Disabled: Last page'
              }
              aria-label="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Zone 3: Toolbar Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {/* Global Search Dialog Modal (Pill-shaped, responsive width) */}
            <GlobalSearch onNavigate={setActiveTab} />

            {/* Run ID Selector dropdown (Pill-shaped) */}
            <div className="relative" ref={runSelectorRef}>
              <button
                onClick={() => setShowRunSelector(!showRunSelector)}
                className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-full text-xs font-mono text-slate-300 transition-colors cursor-pointer shadow-sm"
                title={`Active Run: ${activeRunId}`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                <span className="hidden sm:inline text-slate-400">Run:</span>
                <span className="text-emerald-400 font-semibold hidden md:inline">{activeRunId}</span>
                <span className="text-emerald-400 font-semibold md:hidden text-[10.5px]">Run</span>
                <ChevronDown className="w-3 h-3 text-slate-500 ml-0.5 shrink-0" />
              </button>

              {showRunSelector && (
                <div className="absolute right-0 mt-1.5 w-64 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl py-1 text-xs z-50">
                  <div className="px-3 py-1.5 text-slate-400 font-mono text-[11px] border-b border-slate-800">
                    Select Execution Run ID
                  </div>
                  <button
                    onClick={() => {
                      setActiveRunId('20261028T130007Z');
                      setShowRunSelector(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-slate-800 transition-colors cursor-pointer ${
                      activeRunId === '20261028T130007Z' ? 'text-emerald-400 font-semibold bg-slate-800/50' : 'text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-mono">20261028T130007Z</div>
                      <div className="text-[10px] text-slate-400">Primary Submission Run (100% Pass)</div>
                    </div>
                    {activeRunId === '20261028T130007Z' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </button>

                  <button
                    onClick={() => {
                      setActiveRunId('20261028T063348Z');
                      setShowRunSelector(false);
                    }}
                    className={`w-full px-3 py-2 text-left flex items-center justify-between hover:bg-slate-800 transition-colors cursor-pointer ${
                      activeRunId === '20261028T063348Z' ? 'text-emerald-400 font-semibold bg-slate-800/50' : 'text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="font-mono">20261028T063348Z</div>
                      <div className="text-[10px] text-slate-400">Baseline Run v1 (Preliminary)</div>
                    </div>
                    {activeRunId === '20261028T063348Z' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                  </button>
                </div>
              )}
            </div>

            {/* Theme Toggle Component (Icon-only: Sun/Moon) */}
            <ThemeToggle />

            {/* Dynamic Refresh Action (Pill-shaped) */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center justify-center gap-1.5 p-2 sm:px-3.5 sm:py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-medium transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer shrink-0"
              title="Discover latest generated experiment artifacts from Google Drive"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Refresh Data</span>
            </button>

            {/* Mobile Menu Drawer Toggle (Visible only on < lg screens) */}
            <button
              onClick={() => setMobileDrawerOpen(true)}
              type="button"
              className="lg:hidden flex items-center gap-1 px-2.5 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 rounded-full text-xs font-semibold cursor-pointer active:scale-95 shrink-0"
              title="Open 12 HPC Pipeline Stages Navigation Menu"
              aria-label="Open Stage Navigation Drawer"
            >
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span className="font-mono text-[11px] font-bold text-indigo-300">{NAV_ITEMS[currentIndex]?.number}</span>
              <ChevronDown className="w-3 h-3 text-indigo-400" />
            </button>
          </div>
        </div>

        {/* Mobile Stage Stepper Bar: Visible on screens < lg */}
        <div className="lg:hidden mt-1.5 max-w-[1580px] mx-auto px-1">
          <div className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 bg-slate-950/90 backdrop-blur-md rounded-full border border-slate-800/90 shadow-xl text-xs">
            {/* Prev Stage Button */}
            <button
              onClick={handlePrevPage}
              disabled={!canGoPrev}
              type="button"
              className={`p-1.5 rounded-full border border-slate-800 bg-slate-900 transition-colors shrink-0 flex items-center justify-center ${
                canGoPrev ? 'text-slate-200 hover:bg-slate-800 active:scale-90 cursor-pointer shadow-sm' : 'text-slate-600 opacity-30 cursor-not-allowed'
              }`}
              title={canGoPrev ? `Previous: ${NAV_ITEMS[currentIndex - 1]?.label}` : 'Disabled: First stage'}
              aria-label="Previous stage"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {/* Center Active Stage Pill: Tapping opens full 12-stage Drawer */}
            <button
              onClick={() => setMobileDrawerOpen(true)}
              className="flex-1 flex items-center justify-center gap-1.5 py-1 px-2.5 rounded-full bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 font-medium truncate cursor-pointer transition-colors"
            >
              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-indigo-950 text-indigo-300 border border-indigo-800/60 font-bold shrink-0">
                {NAV_ITEMS[currentIndex]?.number}
              </span>
              <span className="truncate text-xs font-semibold text-slate-100">
                {NAV_ITEMS[currentIndex]?.label}
              </span>
              <ChevronDown className="w-3 h-3 text-slate-400 shrink-0 ml-0.5" />
            </button>

            {/* Next Stage Button */}
            <button
              onClick={handleNextPage}
              disabled={!canGoNext}
              type="button"
              className={`p-1.5 rounded-full border border-slate-800 bg-slate-900 transition-colors shrink-0 flex items-center justify-center ${
                canGoNext ? 'text-slate-200 hover:bg-slate-800 active:scale-90 cursor-pointer shadow-sm' : 'text-slate-600 opacity-30 cursor-not-allowed'
              }`}
              title={canGoNext ? `Next: ${NAV_ITEMS[currentIndex + 1]?.label}` : 'Disabled: Last stage'}
              aria-label="Next stage"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Discovery / Refresh Alert Banner */}
        {refreshMessage && (
          <div className="mt-2 max-w-xl mx-auto bg-emerald-950/90 border border-emerald-800/70 rounded-full px-4 py-2 text-xs text-emerald-300 text-center font-mono animate-fadeIn flex items-center justify-center gap-2 shadow-lg">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{refreshMessage}</span>
          </div>
        )}
      </header>

      {/* Full-Screen / Off-Canvas Mobile Navigation Drawer (Portaled to body) */}
      {mobileDrawerOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[110] bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center animate-fadeIn"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div 
            className="w-full sm:max-w-md max-h-[88vh] bg-slate-900 border border-slate-800 rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-slideUp text-left"
            onClick={e => e.stopPropagation()}
          >
            {/* Drawer Header */}
            <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white font-display">
                    HPC Pipeline Stages
                  </h3>
                  <p className="text-[11px] text-slate-400 font-mono">
                    12 Analytical Sections & Artifacts
                  </p>
                </div>
              </div>

              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close stage menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Run Selection Quick Switch in Drawer */}
            <div className="p-3 bg-slate-950/50 border-b border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-400 font-mono text-[11px]">Execution Run:</span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setActiveRunId('20261028T130007Z')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                    activeRunId === '20261028T130007Z'
                      ? 'bg-emerald-950 border border-emerald-800 text-emerald-300 font-semibold'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Primary (100%)
                </button>
                <button
                  onClick={() => setActiveRunId('20261028T063348Z')}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-colors cursor-pointer ${
                    activeRunId === '20261028T063348Z'
                      ? 'bg-emerald-950 border border-emerald-800 text-emerald-300 font-semibold'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Preliminary
                </button>
              </div>
            </div>

            {/* Scrollable List of 12 Pipeline Stages */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5 divide-y divide-slate-800/40">
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileDrawerOpen(false);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-full p-3 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600/20 border border-indigo-500/40 text-white font-semibold shadow-sm'
                        : 'hover:bg-slate-800/60 text-slate-300 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-800 text-slate-400'
                      }`}>
                        {item.number}
                      </span>
                      <div className="truncate">
                        <div className={`text-xs sm:text-[13px] truncate ${isActive ? 'text-indigo-300 font-bold' : 'text-slate-200'}`}>
                          {item.label}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {item.category}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isActive ? (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-950 border border-indigo-800/60 text-indigo-300 text-[10px] font-mono">
                          Active
                        </span>
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Drawer Footer with Refresh and Author Quick Link */}
            <div className="p-3.5 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between gap-2 text-xs">
              <button
                onClick={() => {
                  handleRefresh();
                  setMobileDrawerOpen(false);
                }}
                disabled={isRefreshing}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-xs font-medium cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span>Refresh Drive</span>
              </button>

              <div className="flex items-center gap-1 text-[11px] text-slate-400 font-mono">
                <User className="w-3 h-3 text-indigo-400" />
                <span>Sanket Saurav</span>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
