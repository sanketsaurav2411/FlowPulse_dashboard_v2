import React, { useState, useRef, useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen } from 'lucide-react';
import { getTechTerm, TechTermDefinition } from '../data/techTermsData';
import { FormulaDisplay } from './FormulaDisplay';
import { tooltipManager } from '../utils/tooltipManager';

interface TechTermProps {
  term: string;
  children?: React.ReactNode;
  className?: string;
  customDef?: Partial<TechTermDefinition>;
}

export const TechTerm: React.FC<TechTermProps> = ({
  term,
  children,
  className = '',
  customDef
}) => {
  const uniqueId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number; position: 'top' | 'bottom' }>({
    top: 0,
    left: 0,
    position: 'bottom'
  });

  const termData = getTechTerm(term) || {
    term: term,
    category: "Architecture & Memory",
    shortDef: `HPC engineering concept: ${term}`,
    lectureExplanation: `Theoretical and performance engineering concept used in large-scale computation and data pipelines.`,
    capstoneRole: `Applies directly to the benchmark pipeline processing 66.9M network flow records.`,
    lectureReference: `HPC Reference: Vectorisation, Parallelism & Storage`
  };

  const activeDef = { ...termData, ...customDef };

  const calculatePosition = () => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;
    
    const spaceBelow = viewportHeight - rect.bottom;
    const goesAbove = spaceBelow < 340 && rect.top > 340;

    let left = rect.left + rect.width / 2 - 170; // 340px width default
    if (left < 16) left = 16;
    if (left + 340 > viewportWidth - 16) {
      left = viewportWidth - 356;
    }

    setTooltipPos({
      top: goesAbove ? rect.top - 8 : rect.bottom + 8,
      left: left,
      position: goesAbove ? 'top' : 'bottom'
    });
  };

  // Subscribe to global singleton tooltip manager
  useEffect(() => {
    const unsubscribe = tooltipManager.subscribe(activeId => {
      const shouldBeOpen = activeId === uniqueId;
      setIsOpen(shouldBeOpen);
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
    if (!isOpen) return;
    const onScrollOrResize = () => {
      calculatePosition();
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [isOpen]);

  const handleMouseEnter = () => {
    calculatePosition();
    tooltipManager.open(uniqueId);
  };

  const handleMouseLeave = () => {
    tooltipManager.close(uniqueId, 500); // 500ms tolerant hover window
  };

  const handleTooltipMouseEnter = () => {
    tooltipManager.cancelClose(uniqueId);
  };

  const handleTooltipMouseLeave = () => {
    tooltipManager.close(uniqueId, 500);
  };

  return (
    <span
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleMouseEnter}
      onBlur={handleMouseLeave}
      className={`inline-flex items-center gap-0.5 border-b border-dotted border-indigo-400/80 text-indigo-300 hover:text-white hover:border-indigo-300 cursor-help transition-colors font-medium ${className}`}
      tabIndex={0}
      role="button"
      aria-haspopup="dialog"
    >
      <span>{children || term}</span>
      <span className="text-[10px] text-indigo-400 opacity-70">ℹ</span>

      {/* Floating Tooltip Portaled to document.body */}
      {isOpen && typeof document !== 'undefined' && createPortal(
        <div
          ref={tooltipRef}
          onMouseEnter={handleTooltipMouseEnter}
          onMouseLeave={handleTooltipMouseLeave}
          style={{
            position: 'fixed',
            top: `${tooltipPos.top}px`,
            left: `${tooltipPos.left}px`,
            transform: tooltipPos.position === 'top' ? 'translateY(-100%)' : 'none',
            zIndex: 99999
          }}
          className="w-[340px] max-w-[92vw] p-4 bg-slate-950/98 backdrop-blur-xl border border-indigo-500/50 rounded-xl shadow-2xl text-left pointer-events-auto animate-fadeIn select-text"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <span className="text-[10.5px] font-mono uppercase tracking-wider text-indigo-300 font-semibold px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-800/60">
              {activeDef.category}
            </span>
            <span className="text-[10px] font-mono text-slate-500">Technical Reference</span>
          </div>

          {/* Title & Short Def */}
          <div className="mt-2.5">
            <h4 className="text-sm font-bold text-white font-display flex items-center gap-1.5">
              <span>{activeDef.term}</span>
            </h4>
            <p className="text-[12px] font-medium text-slate-200 mt-1 leading-snug">
              {activeDef.shortDef}
            </p>
          </div>

          {/* Theoretical Explanation */}
          <div className="mt-3 p-2.5 bg-slate-900/90 rounded-lg border border-slate-800/80 text-[11.5px] text-slate-300 leading-relaxed max-h-56 overflow-y-auto">
            <div className="font-semibold text-slate-200 mb-1 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>Theoretical Context:</span>
            </div>
            {activeDef.lectureExplanation}
          </div>

          {/* Formula or Code Snippet if present */}
          {activeDef.formulaOrCode && (
            <div className="mt-2.5">
              {activeDef.displayKind === 'formula' || (!activeDef.displayKind && (activeDef.formulaOrCode.includes('\\') || activeDef.formulaOrCode.includes('S(N) ='))) ? (
                <FormulaDisplay formula={activeDef.formulaOrCode} />
              ) : (
                <div className="p-2.5 bg-slate-950/95 border border-slate-800 rounded-lg font-mono text-[11px] text-emerald-400 overflow-x-auto whitespace-pre leading-relaxed shadow-inner">
                  <code>{activeDef.formulaOrCode}</code>
                </div>
              )}
            </div>
          )}

          {/* Capstone Role */}
          <div className="mt-2.5 text-[11px] text-slate-400 leading-relaxed">
            <strong className="text-slate-200 font-semibold">Pipeline Role: </strong>
            {activeDef.capstoneRole}
          </div>

          {/* Footer Source */}
          <div className="mt-3 pt-2 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono flex items-center justify-between">
            <span>Reference:</span>
            <span className="text-slate-400 truncate max-w-[210px]">{activeDef.lectureReference}</span>
          </div>
        </div>,
        document.body
      )}
    </span>
  );
};
