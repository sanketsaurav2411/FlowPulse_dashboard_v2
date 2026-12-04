// BigFlow-NIDS HPC Capstone: Verified Project Data & Artifact Models
// Course: High Performance Computing — EPGD AI/ML, IIT Bombay
// Instructor: Prof. Shiva Gopalakrishnan
// Dataset: BigFlow-NIDS Version 2 (66,935,021 records, 55 attributes)

export interface EnvironmentInfo {
  runId: string;
  timestampUtc: string;
  platform: string;
  os: string;
  kernel: string;
  pythonVersion: string;
  processor: string;
  logicalCpus: number;
  affinityCpus: number[];
  cgroupCpuMax: string;
  cgroupMemoryMax: string;
  memoryTotalBytes: number;
  memoryAvailableBytes: number;
  memoryUsedPercent: number;
  storageTotalBytes: number;
  storageFreeBytes: number;
  storageUsedPercent: number;
  packages: Record<string, string>;
  toolchain: {
    cc: string;
    gcc: string;
    gplusplus: string;
    mpicc: string;
    mpirun: string;
    make: string;
    clang: string | null;
    mpi4py: string;
  };
  smokeTest: {
    serialChecksum: string;
    openmpChecksum: string;
    checksumsMatch: boolean;
    openmpVersion: string;
    openmpThreadsDefault: number;
    openmpThreads4Checksum: string;
  };
}

export interface DatasetStats {
  name: string;
  version: string;
  citation: string;
  totalRecords: number;
  attributesCount: number;
  csvFileName: string;
  csvSizeBytes: number;
  csvSizeGiB: number;
  parquetPartitionsCount: number;
  parquetTotalSizeBytes: number;
  parquetTotalSizeGiB: number;
  sha256Mendeley: string;
  sha256Actual: string;
  sha256Match: boolean;
  zipFiles: Array<{
    name: string;
    sizeBytes: number;
    sizeFormatted: string;
    uncompressedSizeFormatted: string;
    status: string;
  }>;
  schemaVariants: {
    group1Count: number;
    group1Files: string[];
    group1Types: string;
    group2Count: number;
    group2Files: string[];
    group2Types: string;
    fractionalSampleCount: number;
    sampledRows: number;
    totalKnownNullsSecondBytes: number;
  };
  attackDistribution: Array<{
    label: string;
    count: number;
    percentage: number;
    type: "benign" | "attack";
  }>;
  csvStreamScan: {
    rowsScanned: number;
    wrongWidthRows: number;
    parseErrors: number;
    elapsedSeconds: number;
    status: string;
  };
}

export interface BaselineBenchmark {
  storageFormat: "CSV" | "Parquet";
  rowsProcessed: number;
  wallSeconds: number;
  processCpuSeconds: number;
  rowsPerSecond: number;
  mibPerSecond: number;
  peakRssGib: number;
  inputSizeGib: number;
  batchesProcessed: number;
  status: string;
  fullExpectedRows: boolean;
}

export interface RepeatSummary {
  storageFormat: string;
  implementation?: string;
  label?: string;
  repeats: number;
  meanSeconds: number;
  medianSeconds: number;
  stdSeconds: number;
  minSeconds: number;
  maxSeconds: number;
  meanRowsPerSecond: number;
  allRowsOk: boolean;
}

export interface ProfilingStage {
  format: "CSV" | "Parquet";
  stage: string;
  stageDisplayName: string;
  wallSeconds: number;
  percentageOfStaged: number;
  rowsProcessed: number | null;
  scope: string;
  notes: string;
}

export interface VectorisationBenchmark {
  storageFormat: "CSV" | "Parquet";
  implementation: "reference" | "vectorised" | "numba";
  rowsProcessed: number;
  wallSeconds: number;
  processCpuSeconds: number;
  rowsPerSecond: number;
  peakRssMb: number;
  speedupVsReference: number;
  batchOpSeconds: number;
  unattributedSeconds: number;
  status: string;
}

export interface ParallelScalingBenchmark {
  storageFormat: "CSV" | "Parquet";
  implementation: "Python" | "C_serial" | "OpenMP";
  threads: number;
  kernelColumn: string;
  rowsProcessed: number;
  kernelSeconds: number;
  endToEndSeconds: number;
  kernelSpeedupVsCSerial: number;
  endToEndSpeedupVsCSerial: number;
  parallelEfficiency: number | null;
  overheadSeconds: number | null;
  status: string;
}

export interface AmdahlAnalysis {
  storageFormat: "CSV" | "Parquet";
  threads: number;
  cSerialKernelSeconds: number;
  openmpKernelSeconds: number;
  observedKernelSpeedup: number;
  serialFractionEstimate: number | null;
}

export interface IOBenchmark {
  label: string;
  displayName: string;
  storageFormat: "CSV" | "Parquet";
  scanScope: string;
  fileSizeBytesProxy: number;
  fileSizeFormatted: string;
  wallSeconds: number;
  processCpuSeconds: number;
  cpuToWallRatio: number;
  rowsProcessed: number;
  rowsPerSecond: number;
  throughputProxyMibS: number;
  peakRssDeltaMb: number;
  rowsOk: boolean;
}

export const HPC_PROJECT_METADATA = {
  title: "Performance Engineering of Large-Scale Network Traffic Analytics",
  subtitle: "Vectorisation, Parallel Processing, and I/O Optimisation on BigFlow-NIDS V2 (~66.9M Records)",
  course: "High Performance Computing — EPGD AI/ML, IIT Bombay",
  author: "Sanket Saurav",
  authorEmail: "",
  researchQuestion: "How can a very large network-traffic dataset (66.9M flows, 13+ GB) be processed efficiently, and how can we determine which performance engineering improvements are real, correct, measurable and reproducible?",
  datasetName: "BigFlow-NIDS Version 2",
  totalRecords: 66935021,
  totalAttributes: 55,
  numericAttributes: 52,
  primaryProjectRoot: "/content/drive/MyDrive/v1_BigFlow_NIDS_HPC",
  executionRoot: "/content/drive/MyDrive/v1_BigFlow_NIDS_HPC",
  activeRunId: "20261028T130007Z",
  historicalRunId: "20261028T063348Z",
  methodologySteps: [
    { step: 1, name: "Environment & Toolchains", desc: "Hardware affinity, cgroup quotas, compiler optimizations, OpenMP probe, and reproducibility contract." },
    { step: 2, name: "Dataset Validation", desc: "SHA-256 archive checksum verification, nested zip inventory, partition schema mismatch diagnostic, and 13.03 GB CSV line-by-line streaming." },
    { step: 3, name: "Baseline Analytics", desc: "Full-dataset 66.9M-row all-column baseline comparing CSV and Parquet streaming throughput, CPU usage, and repeated variance." },
    { step: 4, name: "Profiling & Bottleneck Decomposition", desc: "cProfile diagnostics and 7-stage timing decomposition revealing the 91.4% CSV parsing bottleneck vs Parquet compute dominance." },
    { step: 5, name: "Vectorisation & JIT Compilation", desc: "Evaluating Pandas reference, contiguous float64 NumPy vectorisation, and Numba JIT; 416-test correctness gate." },
    { step: 6, name: "Parallel Processing & OpenMP", desc: "C serial vs OpenMP thread scaling (1, 2, 4, 8 threads), kernel vs end-to-end timings, parallel overhead, and the 8-thread scaling penalty." },
    { step: 7, name: "I/O & Column Projection", desc: "Full vs selected-column scans on CSV and Parquet, 2.96s (22.6M rows/s) projected reads, and partition-wise throughput analysis." },
    { step: 8, name: "Correctness, Reproducibility & Synthesis", desc: "100% row coverage gates, numerical tolerances, repeatability inventory, Amdahl's Law modeling, and performance claim guards." }
  ]
};

export const ENVIRONMENT_DATA: EnvironmentInfo = {
  runId: "20261028_075446",
  timestampUtc: "2026-10-28T07:54:46Z",
  platform: "Linux-6.6.159+-x86_64-with-glibc2.39",
  os: "Ubuntu 24.04.1 LTS (Noble Numbat)",
  kernel: "6.6.159+ #1 SMP Thu Oct 22 03:07:54 UTC 2026",
  pythonVersion: "3.13.18 (main, Oct 26 2026, 15:28:15) [GCC 13.3.0]",
  processor: "x86_64 (Haswell architecture)",
  logicalCpus: 8,
  affinityCpus: [0, 1, 2, 3, 4, 5, 6, 7],
  cgroupCpuMax: "max 100000 (No quota throttling, 100ms period)",
  cgroupMemoryMax: "max (Uncapped container memory)",
  memoryTotalBytes: 54750392320,
  memoryAvailableBytes: 53136801792,
  memoryUsedPercent: 2.9,
  storageTotalBytes: 242486079488,
  storageFreeBytes: 194562277376,
  storageUsedPercent: 19.8,
  packages: {
    numpy: "2.1.3",
    pandas: "2.2.3",
    pyarrow: "23.0.1",
    polars: "1.35.2",
    matplotlib: "3.10.0",
    psutil: "5.9.5",
    numba: "0.61.2",
    scipy: "1.16.3",
    pytest: "8.4.2",
    threadpoolctl: "3.7.0"
  },
  toolchain: {
    cc: "/usr/bin/cc (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0",
    gcc: "/usr/bin/gcc (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0",
    gplusplus: "/usr/bin/g++ (Ubuntu 13.3.0-6ubuntu2~24.04.1) 13.3.0",
    mpicc: "/usr/bin/mpicc (gcc 13.3.0 wrapper)",
    mpirun: "mpirun (Open MPI) 4.1.6",
    make: "GNU Make 4.3 (Built for x86_64-pc-linux-gnu)",
    clang: null,
    mpi4py: "NOT AVAILABLE (ModuleNotFoundError: No module named 'mpi4py')"
  },
  smokeTest: {
    serialChecksum: "47999055",
    openmpChecksum: "47999055",
    checksumsMatch: true,
    openmpVersion: "201511 (OpenMP 4.5)",
    openmpThreadsDefault: 8,
    openmpThreads4Checksum: "47999055"
  }
};

export const DATASET_VALIDATION_DATA: DatasetStats = {
  name: "BigFlow-NIDS",
  version: "Version 2 (Merged Parquet & CSV)",
  citation: "Mendeley Data / Elsevier - Large-Scale Network Intrusion Detection Benchmark",
  totalRecords: 66935021,
  attributesCount: 55,
  csvFileName: "BigFlow-NIDS-V2.csv",
  csvSizeBytes: 13995435340,
  csvSizeGiB: 13.034,
  parquetPartitionsCount: 67,
  parquetTotalSizeBytes: 3040466914,
  parquetTotalSizeGiB: 2.832,
  sha256Mendeley: "d7012a3fbfb38b97e994892de7869ada410154715a7e294acd877b00f97e3e4b",
  sha256Actual: "d7012a3fbfb38b97e994892de7869ada410154715a7e294acd877b00f97e3e4b",
  sha256Match: true,
  zipFiles: [
    {
      name: "BigFlow-NIDS.zip (Outer Master)",
      sizeBytes: 5221498401,
      sizeFormatted: "4.86 GiB",
      uncompressedSizeFormatted: "4.86 GiB (Contains 2 nested zips)",
      status: "PASS (SHA-256 Validated)"
    },
    {
      name: "BigFlow-NIDS-CSV.zip (Nested)",
      sizeBytes: 2606990924,
      sizeFormatted: "2.43 GiB",
      uncompressedSizeFormatted: "13.03 GiB (1 CSV file)",
      status: "PASS (Extracted & Stream Scanned)"
    },
    {
      name: "BigFlow-NIDS-V2-Merged-Parquet.zip (Nested)",
      sizeBytes: 2608497677,
      sizeFormatted: "2.43 GiB",
      uncompressedSizeFormatted: "2.83 GiB (67 Parquet partitions)",
      status: "PASS (Metadata & Schema Verified)"
    }
  ],
  schemaVariants: {
    group1Count: 14,
    group1Files: ["merged_part_0", "1", "12", "17", "23", "28", "34", "4", "40", "45", "51", "56", "6", "62"],
    group1Types: "SRC_TO_DST_SECOND_BYTES & DST_TO_SRC_SECOND_BYTES: int64 (nullable)",
    group2Count: 53,
    group2Files: ["merged_part_10..11", "13..16", "18..22", "24..27", "29..33", "35..39", "41..44", "46..50", "52..55", "57..61", "63..66", "7..9"],
    group2Types: "SRC_TO_DST_SECOND_BYTES & DST_TO_SRC_SECOND_BYTES: double (nullable)",
    fractionalSampleCount: 549819,
    sampledRows: 6700000,
    totalKnownNullsSecondBytes: 450775
  },
  attackDistribution: [
    { label: "Benign", count: 74689, percentage: 55.74, type: "benign" },
    { label: "DDoS", count: 22342, percentage: 16.67, type: "attack" },
    { label: "DoS", count: 16286, percentage: 12.15, type: "attack" },
    { label: "xss", count: 4958, percentage: 3.70, type: "attack" },
    { label: "Reconnaissance", count: 3635, percentage: 2.71, type: "attack" },
    { label: "scanning", count: 3438, percentage: 2.57, type: "attack" },
    { label: "password", count: 3134, percentage: 2.34, type: "attack" },
    { label: "DDOS_attack-HOIC", count: 2052, percentage: 1.53, type: "attack" },
    { label: "Backdoor", count: 636, percentage: 0.47, type: "attack" },
    { label: "DDoS_attacks-LOIC-HTTP", count: 605, percentage: 0.45, type: "attack" },
    { label: "SSH-Bruteforce", count: 590, percentage: 0.44, type: "attack" },
    { label: "Infilteration", count: 503, percentage: 0.38, type: "attack" },
    { label: "Bot", count: 329, percentage: 0.25, type: "attack" },
    { label: "DoS_attacks-Hulk", count: 291, percentage: 0.22, type: "attack" },
    { label: "FTP-BruteForce", count: 275, percentage: 0.21, type: "attack" },
    { label: "Exploits", count: 65, percentage: 0.05, type: "attack" },
    { label: "Fuzzers", count: 59, percentage: 0.04, type: "attack" },
    { label: "DoS_attacks-Slowloris", count: 41, percentage: 0.03, type: "attack" },
    { label: "Generic", count: 27, percentage: 0.02, type: "attack" },
    { label: "mitm", count: 19, percentage: 0.01, type: "attack" }
  ],
  csvStreamScan: {
    rowsScanned: 66935021,
    wrongWidthRows: 0,
    parseErrors: 0,
    elapsedSeconds: 296.8,
    status: "PASS (Full 13.03 GB Line-by-Line Verified)"
  }
};

export const BASELINE_SINGLE_RUN: BaselineBenchmark[] = [
  {
    storageFormat: "CSV",
    rowsProcessed: 66935021,
    wallSeconds: 675.734,
    processCpuSeconds: 655.227,
    rowsPerSecond: 99055.3,
    mibPerSecond: 19.75,
    peakRssGib: 0.447,
    inputSizeGib: 13.034,
    batchesProcessed: 268,
    status: "success",
    fullExpectedRows: true
  },
  {
    storageFormat: "Parquet",
    rowsProcessed: 66935021,
    wallSeconds: 332.254,
    processCpuSeconds: 216.802,
    rowsPerSecond: 201457.2,
    mibPerSecond: 8.73,
    peakRssGib: 0.905,
    inputSizeGib: 2.832,
    batchesProcessed: 268,
    status: "success",
    fullExpectedRows: true
  }
];

export const BASELINE_REPEATED_DATA: RepeatSummary[] = [
  {
    storageFormat: "CSV",
    repeats: 3,
    meanSeconds: 771.568,
    medianSeconds: 784.613,
    stdSeconds: 29.766,
    minSeconds: 737.506,
    maxSeconds: 792.584,
    meanRowsPerSecond: 86839.9,
    allRowsOk: true
  },
  {
    storageFormat: "Parquet (Series 1)",
    repeats: 3,
    meanSeconds: 137.424,
    medianSeconds: 124.696,
    stdSeconds: 22.498,
    minSeconds: 124.176,
    maxSeconds: 163.401,
    meanRowsPerSecond: 495151.6,
    allRowsOk: true
  },
  {
    storageFormat: "Parquet (Series 2 - Warm)",
    repeats: 3,
    meanSeconds: 124.199,
    medianSeconds: 123.811,
    stdSeconds: 1.510,
    minSeconds: 122.920,
    maxSeconds: 125.864,
    meanRowsPerSecond: 538988.0,
    allRowsOk: true
  }
];

export const PROFILING_STAGES_DATA: ProfilingStage[] = [
  {
    format: "CSV",
    stage: "raw_sequential_io_scan",
    stageDisplayName: "1. Raw Byte Scan (OS Disk I/O)",
    wallSeconds: 162.812,
    percentageOfStaged: 28.54,
    rowsProcessed: null,
    scope: "All 13.99 GB raw bytes",
    notes: "Raw byte streaming; cache state uncontrolled (81.98 MiB/s)."
  },
  {
    format: "CSV",
    stage: "csv_read_parse",
    stageDisplayName: "2. Read & Parse (pandas chunked)",
    wallSeconds: 534.986,
    percentageOfStaged: 93.79,
    rowsProcessed: 66935021,
    scope: "All 66.9M rows / 55 columns",
    notes: "CSV I/O and text string parsing combined by pandas."
  },
  {
    format: "CSV",
    stage: "conversion",
    stageDisplayName: "3. Type Conversion",
    wallSeconds: 8.828,
    percentageOfStaged: 1.55,
    rowsProcessed: 66935021,
    scope: "All 66.9M rows / 52 numeric columns",
    notes: "Explicit numeric conversion; instrumented stage."
  },
  {
    format: "CSV",
    stage: "numerical_kernel",
    stageDisplayName: "4. Numerical Kernel",
    wallSeconds: 14.267,
    percentageOfStaged: 2.50,
    rowsProcessed: 66935021,
    scope: "All 66.9M rows / 52 numeric columns",
    notes: "Finite mask preparation in memory."
  },
  {
    format: "CSV",
    stage: "aggregation",
    stageDisplayName: "5. Aggregation & Reductions",
    wallSeconds: 25.812,
    percentageOfStaged: 4.53,
    rowsProcessed: 66935021,
    scope: "All 66.9M rows / 52 numeric columns",
    notes: "Mergeable summary updates (sum, min, max, nulls)."
  },
  {
    format: "CSV",
    stage: "unattributed",
    stageDisplayName: "6. Text Tokenizer & I/O Overhead",
    wallSeconds: 521.507,
    percentageOfStaged: 91.43,
    rowsProcessed: 66935021,
    scope: "All 66.9M rows",
    notes: "Dominant bottleneck! Line splitting, string decoding, and DataFrame boxing."
  },
  {
    format: "Parquet",
    stage: "raw_sequential_io_scan",
    stageDisplayName: "1. Raw Byte Scan (OS Disk I/O)",
    wallSeconds: 157.503,
    percentageOfStaged: 252.45,
    rowsProcessed: null,
    scope: "All 3.04 GB partition bytes",
    notes: "Sum of per-partition raw scans; cache state uncontrolled."
  },
  {
    format: "Parquet",
    stage: "parquet_read_decode",
    stageDisplayName: "2. Read & Decompress (PyArrow)",
    wallSeconds: 13.453,
    percentageOfStaged: 21.56,
    rowsProcessed: 66935021,
    scope: "All 66.9M rows / 55 columns",
    notes: "Arrow record batches decoded at 4,975,582 rows/s!"
  },
  {
    format: "Parquet",
    stage: "conversion",
    stageDisplayName: "3. Type Conversion",
    wallSeconds: 13.021,
    percentageOfStaged: 20.87,
    rowsProcessed: 66935021,
    scope: "All 66.9M rows / 52 numeric columns",
    notes: "Arrow-to-Pandas plus numeric conversion."
  },
  {
    format: "Parquet",
    stage: "numerical_kernel",
    stageDisplayName: "4. Numerical Kernel",
    wallSeconds: 11.244,
    percentageOfStaged: 18.02,
    rowsProcessed: 66935021,
    scope: "All 66.9M rows / 52 numeric columns",
    notes: "Finite mask preparation in memory."
  },
  {
    format: "Parquet",
    stage: "aggregation",
    stageDisplayName: "5. Aggregation & Reductions",
    wallSeconds: 24.811,
    percentageOfStaged: 39.77,
    rowsProcessed: 66935021,
    scope: "All 66.9M rows / 52 numeric columns",
    notes: "Mergeable summary updates (sum, min, max, nulls)."
  },
  {
    format: "Parquet",
    stage: "unattributed",
    stageDisplayName: "6. Framework & Python Overhead",
    wallSeconds: 13.313,
    percentageOfStaged: 21.34,
    rowsProcessed: 66935021,
    scope: "All 66.9M rows",
    notes: "Total staged end-to-end time: 62.39s (1.07M rows/s)."
  }
];

export const VECTORISATION_DATA: VectorisationBenchmark[] = [
  {
    storageFormat: "CSV",
    implementation: "reference",
    rowsProcessed: 66935021,
    wallSeconds: 571.595,
    processCpuSeconds: 548.367,
    rowsPerSecond: 117102.2,
    peakRssMb: 601.2,
    speedupVsReference: 1.000,
    batchOpSeconds: 42.943,
    unattributedSeconds: 528.652,
    status: "success"
  },
  {
    storageFormat: "CSV",
    implementation: "vectorised",
    rowsProcessed: 66935021,
    wallSeconds: 570.119,
    processCpuSeconds: 550.882,
    rowsPerSecond: 117405.3,
    peakRssMb: 603.2,
    speedupVsReference: 1.003,
    batchOpSeconds: 39.505,
    unattributedSeconds: 530.615,
    status: "success"
  },
  {
    storageFormat: "CSV",
    implementation: "numba",
    rowsProcessed: 66935021,
    wallSeconds: 607.213,
    processCpuSeconds: 587.211,
    rowsPerSecond: 110233.2,
    peakRssMb: 588.0,
    speedupVsReference: 0.941,
    batchOpSeconds: 16.069,
    unattributedSeconds: 591.144,
    status: "success"
  },
  {
    storageFormat: "Parquet",
    implementation: "reference",
    rowsProcessed: 66935021,
    wallSeconds: 245.867,
    processCpuSeconds: 127.978,
    rowsPerSecond: 272240.7,
    peakRssMb: 879.6,
    speedupVsReference: 1.000,
    batchOpSeconds: 39.541,
    unattributedSeconds: 206.326,
    status: "success"
  },
  {
    storageFormat: "Parquet",
    implementation: "vectorised",
    rowsProcessed: 66935021,
    wallSeconds: 55.907,
    processCpuSeconds: 109.765,
    rowsPerSecond: 1197253.0,
    peakRssMb: 908.3,
    speedupVsReference: 4.398,
    batchOpSeconds: 40.329,
    unattributedSeconds: 15.579,
    status: "success"
  },
  {
    storageFormat: "Parquet",
    implementation: "numba",
    rowsProcessed: 66935021,
    wallSeconds: 32.010,
    processCpuSeconds: 87.678,
    rowsPerSecond: 2091041.0,
    peakRssMb: 909.5,
    speedupVsReference: 7.681,
    batchOpSeconds: 16.226,
    unattributedSeconds: 15.784,
    status: "success"
  }
];

export const PARALLEL_SCALING_DATA: ParallelScalingBenchmark[] = [
  {
    storageFormat: "Parquet",
    implementation: "Python",
    threads: 1,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 0.637,
    endToEndSeconds: 117.037,
    kernelSpeedupVsCSerial: 0.444,
    endToEndSpeedupVsCSerial: 0.444,
    parallelEfficiency: null,
    overheadSeconds: null,
    status: "success"
  },
  {
    storageFormat: "Parquet",
    implementation: "C_serial",
    threads: 1,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 0.283,
    endToEndSeconds: 51.952,
    kernelSpeedupVsCSerial: 1.000,
    endToEndSpeedupVsCSerial: 1.000,
    parallelEfficiency: null,
    overheadSeconds: 0.0,
    status: "success"
  },
  {
    storageFormat: "Parquet",
    implementation: "OpenMP",
    threads: 1,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 0.100,
    endToEndSeconds: 52.810,
    kernelSpeedupVsCSerial: 2.821,
    endToEndSpeedupVsCSerial: 0.984,
    parallelEfficiency: 2.821,
    overheadSeconds: -0.183,
    status: "success"
  },
  {
    storageFormat: "Parquet",
    implementation: "OpenMP",
    threads: 2,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 0.082,
    endToEndSeconds: 52.372,
    kernelSpeedupVsCSerial: 3.460,
    endToEndSpeedupVsCSerial: 0.992,
    parallelEfficiency: 1.730,
    overheadSeconds: -0.201,
    status: "success"
  },
  {
    storageFormat: "Parquet",
    implementation: "OpenMP",
    threads: 4,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 0.075,
    endToEndSeconds: 52.484,
    kernelSpeedupVsCSerial: 3.775,
    endToEndSpeedupVsCSerial: 0.990,
    parallelEfficiency: 0.944,
    overheadSeconds: -0.208,
    status: "success"
  },
  {
    storageFormat: "Parquet",
    implementation: "OpenMP",
    threads: 8,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 1.062,
    endToEndSeconds: 50.810,
    kernelSpeedupVsCSerial: 0.266,
    endToEndSpeedupVsCSerial: 1.022,
    parallelEfficiency: 0.033,
    overheadSeconds: 0.779,
    status: "success"
  },
  {
    storageFormat: "CSV",
    implementation: "Python",
    threads: 1,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 0.748,
    endToEndSeconds: 192.344,
    kernelSpeedupVsCSerial: 0.387,
    endToEndSpeedupVsCSerial: 0.718,
    parallelEfficiency: null,
    overheadSeconds: null,
    status: "success"
  },
  {
    storageFormat: "CSV",
    implementation: "C_serial",
    threads: 1,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 0.290,
    endToEndSeconds: 138.196,
    kernelSpeedupVsCSerial: 1.000,
    endToEndSpeedupVsCSerial: 1.000,
    parallelEfficiency: null,
    overheadSeconds: 0.0,
    status: "success"
  },
  {
    storageFormat: "CSV",
    implementation: "OpenMP",
    threads: 1,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 0.115,
    endToEndSeconds: 118.127,
    kernelSpeedupVsCSerial: 2.522,
    endToEndSpeedupVsCSerial: 1.170,
    parallelEfficiency: 2.522,
    overheadSeconds: -0.175,
    status: "success"
  },
  {
    storageFormat: "CSV",
    implementation: "OpenMP",
    threads: 2,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 0.111,
    endToEndSeconds: 124.073,
    kernelSpeedupVsCSerial: 2.602,
    endToEndSpeedupVsCSerial: 1.114,
    parallelEfficiency: 1.301,
    overheadSeconds: -0.178,
    status: "success"
  },
  {
    storageFormat: "CSV",
    implementation: "OpenMP",
    threads: 4,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 0.125,
    endToEndSeconds: 138.253,
    kernelSpeedupVsCSerial: 2.320,
    endToEndSpeedupVsCSerial: 0.999,
    parallelEfficiency: 0.580,
    overheadSeconds: -0.165,
    status: "success"
  },
  {
    storageFormat: "CSV",
    implementation: "OpenMP",
    threads: 8,
    kernelColumn: "IN_BYTES",
    rowsProcessed: 66935021,
    kernelSeconds: 1.995,
    endToEndSeconds: 172.112,
    kernelSpeedupVsCSerial: 0.145,
    endToEndSpeedupVsCSerial: 0.803,
    parallelEfficiency: 0.018,
    overheadSeconds: 1.706,
    status: "success"
  }
];

export const AMDAHL_ANALYSIS_DATA: AmdahlAnalysis[] = [
  { storageFormat: "Parquet", threads: 1, cSerialKernelSeconds: 0.283030, openmpKernelSeconds: 0.100318, observedKernelSpeedup: 2.821330, serialFractionEstimate: null },
  { storageFormat: "Parquet", threads: 2, cSerialKernelSeconds: 0.283030, openmpKernelSeconds: 0.081806, observedKernelSpeedup: 3.459783, serialFractionEstimate: -0.421929 },
  { storageFormat: "Parquet", threads: 4, cSerialKernelSeconds: 0.283030, openmpKernelSeconds: 0.074976, observedKernelSpeedup: 3.774948, serialFractionEstimate: 0.019872 },
  { storageFormat: "Parquet", threads: 8, cSerialKernelSeconds: 0.283030, openmpKernelSeconds: 1.062156, observedKernelSpeedup: 0.266467, serialFractionEstimate: null },
  { storageFormat: "CSV", threads: 1, cSerialKernelSeconds: 0.289673, openmpKernelSeconds: 0.114872, observedKernelSpeedup: 2.521705, serialFractionEstimate: null },
  { storageFormat: "CSV", threads: 2, cSerialKernelSeconds: 0.289673, openmpKernelSeconds: 0.111313, observedKernelSpeedup: 2.602322, serialFractionEstimate: -0.231456 },
  { storageFormat: "CSV", threads: 4, cSerialKernelSeconds: 0.289673, openmpKernelSeconds: 0.124855, observedKernelSpeedup: 2.320067, serialFractionEstimate: 0.241363 },
  { storageFormat: "CSV", threads: 8, cSerialKernelSeconds: 0.289673, openmpKernelSeconds: 1.995456, observedKernelSpeedup: 0.145166, serialFractionEstimate: null }
];

export const IO_BENCHMARK_DATA: IOBenchmark[] = [
  {
    label: "CSV_all_columns",
    displayName: "CSV Full Scan (55 Columns)",
    storageFormat: "CSV",
    scanScope: "All 55 columns (full dataset streaming)",
    fileSizeBytesProxy: 13995435340,
    fileSizeFormatted: "13.03 GiB",
    wallSeconds: 553.611,
    processCpuSeconds: 531.099,
    cpuToWallRatio: 0.959,
    rowsProcessed: 66935021,
    rowsPerSecond: 120906.3,
    throughputProxyMibS: 24.11,
    peakRssDeltaMb: 283.7,
    rowsOk: true
  },
  {
    label: "CSV_selected_columns",
    displayName: "CSV Projected (2 Columns: FLOW_START & Label)",
    storageFormat: "CSV",
    scanScope: "Selected 2 columns (usecols)",
    fileSizeBytesProxy: 13995435340,
    fileSizeFormatted: "13.03 GiB (Scans full file text)",
    wallSeconds: 198.396,
    processCpuSeconds: 179.468,
    cpuToWallRatio: 0.905,
    rowsProcessed: 66935021,
    rowsPerSecond: 337380.5,
    throughputProxyMibS: 67.27,
    peakRssDeltaMb: 31.1,
    rowsOk: true
  },
  {
    label: "Parquet_all_columns",
    displayName: "Parquet Full Scan (55 Columns, 67 Parts)",
    storageFormat: "Parquet",
    scanScope: "All 55 columns (partition-wise)",
    fileSizeBytesProxy: 3040466914,
    fileSizeFormatted: "2.83 GiB",
    wallSeconds: 143.343,
    processCpuSeconds: 66.046,
    cpuToWallRatio: 0.461,
    rowsProcessed: 66935021,
    rowsPerSecond: 466956.7,
    throughputProxyMibS: 20.23,
    peakRssDeltaMb: 552.0,
    rowsOk: true
  },
  {
    label: "Parquet_selected_columns",
    displayName: "Parquet Projected (2 Columns: Columnar Skip)",
    storageFormat: "Parquet",
    scanScope: "Selected 2 columns (columnar projection)",
    fileSizeBytesProxy: 3040466914,
    fileSizeFormatted: "2.83 GiB (Only reads needed chunks)",
    wallSeconds: 2.964,
    processCpuSeconds: 2.697,
    cpuToWallRatio: 0.910,
    rowsProcessed: 66935021,
    rowsPerSecond: 22585379.4,
    throughputProxyMibS: 978.40,
    peakRssDeltaMb: 0.016,
    rowsOk: true
  }
];

export const IO_REPEATED_DATA: RepeatSummary[] = [
  {
    storageFormat: "CSV",
    label: "CSV_all_columns",
    repeats: 3,
    meanSeconds: 616.263,
    medianSeconds: 629.557,
    stdSeconds: 40.953,
    minSeconds: 570.314,
    maxSeconds: 648.917,
    meanRowsPerSecond: 108945.0,
    allRowsOk: true
  },
  {
    storageFormat: "CSV",
    label: "CSV_selected_columns",
    repeats: 3,
    meanSeconds: 228.136,
    medianSeconds: 212.172,
    stdSeconds: 34.131,
    minSeconds: 204.913,
    maxSeconds: 267.324,
    meanRowsPerSecond: 297505.5,
    allRowsOk: true
  },
  {
    storageFormat: "Parquet",
    label: "Parquet_all_columns",
    repeats: 3,
    meanSeconds: 18.217,
    medianSeconds: 17.862,
    stdSeconds: 0.867,
    minSeconds: 17.585,
    maxSeconds: 19.206,
    meanRowsPerSecond: 3679652.0,
    allRowsOk: true
  },
  {
    storageFormat: "Parquet",
    label: "Parquet_selected_columns",
    repeats: 3,
    meanSeconds: 2.614,
    medianSeconds: 2.610,
    stdSeconds: 0.067,
    minSeconds: 2.549,
    maxSeconds: 2.683,
    meanRowsPerSecond: 25617710.0,
    allRowsOk: true
  }
];

export const CORRECTNESS_GATES = [
  {
    experiment: "Dataset Integrity & Extraction",
    status: "PASS",
    details: "Mendeley SHA-256 matches exactly; 66,935,021 rows verified across CSV and 67 Parquet files; 0 bad field widths."
  },
  {
    experiment: "Baseline Row Coverage",
    status: "PASS",
    details: "100% row coverage (66,935,021 / 66,935,021) in both CSV and Parquet; 268 batches processed without omission."
  },
  {
    experiment: "Vectorisation Numeric Equivalence",
    status: "PASS",
    details: "416 out of 416 statistical equivalence checks pass across all 52 numeric attributes (exact counts, min, max; sum within 1e-10 relative tolerance)."
  },
  {
    experiment: "C & OpenMP Parallel Kernels",
    status: "PASS",
    details: "10/10 multi-threaded runs match serial C and Python reference within floating-point reduction tolerance; 4 synthetic corner cases pass."
  },
  {
    experiment: "I/O Column Projection Coverage",
    status: "PASS",
    details: "All four full-data scan workloads processed exactly 66,935,021 rows; 0 batch drops."
  }
];

export const PERFORMANCE_CLAIM_GUARD = {
  directlyMeasured: [
    "Wall time elapsed (seconds via time.perf_counter)",
    "Process CPU time (seconds via time.process_time)",
    "Throughput in rows/second and proxy MiB/second",
    "Sampled process RSS memory footprint (bytes via psutil)",
    "Kernel-only runtime vs end-to-end workload runtime",
    "Speedup ratios relative to identical-format references",
    "Repeated run variance (mean, median, standard deviation)"
  ],
  unmeasuredLimitations: [
    "Hardware cache misses (PMU counters were blocked in Colab container permissions)",
    "Memory bandwidth saturation (cannot be asserted from wall time alone)",
    "Cold-cache state (OS page cache cannot be flushed in user-space Cloud instances)",
    "Row-wise record equivalence (matching schema and row counts do not prove identical row-by-row values)",
    "Transient memory spikes (RSS sampled at batch boundaries may miss intra-batch peak allocations)"
  ],
  prohibitedClaims: [
    "Claiming memory-bandwidth bottleneck from wall-time alone without PMU counter logs",
    "Presenting file-size throughput proxy as physical read bandwidth for projected Parquet scans",
    "Claiming end-to-end speedup from a kernel-only OpenMP optimization",
    "Reporting single-run results as generalizable without repeat variance disclosure"
  ]
};
