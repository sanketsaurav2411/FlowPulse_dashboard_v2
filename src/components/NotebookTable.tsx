import React from 'react';
import { Table, CheckCircle2, XCircle } from 'lucide-react';

interface NotebookTableProps {
  headers: string[];
  rows: string[][];
  title?: string;
  className?: string;
}

export const NotebookTable: React.FC<NotebookTableProps> = ({
  headers,
  rows,
  title,
  className = ''
}) => {
  // Format cell value intelligently: detect booleans, floats, numbers
  const renderCell = (val: string, colIdx: number) => {
    const trimmed = val.trim();

    if (trimmed === 'True' || trimmed === 'true') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-mono font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60">
          <CheckCircle2 className="w-3 h-3" /> True
        </span>
      );
    }
    if (trimmed === 'False' || trimmed === 'false') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-mono font-semibold bg-rose-950/80 text-rose-400 border border-rose-800/60">
          <XCircle className="w-3 h-3" /> False
        </span>
      );
    }

    // Number formatting
    const num = Number(trimmed);
    const isNum = !isNaN(num) && trimmed !== '';
    if (isNum) {
      return (
        <span className="font-mono text-emerald-300 tabular-nums">
          {trimmed}
        </span>
      );
    }

    // Label / String column
    if (colIdx === 1 || headers[colIdx]?.toLowerCase().includes('label')) {
      return (
        <span className="font-mono font-semibold text-indigo-300">
          {trimmed}
        </span>
      );
    }

    return <span className="text-slate-300">{trimmed}</span>;
  };

  return (
    <div className={`rounded-xl border border-slate-800/90 bg-slate-950 overflow-hidden shadow-lg my-2 ${className}`}>
      {title && (
        <div className="px-4 py-2 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-semibold text-slate-200">
            <Table className="w-3.5 h-3.5 text-indigo-400" />
            <span>{title}</span>
          </div>
          <span className="text-[10.5px] font-mono text-slate-500">
            {rows.length} rows &times; {headers.length} cols
          </span>
        </div>
      )}

      <div className="overflow-x-auto max-w-full">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-900/95 border-b border-slate-800 text-[11px] font-mono uppercase tracking-wider text-slate-400">
              {headers.map((h, idx) => (
                <th 
                  key={idx} 
                  className={`py-2.5 px-3.5 font-semibold select-none ${
                    idx === 0 && (h === '' || h === ' ' || h === '#') ? 'w-10 text-center text-slate-600' : ''
                  }`}
                >
                  {h || '#'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {rows.map((row, rIdx) => (
              <tr 
                key={rIdx} 
                className="hover:bg-slate-900/50 transition-colors select-text"
              >
                {row.map((cell, cIdx) => (
                  <td 
                    key={cIdx} 
                    className={`py-2 px-3.5 whitespace-nowrap ${
                      cIdx === 0 && (headers[0] === '' || headers[0] === ' ' || headers[0] === '#') 
                        ? 'text-center font-mono text-slate-500 text-[10.5px] bg-slate-900/30' 
                        : ''
                    }`}
                  >
                    {renderCell(cell, cIdx)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
