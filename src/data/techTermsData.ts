// BigFlow-NIDS HPC Capstone: Technical Terms Dictionary
// Sourced from Lecture Transcripts & Course Materials by Prof. Shiva Gopalakrishnan (IIT Bombay)

export interface TechTermDefinition {
  term: string;
  category: "Performance Law" | "Architecture & Memory" | "Parallel Computing" | "Compiler & Vectorisation" | "I/O & Storage" | "Profiling & Measurement";
  shortDef: string;
  lectureExplanation: string;
  formulaOrCode?: string;
  displayKind?: 'formula' | 'code';
  capstoneRole: string;
  lectureReference: string;
}

export const TECH_TERMS_DICTIONARY: Record<string, TechTermDefinition> = {
  "amdahl's law": {
    term: "Amdahl's Law",
    category: "Performance Law",
    shortDef: "A fundamental law stating that speedup from parallelization is strictly bounded by the serial fraction of the application.",
    lectureExplanation: "In HPC, Amdahl's Law models the theoretical maximum speedup achievable by parallelizing a portion of a program. If a fraction (1 - p) of a program is strictly serial, the overall speedup can never exceed 1 / (1 - p), regardless of how many CPU cores or parallel processors are added.",
    formulaOrCode: "S(N) = \\frac{1}{(1 - p) + \\frac{p}{N}} \\quad \\lim_{N \\to \\infty} S(N) = \\frac{1}{1 - p}",
    displayKind: "formula",
    capstoneRole: "Explains the central paradox of this capstone: accelerating the C/OpenMP numerical kernel by 3.77x resulted in an overall end-to-end speedup of only 0.99x because the kernel accounted for only 0.6% of total pipeline runtime (p = 0.006).",
    lectureReference: "HPC Lecture Week 1-2 & Python Reference Code: Prof. Shiva Gopalakrishnan"
  },
  "gustafson's law": {
    term: "Gustafson's Law",
    category: "Performance Law",
    shortDef: "Weak scaling model stating that as problem size scales proportionally with processor count, the parallel speedup scales linearly.",
    lectureExplanation: "Unlike Amdahl's Law which assumes fixed problem size (strong scaling), Gustafson's Law observes that with more computing power, scientists and engineers increase the dataset size, keeping the parallel portion dominant.",
    formulaOrCode: "S_{\\text{scaled}}(N) = N - \\alpha (N - 1) = \\alpha + N(1 - \\alpha)",
    displayKind: "formula",
    capstoneRole: "Demonstrates how processing the full 66.9M dataset enables better resource efficiency compared to small-sample workloads where initialization overhead dominates.",
    lectureReference: "HPC Lecture Week 2 (Parallel Performance Models)"
  },
  "roofline model": {
    term: "Roofline Model",
    category: "Architecture & Memory",
    shortDef: "Visual performance bound relating operational intensity to peak floating-point compute and memory bandwidth limits.",
    lectureExplanation: "The Roofline Model provides a simple, intuitive bound on application performance based on the machine's peak compute capacity (GFLOP/s) and peak memory bandwidth (GB/s). A workload is either memory-bandwidth bound (slanted roofline) or compute bound (flat roofline).",
    formulaOrCode: "P = \\min\\left(\\text{Peak FLOP/s}, \\text{Operational Intensity} \\times \\text{Memory Bandwidth}\\right)",
    displayKind: "formula",
    capstoneRole: "Categorizes our network-traffic pipeline: CSV parsing is severely memory-bandwidth bound (0.01 FLOPs/Byte), while compiled Numba/C kernels approach the transition knee (3.8 FLOPs/Byte).",
    lectureReference: "HPC Lecture Week 3 (Architecture Foundations & Memory Hierarchy)"
  },
  "arithmetic intensity": {
    term: "Arithmetic / Operational Intensity",
    category: "Architecture & Memory",
    shortDef: "The ratio of floating-point arithmetic operations performed to the number of bytes transferred to/from main memory.",
    lectureExplanation: "Calculated as FLOPs per Byte of DRAM traffic. High arithmetic intensity (e.g. dense matrix multiplication O(N^3)/O(N^2)) allows full utilization of vector ALUs; low intensity (e.g. data filtering, streaming I/O) means the CPU stalls waiting for data.",
    formulaOrCode: "I = \\frac{\\text{Total Floating-Point Operations (FLOPs)}}{\\text{Total DRAM Bytes Transferred}} \\quad [\\text{FLOPs/Byte}]",
    displayKind: "formula",
    capstoneRole: "Reveals that network telemetry analysis has intrinsically low arithmetic intensity (~0.1 to 1.5 FLOPs/Byte), making memory layout and columnar compression far more impactful than raw clock frequency.",
    lectureReference: "HPC Lecture Week 3 & Capstone Experiment Planning"
  },
  "simd": {
    term: "SIMD (Single Instruction, Multiple Data)",
    category: "Compiler & Vectorisation",
    shortDef: "Hardware vector execution units that process multiple data elements simultaneously in a single CPU instruction cycle.",
    lectureExplanation: "Modern processors feature wide vector registers (e.g. 128-bit SSE, 256-bit AVX2, 512-bit AVX-512) capable of operating on multiple 32-bit or 64-bit numbers in parallel. Rather than executing one addition per instruction, SIMD instructions execute 4, 8, or 16 additions per clock cycle.",
    formulaOrCode: "__m256d vec_c = _mm256_add_pd(vec_a, vec_b); // 4 doubles in 1 cycle",
    displayKind: "code",
    capstoneRole: "Employed via NumPy contiguous array operations and Numba JIT compiler to accelerate feature extraction by 7.68x over scalar Python code.",
    lectureReference: "HPC Lecture Week 4 (Vectorisation & SIMD Execution)"
  },
  "avx-512": {
    term: "AVX-512 / AVX2",
    category: "Architecture & Memory",
    shortDef: "Intel/AMD x86 instruction set extensions providing 512-bit and 256-bit vector registers (zmm0-zmm31).",
    lectureExplanation: "AVX-512 doubles the vector register width from 256 bits to 512 bits, enabling a single vector instruction to operate on eight 64-bit double-precision floats or sixteen 32-bit single-precision floats simultaneously.",
    formulaOrCode: "gcc -O3 -mavx512f -march=native -fopenmp ...",
    displayKind: "code",
    capstoneRole: "The native C kernel and Numba compiler automatically emit AVX2/AVX-512 instructions on the host x86_64 CPU to perform vector anomaly scoring across flow metrics.",
    lectureReference: "HPC Lecture Week 4 & C Toolchain Diagnostics"
  },
  "openmp": {
    term: "OpenMP",
    category: "Parallel Computing",
    shortDef: "Standardized multi-platform API for shared-memory multiprocessing programming in C, C++, and Fortran.",
    lectureExplanation: "OpenMP uses compiler directives (`#pragma omp parallel for`), library routines, and environment variables to spawn a team of threads that execute loop iterations concurrently across CPU cores sharing a unified memory space.",
    formulaOrCode: "#pragma omp parallel for schedule(static) num_threads(4)\nfor (long i = 0; i < N; i++) {\n  scores[i] = compute(flow[i]);\n}",
    displayKind: "code",
    capstoneRole: "Used in Notebook 05 to parallelize the numerical anomaly calculation, achieving 3.77x speedup on 4 threads on 66.9M records.",
    lectureReference: "HPC Lecture Week 4-5 (OpenMP Programming Model)"
  },
  "false sharing": {
    term: "False Sharing",
    category: "Architecture & Memory",
    shortDef: "Performance degradation when independent threads on different cores modify variables residing on the same 64-byte cache line.",
    lectureExplanation: "Even if threads do not share variables, if their distinct variables share the same hardware cache line (typically 64 bytes), the CPU cache coherence protocol (MESI) constantly invalidates the cache line across cores, causing severe bus traffic and slowdown.",
    formulaOrCode: "// Avoid: int count[NUM_THREADS];\n// Fix: struct alignas(64) ThreadData { int count; };",
    displayKind: "code",
    capstoneRole: "Prevented in our C/OpenMP kernels by partitioning loop bounds chunk-wise across large contiguous array slices rather than writing to shared adjacent scalar index counters.",
    lectureReference: "HPC Lecture Week 3 (Cache Coherence & Multi-threading Hazards)"
  },
  "cache line": {
    term: "Cache Line & Memory Hierarchy",
    category: "Architecture & Memory",
    shortDef: "The 64-byte unit of data transfer between CPU caches (L1, L2, L3) and main memory (DRAM).",
    lectureExplanation: "CPUs never fetch single bytes from DRAM; they fetch entire 64-byte cache lines. L1 cache access takes ~4-5 cycles, L2 ~14 cycles, L3 ~40-60 cycles, and main memory DRAM takes 200+ cycles. Spatial and temporal locality determine cache hit rates.",
    formulaOrCode: "T_{\\text{access}} = h_{\\text{L1}} t_{\\text{L1}} + (1 - h_{\\text{L1}})(h_{\\text{L2}} t_{\\text{L2}} + (1 - h_{\\text{L2}}) t_{\\text{L3}} + \\dots)",
    displayKind: "formula",
    capstoneRole: "Parquet contiguous column layout maximizes spatial cache locality: sequential floats fill 64-byte cache lines completely with useful data, unlike fragmented CSV text strings.",
    lectureReference: "HPC Lecture Week 3 (Memory Hierarchy & Latency Numbers)"
  },
  "numba jit": {
    term: "Numba JIT Compilation",
    category: "Compiler & Vectorisation",
    shortDef: "An LLVM-based just-in-time compiler that translates annotated Python/NumPy code into fast native machine code at runtime.",
    lectureExplanation: "Numba inspects Python functions decorated with `@njit`, infers concrete variable types from NumPy arrays, generates LLVM intermediate representation (IR), and compiles it directly into native x86 machine instructions, bypassing Python bytecode interpretation and the GIL.",
    formulaOrCode: "@njit(fastmath=True, parallel=False)\ndef compute_flow_kernel(src_bytes, dst_bytes, duration): ...",
    displayKind: "code",
    capstoneRole: "Achieved 2,091,066 rows/sec throughput (32.01s total) on 66.9M records, closing the performance gap between Python and compiled C.",
    lectureReference: "HPC Lecture Week 4 (Python Performance & Just-In-Time Compilers)"
  },
  "columnar projection": {
    term: "Columnar Projection (Parquet)",
    category: "I/O & Storage",
    shortDef: "Reading only the exact subset of required columns from storage, completely bypassing unreferenced columns on disk.",
    lectureExplanation: "In row-based formats (CSV), reading 2 columns out of 55 requires reading and parsing 100% of the file bytes. In columnar storage (Parquet), data is grouped by column, allowing the file reader to seek directly to the byte ranges of desired columns without touching the rest.",
    formulaOrCode: "\\text{Bytes Read} = \\sum_{c \\in \\text{Requested}} \\text{Size}(c) \\ll \\sum_{c=1}^{55} \\text{Size}(c)",
    displayKind: "formula",
    capstoneRole: "Produced the single largest optimization in the capstone: reading 2 projected columns took 2.96 seconds (22.58M rows/s) vs 143.34s for all 55 columns (48.4x speedup).",
    lectureReference: "HPC Lecture Week 6 (Parallel I/O & Storage Formats)"
  },
  "mmap": {
    term: "Memory-Mapped I/O (mmap)",
    category: "I/O & Storage",
    shortDef: "A system call mapping file contents directly into the process's virtual memory address space.",
    lectureExplanation: "mmap avoids copying file data from OS kernel buffers into user space buffers (zero-copy I/O). The kernel transparently pages in 4 KiB memory pages on demand as the application accesses memory pointers.",
    formulaOrCode: "void* addr = mmap(NULL, file_size, PROT_READ, MAP_SHARED, fd, 0);",
    displayKind: "code",
    capstoneRole: "Used by Arrow and PyArrow to map 67 Parquet partitions directly into virtual memory, eliminating user-space memory allocation bottlenecks during scan operations.",
    lectureReference: "HPC Lecture Week 6 (Operating Systems & I/O Optimisation)"
  },
  "cprofile & perf": {
    term: "cProfile & Linux perf",
    category: "Profiling & Measurement",
    shortDef: "Deterministic code profilers and hardware performance counter tools used to diagnose runtime bottlenecks.",
    lectureExplanation: "Profiling is the foundation of HPC performance engineering. `cProfile` tracks deterministic function call counts and cumulative duration in Python, while Linux `perf` samples CPU hardware performance monitoring units (PMU) for cache misses, branch mispredictions, and CPU cycles.",
    formulaOrCode: "python -m cProfile -o trace.prof script.py && perf stat -e cache-misses,cycles ./kernel",
    displayKind: "code",
    capstoneRole: "Discovered the 91.4% CSV string-parsing bottleneck in Notebook 03, preventing wasted effort on computational optimization before fixing the I/O layer.",
    lectureReference: "HPC Lecture Week 3 (Performance Profiling & Bottleneck Analysis)"
  },
  "clock_monotonic": {
    term: "POSIX CLOCK_MONOTONIC",
    category: "Profiling & Measurement",
    shortDef: "A steady, high-precision nanosecond hardware timer guaranteed never to step backwards.",
    lectureExplanation: "Wall-clock timers like `CLOCK_REALTIME` are subject to NTP time synchronization adjustments and daylight savings shifts, which corrupt micro-benchmarking. `CLOCK_MONOTONIC` counts monotonic CPU oscillator ticks since system boot.",
    formulaOrCode: "struct timespec t0, t1;\nclock_gettime(CLOCK_MONOTONIC, &t0);\n// ... benchmark workload ...\nclock_gettime(CLOCK_MONOTONIC, &t1);",
    displayKind: "code",
    capstoneRole: "All C and Python benchmarks in this capstone use monotonic nanosecond clocks (`time.perf_counter()` and `clock_gettime`) to ensure reproducible, sub-microsecond timing accuracy.",
    lectureReference: "HPC Lecture Week 3 & C Benchmarking Harnesses"
  },
  "peak rss": {
    term: "Peak Resident Set Size (RSS)",
    category: "Profiling & Measurement",
    shortDef: "The maximum amount of physical RAM actually held by a process in main memory during execution.",
    lectureExplanation: "Unlike virtual memory size (VSZ), which includes uncommitted address reservations, Resident Set Size (RSS) measures the physical 4 KiB memory pages pinned in DRAM. Exceeding physical RAM forces OS page swapping or OOM termination.",
    formulaOrCode: "\\text{RSS} = \\text{Active Physical Memory Pages} \\times 4\\text{ KiB} \\quad (\\text{VmHWM in /proc/self/status})",
    displayKind: "formula",
    capstoneRole: "Monitored across all runs to verify that chunked streaming maintains bounded memory (< 1.25 GiB) even when processing a 13.03 GiB dataset.",
    lectureReference: "HPC Lecture Week 3 (Memory Management in Data Pipelines)"
  },
  "thread barrier overhead": {
    term: "Thread Barrier Synchronization Overhead",
    category: "Parallel Computing",
    shortDef: "CPU cycles wasted when parallel threads must wait at synchronization points for the slowest thread to arrive.",
    lectureExplanation: "At the end of an OpenMP parallel loop, an implicit barrier synchronizes all threads. As thread count increases, minor work imbalances, OS scheduler interrupts, and memory bus stalls cause threads to wait, eroding parallel efficiency.",
    formulaOrCode: "T_{\\text{wait}} = \\max_{t} T_t - T_i \\quad \\text{(at OpenMP barrier)}",
    displayKind: "formula",
    capstoneRole: "Contributed to the 8-thread scaling cliff where kernel execution degraded from 0.075s to 1.062s due to barrier delays across hyperthreads.",
    lectureReference: "HPC Lecture Week 5 (Synchronization, Locks & Critical Sections)"
  },
  "instructions per cycle (ipc)": {
    term: "Instructions Per Cycle (IPC)",
    category: "Architecture & Memory",
    shortDef: "The average number of CPU instructions retired per processor clock cycle.",
    lectureExplanation: "Modern superscalar processors can retire 4+ instructions per cycle under optimal pipeline conditions. When instructions suffer L1/L2 cache misses or branch mispredictions, execution units stall, dropping IPC well below 1.0.",
    formulaOrCode: "\\text{IPC} = \\frac{\\text{Instructions Retired}}{\\text{CPU Clock Cycles}}",
    displayKind: "formula",
    capstoneRole: "Differentiates text parsing (low IPC ~0.4 due to branchy delimiter loops and memory stalls) from vectorized SIMD kernels (high IPC ~2.2 with unrolled arithmetic).",
    lectureReference: "HPC Lecture Week 3 (CPU Microarchitecture & Pipeline Hazards)"
  }
};

export function getTechTerm(query: string): TechTermDefinition | null {
  const norm = query.trim().toLowerCase();
  if (TECH_TERMS_DICTIONARY[norm]) {
    return TECH_TERMS_DICTIONARY[norm];
  }
  for (const [k, v] of Object.entries(TECH_TERMS_DICTIONARY)) {
    if (k.includes(norm) || norm.includes(k) || v.term.toLowerCase().includes(norm)) {
      return v;
    }
  }
  return null;
}
