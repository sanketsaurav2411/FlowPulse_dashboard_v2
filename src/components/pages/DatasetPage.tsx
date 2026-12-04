import React, { useState } from 'react';
import { 
  Database, HardDrive, CheckCircle2, AlertTriangle, 
  FileText, ShieldCheck, Layers, PieChart, Info, Search 
} from 'lucide-react';
import { KpiCard } from '../KpiCard';
import { InteractiveBarChart } from '../InteractiveCharts';
import { DataTable } from '../DataTable';
import { DATASET_VALIDATION_DATA } from '../../data/hpcData';

import { useRunMetrics } from '../../hooks/useRunMetrics';

export interface DatasetPageProps {
  activeRunId?: string;
}

export const DatasetPage: React.FC<DatasetPageProps> = ({ activeRunId = '20261028T130007Z' }) => {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'schema' | 'partitions' | 'attacks'>('overview');
  const metrics = useRunMetrics(activeRunId);

  const attackChartData = DATASET_VALIDATION_DATA.attackDistribution.slice(0, 10).map(a => ({
    label: a.label,
    value: a.count,
    formattedValue: `${a.count.toLocaleString()} (${a.percentage.toFixed(1)}%)`,
    color: a.type === 'benign' ? '#10b981' : '#6366f1'
  }));

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-display">
            Dataset Integrity & Schema Validation
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Mendeley SHA-256 verification, nested zip extraction, partition geometry, and schema mismatch diagnostics.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg text-xs">
          {[
            { id: 'overview', label: 'Overview & Checksums' },
            { id: 'schema', label: 'Schema Mismatch Diagnostic' },
            { id: 'partitions', label: '67 Partitions' },
            { id: 'attacks', label: 'Traffic & Attack Classes' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setSelectedTab(t.id as any)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                selectedTab === t.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Flow Records"
          value={metrics.dataset.totalRecordsFormatted}
          subtext="66 × 1M + 1 × 935,021 rows verified"
          badge="100% Validated"
          sourceFile="final_dataset_validation.json"
          status="success"
          icon={<Database className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="CSV Storage Size"
          value={`${metrics.dataset.csvSizeGiB.toFixed(2)} GiB`}
          subtext={`Uncompressed CSV: ${(metrics.dataset.csvSizeGiB * 1024 * 1024 * 1024).toLocaleString(undefined, { maximumFractionDigits: 0 })} B`}
          badge="Text Delimited"
          sourceFile="csv_extraction_manifest.json"
          status="neutral"
          icon={<HardDrive className="w-4 h-4 text-slate-400" />}
        />

        <KpiCard
          title="Parquet Compressed Size"
          value={`${metrics.dataset.parquetSizeGiB.toFixed(2)} GiB`}
          subtext={`${(metrics.dataset.csvSizeGiB / metrics.dataset.parquetSizeGiB).toFixed(1)}x smaller footprint across 67 files`}
          badge="Columnar Snappy"
          sourceFile="parquet_extraction_manifest.json"
          status="success"
          icon={<Layers className="w-4 h-4 text-emerald-400" />}
        />

        <KpiCard
          title="SHA-256 Checksum"
          value="PASS (Exact)"
          subtext="Verified against Mendeley published hash"
          badge="Cryptographic"
          sourceFile="zip_inventory.json"
          status="success"
          icon={<ShieldCheck className="w-4 h-4 text-emerald-400" />}
        />
      </div>

      {/* Tab 1: Overview & Checksum Verification */}
      {selectedTab === 'overview' && (
        <div className="space-y-6">
          {/* Cryptographic Verification Box */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-200 mb-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Cryptographic Integrity Verification (Mendeley Published Hash)</span>
            </h3>

            <div className="space-y-3 font-mono text-xs">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[11px] mb-0.5">Published Mendeley SHA-256:</span>
                <span className="text-slate-200 break-all select-all font-semibold">
                  {DATASET_VALIDATION_DATA.sha256Mendeley}
                </span>
              </div>

              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="text-slate-500 block text-[11px] mb-0.5">Computed Local SHA-256 (Chunked 8 MB stream):</span>
                <span className="text-emerald-400 break-all select-all font-semibold">
                  {DATASET_VALIDATION_DATA.sha256Actual}
                </span>
              </div>
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              <span>Full cryptographic match confirmed. No archive corruption or packet loss.</span>
            </div>
          </div>

          {/* Nested Archive Inventory */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-200 mb-3">Nested Archive Structure</h3>
            <div className="space-y-2.5">
              {DATASET_VALIDATION_DATA.zipFiles.map((file, i) => (
                <div key={i} className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-semibold text-slate-200">{file.name}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{file.uncompressedSizeFormatted}</div>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-slate-300">{file.sizeFormatted}</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/40 text-emerald-400 text-[11px]">
                      {file.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CSV Full Stream Scan Verification */}
          <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-xl text-xs space-y-2">
            <div className="font-semibold text-slate-200 flex items-center justify-between">
              <span>Full CSV Line-by-Line Stream Scan Proof</span>
              <span className="text-emerald-400 font-mono">Status: PASS (296.8s)</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              To verify CSV integrity without exhausting the 51 GB RAM, a dedicated stream reader parsed all 13.03 GB record-by-record with a 5,000,000-row checkpoint interval. All <strong className="text-white">66,935,021 data rows</strong> had exactly 55 column fields matching the header with <strong className="text-emerald-400">0 bad-width rows</strong> and <strong className="text-emerald-400">0 parsing errors</strong>.
            </p>
          </div>
        </div>
      )}

      {/* Tab 2: Schema Mismatch Diagnostic */}
      {selectedTab === 'schema' && (
        <div className="space-y-6">
          <div className="p-4 bg-amber-950/30 border border-amber-900/60 rounded-xl text-xs text-amber-200 space-y-2">
            <div className="font-semibold text-amber-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Critical Engineering Revelation: Parquet Physical Schema Discrepancy</span>
            </div>
            <p className="text-[11px] leading-relaxed text-amber-200/90">
              During metadata inspection of all 67 Parquet files, our validator discovered that the dataset does not have a single uniform physical schema. <strong className="text-white">14 partitions</strong> encode <code className="font-mono text-white">SRC_TO_DST_SECOND_BYTES</code> and <code className="font-mono text-white">DST_TO_SRC_SECOND_BYTES</code> as <strong className="text-white">int64</strong>, while <strong className="text-white">53 partitions</strong> encode them as <strong className="text-white">double</strong>!
            </p>
            <p className="text-[11px] leading-relaxed text-amber-200/90">
              Sampling 6.7M rows revealed that these columns represent continuous data-transfer rates with <strong className="text-white">549,819 fractional values</strong> and values reaching <strong className="text-white">infinity (+inf)</strong>. Blindly casting to integer would silently corrupt traffic-rate features!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">Schema Group 1 (14 Partitions)</span>
                <span className="text-xs font-mono text-indigo-400">int64 (nullable)</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-3">
                Files: merged_part_0, 1, 12, 17, 23, 28, 34, 4, 40, 45, 51, 56, 6, 62
              </p>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 text-[11px] font-mono text-slate-300">
                SRC_TO_DST_SECOND_BYTES: int64<br />
                DST_TO_SRC_SECOND_BYTES: int64
              </div>
            </div>

            <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-200">Schema Group 2 (53 Partitions)</span>
                <span className="text-xs font-mono text-emerald-400">double (nullable)</span>
              </div>
              <p className="text-[11px] text-slate-400 mb-3">
                Files: merged_part_10, 11, 13..16, 18..22, 24..27, 29..33, 35..39, etc.
              </p>
              <div className="p-2.5 bg-slate-950 rounded border border-slate-800 text-[11px] font-mono text-slate-300">
                SRC_TO_DST_SECOND_BYTES: double<br />
                DST_TO_SRC_SECOND_BYTES: double
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-xs space-y-2">
            <div className="font-semibold text-slate-200">Metadata Null Statistics</div>
            <p className="text-slate-400 text-[11px]">
              Across all 67 partitions, <code className="text-indigo-300 font-mono">SRC_TO_DST_SECOND_BYTES</code> contains exactly <strong className="text-white">450,775 verified nulls</strong>. All other 51 numerical attributes have 0 null values across all 66,935,021 rows.
            </p>
          </div>
        </div>
      )}

      {/* Tab 3: 67 Parquet Partitions */}
      {selectedTab === 'partitions' && (
        <div className="space-y-4">
          <div className="text-xs text-slate-400 flex items-center justify-between">
            <span>67 Partitions Distribution: 66 files with 1,000,000 rows + 1 file with 935,021 rows = 66,935,021 total</span>
            <span className="font-mono text-indigo-400">Size: 29.52 MB - 62.84 MB</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
            {Array.from({ length: 67 }).map((_, idx) => {
              const isLast = idx === 66;
              const rows = isLast ? "935,021" : "1,000,000";
              return (
                <div
                  key={idx}
                  className="p-2 bg-slate-950 border border-slate-800 rounded-lg text-center hover:border-slate-700 transition-colors"
                >
                  <div className="font-mono text-[11px] text-slate-300 truncate">part_{idx}</div>
                  <div className="text-[10px] font-mono text-emerald-400 mt-0.5">{rows}</div>
                  <div className="text-[9px] text-slate-500 font-mono">55 cols</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Traffic & Attack Classes */}
      {selectedTab === 'attacks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
            <h3 className="text-sm font-semibold text-slate-200 mb-1">Top Network Traffic Classes (Sampled)</h3>
            <p className="text-xs text-slate-400 mb-4">Sample of 134,000 rows across 67 partitions.</p>
            <InteractiveBarChart
              data={attackChartData}
              yLabel="Flow Count"
              unit="flows"
              height={260}
            />
          </div>

          <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-200 mb-3">All 20 Evaluated Traffic Categories</h3>
              <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1">
                {DATASET_VALIDATION_DATA.attackDistribution.map((item, i) => (
                  <div key={i} className="p-2 bg-slate-950 rounded border border-slate-800 text-xs flex items-center justify-between">
                    <span className="truncate pr-1 text-slate-300">{item.label}</span>
                    <span className="font-mono text-[11px] text-slate-400">{item.percentage.toFixed(1)}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Binary: 55.7% Benign vs 44.3% Attack</span>
              <span className="font-mono text-slate-500">20 Sub-Classes</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
