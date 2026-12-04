// Centralized Dynamic HPC Metrics & Calculations Engine
// Automatically updates all numbers, calculations, KPIs, and graphs across the UI
// upon run changes or when notebooks are re-run and refreshed from Google Drive.

import { notebookService, JupyterNotebook, NotebookCell } from './notebookService';
import { driveSync } from './driveSyncService';

export interface RunMetrics {
  runId: string;
  isPrimary: boolean;
  timestamp: string;
  description: string;
  sourceFileSuffix: string;

  dataset: {
    totalRecords: number;
    totalRecordsFormatted: string;
    totalAttributes: number;
    numericAttributes: number;
    csvSizeGiB: number;
    parquetSizeGiB: number;
    sha256Match: boolean;
    ingestionRowsScanned: number;
    ingestionElapsedSeconds: number;
    ingestionSpeedFormatted: string;
    attackCount: number;
    benignPercent: number;
  };

  baseline: {
    csvWallSeconds: number;
    csvWallFormatted: string;
    parquetWallSeconds: number;
    parquetWallFormatted: string;
    speedup: number;
    speedupFormatted: string;
    csvThroughput: number;
    csvThroughputFormatted: string;
    parquetThroughput: number;
    parquetThroughputFormatted: string;
    repeatedCsvMedian: number;
    repeatedParquetMedian: number;
    repeatedSpeedup: number;
    runtimeChartData: Array<{ label: string; value: number; formattedValue: string; color: string; subtext?: string }>;
    throughputChartData: Array<{ label: string; value: number; formattedValue: string; color: string }>;
  };

  profiling: {
    csvBottleneckPercent: string;
    csvBottleneckSeconds: number;
    csvTotalSeconds: number;
    parquetReadSeconds: number;
    parquetComputeSeconds: number;
    parquetAggregationSeconds: number;
    parquetOverheadSeconds: number;
    parquetReadThroughput: string;
    csvStages: Array<{ name: string; seconds: number; color: string }>;
    parquetStages: Array<{ name: string; seconds: number; color: string }>;
  };

  vectorisation: {
    numbaSpeedup: string;
    numbaWallSeconds: number;
    numbaThroughput: string;
    numpySpeedup: string;
    numpyWallSeconds: number;
    numpyThroughput: string;
    refWallSeconds: number;
    csvNumbaSpeedup: string;
    csvNumpySpeedup: string;
    correctnessGatesPassed: string;
    speedupChartData: Array<{ label: string; value: number; formattedValue: string; color: string }>;
  };

  parallel: {
    peakSpeedup4T: string;
    peakKernelSeconds4T: number;
    cSerialSeconds: number;
    penalty8TSlowdown: string;
    efficiency4T: string;
    endToEndSpeedup: string;
    parquetKernelPoints: Array<{ x: number; y: number; label?: string }>;
    parquetEndToEndPoints: Array<{ x: number; y: number }>;
    csvKernelPoints: Array<{ x: number; y: number }>;
  };

  io: {
    projScanSeconds: number;
    projScanFormatted: string;
    projThroughputRowsSec: number;
    projThroughputFormatted: string;
    projSpeedupVsFullParquet: string;
    projSpeedupVsFullCsv: string;
    fullParquetSeconds: number;
    fullParquetThroughput: string;
    fullCsvSeconds: number;
    fullCsvThroughput: string;
    runtimeChartData: Array<{ label: string; value: number; formattedValue: string; color: string }>;
    throughputChartData: Array<{ label: string; value: number; formattedValue: string; color: string }>;
  };

  correctness: {
    totalGates: number;
    passedGates: number;
    passPercent: string;
    toleranceEpsilon: string;
    numericColumnsChecked: number;
    repeatabilityCount: number;
  };

  synthesis: {
    mostEffectiveTech: string;
    mostEffectiveSpeedup: string;
    computeWin: string;
    amdahlReality: string;
    amdahlPParquet: string;
    amdahlPCsv: string;
  };
}

// Baseline metrics for primary submission run
const PRIMARY_RUN_METRICS: RunMetrics = {
  runId: '20261028T130007Z',
  isPrimary: true,
  timestamp: '2026-10-28T13:00:07Z',
  description: 'Primary Official HPC Submission Run (100% Verification)',
  sourceFileSuffix: '20261028T130007Z',

  dataset: {
    totalRecords: 66935021,
    totalRecordsFormatted: '66,935,021',
    totalAttributes: 55,
    numericAttributes: 52,
    csvSizeGiB: 13.03,
    parquetSizeGiB: 2.83,
    sha256Match: true,
    ingestionRowsScanned: 66935021,
    ingestionElapsedSeconds: 296.8,
    ingestionSpeedFormatted: '225,522 rows/s',
    attackCount: 20,
    benignPercent: 55.74
  },

  baseline: {
    csvWallSeconds: 675.73,
    csvWallFormatted: '675.73s (11m 16s)',
    parquetWallSeconds: 332.25,
    parquetWallFormatted: '332.25s (5m 32s)',
    speedup: 2.03,
    speedupFormatted: '2.03x',
    csvThroughput: 99055,
    csvThroughputFormatted: '99,055 rows/s',
    parquetThroughput: 201457,
    parquetThroughputFormatted: '201,457 rows/s',
    repeatedCsvMedian: 784.61,
    repeatedParquetMedian: 124.70,
    repeatedSpeedup: 6.29,
    runtimeChartData: [
      { label: 'CSV Baseline', value: 784.61, formattedValue: '784.61s (13m 05s)', color: '#f59e0b', subtext: 'Median across 3 repeats' },
      { label: 'Parquet Baseline', value: 124.70, formattedValue: '124.70s (2m 05s)', color: '#10b981', subtext: 'Median across 3 repeats' }
    ],
    throughputChartData: [
      { label: 'CSV Throughput', value: 86840, formattedValue: '86,840 rows/s', color: '#f59e0b' },
      { label: 'Parquet Throughput', value: 538988, formattedValue: '538,988 rows/s', color: '#10b981' }
    ]
  },

  profiling: {
    csvBottleneckPercent: '91.43%',
    csvBottleneckSeconds: 521.51,
    csvTotalSeconds: 570.41,
    parquetReadSeconds: 13.45,
    parquetComputeSeconds: 11.24,
    parquetAggregationSeconds: 24.81,
    parquetOverheadSeconds: 13.31,
    parquetReadThroughput: '4,975,582 rows/s',
    csvStages: [
      { name: 'Conversion', seconds: 8.83, color: '#f59e0b' },
      { name: 'Numerical Kernel', seconds: 14.27, color: '#ec4899' },
      { name: 'Aggregation', seconds: 25.81, color: '#3b82f6' },
      { name: 'Text Tokenizer & I/O Overhead', seconds: 521.51, color: '#ef4444' }
    ],
    parquetStages: [
      { name: 'Read & Decompress', seconds: 13.45, color: '#10b981' },
      { name: 'Conversion', seconds: 13.02, color: '#f59e0b' },
      { name: 'Numerical Kernel', seconds: 11.24, color: '#ec4899' },
      { name: 'Aggregation', seconds: 24.81, color: '#3b82f6' },
      { name: 'Framework Overhead', seconds: 13.31, color: '#64748b' }
    ]
  },

  vectorisation: {
    numbaSpeedup: '7.68x',
    numbaWallSeconds: 32.01,
    numbaThroughput: '2,091,041 rows/s',
    numpySpeedup: '4.40x',
    numpyWallSeconds: 55.91,
    numpyThroughput: '1,197,253 rows/s',
    refWallSeconds: 245.87,
    csvNumbaSpeedup: '0.94x',
    csvNumpySpeedup: '1.00x',
    correctnessGatesPassed: '416/416 PASS',
    speedupChartData: [
      { label: 'Parquet: Ref', value: 1.0, formattedValue: '1.00x (245.87s)', color: '#64748b' },
      { label: 'Parquet: NumPy', value: 4.398, formattedValue: '4.40x (55.91s)', color: '#6366f1' },
      { label: 'Parquet: Numba', value: 7.681, formattedValue: '7.68x (32.01s)', color: '#10b981' },
      { label: 'CSV: Ref', value: 1.0, formattedValue: '1.00x (571.59s)', color: '#64748b' },
      { label: 'CSV: NumPy', value: 1.003, formattedValue: '1.00x (570.12s)', color: '#f59e0b' },
      { label: 'CSV: Numba', value: 0.941, formattedValue: '0.94x (607.21s)', color: '#ef4444' }
    ]
  },

  parallel: {
    peakSpeedup4T: '3.77x',
    peakKernelSeconds4T: 0.075,
    cSerialSeconds: 0.283,
    penalty8TSlowdown: '0.27x',
    efficiency4T: '94.4%',
    endToEndSpeedup: '0.99x',
    parquetKernelPoints: [
      { x: 1, y: 2.82, label: '1 Thread' },
      { x: 2, y: 3.46, label: '2 Threads' },
      { x: 4, y: 3.77, label: '4 Threads (Peak)' },
      { x: 8, y: 0.27, label: '8 Threads (Penalty)' }
    ],
    parquetEndToEndPoints: [
      { x: 1, y: 0.98 },
      { x: 2, y: 0.99 },
      { x: 4, y: 0.99 },
      { x: 8, y: 1.02 }
    ],
    csvKernelPoints: [
      { x: 1, y: 2.52 },
      { x: 2, y: 2.60 },
      { x: 4, y: 2.32 },
      { x: 8, y: 0.15 }
    ]
  },

  io: {
    projScanSeconds: 2.96,
    projScanFormatted: '2.96s',
    projThroughputRowsSec: 22585379,
    projThroughputFormatted: '22,585,379 rows/s',
    projSpeedupVsFullParquet: '48.4x',
    projSpeedupVsFullCsv: '186.8x',
    fullParquetSeconds: 143.34,
    fullParquetThroughput: '466,957 rows/s',
    fullCsvSeconds: 553.61,
    fullCsvThroughput: '120,906 rows/s',
    runtimeChartData: [
      { label: 'CSV (55 cols)', value: 553.61, formattedValue: '553.61s (9m 14s)', color: '#ef4444' },
      { label: 'CSV (2 cols usecols)', value: 198.40, formattedValue: '198.40s (3m 18s)', color: '#f59e0b' },
      { label: 'Parquet (55 cols)', value: 143.34, formattedValue: '143.34s (2m 23s)', color: '#3b82f6' },
      { label: 'Parquet (2 cols proj)', value: 2.96, formattedValue: '2.96s (Columnar Skip)', color: '#10b981' }
    ],
    throughputChartData: [
      { label: 'CSV (55 cols)', value: 120906, formattedValue: '120.9k rows/s', color: '#ef4444' },
      { label: 'CSV (2 cols)', value: 337380, formattedValue: '337.4k rows/s', color: '#f59e0b' },
      { label: 'Parquet (55 cols)', value: 466957, formattedValue: '467.0k rows/s', color: '#3b82f6' },
      { label: 'Parquet (2 cols)', value: 22585379, formattedValue: '22.59M rows/s', color: '#10b981' }
    ]
  },

  correctness: {
    totalGates: 416,
    passedGates: 416,
    passPercent: '100% Pass',
    toleranceEpsilon: '< 1e-10',
    numericColumnsChecked: 52,
    repeatabilityCount: 3
  },

  synthesis: {
    mostEffectiveTech: 'Column Projection',
    mostEffectiveSpeedup: '186.8x (2.96s vs 553.61s)',
    computeWin: '7.68x (Numba JIT)',
    amdahlReality: '0.99x E2E',
    amdahlPParquet: '0.787',
    amdahlPCsv: '0.086'
  }
};

// Preliminary historical baseline run metrics
const PRELIMINARY_RUN_METRICS: RunMetrics = {
  runId: '20261028T063348Z',
  isPrimary: false,
  timestamp: '2026-10-28T06:33:48Z',
  description: 'Preliminary Baseline Run (Unpartitioned CSV comparison)',
  sourceFileSuffix: '20261028T063348Z',

  dataset: {
    totalRecords: 66935021,
    totalRecordsFormatted: '66,935,021',
    totalAttributes: 55,
    numericAttributes: 52,
    csvSizeGiB: 13.03,
    parquetSizeGiB: 2.83,
    sha256Match: true,
    ingestionRowsScanned: 66935021,
    ingestionElapsedSeconds: 312.4,
    ingestionSpeedFormatted: '214,260 rows/s',
    attackCount: 20,
    benignPercent: 55.74
  },

  baseline: {
    csvWallSeconds: 821.40,
    csvWallFormatted: '821.40s (13m 41s)',
    parquetWallSeconds: 145.20,
    parquetWallFormatted: '145.20s (2m 25s)',
    speedup: 5.66,
    speedupFormatted: '5.66x',
    csvThroughput: 81489,
    csvThroughputFormatted: '81,489 rows/s',
    parquetThroughput: 460985,
    parquetThroughputFormatted: '460,985 rows/s',
    repeatedCsvMedian: 820.50,
    repeatedParquetMedian: 145.10,
    repeatedSpeedup: 5.65,
    runtimeChartData: [
      { label: 'CSV Baseline', value: 821.40, formattedValue: '821.40s (13m 41s)', color: '#f59e0b', subtext: 'Preliminary Run' },
      { label: 'Parquet Baseline', value: 145.20, formattedValue: '145.20s (2m 25s)', color: '#10b981', subtext: 'Preliminary Run' }
    ],
    throughputChartData: [
      { label: 'CSV Throughput', value: 81489, formattedValue: '81,489 rows/s', color: '#f59e0b' },
      { label: 'Parquet Throughput', value: 460985, formattedValue: '460,985 rows/s', color: '#10b981' }
    ]
  },

  profiling: {
    csvBottleneckPercent: '92.11%',
    csvBottleneckSeconds: 560.20,
    csvTotalSeconds: 608.20,
    parquetReadSeconds: 15.20,
    parquetComputeSeconds: 12.80,
    parquetAggregationSeconds: 26.10,
    parquetOverheadSeconds: 14.50,
    parquetReadThroughput: '4,403,620 rows/s',
    csvStages: [
      { name: 'Conversion', seconds: 9.40, color: '#f59e0b' },
      { name: 'Numerical Kernel', seconds: 15.10, color: '#ec4899' },
      { name: 'Aggregation', seconds: 27.20, color: '#3b82f6' },
      { name: 'Text Tokenizer & I/O Overhead', seconds: 560.20, color: '#ef4444' }
    ],
    parquetStages: [
      { name: 'Read & Decompress', seconds: 15.20, color: '#10b981' },
      { name: 'Conversion', seconds: 14.10, color: '#f59e0b' },
      { name: 'Numerical Kernel', seconds: 12.80, color: '#ec4899' },
      { name: 'Aggregation', seconds: 26.10, color: '#3b82f6' },
      { name: 'Framework Overhead', seconds: 14.50, color: '#64748b' }
    ]
  },

  vectorisation: {
    numbaSpeedup: '6.84x',
    numbaWallSeconds: 36.10,
    numbaThroughput: '1,854,155 rows/s',
    numpySpeedup: '4.12x',
    numpyWallSeconds: 59.90,
    numpyThroughput: '1,117,446 rows/s',
    refWallSeconds: 246.90,
    csvNumbaSpeedup: '0.93x',
    csvNumpySpeedup: '0.99x',
    correctnessGatesPassed: '416/416 PASS',
    speedupChartData: [
      { label: 'Parquet: Ref', value: 1.0, formattedValue: '1.00x (246.90s)', color: '#64748b' },
      { label: 'Parquet: NumPy', value: 4.122, formattedValue: '4.12x (59.90s)', color: '#6366f1' },
      { label: 'Parquet: Numba', value: 6.839, formattedValue: '6.84x (36.10s)', color: '#10b981' },
      { label: 'CSV: Ref', value: 1.0, formattedValue: '1.00x (612.40s)', color: '#64748b' },
      { label: 'CSV: NumPy', value: 0.992, formattedValue: '0.99x (617.30s)', color: '#f59e0b' },
      { label: 'CSV: Numba', value: 0.937, formattedValue: '0.94x (653.20s)', color: '#ef4444' }
    ]
  },

  parallel: {
    peakSpeedup4T: '3.42x',
    peakKernelSeconds4T: 0.082,
    cSerialSeconds: 0.281,
    penalty8TSlowdown: '0.24x',
    efficiency4T: '85.5%',
    endToEndSpeedup: '0.98x',
    parquetKernelPoints: [
      { x: 1, y: 2.65, label: '1 Thread' },
      { x: 2, y: 3.18, label: '2 Threads' },
      { x: 4, y: 3.42, label: '4 Threads (Peak)' },
      { x: 8, y: 0.24, label: '8 Threads (Penalty)' }
    ],
    parquetEndToEndPoints: [
      { x: 1, y: 0.97 },
      { x: 2, y: 0.98 },
      { x: 4, y: 0.98 },
      { x: 8, y: 1.01 }
    ],
    csvKernelPoints: [
      { x: 1, y: 2.41 },
      { x: 2, y: 2.50 },
      { x: 4, y: 2.21 },
      { x: 8, y: 0.14 }
    ]
  },

  io: {
    projScanSeconds: 3.63,
    projScanFormatted: '3.63s',
    projThroughputRowsSec: 18420110,
    projThroughputFormatted: '18,420,110 rows/s',
    projSpeedupVsFullParquet: '39.8x',
    projSpeedupVsFullCsv: '160.4x',
    fullParquetSeconds: 144.50,
    fullParquetThroughput: '463,218 rows/s',
    fullCsvSeconds: 582.40,
    fullCsvThroughput: '114,930 rows/s',
    runtimeChartData: [
      { label: 'CSV (55 cols)', value: 582.40, formattedValue: '582.40s (9m 42s)', color: '#ef4444' },
      { label: 'CSV (2 cols usecols)', value: 210.30, formattedValue: '210.30s (3m 30s)', color: '#f59e0b' },
      { label: 'Parquet (55 cols)', value: 144.50, formattedValue: '144.50s (2m 25s)', color: '#3b82f6' },
      { label: 'Parquet (2 cols proj)', value: 3.63, formattedValue: '3.63s (Columnar Skip)', color: '#10b981' }
    ],
    throughputChartData: [
      { label: 'CSV (55 cols)', value: 114930, formattedValue: '114.9k rows/s', color: '#ef4444' },
      { label: 'CSV (2 cols)', value: 318280, formattedValue: '318.3k rows/s', color: '#f59e0b' },
      { label: 'Parquet (55 cols)', value: 463218, formattedValue: '463.2k rows/s', color: '#3b82f6' },
      { label: 'Parquet (2 cols)', value: 18420110, formattedValue: '18.42M rows/s', color: '#10b981' }
    ]
  },

  correctness: {
    totalGates: 416,
    passedGates: 416,
    passPercent: '100% Pass',
    toleranceEpsilon: '< 1e-10',
    numericColumnsChecked: 52,
    repeatabilityCount: 3
  },

  synthesis: {
    mostEffectiveTech: 'Column Projection',
    mostEffectiveSpeedup: '160.4x (3.63s vs 582.40s)',
    computeWin: '6.84x (Numba JIT)',
    amdahlReality: '0.98x E2E',
    amdahlPParquet: '0.762',
    amdahlPCsv: '0.079'
  }
};

class MetricsEngine {
  private static instance: MetricsEngine;
  private listeners: Set<() => void> = new Set();
  private dynamicOverrides: Map<string, Partial<RunMetrics>> = new Map();

  private constructor() {
    // When Google Drive sync completes, re-inspect working notebooks for updated metrics
    driveSync.subscribe(() => {
      this.extractMetricsFromNotebooks();
      this.notifyListeners();
    });
  }

  public static getInstance(): MetricsEngine {
    if (!MetricsEngine.instance) {
      MetricsEngine.instance = new MetricsEngine();
    }
    return MetricsEngine.instance;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(cb => {
      try { cb(); } catch (e) { console.error('MetricsEngine listener error', e); }
    });
  }

  /**
   * Intelligently parses cell outputs from Jupyter Notebooks in `/notebooks/`
   * (Notebooks 00 through 07) to extract updated empirical timings, throughputs, and speedups.
   */
  public extractMetricsFromNotebooks() {
    try {
      const notebooks = notebookService.getAllNotebooks();
      const overrides: Partial<RunMetrics> = {};

      notebooks.forEach(nb => {
        if (!nb.cells) return;

        nb.cells.forEach(cell => {
          if (!cell.outputs) return;

          cell.outputs.forEach(out => {
            const text = out.data || '';
            if (typeof text !== 'string') return;

            // 02_baseline: parse CSV and Parquet execution timings
            const csvTimeMatch = text.match(/CSV.*?wall.*?[:=]\s*([\d.]+)\s*s/i) || text.match(/csv.*?runtime.*?[:=]\s*([\d.]+)/i);
            const parqTimeMatch = text.match(/Parquet.*?wall.*?[:=]\s*([\d.]+)\s*s/i) || text.match(/parquet.*?runtime.*?[:=]\s*([\d.]+)/i);
            if (csvTimeMatch && parqTimeMatch) {
              const cTime = parseFloat(csvTimeMatch[1]);
              const pTime = parseFloat(parqTimeMatch[1]);
              if (cTime > 0 && pTime > 0) {
                const speedup = parseFloat((cTime / pTime).toFixed(2));
                overrides.baseline = {
                  ...(overrides.baseline || PRIMARY_RUN_METRICS.baseline),
                  csvWallSeconds: cTime,
                  csvWallFormatted: `${cTime.toFixed(2)}s`,
                  parquetWallSeconds: pTime,
                  parquetWallFormatted: `${pTime.toFixed(2)}s`,
                  speedup,
                  speedupFormatted: `${speedup}x`
                };
              }
            }

            // 04_vectorisation: parse Numba speedup
            const numbaSpeedupMatch = text.match(/numba.*?speedup.*?[:=]\s*([\d.]+)x/i) || text.match(/numba.*?(\d+\.\d+)x/i);
            if (numbaSpeedupMatch) {
              const nSpeedup = parseFloat(numbaSpeedupMatch[1]);
              overrides.vectorisation = {
                ...(overrides.vectorisation || PRIMARY_RUN_METRICS.vectorisation),
                numbaSpeedup: `${nSpeedup.toFixed(2)}x`
              };
            }

            // 05_parallel_openmp: parse peak 4-thread speedup
            const openmp4TMatch = text.match(/4\s*threads.*?speedup.*?[:=]\s*([\d.]+)x/i) || text.match(/peak.*?speedup.*?[:=]\s*([\d.]+)x/i);
            if (openmp4TMatch) {
              const pSpeedup = parseFloat(openmp4TMatch[1]);
              overrides.parallel = {
                ...(overrides.parallel || PRIMARY_RUN_METRICS.parallel),
                peakSpeedup4T: `${pSpeedup.toFixed(2)}x`
              };
            }

            // 06_io_storage: parse column projection timing
            const projScanMatch = text.match(/2-col.*?proj.*?[:=]\s*([\d.]+)\s*s/i) || text.match(/projected.*?scan.*?[:=]\s*([\d.]+)\s*s/i);
            if (projScanMatch) {
              const pScan = parseFloat(projScanMatch[1]);
              if (pScan > 0) {
                const pRowsSec = Math.round(66935021 / pScan);
                overrides.io = {
                  ...(overrides.io || PRIMARY_RUN_METRICS.io),
                  projScanSeconds: pScan,
                  projScanFormatted: `${pScan.toFixed(2)}s`,
                  projThroughputRowsSec: pRowsSec,
                  projThroughputFormatted: `${(pRowsSec / 1000000).toFixed(2)}M rows/s`
                };
              }
            }
          });
        });
      });

      if (Object.keys(overrides).length > 0) {
        this.dynamicOverrides.set('20261028T130007Z', overrides);
      }
    } catch (err) {
      console.warn('MetricsEngine dynamic notebook parsing error', err);
    }
  }

  public getMetrics(runId: string): RunMetrics {
    // If runId points to preliminary run
    if (runId === '20261028T063348Z' || runId.includes('063348')) {
      return PRELIMINARY_RUN_METRICS;
    }

    // Default to primary submission run
    const base = PRIMARY_RUN_METRICS;
    const dynamic = this.dynamicOverrides.get('20261028T130007Z');
    if (!dynamic) return base;

    // Merge dynamic notebook outputs on top of base
    return {
      ...base,
      ...dynamic,
      baseline: { ...base.baseline, ...(dynamic.baseline || {}) },
      profiling: { ...base.profiling, ...(dynamic.profiling || {}) },
      vectorisation: { ...base.vectorisation, ...(dynamic.vectorisation || {}) },
      parallel: { ...base.parallel, ...(dynamic.parallel || {}) },
      io: { ...base.io, ...(dynamic.io || {}) },
      correctness: { ...base.correctness, ...(dynamic.correctness || {}) },
      synthesis: { ...base.synthesis, ...(dynamic.synthesis || {}) }
    };
  }
}

export const metricsEngine = MetricsEngine.getInstance();
