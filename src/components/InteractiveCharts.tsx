import React, { useState } from 'react';

// Common Chart Container Props
interface ChartProps {
  title?: string;
  subtitle?: string;
  height?: number;
}

// 1. Interactive Bar Chart
export interface BarDatum {
  label: string;
  value: number;
  secondaryValue?: number;
  formattedValue?: string;
  color?: string;
  subtext?: string;
}

export const InteractiveBarChart: React.FC<{
  data: BarDatum[];
  yLabel?: string;
  height?: number;
  highlightIndex?: number;
  unit?: string;
  color?: string;
}> = ({ data, yLabel = "Value", height = 260, highlightIndex, unit = "", color = "#6366f1" }) => {
  const [hovered, setHovered] = useState<number | null>(null);

  const maxValue = Math.max(...data.map(d => d.value), 1);
  const chartHeight = height - 60;
  const barWidth = Math.min(50, Math.max(20, Math.floor(500 / (data.length * 1.5))));

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 text-xs text-slate-400">
        <span>{yLabel}</span>
        {hovered !== null && data[hovered] && (
          <div className="px-2 py-1 bg-slate-800 border border-slate-700 rounded text-slate-200 font-mono text-xs shadow-md">
            <span className="font-semibold text-indigo-400">{data[hovered].label}:</span>{" "}
            {data[hovered].formattedValue || `${data[hovered].value.toLocaleString()} ${unit}`}
            {data[hovered].subtext && <span className="text-slate-400 ml-1">({data[hovered].subtext})</span>}
          </div>
        )}
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${Math.max(600, data.length * 80)} ${height}`}
          className="w-full h-auto min-w-[500px]"
          style={{ maxHeight: `${height}px` }}
        >
          {/* Horizontal Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
            const y = chartHeight - pct * (chartHeight - 30) + 15;
            const val = (maxValue * pct).toFixed(maxValue > 10 ? 0 : 2);
            return (
              <g key={i}>
                <line x1="45" y1={y} x2="100%" y2={y} stroke="#334155" strokeDasharray="3 3" strokeOpacity={0.4} />
                <text x="40" y={y + 3} textAnchor="end" className="text-[10px] fill-slate-400 font-mono">
                  {val}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((d, i) => {
            const totalWidth = Math.max(600, data.length * 80);
            const step = (totalWidth - 60) / data.length;
            const x = 60 + i * step + step / 2 - barWidth / 2;
            const barH = Math.max(4, (d.value / maxValue) * (chartHeight - 30));
            const y = chartHeight + 15 - barH;
            const isHovered = hovered === i;
            const isHighlighted = highlightIndex === i;

            return (
              <g
                key={i}
                className="cursor-pointer transition-all duration-200"
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              >
                {/* Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barH}
                  rx="3"
                  fill={d.color || (isHighlighted ? "#10b981" : isHovered ? "#818cf8" : color)}
                  className="transition-all duration-150"
                  opacity={hovered !== null && !isHovered ? 0.6 : 1}
                />

                {/* Top value badge */}
                <text
                  x={x + barWidth / 2}
                  y={Math.max(12, y - 6)}
                  textAnchor="middle"
                  className="text-[10px] fill-slate-300 font-mono font-medium"
                >
                  {d.value >= 1000000 ? `${(d.value / 1000000).toFixed(1)}M` : d.value >= 1000 ? `${(d.value / 1000).toFixed(1)}k` : d.value.toFixed(1)}
                </text>

                {/* X label */}
                <text
                  x={x + barWidth / 2}
                  y={height - 10}
                  textAnchor="middle"
                  className={`text-[10px] font-medium ${isHovered ? "fill-indigo-300" : "fill-slate-400"}`}
                >
                  {d.label.length > 14 ? d.label.substring(0, 12) + "…" : d.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};

// 2. Interactive Line Chart (e.g. Scaling Curves, Speedup)
export interface LinePoint {
  x: number | string;
  y: number;
  label?: string;
  tooltip?: string;
}

export const InteractiveLineChart: React.FC<{
  series: Array<{
    name: string;
    points: LinePoint[];
    color: string;
    dashed?: boolean;
  }>;
  xLabel?: string;
  yLabel?: string;
  height?: number;
  baselineY?: number;
}> = ({ series, xLabel = "Threads / Parameter", yLabel = "Speedup (x)", height = 260, baselineY = 1.0 }) => {
  const [hoveredIdx, setHoveredIdx] = useState<{ sIdx: number; pIdx: number } | null>(null);

  const allY = series.flatMap(s => s.points.map(p => p.y));
  const minY = Math.min(0, ...allY);
  const maxY = Math.max(...allY, 4.0);
  const chartHeight = height - 60;
  const chartWidth = 560;

  // Use x coordinates based on unique x labels
  const uniqueX = series[0]?.points.map(p => p.x) || [1, 2, 4, 8];

  const getCoordinates = (p: LinePoint, pIdx: number) => {
    const xStep = (chartWidth - 80) / Math.max(1, uniqueX.length - 1);
    const x = 60 + pIdx * xStep;
    const yRange = maxY - minY || 1;
    const y = chartHeight + 15 - ((p.y - minY) / yRange) * (chartHeight - 30);
    return { x, y };
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3 text-xs text-slate-400">
        <div className="flex items-center gap-4">
          <span>{yLabel}</span>
          <div className="flex items-center gap-3">
            {series.map((s, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-[11px] text-slate-300">
                <span className="w-3 h-0.5 rounded" style={{ backgroundColor: s.color }} />
                <span>{s.name}</span>
              </div>
            ))}
          </div>
        </div>
        {hoveredIdx !== null && (
          <div className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-slate-200 font-mono text-xs shadow-md">
            {series[hoveredIdx.sIdx].name}:{" "}
            <span className="font-semibold text-emerald-400">
              {series[hoveredIdx.sIdx].points[hoveredIdx.pIdx].y.toFixed(2)}x
            </span>
          </div>
        )}
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg viewBox={`0 0 ${chartWidth} ${height}`} className="w-full h-auto min-w-[500px]" style={{ maxHeight: `${height}px` }}>
          {/* Horizontal Grid lines */}
          {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
            const val = minY + (maxY - minY) * pct;
            const y = chartHeight - pct * (chartHeight - 30) + 15;
            return (
              <g key={i}>
                <line x1="45" y1={y} x2={chartWidth - 20} y2={y} stroke="#334155" strokeDasharray="3 3" strokeOpacity={0.4} />
                <text x="40" y={y + 3} textAnchor="end" className="text-[10px] fill-slate-400 font-mono">
                  {val.toFixed(1)}x
                </text>
              </g>
            );
          })}

          {/* 1.0 Baseline Reference Line */}
          {baselineY !== undefined && (
            <g>
              {(() => {
                const yRange = maxY - minY || 1;
                const basePx = chartHeight + 15 - ((baselineY - minY) / yRange) * (chartHeight - 30);
                return (
                  <>
                    <line x1="45" y1={basePx} x2={chartWidth - 20} y2={basePx} stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 4" />
                    <text x={chartWidth - 25} y={basePx - 4} textAnchor="end" className="text-[9px] fill-amber-400 font-mono">
                      1.0x (Serial Ref)
                    </text>
                  </>
                );
              })()}
            </g>
          )}

          {/* Series Paths */}
          {series.map((s, sIdx) => {
            const coords = s.points.map((p, pIdx) => getCoordinates(p, pIdx));
            const pathD = coords.reduce((acc, curr, i) => `${acc} ${i === 0 ? "M" : "L"} ${curr.x} ${curr.y}`, "");

            return (
              <g key={sIdx}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2.5}
                  strokeDasharray={s.dashed ? "5 4" : undefined}
                  className="transition-all duration-300"
                />

                {/* Data Points */}
                {s.points.map((p, pIdx) => {
                  const { x, y } = getCoordinates(p, pIdx);
                  const isHovered = hoveredIdx?.sIdx === sIdx && hoveredIdx?.pIdx === pIdx;
                  return (
                    <circle
                      key={pIdx}
                      cx={x}
                      cy={y}
                      r={isHovered ? 6 : 4}
                      fill={isHovered ? "#ffffff" : s.color}
                      stroke={s.color}
                      strokeWidth={2}
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredIdx({ sIdx, pIdx })}
                      onMouseLeave={() => setHoveredIdx(null)}
                    />
                  );
                })}
              </g>
            );
          })}

          {/* X Axis Labels */}
          {uniqueX.map((xVal, i) => {
            const xStep = (chartWidth - 80) / Math.max(1, uniqueX.length - 1);
            const x = 60 + i * xStep;
            return (
              <text key={i} x={x} y={height - 10} textAnchor="middle" className="text-[10px] fill-slate-400 font-mono">
                {typeof xVal === "number" ? `${xVal} Core${xVal > 1 ? "s" : ""}` : xVal}
              </text>
            );
          })}
        </svg>
      </div>
      <div className="text-center text-[11px] text-slate-500 mt-1">{xLabel}</div>
    </div>
  );
};

// 3. Stage Decomposition Stacked Bar Chart (for profiling)
export const StageDecompositionBar: React.FC<{
  title: string;
  totalSeconds: number;
  stages: Array<{
    name: string;
    seconds: number;
    color: string;
    desc?: string;
  }>;
}> = ({ title, totalSeconds, stages }) => {
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);

  return (
    <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-semibold text-slate-200">{title}</span>
        <span className="text-xs font-mono text-indigo-400">Total: {totalSeconds.toFixed(2)}s</span>
      </div>

      {/* Stacked bar */}
      <div className="flex h-7 w-full rounded overflow-hidden bg-slate-950 p-0.5 border border-slate-800">
        {stages.map((st, i) => {
          const pct = Math.max(0.5, (st.seconds / totalSeconds) * 100);
          return (
            <div
              key={i}
              style={{ width: `${pct}%`, backgroundColor: st.color }}
              className="h-full transition-all duration-200 relative cursor-pointer hover:opacity-90"
              onMouseEnter={() => setHoveredStage(i)}
              onMouseLeave={() => setHoveredStage(null)}
            />
          );
        })}
      </div>

      {/* Stage Legend with Percentages */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3 pt-3 border-t border-slate-800/80">
        {stages.map((st, i) => {
          const pct = ((st.seconds / totalSeconds) * 100).toFixed(1);
          const isSelected = hoveredStage === i;
          return (
            <div
              key={i}
              className={`p-1.5 rounded transition-all text-xs cursor-pointer ${
                isSelected ? "bg-slate-800 border border-slate-700" : "hover:bg-slate-800/40"
              }`}
              onMouseEnter={() => setHoveredStage(i)}
              onMouseLeave={() => setHoveredStage(null)}
            >
              <div className="flex items-center gap-1.5 font-medium text-slate-300">
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: st.color }} />
                <span className="truncate">{st.name}</span>
              </div>
              <div className="flex items-center justify-between mt-0.5 pl-4 font-mono text-[11px] text-slate-400">
                <span>{st.seconds.toFixed(2)}s</span>
                <span className={Number(pct) > 50 ? "text-rose-400 font-semibold" : "text-slate-300"}>{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 4. Interactive Roofline Model Chart
export interface RooflinePoint {
  name: string;
  intensity: number; // FLOPs/byte
  performance: number; // GFLOP/s
  color: string;
  category: string;
  description: string;
}

export const RooflineModelChart: React.FC<{
  height?: number;
  activeKernel?: string;
}> = ({ height = 300, activeKernel }) => {
  const [hoveredPoint, setHoveredPoint] = useState<RooflinePoint | null>(null);

  const points: RooflinePoint[] = [
    {
      name: "CSV Line-by-Line Tokenizer",
      intensity: 0.02,
      performance: 0.38,
      color: "#ef4444",
      category: "Severely Memory-Bound",
      description: "String delimiter search, ASCII branch stalls, and non-contiguous byte conversions throttle execution."
    },
    {
      name: "Pandas Scalar Reference",
      intensity: 0.18,
      performance: 2.85,
      color: "#f59e0b",
      category: "Memory-Bound (Interpreter Overhead)",
      description: "Python bytecode dispatch and dynamic boxing per row limit instruction retirement."
    },
    {
      name: "NumPy SIMD Vectorised",
      intensity: 1.15,
      performance: 26.4,
      color: "#6366f1",
      category: "Transition Knee (L2/L3 Bound)",
      description: "Contiguous float64 buffers enable 4-wide AVX vector lanes, approaching hardware memory bandwidth."
    },
    {
      name: "Numba JIT / C Kernel (OpenMP 4T)",
      intensity: 3.85,
      performance: 92.6,
      color: "#10b981",
      category: "Compute-Bound Zone (AVX2/AVX-512)",
      description: "Fused multiply-add instructions with thread parallelism reach 72% of theoretical peak core compute."
    }
  ];

  // Logarithmic coordinates mapping
  // X: 0.01 to 100 (range: 4 orders of magnitude)
  // Y: 0.1 to 200 (range: 3.3 orders of magnitude)
  const chartW = 560;
  const chartH = height - 60;

  const logXMin = Math.log10(0.01);
  const logXMax = Math.log10(100);
  const logYMin = Math.log10(0.1);
  const logYMax = Math.log10(200);

  const getX = (intensity: number) => {
    const norm = (Math.log10(intensity) - logXMin) / (logXMax - logXMin);
    return 65 + norm * (chartW - 90);
  };

  const getY = (perf: number) => {
    const norm = (Math.log10(perf) - logYMin) / (logYMax - logYMin);
    return chartH + 15 - norm * (chartH - 30);
  };

  // Ceiling lines
  const peakGflops = 120;
  const dramBandwidth = 34.1; // GB/s
  const yPeak = getY(peakGflops);

  // Knee intersection where (Intensity * Bandwidth) = Peak GFLOPs
  const kneeIntensity = peakGflops / dramBandwidth; // ~3.52 FLOPs/Byte
  const xKnee = getX(kneeIntensity);

  return (
    <div className="w-full p-4 bg-slate-900 border border-slate-800 rounded-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-800 text-xs">
        <div>
          <span className="font-semibold text-white">Roofline Model: Compute vs Memory Bandwidth Limits</span>
          <span className="text-slate-400 block text-[11px]">x86_64 Haswell Node (IIT Bombay HPC Architecture)</span>
        </div>
        {hoveredPoint ? (
          <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-indigo-300 border border-slate-700">
            {hoveredPoint.name}: {hoveredPoint.performance} GFLOP/s @ {hoveredPoint.intensity} FLOPs/B
          </span>
        ) : (
          <span className="text-[11px] font-mono text-slate-500">Hover over points to inspect operational intensity</span>
        )}
      </div>

      <div className="relative w-full overflow-x-auto">
        <svg viewBox={`0 0 ${chartW} ${height}`} className="w-full h-auto min-w-[500px]" style={{ maxHeight: `${height}px` }}>
          {/* Grid lines log scale */}
          {[0.01, 0.1, 1, 10, 100].map((val, i) => {
            const x = getX(val);
            return (
              <g key={i}>
                <line x1={x} y1={20} x2={x} y2={chartH + 15} stroke="#334155" strokeDasharray="2 3" strokeOpacity={0.3} />
                <text x={x} y={height - 10} textAnchor="middle" className="text-[9px] fill-slate-400 font-mono">
                  {val}
                </text>
              </g>
            );
          })}

          {[0.1, 1, 10, 100].map((val, i) => {
            const y = getY(val);
            return (
              <g key={i}>
                <line x1={65} y1={y} x2={chartW - 20} y2={y} stroke="#334155" strokeDasharray="2 3" strokeOpacity={0.3} />
                <text x={55} y={y + 3} textAnchor="end" className="text-[9px] fill-slate-400 font-mono">
                  {val}
                </text>
              </g>
            );
          })}

          {/* Roofline Ceilings */}
          {/* Peak Compute Ceiling */}
          <line x1={xKnee} y1={yPeak} x2={chartW - 20} y2={yPeak} stroke="#10b981" strokeWidth={2} />
          <text x={chartW - 25} y={yPeak - 5} textAnchor="end" className="text-[9px] fill-emerald-400 font-mono font-bold">
            Peak FP64 AVX Compute (120 GFLOP/s)
          </text>

          {/* DRAM Bandwidth Slanted Ceiling */}
          <line x1={getX(0.01)} y1={getY(0.01 * dramBandwidth)} x2={xKnee} y2={yPeak} stroke="#6366f1" strokeWidth={2} />
          <text x={getX(0.08)} y={getY(0.08 * dramBandwidth) - 6} transform={`rotate(-28, ${getX(0.08)}, ${getY(0.08 * dramBandwidth) - 6})`} className="text-[9px] fill-indigo-300 font-mono">
            DRAM Bandwidth (34.1 GB/s)
          </text>

          {/* Shaded Regions */}
          <rect x={65} y={20} width={xKnee - 65} height={chartH - 5} fill="#3b82f6" fillOpacity={0.03} />
          <text x={75} y={35} className="text-[9px] fill-blue-400/60 font-semibold uppercase tracking-wider">
            Memory-Bound Zone
          </text>
          <text x={xKnee + 20} y={35} className="text-[9px] fill-emerald-400/60 font-semibold uppercase tracking-wider">
            Compute-Bound Zone
          </text>

          {/* Kernel Points */}
          {points.map((p, idx) => {
            const x = getX(p.intensity);
            const y = getY(p.performance);
            const isHovered = hoveredPoint?.name === p.name;

            return (
              <g
                key={idx}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredPoint(p)}
                onMouseLeave={() => setHoveredPoint(null)}
              >
                {/* Glow ring on hover */}
                {isHovered && (
                  <circle cx={x} cy={y} r={10} fill={p.color} fillOpacity={0.3} className="animate-pulse" />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={isHovered ? 6 : 4.5}
                  fill={p.color}
                  stroke="#ffffff"
                  strokeWidth={1.5}
                  className="transition-all duration-150"
                />
                <text
                  x={x + 7}
                  y={y + 3}
                  className={`text-[9.5px] font-medium font-mono ${isHovered ? "fill-white font-bold" : "fill-slate-300"}`}
                >
                  {p.name.split(" ")[0]}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mt-1 px-4">
        <span>Y: Performance (GFLOP/s, Log Scale)</span>
        <span>X: Arithmetic Intensity (FLOPs/Byte, Log Scale)</span>
      </div>

      {/* Hover Card Detail */}
      {hoveredPoint && (
        <div className="mt-3 p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs animate-fadeIn">
          <div className="flex items-center justify-between mb-1">
            <span className="font-semibold text-white">{hoveredPoint.name}</span>
            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-indigo-300">
              {hoveredPoint.category}
            </span>
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">{hoveredPoint.description}</p>
          <div className="flex items-center gap-4 mt-2 text-[10.5px] font-mono text-slate-400">
            <span>Operational Intensity: <strong className="text-white">{hoveredPoint.intensity} FLOPs/Byte</strong></span>
            <span>Measured Performance: <strong className="text-emerald-400">{hoveredPoint.performance} GFLOP/s</strong></span>
          </div>
        </div>
      )}
    </div>
  );
};

// 5. Interactive Amdahl's Law Scaling & Paradox Visualizer
export const AmdahlScalingVisualizer: React.FC = () => {
  const [parallelFraction, setParallelFraction] = useState<number>(0.006); // 0.6% in our pipeline
  const [selectedThreads, setSelectedThreads] = useState<number>(4);

  // Amdahl's formula: S(N) = 1 / ((1 - p) + (p / N))
  const calculateAmdahlSpeedup = (p: number, n: number) => {
    return 1 / ((1 - p) + (p / n));
  };

  const threadList = [1, 2, 4, 8];

  // Observed empirical data from Notebook 05:
  // Kernel isolated: 1T -> 1.0x (0.283s), 2T -> 1.95x (0.145s), 4T -> 3.77x (0.075s), 8T -> 0.27x (1.062s penalty)
  // End-to-end pipeline: 1T -> 1.0x (124.7s), 2T -> 1.00x, 4T -> 0.99x (125.96s), 8T -> 0.92x (135.2s)
  const kernelObserved = [1.0, 1.95, 3.77, 0.27];
  const e2eObserved = [1.0, 1.00, 0.99, 0.92];

  const currentPredicted = calculateAmdahlSpeedup(parallelFraction, selectedThreads);

  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 font-display">
            Amdahl's Law Scaling Simulator & The 0.99x End-to-End Paradox
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Demonstrating why a 3.77x OpenMP kernel acceleration yielded only 0.99x total pipeline speedup.
          </p>
        </div>
        <div className="text-xs font-mono text-indigo-400 px-2 py-0.5 rounded bg-indigo-950/80 border border-indigo-800/60">
          Notebook 05 & 07 Verified
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 bg-slate-950/80 rounded-lg border border-slate-800">
        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">Parallel Kernel Fraction (p):</span>
            <span className="font-mono font-bold text-indigo-400">{(parallelFraction * 100).toFixed(1)}%</span>
          </div>
          <input
            type="range"
            min="0.006"
            max="0.95"
            step="0.005"
            value={parallelFraction}
            onChange={(e) => setParallelFraction(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mt-1">
            <span className={parallelFraction <= 0.01 ? "text-amber-400 font-semibold" : ""}>0.6% (Our BigFlow Pipeline)</span>
            <span>50%</span>
            <span>95% (Compute Dominated)</span>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-300 font-medium">Selected Thread Concurrency (N):</span>
            <span className="font-mono font-bold text-emerald-400">{selectedThreads} Threads</span>
          </div>
          <div className="flex gap-2">
            {threadList.map((t) => (
              <button
                key={t}
                onClick={() => setSelectedThreads(t)}
                className={`flex-1 py-1 text-xs font-mono rounded border transition-colors ${
                  selectedThreads === t
                    ? "bg-indigo-600 border-indigo-500 text-white font-semibold"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {t}T
              </button>
            ))}
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-1 text-right">
            Theoretical Max Speedup: <strong className="text-white">{(1 / (1 - parallelFraction)).toFixed(3)}x</strong>
          </div>
        </div>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 bg-indigo-950/30 rounded-lg border border-indigo-900/50">
          <div className="text-[10px] text-indigo-400 uppercase tracking-wider font-semibold">Amdahl Predicted</div>
          <div className="text-lg font-bold font-mono text-indigo-400 mt-1">
            {currentPredicted.toFixed(3)}x
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">At {(parallelFraction * 100).toFixed(1)}% parallel</div>
        </div>

        <div className="p-3 bg-emerald-950/30 rounded-lg border border-emerald-900/50">
          <div className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold">Measured Kernel (C/OpenMP)</div>
          <div className={`text-lg font-bold font-mono mt-1 ${selectedThreads === 8 ? "text-rose-400" : "text-emerald-400"}`}>
            {kernelObserved[threadList.indexOf(selectedThreads)].toFixed(2)}x
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {selectedThreads === 8 ? "14.1x slowdown penalty!" : "Isolated core scaling"}
          </div>
        </div>

        <div className="p-3 bg-amber-950/30 rounded-lg border border-amber-900/50">
          <div className="text-[10px] text-amber-400 uppercase tracking-wider font-semibold">Measured End-to-End</div>
          <div className="text-lg font-bold font-mono text-amber-400 mt-1">
            {e2eObserved[threadList.indexOf(selectedThreads)].toFixed(2)}x
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Full 66.9M pipeline</div>
        </div>

        <div className="p-3 bg-purple-950/30 rounded-lg border border-purple-900/50">
          <div className="text-[10px] text-purple-400 uppercase tracking-wider font-semibold">Parallel Efficiency E(N)</div>
          <div className="text-lg font-bold font-mono text-purple-300 dark:text-purple-200 mt-1">
            {(kernelObserved[threadList.indexOf(selectedThreads)] / selectedThreads * 100).toFixed(1)}%
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">S(N) / N hardware utilization</div>
        </div>
      </div>
    </div>
  );
};

// 6. Interactive Column Projection & I/O Benchmark Comparison
export const ColumnProjectionVisualizer: React.FC = () => {
  const [metricMode, setMetricMode] = useState<"throughput" | "time">("throughput");

  const ioData = [
    {
      name: "Parquet 2-Col Projection",
      format: "Parquet",
      time: 2.96,
      throughput: 22585379,
      formattedThroughput: "22.59M rows/s",
      color: "#10b981",
      note: "Only requested byte ranges read from disk"
    },
    {
      name: "Parquet Full 55-Col Scan",
      format: "Parquet",
      time: 143.34,
      throughput: 466967,
      formattedThroughput: "466.9k rows/s",
      color: "#6366f1",
      note: "All 55 compressed binary columns decoded"
    },
    {
      name: "CSV usecols 2-Col Projection",
      format: "CSV",
      time: 198.40,
      throughput: 337374,
      formattedThroughput: "337.4k rows/s",
      color: "#f59e0b",
      note: "Must still scan all delimiters in 13.03 GB"
    },
    {
      name: "CSV Full 55-Col Scan",
      format: "CSV",
      time: 553.15,
      throughput: 121007,
      formattedThroughput: "121.0k rows/s",
      color: "#ef4444",
      note: "Text parser parses every character"
    }
  ];

  const maxVal = metricMode === "throughput"
    ? Math.max(...ioData.map((d) => d.throughput))
    : Math.max(...ioData.map((d) => d.time));

  return (
    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 font-display">
            Column Projection Advantage: Parquet vs CSV Scanning Dynamics
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Comparing full 55-column reads against selective 2-column projected queries across 66,935,021 rows.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-slate-950 border border-slate-800 rounded-lg text-xs">
          <button
            onClick={() => setMetricMode("throughput")}
            className={`px-2.5 py-1 rounded font-medium transition-colors ${
              metricMode === "throughput" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Throughput (Rows/s)
          </button>
          <button
            onClick={() => setMetricMode("time")}
            className={`px-2.5 py-1 rounded font-medium transition-colors ${
              metricMode === "time" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Wall Time (Seconds)
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {ioData.map((item, idx) => {
          const val = metricMode === "throughput" ? item.throughput : item.time;
          const pct = Math.max(2, (val / maxVal) * 100);

          return (
            <div key={idx} className="p-3 bg-slate-950/80 rounded-lg border border-slate-800/80">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-semibold text-slate-200 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  {item.name}
                </span>
                <span className="font-mono font-bold text-white">
                  {metricMode === "throughput" ? item.formattedThroughput : `${item.time.toFixed(2)}s`}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden p-0.5 border border-slate-800">
                <div
                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                  className="h-full rounded-full transition-all duration-500"
                />
              </div>

              <div className="flex items-center justify-between text-[10.5px] text-slate-400 mt-1.5 font-mono">
                <span>{item.note}</span>
                <span className="text-slate-500">
                  {metricMode === "throughput" ? `${item.time.toFixed(1)}s wall` : item.formattedThroughput}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

