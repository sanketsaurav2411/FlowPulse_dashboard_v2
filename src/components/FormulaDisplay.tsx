import React from 'react';
import katex from 'katex';

interface FormulaDisplayProps {
  formula: string;
  className?: string;
}

export const FormulaDisplay: React.FC<FormulaDisplayProps> = ({ formula, className = '' }) => {
  // Renders mathematical formulas and LaTeX equations with KaTeX and graceful fallback.
  // Guarantees left-aligned default scroll position so initial symbols are never clipped.
  // Never outputs red error text.

  const isInline = className.includes('inline');

  const renderFormulaContent = (raw: string) => {
    if (!raw) return null;

    // Clean formula string for KaTeX
    let latex = raw.trim();

    // If formula contains code comments or code symbols, sanitize or translate
    if (latex === 'S(N) = 1 / ((1 - p) + (p / N))' || latex.includes('S_amdahl(N) = 1 / ((1 - p) + p / N)')) {
      latex = 'S(N) = \\frac{1}{(1 - p) + \\frac{p}{N}}';
    } else if (latex === 'E(N) = S(N) / N' || latex.includes('Efficiency = Speedup / Threads')) {
      latex = 'E(N) = \\frac{S(N)}{N} \\times 100\\%';
    } else if (latex.includes('Throughput = Total Flows / Elapsed Time')) {
      latex = '\\text{Throughput} = \\frac{\\text{Total Flows (} N \\text{)}}{\\Delta t_{\\text{wall}}} \\quad [\\text{flows/s}]';
    } else if (latex.includes('Speedup = T_baseline / T_optimized')) {
      latex = '\\text{Speedup} = \\frac{T_{\\text{baseline}}}{T_{\\text{optimised}}}';
    }

    // Sanitize any stray unescaped underscores inside /proc/self/status or text
    latex = latex.replace(/\/proc\/self\/status/g, '\\text{/proc/self/status}');

    try {
      // Attempt KaTeX rendering with throwOnError: true so it never returns red error spans
      const html = katex.renderToString(latex, {
        displayMode: !isInline,
        throwOnError: true,
        output: 'htmlAndMathml',
        trust: true
      });

      // Defensive check: ensure no red error classes slipped through
      if (html.includes('katex-error') || html.includes('color:#cc0000')) {
        throw new Error('KaTeX error span detected');
      }

      return (
        <div 
          className="katex-container text-emerald-300 font-sans text-xs sm:text-sm tracking-wide select-text py-0.5 text-left inline-block"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    } catch {
      // Clean, emerald-styled fallback if KaTeX parsing fails
      const fallbackFormatted = raw
        .replace(/\\text\{([^}]+)\}/g, '$1')
        .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1) / ($2)')
        .replace(/\\times/g, '×')
        .replace(/\\approx/g, '≈')
        .replace(/\\le/g, '≤')
        .replace(/\\ge/g, '≥')
        .replace(/\\Delta/g, 'Δ')
        .replace(/\\alpha/g, 'α')
        .replace(/\\epsilon/g, 'ε')
        .replace(/\\ll/g, '≪')
        .replace(/\\quad/g, '   ')
        .replace(/\\dots/g, '...')
        .replace(/\\_/g, '_')
        .replace(/\^([0-9\-]+)/g, '<sup class="text-[9px] font-bold text-indigo-300">$1</sup>')
        .replace(/_([a-zA-Z0-9]+)/g, '<sub class="text-[9px] text-slate-400">$1</sub>');

      return (
        <span 
          className="font-mono text-xs text-emerald-300 select-text leading-relaxed whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: fallbackFormatted }} 
        />
      );
    }
  };

  if (isInline) {
    return (
      <span className={`inline-flex items-center text-emerald-300 font-sans text-xs ${className}`}>
        {renderFormulaContent(formula)}
      </span>
    );
  }

  return (
    <div className={`formula-container p-2.5 bg-slate-950/90 rounded-lg border border-slate-800/80 overflow-x-auto max-w-full text-left shadow-inner ${className}`}>
      <div className="w-max min-w-full flex items-center justify-start text-left pl-1 pr-3">
        {renderFormulaContent(formula)}
      </div>
    </div>
  );
};
