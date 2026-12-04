# FlowPulse Dashboard

**Interactive Performance Engineering Demonstration for Large-Scale Network Traffic Analytics (BigFlow-NIDS v2)**

This repository is the **visual demonstration companion** to the main HPC Capstone repository ([`sanketsaurav2411/FlowPulse_v2`](https://github.com/sanketsaurav2411/FlowPulse_v2)). It provides an interactive web UI to explore the verified benchmark results, Roofline/Amdahl visualisations, C/OpenMP source comparisons, and run artifacts from the 66.9M-flow study—without requiring any dataset download or API keys.

---

## Preview

![Overview & KPIs](screenshots/BigFlow-NIDS_02_Overview_and_KPIs.png)

![Final Synthesis](screenshots/BigFlow-NIDS_11_Final_Synthesis.png)

---

## UI Feature Walkthrough (`screenshots/`)

| UI Section | Focus & Interactive Features | Screenshot |
| :--- | :--- | :--- |
| **Project Brief** | Scope, methodology, and BigFlow-NIDS v2 study framing | [View](screenshots/BigFlow-NIDS_01_Project_Brief.png) |
| **Overview & KPIs** | End-to-end speedup cards across storage, compute, and I/O | [View](screenshots/BigFlow-NIDS_02_Overview_and_KPIs.png) |
| **Dataset & Integrity** | 67-partition Parquet schema audit and 66.9M-row CSV validation | [View](screenshots/BigFlow-NIDS_03_Dataset_and_Integrity.png) |
| **Environment** | CPU/RAM topology, GCC/OpenMP checks, and STREAM Roofline | [View](screenshots/BigFlow-NIDS_04_Environment.png) |
| **Baseline** | Streaming CSV vs. single/multi-threaded Parquet comparison | [View](screenshots/BigFlow-NIDS_05_Baseline.png) |
| **Profiling & Stages** | 4-stage decomposition, `cProfile` breakdown, and Amdahl limits | [View](screenshots/BigFlow-NIDS_06_Profiling_and_Stages.png) |
| **Vectorisation** | NumPy vs. fused Numba `@njit` vs. PyArrow compute timings | [View](screenshots/BigFlow-NIDS_07_Vectorisation.png) |
| **Parallel & OpenMP** | `restrict` aliasing fix, strong/weak scaling, and 8T collapse | [View](screenshots/BigFlow-NIDS_08_Parallel_and_OpenMP.png) |
| **I/O & Storage** | 2-column Parquet projection (`241.2×` speedup) and RSS delta | [View](screenshots/BigFlow-NIDS_09_IO_and_Storage.png) |
| **Correctness Gates** | Numerical equivalence, 32-class parity, and claim guard | [View](screenshots/BigFlow-NIDS_10_Correctness_Gates.png) |
| **Final Synthesis** | Executive dashboard, Amdahl calculator, and projection simulator | [View](screenshots/BigFlow-NIDS_11_Final_Synthesis.png) |
| **Artifact Explorer — Registry** | Browse 151 tracked pipeline artifacts and metadata | [View](screenshots/BigFlow-NIDS_12_Artifact_Explorer_registry.png) |
| **Artifact Explorer — Notebooks** | Inspect notebook stages (`00`–`07`) and execution outputs | [View](screenshots/BigFlow-NIDS_12_Artifact_Explorer_notebooks.png) |
| **Artifact Explorer — C/OpenMP Source** | Side-by-side `parallel_kernel.c` inspection | [View](screenshots/BigFlow-NIDS_12_Artifact_Explorer_C_and_OpenMP_Source.png) |
| **Artifact Explorer — Performance Plots** | High-resolution benchmark and Roofline plot gallery | [View](screenshots/BigFlow-NIDS_12_Artifact_Explorer_Performance_Plots.png) |
| **Artifact Explorer — Run Snapshots** | Versioned run manifests and snapshot comparison | [View](screenshots/BigFlow-NIDS_12_Artifact_Explorer_Run_Snapshots.png) |
| **Global Search** | Instant search across metrics, terms, notebooks, and artifacts | [View](screenshots/BigFlow-NIDS_search.png) |

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite
- **Styling & Motion:** Tailwind CSS, Motion, Lucide Icons
- **Math Rendering:** KaTeX

---

## Quick Start

1. **Clone & install dependencies:**
   ```bash
   git clone https://github.com/sanketsaurav2411/FlowPulse_dashboard_v2.git
   cd FlowPulse_dashboard_v2
   npm install --legacy-peer-deps
   ```
2. **Environment configuration (optional):**
   No API keys or external credentials are required to run this demonstration dashboard—all benchmark data and visualisations are self-contained. A clean template is provided in [`.env.example`](.env.example):
   ```bash
   cp .env.example .env
   ```
3. **Run locally:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## Related Repository & License

- **Core HPC Pipeline & Notebooks:** [`sanketsaurav2411/FlowPulse_v2`](https://github.com/sanketsaurav2411/FlowPulse_v2)
- **License:** [MIT License](LICENSE)
