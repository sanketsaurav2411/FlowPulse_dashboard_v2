import React, { useState } from 'react';
import { Database, HardDrive, Layers, Zap } from 'lucide-react';

const COMMON_COLUMNS = [
  { name: 'FLOW_START_MILLISECONDS', type: 'int64', avgWidthBytes: 8, essential: true },
  { name: 'Label', type: 'int64', avgWidthBytes: 8, essential: true },
  { name: 'IN_BYTES', type: 'int64', avgWidthBytes: 8, essential: false },
  { name: 'IN_PKTS', type: 'int64', avgWidthBytes: 8, essential: false },
  { name: 'PROTOCOL', type: 'int64', avgWidthBytes: 8, essential: false },
  { name: 'L4_SRC_PORT', type: 'int64', avgWidthBytes: 8, essential: false },
  { name: 'L4_DST_PORT', type: 'int64', avgWidthBytes: 8, essential: false },
  { name: 'FLOW_DURATION_MILLISECONDS', type: 'int64', avgWidthBytes: 8, essential: false },
  { name: 'Attack', type: 'string', avgWidthBytes: 16, essential: false },
  { name: 'IPV4_SRC_ADDR', type: 'string', avgWidthBytes: 15, essential: false },
];

export const ProjectionSimulator: React.FC = () => {
  const [selectedCols, setSelectedCols] = useState<string[]>(['FLOW_START_MILLISECONDS', 'Label']);

  const toggleColumn = (name: string) => {
    if (selectedCols.includes(name)) {
      if (selectedCols.length > 1) {
        setSelectedCols(selectedCols.filter(c => c !== name));
      }
    } else {
      setSelectedCols([...selectedCols, name]);
    }
  };

  const selectAll = () => {
    setSelectedCols(COMMON_COLUMNS.map(c => c.name));
  };

  const selectMinimal = () => {
    setSelectedCols(['FLOW_START_MILLISECONDS', 'Label']);
  };

  const colCount = selectedCols.length;
  const colFraction = colCount / 55;

  // Real observed baseline metrics for 66,935,021 rows
  // Full 55 cols: Parquet = 143.34s, CSV = 553.61s
  // 2 cols (observed): Parquet = 2.964s, CSV = 198.396s
  // Simulated estimates based on real scaling model:
  const estimatedParquetSec = Math.max(1.8, 143.34 * Math.pow(colFraction, 1.15) * 1.05);
  const estimatedCsvSec = 198.4 + (553.61 - 198.4) * (colCount / 55);

  const parquetThroughput = (66935021 / estimatedParquetSec);
  const csvThroughput = (66935021 / estimatedCsvSec);

  const speedupOverFullCsv = 553.61 / estimatedParquetSec;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-emerald-400" />
          <h3 className="text-base font-semibold text-slate-100">Column Projection & Storage Scan Simulator</h3>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={selectMinimal}
            className={`px-3 py-1 rounded transition-colors ${
              colCount === 2 ? 'bg-emerald-600 text-white font-medium' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            2 Minimal Cols (Observed Run)
          </button>
          <button
            onClick={selectAll}
            className={`px-3 py-1 rounded transition-colors ${
              colCount === 10 ? 'bg-emerald-600 text-white font-medium' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Select All 10
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Column Checkboxes */}
        <div className="lg:col-span-5 space-y-2">
          <div className="text-xs text-slate-400 mb-1 flex justify-between">
            <span>Projected Attributes: <strong className="text-emerald-400 font-mono">{colCount} / 55</strong> total</span>
            <span className="font-mono text-[11px] text-slate-500">{(colFraction * 100).toFixed(1)}% of schema</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-1">
            {COMMON_COLUMNS.map(col => {
              const isChecked = selectedCols.includes(col.name);
              return (
                <button
                  key={col.name}
                  onClick={() => toggleColumn(col.name)}
                  className={`flex items-center justify-between p-2 rounded text-xs border text-left transition-all ${
                    isChecked
                      ? 'projection-col-selected bg-emerald-950/40 border-emerald-600/60 text-emerald-300 font-medium'
                      : 'projection-col-unselected bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="truncate pr-1">{col.name}</span>
                  <span className="font-mono text-[10px] text-slate-500">{col.type}</span>
                </button>
              );
            })}
          </div>

          <div className="text-[11px] text-slate-500 pt-1">
            *In Parquet, unselected column chunks are skipped physically on disk. In CSV, lines must be tokenized sequentially.
          </div>
        </div>

        {/* Comparison Output */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-4 bg-emerald-950/30 border border-emerald-800/50 rounded-xl relative overflow-hidden">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                <Database className="w-4 h-4" /> Parquet (Columnar)
              </span>
              <span className="font-mono text-[11px] text-emerald-500">Chunk Skip Active</span>
            </div>
            <div className="text-3xl font-bold font-mono text-white mt-2">
              {estimatedParquetSec.toFixed(2)}s
            </div>
            <div className="text-xs font-mono text-emerald-400 mt-1">
              {(parquetThroughput / 1000000).toFixed(2)}M rows/sec
            </div>
            <div className="text-[11px] text-slate-400 mt-2">
              {colCount === 2 ? 'Observed runtime: 2.96s' : `Estimated scan time for ${colCount} cols`}
            </div>
          </div>

          <div className="p-4 bg-amber-950/30 border border-amber-800/50 rounded-xl">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-semibold text-amber-400 flex items-center gap-1.5">
                <HardDrive className="w-4 h-4" /> CSV (Text Scan)
              </span>
              <span className="font-mono text-[11px] text-amber-400">Full Parse Bound</span>
            </div>
            <div className="text-3xl font-bold font-mono text-slate-200 mt-2">
              {estimatedCsvSec.toFixed(1)}s
            </div>
            <div className="text-xs font-mono text-slate-400 mt-1">
              {(csvThroughput / 1000).toFixed(1)}k rows/sec
            </div>
            <div className="text-[11px] text-slate-500 mt-2">
              {colCount === 2 ? 'Observed runtime: 198.40s' : `Full 13.03 GB text stream parse`}
            </div>
          </div>

          <div className="sm:col-span-2 p-3.5 bg-indigo-950/30 border border-indigo-800/50 rounded-lg flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-400">Speedup: Parquet ({colCount} cols) vs Full CSV (55 cols)</div>
              <div className="text-xl font-bold font-mono text-emerald-400 mt-0.5">
                {speedupOverFullCsv.toFixed(1)}x Faster
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-slate-500">Total Records</div>
              <div className="text-sm font-mono text-slate-300">66,935,021 flows</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
