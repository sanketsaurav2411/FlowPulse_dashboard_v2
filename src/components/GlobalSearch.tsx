import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Search, X, BookOpen, Layers, Activity, FileText, ArrowRight, CornerDownLeft, Database, Cpu, Zap, GitBranch, HardDrive, ShieldCheck } from 'lucide-react';
import { NAV_ITEMS } from './Navbar';
import { METRIC_KNOWLEDGE_BASE } from '../data/metricKnowledgeBase';
import { TECH_TERMS_DICTIONARY } from '../data/techTermsData';

interface SearchResultItem {
  id: string;
  type: 'page' | 'metric' | 'term';
  title: string;
  subtitle: string;
  targetPage: string;
  badge?: string;
  extraInfo?: string;
  category?: string;
}

interface GlobalSearchProps {
  onNavigate: (pageId: string) => void;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // Close search modal when clicking outside
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  // Keyboard shortcut listener: Cmd+K / Ctrl+K or '/'
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      } else if (e.key === '/' && !isOpen && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setIsOpen(true);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Build searchable corpus
  const allItems: SearchResultItem[] = [
    // 1. Pages
    ...NAV_ITEMS.map(item => {
      const descriptions: Record<string, string> = {
        project: 'Selected Domain 5, Problem Statement, Objectives, Dataset & Capstone Form Abstract',
        overview: 'Key Performance Indicators, Pipeline Diagram, 91.4% Ingestion Wall & Amdahl Paradox',
        dataset: 'BigFlow-NIDS V2 (66.9M flows), SHA-256 Checksum, Attack Distribution & Dual Schemas',
        environment: '8 Logical CPUs, Haswell x86_64 Architecture, 51GB RAM, Toolchain & OpenMP Smoke Test',
        baseline: 'Full 66.9M Dataset Streaming Baseline: CSV (784s) vs Parquet (124s) Repeated Trials',
        profiling: '7-Stage Runtime Decomposition: CSV 91.4% Text Parsing vs Parquet 78.7% Compute Dominance',
        vectorisation: 'Pandas Reference vs NumPy SIMD vs Numba JIT (7.68x, 2.09M rows/s) & 416 Correctness Tests',
        parallel: 'OpenMP Shared-Memory Scaling (1, 2, 4, 8 Cores), 3.77x Kernel Acceleration & Amdahl Simulator',
        io: 'Columnar Projection: 2-Col Parquet Read in 2.96s (22.58M rows/s) vs 55-Col & CSV Scanning',
        correctness: '100% Pass Rate: 416 IEEE 754 Floating-Point Tolerance Gates (drift <= 1e-5)',
        synthesis: 'Consolidated Findings, Optimization Hierarchy (I/O > Encoding > Compute > Threading)',
        explorer: 'Direct Inspection of 151 Exported JSON Benchmarks, CSV Tables, C Code & Notebooks'
      };

      return {
        id: `page-${item.id}`,
        type: 'page' as const,
        title: `${item.number}. ${item.label}`,
        subtitle: descriptions[item.id] || `Navigate to ${item.label} page`,
        targetPage: item.id,
        badge: 'Page'
      };
    }),

    // 2. Metrics
    ...Object.entries(METRIC_KNOWLEDGE_BASE).map(([key, def]) => {
      // Map metric to relevant page
      let target = 'overview';
      if (key.includes('baseline') || key.includes('median')) target = 'baseline';
      else if (key.includes('profiling') || key.includes('fraction') || key.includes('stage')) target = 'profiling';
      else if (key.includes('vector') || key.includes('numba')) target = 'vectorisation';
      else if (key.includes('openmp') || key.includes('thread') || key.includes('parallel')) target = 'parallel';
      else if (key.includes('i/o') || key.includes('projection') || key.includes('column') || key.includes('storage')) target = 'io';
      else if (key.includes('tolerance') || key.includes('test') || key.includes('gate')) target = 'correctness';
      else if (key.includes('record') || key.includes('dataset')) target = 'dataset';
      else if (key.includes('cpu') || key.includes('memory')) target = 'environment';

      return {
        id: `metric-${key}`,
        type: 'metric' as const,
        title: def.title,
        subtitle: def.meaning,
        targetPage: target,
        badge: 'HPC Metric',
        extraInfo: def.formula
      };
    }),

    // 3. Technical Terms
    ...Object.entries(TECH_TERMS_DICTIONARY).map(([key, term]) => {
      let target = 'synthesis';
      if (term.category === 'Parallel Computing') target = 'parallel';
      else if (term.category === 'Compiler & Vectorisation') target = 'vectorisation';
      else if (term.category === 'I/O & Storage') target = 'io';
      else if (term.category === 'Profiling & Measurement') target = 'profiling';
      else if (term.category === 'Architecture & Memory') target = 'environment';
      else if (key.includes('amdahl')) target = 'parallel';

      return {
        id: `term-${key}`,
        type: 'term' as const,
        title: term.term,
        subtitle: term.shortDef,
        targetPage: target,
        badge: term.category,
        extraInfo: term.capstoneRole
      };
    })
  ];

  // Filter items
  const cleanQuery = query.trim().toLowerCase();
  const filtered = cleanQuery === ''
    ? allItems.slice(0, 10) // Show top pages and headline metrics by default
    : allItems.filter(item => {
        return (
          item.title.toLowerCase().includes(cleanQuery) ||
          item.subtitle.toLowerCase().includes(cleanQuery) ||
          (item.extraInfo && item.extraInfo.toLowerCase().includes(cleanQuery)) ||
          item.targetPage.toLowerCase().includes(cleanQuery)
        );
      }).slice(0, 25);

  const handleSelect = (item: SearchResultItem) => {
    onNavigate(item.targetPage);
    setIsOpen(false);
  };

  const handleKeyDownList = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev < filtered.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      handleSelect(filtered[selectedIndex]);
    }
  };

  return (
    <>
      {/* Trigger Button in Navbar (Pill-shaped, responsive width) */}
      <button
        onClick={() => setIsOpen(true)}
        type="button"
        className="flex items-center justify-center sm:justify-between gap-2 p-2 sm:px-3.5 sm:py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs text-slate-400 hover:text-slate-200 transition-all cursor-pointer shadow-sm group w-9 h-9 sm:w-36 md:w-48 lg:w-56 shrink-0"
        title="Search pages, technical terms & metrics (⌘K)"
        aria-label="Search dashboard"
      >
        <div className="flex items-center gap-2 truncate">
          <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-400 transition-colors shrink-0" />
          <span className="hidden sm:inline text-slate-400 group-hover:text-slate-300 truncate">Search...</span>
        </div>
        <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-slate-950 rounded-full border border-slate-800">
          ⌘K
        </kbd>
      </button>

      {/* Modal Dialog Backdrop (Portaled to document.body: zero background, no black section anywhere, closes on outside click) */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div 
          className="fixed inset-0 z-[100] flex items-start justify-center pt-16 sm:pt-24 px-3 sm:px-4 bg-transparent animate-fadeIn"
          onClick={() => setIsOpen(false)}
        >
          <div
            ref={modalRef}
            className="w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] sm:max-h-[80vh] text-left"
            onClick={e => e.stopPropagation()}
          >
            {/* Search Input Bar */}
            <div className="flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-3 sm:py-3.5 border-b border-slate-800 bg-slate-950/60">
              <Search className="w-4 h-4 text-indigo-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={e => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleKeyDownList}
                placeholder="Search 12 pages, metrics, or concepts..."
                className="flex-1 bg-transparent border-0 outline-none text-base sm:text-sm text-slate-100 placeholder:text-slate-500"
              />
              {query && (
                <button
                  onClick={() => setQuery('')}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-200"
                  aria-label="Clear query"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="px-2.5 py-1 rounded-full text-[11px] font-mono text-slate-400 hover:text-slate-200 bg-slate-800 border border-slate-700"
              >
                ESC
              </button>
            </div>

            {/* Results List */}
            <div
              ref={listRef}
              className="flex-1 overflow-y-auto p-2 divide-y divide-slate-800/40"
            >
              {filtered.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400">
                  <BookOpen className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <p className="font-medium text-slate-300">No matching pages, metrics, or technical terms found</p>
                  <p className="text-slate-500 mt-1">Try searching for "Amdahl", "SIMD", "Throughput", "Parquet", or "OpenMP".</p>
                </div>
              ) : (
                filtered.map((item, index) => {
                  const isSelected = index === selectedIndex;

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`p-3 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-indigo-600/15 border border-indigo-500/40 text-white'
                          : 'hover:bg-slate-800/60 text-slate-300 border border-transparent'
                      }`}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        {/* Icon based on type */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          item.type === 'page'
                            ? 'bg-indigo-950 text-indigo-400 border border-indigo-800/60'
                            : item.type === 'metric'
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/60'
                            : 'bg-amber-950 text-amber-400 border border-amber-800/60'
                        }`}>
                          {item.type === 'page' && <Layers className="w-4 h-4" />}
                          {item.type === 'metric' && <Activity className="w-4 h-4" />}
                          {item.type === 'term' && <BookOpen className="w-4 h-4" />}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs text-slate-100 truncate">
                              {item.title}
                            </span>
                            {item.badge && (
                              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-400">
                                {item.badge}
                              </span>
                            )}
                          </div>

                          <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5 leading-tight">
                            {item.subtitle}
                          </p>

                          {item.extraInfo && (
                            <p className="text-[10px] font-mono text-emerald-400/90 truncate mt-1">
                              {item.extraInfo}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-mono text-indigo-400 bg-indigo-950/60 px-2.5 py-0.5 rounded-full border border-indigo-900/60 hidden sm:inline">
                          Go to {item.targetPage}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Navigation Hints */}
            <div className="px-4 py-2.5 bg-slate-950/80 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between font-mono">
              <div className="flex items-center gap-3">
                <span><kbd className="text-slate-400">↑↓</kbd> Navigate</span>
                <span><kbd className="text-slate-400">↵</kbd> Select</span>
                <span><kbd className="text-slate-400">ESC</kbd> Close</span>
              </div>
              <span className="text-indigo-400 font-sans font-medium text-xs">
                BigFlow-NIDS HPC Explorer
              </span>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};
