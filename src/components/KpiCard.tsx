import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Info, BookOpen, Sigma, Calculator, Gauge, ExternalLink, HelpCircle } from 'lucide-react';
import { getMetricDetails, MetricDefinition } from '../data/metricKnowledgeBase';
import { FormulaDisplay } from './FormulaDisplay';
import { tooltipManager } from '../utils/tooltipManager';

interface KpiCardProps {
  title: string;
  value: string;
  subtext?: string;
  badge?: string;
  sourceFile?: string;
  trend?: string;
  status?: 'success' | 'warning' | 'neutral' | 'info';
  icon?: React.ReactNode;
  details?: Partial<MetricDefinition>;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtext,
  badge,
  sourceFile,
  trend,
  status = 'neutral',
  icon,
  details
}) => {
  const uniqueId = React.useId();
  const [showTooltip, setShowTooltip] = useState(false);
  const infoBtnRef = useRef<HTMLButtonElement>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number; placeAbove: boolean }>({
    top: 0,
    left: 0,
    placeAbove: false
  });

  const statusColors = {
    success: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/40',
    warning: 'text-amber-400 bg-amber-950/40 border-amber-800/40',
    info: 'text-indigo-400 bg-indigo-950/40 border-indigo-800/40',
    neutral: 'text-slate-300 bg-slate-950/60 border-slate-800'
  };

  const metricInfo = {
    ...getMetricDetails(title, subtext, value),
    ...details
  };

  const calculatePosition = () => {
    if (!infoBtnRef.current) return;
    const rect = infoBtnRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    
    const tooltipHeight = 380;
    const tooltipWidth = Math.min(360, viewportWidth - 32);
    
    const spaceBelow = viewportHeight - rect.bottom;
    const placeAbove = spaceBelow < tooltipHeight && rect.top > tooltipHeight;

    let left = rect.right - tooltipWidth + 10;
    if (left < 16) left = 16;
    if (left + tooltipWidth > viewportWidth - 16) {
      left = Math.max(16, viewportWidth - tooltipWidth - 16);
    }

    setTooltipPos({
      top: placeAbove ? rect.top - 8 : rect.bottom + 8,
      left: Math.max(16, left),
      placeAbove
    });
  };

  // Subscribe to singleton tooltip manager
  useEffect(() => {
    const unsubscribe = tooltipManager.subscribe(activeId => {
      const shouldBeOpen = activeId === uniqueId;
      setShowTooltip(shouldBeOpen);
      if (shouldBeOpen) {
        calculatePosition();
      }
    });
    return () => {
      unsubscribe();
    };
  }, [uniqueId]);

  // Recalculate position on scroll so the tooltip scrolls seamlessly with the page
  useEffect(() => {
    if (!showTooltip) return;
    const onScrollOrResize = () => {
      calculatePosition();
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [showTooltip]);

  const handleMouseEnter = () => {
    calculatePosition();
    tooltipManager.open(uniqueId);
  };

  const handleMouseLeave = () => {
    tooltipManager.close(uniqueId, 500); // 500ms delay to allow cursor travel to popover
  };

  const handleTooltipMouseEnter = () => {
    tooltipManager.cancelClose(uniqueId);
  };

  const handleTooltipMouseLeave = () => {
    tooltipManager.close(uniqueId, 500);
  };

  // Dynamic font sizing: shortened by 1pt across all cards, with auto-scaling to prevent line breaks
  const getDynamicValueClass = (val: string) => {
    const len = val.length;
    if (len <= 8) {
      return 'text-xl sm:text-[22px]'; // shortened 1pt from 26px baseline
    } else if (len <= 12) {
      return 'text-lg sm:text-xl';
    } else if (len <= 16) {
      return 'text-base sm:text-lg';
    } else {
      return 'text-sm sm:text-base';
    }
  };

  return (
    <div className={`p-4 sm:p-5 rounded-xl border transition-all duration-150 hover:border-slate-700 relative ${statusColors[status]}`}>
      {/* Top Header Row with Title and Top-Right Icons */}
      <div className="flex items-center justify-between text-[13px] text-slate-400">
        <span className="font-semibold text-slate-200 truncate max-w-[75%]">{title}</span>

        <div className="flex items-center gap-1.5 shrink-0">
          {icon && <span className="opacity-80">{icon}</span>}

          {/* Top-Right Information Icon Trigger with 500ms tolerant hover */}
          <button
            ref={infoBtnRef}
            type="button"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onClick={() => {
              if (showTooltip) {
                setShowTooltip(false);
              } else {
                handleMouseEnter();
              }
            }}
            onFocus={handleMouseEnter}
            onBlur={handleMouseLeave}
            aria-label={`Detailed metric explanation for ${title}`}
            className="p-1.5 rounded-md text-slate-400 hover:text-indigo-300 hover:bg-slate-800/80 transition-colors cursor-help focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            <Info className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main KPI Value: Single line guaranteed with dynamic scaling, shortened baseline, and whitespace-nowrap */}
      <div className="mt-2.5 flex items-baseline justify-between gap-2 min-w-0 overflow-hidden">
        <div 
          className={`${getDynamicValueClass(value)} font-bold font-mono tracking-tight text-white tabular-nums whitespace-nowrap shrink-0`}
          style={{ whiteSpace: 'nowrap' }}
          title={value}
        >
          {value}
        </div>
        {badge && (
          <span 
            className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-200 border border-slate-700/60 whitespace-nowrap shrink-0 max-w-[48%] truncate text-right"
            title={badge}
          >
            {badge}
          </span>
        )}
      </div>

      {/* Subtext and source metadata */}
      {(subtext || sourceFile) && (
        <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
          <span className="truncate max-w-[190px] text-slate-300">{subtext}</span>
          {sourceFile && (
            <span
              className="text-slate-500 hover:text-slate-300 font-mono text-[11px] truncate max-w-[140px]"
              title={`Source artifact: ${sourceFile}`}
            >
              {sourceFile.split('/').pop()}
            </span>
          )}
        </div>
      )}

      {/* Accessible Metric Tooltip Popover Portaled to body */}
      {showTooltip && typeof document !== 'undefined' && createPortal(
        <div
          style={{
            position: 'fixed',
            top: `${tooltipPos.top}px`,
            left: `${tooltipPos.left}px`,
            transform: tooltipPos.placeAbove ? 'translateY(-100%)' : 'none',
            zIndex: 99999
          }}
          onMouseEnter={handleTooltipMouseEnter}
          onMouseLeave={handleTooltipMouseLeave}
          className="w-[360px] max-w-[92vw] p-4 bg-slate-950/98 backdrop-blur-xl border border-indigo-500/50 rounded-xl shadow-2xl text-left select-text animate-fadeIn pointer-events-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300 font-display">
              <Info className="w-4 h-4 text-indigo-400 shrink-0" />
              <span className="truncate max-w-[240px]">{metricInfo.title}</span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-800/60 text-indigo-300">
              HPC Metric
            </span>
          </div>

          <div className="mt-3 space-y-3 text-xs max-h-[380px] overflow-y-auto pr-1">
            {/* 1. Meaning */}
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Meaning:
              </div>
              <p className="text-slate-200 leading-relaxed text-[12px]">
                {metricInfo.meaning}
              </p>
            </div>

            {/* 2. Theoretical Background */}
            <div className="p-2.5 bg-slate-900/90 rounded-lg border border-slate-800/80">
              <div className="text-[10.5px] font-semibold uppercase tracking-wider text-indigo-300 mb-1 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                <span>Theoretical Background:</span>
              </div>
              <p className="text-slate-300 text-[11.5px] leading-relaxed">
                {metricInfo.theory}
              </p>
            </div>

            {/* 3. Mathematical Formula Rendered as Equation */}
            {metricInfo.formula && (
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-emerald-400 mb-1 flex items-center gap-1.5">
                  <Sigma className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Formula & Equation:</span>
                </div>
                <FormulaDisplay formula={metricInfo.formula} />
              </div>
            )}

            {/* 4. Calculation Methodology */}
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-slate-400" />
                <span>Calculation Methodology:</span>
              </div>
              <p className="text-slate-300 text-[11.5px] leading-relaxed">
                {metricInfo.methodology}
              </p>
            </div>

            {/* 5. Interpretation */}
            <div className="p-2.5 bg-indigo-950/30 rounded-lg border border-indigo-900/40">
              <div className="text-[10.5px] font-semibold uppercase tracking-wider text-indigo-300 mb-1 flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-indigo-400" />
                <span>Interpretation:</span>
              </div>
              <p className="text-slate-200 text-[11.5px] leading-relaxed">
                {metricInfo.interpretation}
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-3 pt-2.5 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono flex items-center justify-between">
            <span>High Performance Computing</span>
            {metricInfo.sourceContext && (
              <span className="text-indigo-400 truncate max-w-[200px]" title={metricInfo.sourceContext}>
                {metricInfo.sourceContext}
              </span>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};
