# FlowPulse Dashboard

**Interactive Visual Companion for BigFlow-NIDS v2 HPC Performance Engineering**

`FlowPulse Dashboard` is the interactive frontend companion to [`sanketsaurav2411/FlowPulse_v2`](https://github.com/sanketsaurav2411/FlowPulse_v2). Built purely for demonstration, it presents verified 66.9M-flow benchmark results, Roofline and Amdahl analyses, C/OpenMP source comparisons, and pipeline artifacts without requiring dataset downloads or API keys.

---

## Preview

![Overview & KPIs](screenshots/BigFlow-NIDS_02_Overview_and_KPIs.png)

![Final Synthesis](screenshots/BigFlow-NIDS_11_Final_Synthesis.png)

Explore all 17 UI views in the [`screenshots/`](screenshots/) gallery.

---

## Key Modules

- **Overview & KPIs:** Headline speedup cards across storage (`6.34×`), vectorisation (`2.67×`), and projected I/O (`241.2×`).
- **Dataset & Environment:** 67-partition Parquet schema audit (`66,935,021` flows × `55` columns) and STREAM Roofline baseline.
- **Optimization Deep-Dives:** Interactive views for Baseline, Stage Profiling, Vectorisation (`NumPy` / `Numba` / `PyArrow`), C/OpenMP scaling, and I/O projection.
- **Correctness & Calculators:** Full-dataset equivalence gates, claim guard audit, Amdahl calculator, and projection simulator.
- **Artifact Explorer & Global Search:** Browse notebooks, plots, C/OpenMP source code, run snapshots, and search across all metrics.

---

## Tech Stack

React 19 · TypeScript · Vite · Tailwind CSS · KaTeX · Motion · Lucide

---

## Quick Start

1. **Clone & install:**
   ```bash
   git clone https://github.com/sanketsaurav2411/FlowPulse_dashboard_v2.git
   cd FlowPulse_dashboard_v2
   npm install --legacy-peer-deps
   ```
2. **Environment (optional):** No API keys or credentials are required—all demonstration data is self-contained. A clean template is available in [`.env.example`](.env.example).
3. **Run locally:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

---

## Related Repository & License

- **Core HPC Pipeline & Benchmarks:** [`sanketsaurav2411/FlowPulse_v2`](https://github.com/sanketsaurav2411/FlowPulse_v2)
- **License:** [MIT License](LICENSE)
