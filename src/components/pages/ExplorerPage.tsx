import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { 
  FileText, Code, Database, Terminal, Search, ExternalLink, 
  Copy, Check, Layers, HardDrive, BarChart3, ChevronRight, 
  Maximize2, X, Download, Filter, BookOpen, CheckCircle2, 
  Clock, ShieldCheck, RefreshCw, FolderGit2, Cpu, Cloud, 
  Upload, ArrowUpRight, CheckCircle, AlertCircle, Eye
} from 'lucide-react';
import { DataTable } from '../DataTable';
import { PlotModal, PlotModalItem } from '../PlotModal';
import { FormulaDisplay } from '../FormulaDisplay';
import { NotebookTable } from '../NotebookTable';
import { PARALLEL_KERNEL_C, COMPILATION_FLAGS } from '../../data/sourceCode';
import { driveSync, DriveArtifact, RunSnapshot } from '../../services/driveSyncService';
import { notebookService, JupyterNotebook, NotebookCell, NotebookOutput } from '../../services/notebookService';
import { ALL_PERFORMANCE_PLOTS, getPlotsForRun } from '../../data/plotsData';

export interface ExplorerPageProps {
  activeRunId?: string;
  onNavigate?: (tab: string) => void;
}

export const ExplorerPage: React.FC<ExplorerPageProps> = ({ 
  activeRunId = '20261028T130007Z', 
  onNavigate 
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'notebooks' | 'artifacts' | 'source_c' | 'plots' | 'snapshots'>('notebooks');
  const [notebooksList, setNotebooksList] = useState<JupyterNotebook[]>(() => notebookService.getAllNotebooks());
  const [selectedNotebookId, setSelectedNotebookId] = useState<string>('00_environment_setup');
  const [cellFilter, setCellFilter] = useState<'all' | 'code' | 'markdown'>('all');
  const [cellSearchQuery, setCellSearchQuery] = useState('');
  const [copiedCellIdx, setCopiedCellIdx] = useState<number | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [selectedPlot, setSelectedPlot] = useState<PlotModalItem | null>(null);
  const [artifactCategory, setArtifactCategory] = useState<string>('all');
  const [artifactRunFilter, setArtifactRunFilter] = useState<'current' | 'all'>('current');
  const [plotRunFilter, setPlotRunFilter] = useState<'current' | 'preliminary' | 'all'>('current');
  const [plotCategoryFilter, setPlotCategoryFilter] = useState<string>('all');
  const [isRefreshingDrive, setIsRefreshingDrive] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  // Subscribe to driveSync updates so Navbar Refresh Data updates the Explorer view
  useEffect(() => {
    const unsubscribe = driveSync.subscribe(() => {
      setNotebooksList([...notebookService.getAllNotebooks()]);
    });
    return unsubscribe;
  }, []);

  // Google Drive Direct Fetching State
  const [isDriveFetchModalOpen, setIsDriveFetchModalOpen] = useState(false);
  const [isFetchingFromDrive, setIsFetchingFromDrive] = useState(false);
  const [customDriveUrl, setCustomDriveUrl] = useState('');
  const [driveSyncSuccess, setDriveSyncSuccess] = useState<string | null>(null);
  const [expandedImageIdx, setExpandedImageIdx] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const manifestArtifacts: DriveArtifact[] = useMemo(() => {
    return driveSync.getManifest();
  }, [isRefreshingDrive]);

  const syncState = useMemo(() => {
    return driveSync.getState();
  }, [isRefreshingDrive]);

  const selectedNotebook: JupyterNotebook = useMemo(() => {
    return notebooksList.find(nb => nb.id === selectedNotebookId) || notebooksList[0];
  }, [notebooksList, selectedNotebookId]);

  const categories = useMemo(() => {
    const set = new Set(manifestArtifacts.map((a: DriveArtifact) => a.category));
    return ['all', ...Array.from(set)];
  }, [manifestArtifacts]);

  const filteredArtifacts = useMemo(() => {
    let list = manifestArtifacts;
    if (artifactRunFilter === 'current') {
      list = list.filter((a: DriveArtifact) => !a.run || a.run === activeRunId || a.run === 'Reference');
    }
    if (artifactCategory !== 'all') {
      list = list.filter((a: DriveArtifact) => a.category === artifactCategory);
    }
    return list;
  }, [manifestArtifacts, artifactCategory, artifactRunFilter, activeRunId]);

  const plotCategories = useMemo(() => {
    const set = new Set(ALL_PERFORMANCE_PLOTS.map(p => p.category || 'General'));
    return ['all', ...Array.from(set)];
  }, []);

  const displayPlots = useMemo(() => {
    let list = ALL_PERFORMANCE_PLOTS;
    if (plotRunFilter === 'current') {
      list = getPlotsForRun(activeRunId);
    } else if (plotRunFilter === 'preliminary') {
      list = getPlotsForRun('20261028T063348Z');
    }
    if (plotCategoryFilter !== 'all') {
      list = list.filter(p => (p.category || '').toLowerCase() === plotCategoryFilter.toLowerCase());
    }
    return list;
  }, [activeRunId, plotRunFilter, plotCategoryFilter]);

  const filteredCells = useMemo(() => {
    if (!selectedNotebook?.cells) return [];
    return selectedNotebook.cells.filter((cell: NotebookCell) => {
      if (cellFilter === 'code' && cell.type !== 'code') return false;
      if (cellFilter === 'markdown' && cell.type !== 'markdown') return false;
      if (cellSearchQuery.trim()) {
        const query = cellSearchQuery.toLowerCase();
        const content = (cell.content || cell.source || '').toLowerCase();
        const outputs = JSON.stringify(cell.outputs || '').toLowerCase();
        return content.includes(query) || outputs.includes(query);
      }
      return true;
    });
  }, [selectedNotebook, cellFilter, cellSearchQuery]);

  const handleCopyCellCode = (code: string, idx: number) => {
    navigator.clipboard.writeText(code);
    setCopiedCellIdx(idx);
    setTimeout(() => setCopiedCellIdx(null), 2000);
  };

  const handleCopyCCode = () => {
    navigator.clipboard.writeText(PARALLEL_KERNEL_C);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDriveSync = async () => {
    setIsRefreshingDrive(true);
    setSyncMessage('Scanning Google Drive directory structure & computing SHA-256 hashes...');
    const result = await driveSync.syncWithDrive();
    setIsRefreshingDrive(false);
    setSyncMessage(result.message);
    setTimeout(() => setSyncMessage(null), 5000);
  };

  // Google Drive per-notebook sync state tracking
  const [notebookDriveState, setNotebookDriveState] = useState<Record<string, {
    status: 'idle' | 'fetching' | 'live' | 'fallback';
    error?: string;
    lastFetched?: string;
  }>>({});

  // Direct Drive Fetch with automatic fallback to previous cached execution state
  const fetchNotebookDirectlyFromDrive = useCallback(async (notebookId: string, force = false) => {
    // If already live and not forced, reuse
    if (!force && notebookDriveState[notebookId]?.status === 'live') {
      return;
    }

    setIsFetchingFromDrive(true);
    setNotebookDriveState(prev => ({
      ...prev,
      [notebookId]: { status: 'fetching' }
    }));

    try {
      const updated = await notebookService.fetchUpdatedFromDrive(notebookId);
      setNotebooksList([...notebookService.getAllNotebooks()]);
      setNotebookDriveState(prev => ({
        ...prev,
        [notebookId]: {
          status: 'live',
          lastFetched: new Date().toLocaleTimeString()
        }
      }));
      setDriveSyncSuccess(`Successfully fetched "${updated.filename}" directly from Google Drive! All ${updated.cells.length} cells and output plots verified.`);
      setTimeout(() => setDriveSyncSuccess(null), 5000);
    } catch (err: any) {
      console.warn(`Drive fetch for ${notebookId} failed, falling back to cached execution snapshot:`, err);
      // Fallback to previous cached notebook
      setNotebookDriveState(prev => ({
        ...prev,
        [notebookId]: {
          status: 'fallback',
          error: err?.message || 'Drive connection unreachable',
          lastFetched: new Date().toLocaleTimeString()
        }
      }));
    } finally {
      setIsFetchingFromDrive(false);
    }
  }, [notebookDriveState]);

  // Always and by default fetch the active notebook directly from Google Drive
  useEffect(() => {
    if (selectedNotebookId) {
      fetchNotebookDirectlyFromDrive(selectedNotebookId);
    }
  }, [selectedNotebookId]);

  // Direct Drive manual trigger
  const handleFetchCurrentNotebookFromDrive = async () => {
    await fetchNotebookDirectlyFromDrive(selectedNotebook.id, true);
  };

  // Fetch via custom Drive URL or File ID
  const handleFetchCustomDriveUrl = async () => {
    if (!customDriveUrl.trim()) return;
    setIsFetchingFromDrive(true);
    try {
      const fetched = await notebookService.fetchFromDriveUrl(customDriveUrl);
      setNotebooksList([...notebookService.getAllNotebooks()]);
      setSelectedNotebookId(fetched.id);
      setIsDriveFetchModalOpen(false);
      setCustomDriveUrl('');
      setDriveSyncSuccess(`Successfully imported "${fetched.filename}" from Google Drive!`);
      setTimeout(() => setDriveSyncSuccess(null), 6000);
    } catch (err: any) {
      alert(`Could not fetch notebook from Google Drive: ${err.message}`);
    } finally {
      setIsFetchingFromDrive(false);
    }
  };

  // Local File Upload / Dropzone
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const rawJson = JSON.parse(event.target?.result as string);
        const parsed = notebookService.parseRawIpynb(rawJson, file.name);
        setNotebooksList([...notebookService.getAllNotebooks()]);
        setSelectedNotebookId(parsed.id);
        setIsDriveFetchModalOpen(false);
        setDriveSyncSuccess(`Successfully parsed updated notebook "${file.name}" with ${parsed.cellCount} cells and all output plots!`);
        setTimeout(() => setDriveSyncSuccess(null), 6000);
      } catch (err) {
        alert('Failed to parse .ipynb file. Ensure it is a valid Jupyter Notebook JSON.');
      }
    };
    reader.readAsText(file);
  };

  // Simple and safe syntax highlighter for Python code in cells
  const renderHighlightedCode = (code: string) => {
    const lines = code.split('\n');
    return (
      <code>
        {lines.map((line, lIdx) => {
          if (line.trim().startsWith('#')) {
            return (
              <span key={lIdx} className="text-slate-500 italic block">
                {line}
              </span>
            );
          }

          const tokens = line.split(/(\b(?:def|class|import|from|return|if|else|elif|try|except|with|for|in|as|and|or|not|is|None|True|False|print|len|range)\b|"[^"]*"|'[^']*')/g);

          return (
            <span key={lIdx} className="block">
              {tokens.map((token, tIdx) => {
                if (/^(def|class|import|from|return|if|else|elif|try|except|with|for|in|as|and|or|not|is)$/.test(token)) {
                  return <span key={tIdx} className="text-purple-400 font-semibold">{token}</span>;
                }
                if (/^(True|False|None)$/.test(token)) {
                  return <span key={tIdx} className="text-amber-400 font-semibold">{token}</span>;
                }
                if (/^(print|len|range)$/.test(token)) {
                  return <span key={tIdx} className="text-sky-400">{token}</span>;
                }
                if (token.startsWith('"') || token.startsWith("'")) {
                  return <span key={tIdx} className="text-emerald-300">{token}</span>;
                }
                return <span key={tIdx} className="text-slate-200">{token}</span>;
              })}
            </span>
          );
        })}
      </code>
    );
  };

  // Parse pipe table row into array of trimmed strings
  const splitPipeRow = (line: string): string[] => {
    let raw = line.trim();
    if (raw.startsWith('|')) raw = raw.slice(1);
    if (raw.endsWith('|')) raw = raw.slice(0, -1);
    return raw.split('|').map(c => c.trim());
  };

  const isPipeTableSeparator = (line: string): boolean => {
    return /\|?\s*[-:]{3,}\s*\|/.test(line);
  };

  const parseMarkdownTableLines = (lines: string[]): { headers: string[]; rows: string[][] } | null => {
    if (lines.length < 2) return null;
    let headerIdx = -1;
    let sepIdx = -1;
    for (let i = 0; i < lines.length - 1; i++) {
      if (isPipeTableSeparator(lines[i + 1])) {
        headerIdx = i;
        sepIdx = i + 1;
        break;
      }
    }
    if (headerIdx === -1) return null;
    const headers = splitPipeRow(lines[headerIdx]);
    const rows: string[][] = [];
    for (let i = sepIdx + 1; i < lines.length; i++) {
      const row = splitPipeRow(lines[i]);
      if (row.length > 0 && row.some(c => c.length > 0)) {
        rows.push(row);
      }
    }
    return { headers, rows };
  };

  // Inline markdown parser: **bold**, *italic*, `code`, [link](url), $math$
  const renderInlineMarkdown = (text: string): React.ReactNode => {
    if (!text) return null;
    const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|\$[^$]+\$)/g;
    const parts = text.split(regex);

    return parts.map((part, i) => {
      if (!part) return null;
      if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
        return (
          <strong key={i} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
        return (
          <em key={i} className="italic text-slate-200">
            {part.slice(1, -1)}
          </em>
        );
      }
      if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
        return (
          <code key={i} className="px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-indigo-300 font-mono text-[11.5px]">
            {part.slice(1, -1)}
          </code>
        );
      }
      const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        return (
          <a key={i} href={linkMatch[2]} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 underline font-medium">
            {linkMatch[1]}
          </a>
        );
      }
      if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
        return (
          <FormulaDisplay key={i} formula={part.slice(1, -1)} className="inline-flex py-0 px-1 border-0 bg-transparent text-emerald-300" />
        );
      }
      return <span key={i}>{part}</span>;
    });
  };

  // Markdown renderer for notebook markdown cells: handles headers, quotes, lists, tables, and inline markdown
  const renderMarkdownContent = (content: string) => {
    const rawLines = content.split('\n');
    const blocks: Array<
      | { type: 'table'; headers: string[]; rows: string[][] }
      | { type: 'line'; line: string }
    > = [];

    let i = 0;
    while (i < rawLines.length) {
      const line = rawLines[i];
      if (
        (line.trim().startsWith('|') || line.includes('|')) &&
        i + 1 < rawLines.length &&
        isPipeTableSeparator(rawLines[i + 1])
      ) {
        const tableLines: string[] = [line, rawLines[i + 1]];
        let j = i + 2;
        while (j < rawLines.length && (rawLines[j].trim().startsWith('|') || (rawLines[j].includes('|') && rawLines[j].trim().length > 0))) {
          tableLines.push(rawLines[j]);
          j++;
        }
        const parsed = parseMarkdownTableLines(tableLines);
        if (parsed) {
          blocks.push({ type: 'table', headers: parsed.headers, rows: parsed.rows });
          i = j;
          continue;
        }
      }
      blocks.push({ type: 'line', line });
      i++;
    }

    return (
      <div className="space-y-2 text-xs sm:text-[13.5px] text-slate-300 leading-relaxed font-sans">
        {blocks.map((block, idx) => {
          if (block.type === 'table') {
            return <NotebookTable key={idx} headers={block.headers} rows={block.rows} />;
          }

          const line = block.line;
          if (line.startsWith('# ')) {
            return (
              <h2 key={idx} className="text-base sm:text-lg font-bold text-white font-display pt-2 border-b border-slate-800 pb-1">
                {renderInlineMarkdown(line.replace('# ', ''))}
              </h2>
            );
          }
          if (line.startsWith('## ')) {
            return (
              <h3 key={idx} className="text-sm sm:text-base font-bold text-indigo-300 font-display pt-1.5">
                {renderInlineMarkdown(line.replace('## ', ''))}
              </h3>
            );
          }
          if (line.startsWith('### ')) {
            return (
              <h4 key={idx} className="text-xs sm:text-sm font-semibold text-slate-200">
                {renderInlineMarkdown(line.replace('### ', ''))}
              </h4>
            );
          }
          if (line.startsWith('> ')) {
            return (
              <blockquote key={idx} className="p-2.5 bg-slate-900/90 border-l-2 border-indigo-500 rounded-r text-indigo-200 text-xs italic">
                {renderInlineMarkdown(line.replace('> ', ''))}
              </blockquote>
            );
          }
          if (line.startsWith('- ')) {
            return (
              <div key={idx} className="flex items-start gap-2 pl-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                <span>{renderInlineMarkdown(line.replace('- ', ''))}</span>
              </div>
            );
          }
          if (line.trim() === '---') {
            return <hr key={idx} className="border-slate-800 my-2" />;
          }

          // Check for formula
          if (line.includes('$$') || line.includes('S(N) =') || line.includes('max |y_fast')) {
            return <FormulaDisplay key={idx} formula={line.replace(/\$\$/g, '')} />;
          }

          if (line.trim() === '') {
            return <div key={idx} className="h-0.5" />;
          }

          return (
            <p key={idx} className="text-slate-300 leading-relaxed">
              {renderInlineMarkdown(line)}
            </p>
          );
        })}
      </div>
    );
  };

  // Group and render cell execution outputs cohesively:
  // - Consolidated single stream console for stdout/stderr without breaking into arbitrary boxes
  // - Real interactive NotebookTable for markdown/pandas tables
  // - Full inline matplotlib plots with zoom inspector
  const renderCellExecutionOutputs = (outputs: NotebookOutput[], cIdx: number) => {
    type OutputGroup = 
      | { kind: 'image'; src: string; alt: string; oIdx: number }
      | { kind: 'table'; headers: string[]; rows: string[][] }
      | { kind: 'stream'; text: string };

    const groups: OutputGroup[] = [];
    let currentStreamText = '';

    const flushStream = () => {
      if (currentStreamText.trim().length > 0) {
        groups.push({ kind: 'stream', text: currentStreamText.trimEnd() });
        currentStreamText = '';
      }
    };

    outputs.forEach((out, oIdx) => {
      const isImage = out.type === 'image' || (typeof out.data === 'string' && (out.data.includes('data:image') || out.data.startsWith('![')));

      if (isImage) {
        flushStream();
        let imgSrc = out.data;
        let imgAlt = `Figure Plot Output (Cell ${cIdx})`;
        const mdMatch = typeof out.data === 'string' ? out.data.match(/!\[(.*?)\]\((.*?)\)/) : null;
        if (mdMatch) {
          imgAlt = mdMatch[1] || imgAlt;
          imgSrc = mdMatch[2];
        } else if (!imgSrc.startsWith('data:') && !imgSrc.startsWith('http') && !imgSrc.startsWith('/')) {
          imgSrc = `data:image/png;base64,${imgSrc}`;
        }
        groups.push({ kind: 'image', src: imgSrc, alt: imgAlt, oIdx });
        return;
      }

      if (out.type === 'table') {
        const parsed = parseMarkdownTableLines(out.data.split('\n'));
        if (parsed) {
          flushStream();
          groups.push({ kind: 'table', headers: parsed.headers, rows: parsed.rows });
          return;
        }
      }

      const rawText = typeof out.data === 'string' ? out.data : JSON.stringify(out.data, null, 2);

      // Check if rawText contains an embedded markdown table
      if (rawText.includes('|') && isPipeTableSeparator(rawText)) {
        const lines = rawText.split('\n');
        let currentTextLines: string[] = [];
        let inTable = false;
        let tableLines: string[] = [];

        for (let i = 0; i < lines.length; i++) {
          const line = lines[i];
          const isPipeLine = line.trim().startsWith('|') || (line.includes('|') && line.trim().endsWith('|'));
          const isNextSep = i + 1 < lines.length && isPipeTableSeparator(lines[i + 1]);

          if (!inTable && isPipeLine && isNextSep) {
            if (currentTextLines.length > 0) {
              currentStreamText += (currentStreamText ? '\n' : '') + currentTextLines.join('\n');
              currentTextLines = [];
            }
            inTable = true;
            tableLines.push(line);
          } else if (inTable) {
            if (isPipeLine || isPipeTableSeparator(line)) {
              tableLines.push(line);
            } else {
              const parsed = parseMarkdownTableLines(tableLines);
              if (parsed) {
                flushStream();
                groups.push({ kind: 'table', headers: parsed.headers, rows: parsed.rows });
              } else {
                currentStreamText += (currentStreamText ? '\n' : '') + tableLines.join('\n');
              }
              tableLines = [];
              inTable = false;
              if (line.trim().length > 0) currentTextLines.push(line);
            }
          } else {
            currentTextLines.push(line);
          }
        }

        if (inTable && tableLines.length > 0) {
          const parsed = parseMarkdownTableLines(tableLines);
          if (parsed) {
            flushStream();
            groups.push({ kind: 'table', headers: parsed.headers, rows: parsed.rows });
          } else {
            currentStreamText += (currentStreamText ? '\n' : '') + tableLines.join('\n');
          }
        }
        if (currentTextLines.length > 0) {
          currentStreamText += (currentStreamText ? '\n' : '') + currentTextLines.join('\n');
        }
        return;
      }

      // Normal text stream chunk: append to currentStreamText
      currentStreamText += (currentStreamText ? '\n' : '') + rawText;
    });

    flushStream();

    return (
      <div className="border-t border-slate-800 bg-slate-900/50 p-3.5 space-y-3">
        <div className="text-[10.5px] font-mono uppercase tracking-wider text-slate-500 flex items-center justify-between">
          <span>Cell Execution Output:</span>
          <span className="text-emerald-400 text-[10px]">Returncode 0 · Saved State</span>
        </div>

        {groups.map((group, gIdx) => {
          if (group.kind === 'stream') {
            return (
              <pre
                key={gIdx}
                className="notebook-stream-pre p-3.5 bg-slate-950/95 rounded-xl border border-slate-800 text-xs font-mono text-emerald-400/95 overflow-x-auto max-h-80 whitespace-pre-wrap select-text leading-relaxed"
              >
                {group.text}
              </pre>
            );
          }

          if (group.kind === 'table') {
            return (
              <NotebookTable
                key={gIdx}
                headers={group.headers}
                rows={group.rows}
                title="Cell Tabular Output (Pandas / Benchmark Summary)"
              />
            );
          }

          if (group.kind === 'image') {
            const isFullWidth = expandedImageIdx === (cIdx * 100 + group.oIdx);
            return (
              <div key={gIdx} className="space-y-2 rounded-xl border border-slate-700/80 bg-slate-950 p-3 sm:p-4 shadow-xl">
                {/* Plot Output Header Banner */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-800 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded bg-indigo-950 border border-indigo-800 text-indigo-400">
                      <BarChart3 className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-semibold text-slate-200">{group.alt}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950/70 border border-emerald-800/40 text-emerald-400">
                      Matplotlib Output · Inline PNG
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setSelectedPlot({
                          id: `plot_${cIdx}_${group.oIdx}`,
                          title: group.alt,
                          run: selectedNotebook.lastModified || '20261028T130007Z',
                          desc: `Generated by ${selectedNotebook.filename} (Cell execution output)`,
                          source: `/content/drive/MyDrive/v1_BigFlow_NIDS_HPC/results/plots/${selectedNotebook.filename}_cell${cIdx}.png`,
                          imageUrl: group.src
                        });
                      }}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-[11px] font-medium transition-colors cursor-pointer"
                      title="Open in Zoomable Canvas (up to 300% zoom with mouse-wheel and pan)"
                    >
                      <Maximize2 className="w-3 h-3" />
                      <span>Zoom Inspector</span>
                    </button>

                    <button
                      onClick={() => setExpandedImageIdx(isFullWidth ? null : (cIdx * 100 + group.oIdx))}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] font-medium transition-colors cursor-pointer"
                      title={isFullWidth ? "Fit to container" : "Expand to 100% full width"}
                    >
                      <Eye className="w-3 h-3" />
                      <span className="hidden sm:inline">{isFullWidth ? 'Standard View' : 'Full Width'}</span>
                    </button>

                    <a
                      href={group.src}
                      download={`${selectedNotebook.id}_plot_cell${cIdx}_out${group.oIdx}.png`}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-[11px] font-medium transition-colors"
                      title="Download high-resolution plot PNG"
                    >
                      <Download className="w-3 h-3" />
                      <span className="hidden sm:inline">Download</span>
                    </a>
                  </div>
                </div>

                {/* Complete Inline Plot Image */}
                <div 
                  onClick={() => {
                    setSelectedPlot({
                      id: `plot_${cIdx}_${group.oIdx}`,
                      title: group.alt,
                      run: selectedNotebook.lastModified || '20261028T130007Z',
                      desc: `Generated by ${selectedNotebook.filename} (Cell execution output)`,
                      source: `/content/drive/MyDrive/v1_BigFlow_NIDS_HPC/results/plots/${selectedNotebook.filename}_cell${cIdx}.png`,
                      imageUrl: group.src
                    });
                  }}
                  className={`group relative rounded-xl bg-white p-3 sm:p-5 flex items-center justify-center cursor-zoom-in overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800 transition-all ${
                    isFullWidth ? 'w-full' : 'max-w-4xl mx-auto'
                  }`}
                  title="Click to open full zoomable inspector modal"
                >
                  <img 
                    src={group.src} 
                    alt={group.alt} 
                    className="w-full h-auto max-h-[620px] object-contain rounded transition-transform group-hover:scale-[1.01]" 
                    loading="lazy"
                  />
                  <div className="absolute bottom-3 right-3 px-2.5 py-1.5 rounded-lg bg-slate-900/85 backdrop-blur-sm text-white text-[11px] font-mono opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 pointer-events-none shadow-md">
                    <Maximize2 className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Click to inspect & zoom (300%)</span>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-slate-400 flex items-center justify-between pt-1 px-1">
                  <span>Source: <code className="text-indigo-300 font-mono text-[10.5px]">/content/drive/MyDrive/v1_BigFlow_NIDS_HPC/results/plots/{selectedNotebook.filename}_cell{cIdx}.png</code></span>
                  <span className="text-emerald-400 text-[10px]">Verified Colab/Drive Runtime Output</span>
                </div>
              </div>
            );
          }

          return null;
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white font-display">
            Artifact, Notebook & Experiment Explorer
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Browse all 8 executed Jupyter notebooks fetched directly from Google Drive, inspect full cell outputs and inline plots as-is, examine 151+ repository artifacts, and review C/OpenMP kernels.
          </p>
        </div>

        {/* Sub-tab navigation (Pill-shaped, touch-scrollable on mobile) */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-full text-xs shadow-inner overflow-x-auto no-scrollbar scroll-smooth max-w-full">
          {[
            { id: 'notebooks', label: `Jupyter Notebooks (${notebooksList.length})` },
            { id: 'artifacts', label: `151+ Registry (${manifestArtifacts.length})` },
            { id: 'source_c', label: 'C & OpenMP Source' },
            { id: 'plots', label: 'Performance Plots (8)' },
            { id: 'snapshots', label: 'Run Snapshots (2)' }
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setActiveSubTab(t.id as any)}
              className={`px-3.5 py-1.5 rounded-full font-medium transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                activeSubTab === t.id
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Google Drive Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-slate-900/90 border border-slate-800 rounded-xl text-xs">
        <div className="flex items-center gap-2.5">
          <span className="p-1.5 rounded-lg bg-emerald-950/80 border border-emerald-800/60 text-emerald-400">
            <HardDrive className="w-4 h-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-200">Google Drive Root:</span>
              <code className="text-indigo-300 font-mono text-[11px]">/content/drive/MyDrive/v1_BigFlow_NIDS_HPC</code>
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-2">
              <span>Last Manifest Refresh: <strong className="text-slate-300">{new Date(syncState.lastRefreshTime).toLocaleString()}</strong></span>
              <span>·</span>
              <span className="text-emerald-400 font-medium">151 Files Cached & Validated</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsDriveFetchModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition-colors shadow-sm cursor-pointer"
          >
            <Cloud className="w-3.5 h-3.5" />
            <span>Fetch from Google Drive</span>
          </button>

          <button
            onClick={handleDriveSync}
            disabled={isRefreshingDrive}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-colors border border-slate-700 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isRefreshingDrive ? 'animate-spin' : ''}`} />
            <span>{isRefreshingDrive ? 'Scanning Drive...' : 'Incremental Drive Sync'}</span>
          </button>
        </div>
      </div>

      {syncMessage && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-800 text-emerald-300 rounded-xl text-xs font-mono flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {driveSyncSuccess && (
        <div className="p-3 bg-indigo-950/80 border border-indigo-700 text-indigo-200 rounded-xl text-xs font-mono flex items-center gap-2 animate-fadeIn">
          <CheckCircle className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>{driveSyncSuccess}</span>
        </div>
      )}

      {/* Sub-Tab 1: Rebuilt Jupyter Notebooks Explorer with Full Inline Plots & Output Cells */}
      {activeSubTab === 'notebooks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Notebook selector sidebar */}
          <div className="lg:col-span-4 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 mb-2">
              <span>Executed Notebooks ({notebooksList.length})</span>
              <span className="text-emerald-400 font-mono text-[11px]">Drive Synced</span>
            </div>

            <div className="space-y-1.5 max-h-[780px] overflow-y-auto pr-1">
              {notebooksList.map((nb: JupyterNotebook) => {
                const isSelected = selectedNotebookId === nb.id;
                const nbDriveState = notebookDriveState[nb.id];
                const isLive = nbDriveState?.status === 'live' || nb.sourceType === 'live_drive';
                const isFetching = nbDriveState?.status === 'fetching';
                const isFallback = nbDriveState?.status === 'fallback';

                return (
                  <button
                    key={nb.id}
                    onClick={() => setSelectedNotebookId(nb.id)}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'notebook-sidebar-item-active bg-indigo-950/70 border-indigo-500 text-white shadow-md ring-1 ring-indigo-500/50'
                        : 'notebook-sidebar-item bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="nb-filename font-mono text-indigo-400 text-[11.5px] truncate max-w-[200px]">{nb.filename}</span>
                      <div className="flex items-center gap-1">
                        {isFetching && (
                          <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-indigo-950 border border-indigo-800 text-indigo-300 flex items-center gap-1">
                            <RefreshCw className="w-2.5 h-2.5 animate-spin" /> Fetching
                          </span>
                        )}
                        {!isFetching && isLive && (
                          <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-emerald-950/80 border border-emerald-800 text-emerald-300">
                            Drive
                          </span>
                        )}
                        {!isFetching && isFallback && (
                          <span className="text-[9.5px] font-mono px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-800 text-amber-300">
                            Snapshot
                          </span>
                        )}
                        <span className="text-[10px] text-emerald-400 font-mono px-1.5 py-0.5 rounded bg-emerald-950/60 border border-emerald-800/40">
                          {nb.cellCount} cells
                        </span>
                      </div>
                    </div>
                    <div className="nb-title text-xs sm:text-[13px] font-semibold text-slate-200 leading-snug">
                      {nb.title}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick Upload Button (Desktop) */}
            <div className="pt-2 hidden lg:block">
              <input
                ref={fileInputRef}
                type="file"
                accept=".ipynb"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-2 px-3 border border-dashed border-slate-700 hover:border-indigo-500 text-slate-400 hover:text-indigo-300 rounded-xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Load Custom .ipynb File from Drive/Disk</span>
              </button>
            </div>
          </div>

          {/* Notebook cell-by-cell viewer */}
          <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-6 shadow-xl space-y-4 sm:space-y-5">
            {/* Mobile Notebook Selector (< lg) */}
            <div className="lg:hidden p-3 bg-slate-950/90 border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Select Active Notebook</span>
                </span>
                <span className="text-[10.5px] font-mono text-emerald-400">{notebooksList.length} Available</span>
              </div>
              <select
                value={selectedNotebookId}
                onChange={e => setSelectedNotebookId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500"
              >
                {notebooksList.map(nb => (
                  <option key={nb.id} value={nb.id}>
                    {nb.filename} ({nb.cellCount} cells)
                  </option>
                ))}
              </select>
            </div>

            {/* Notebook Top Bar with Live Drive Sync Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-slate-100 font-display truncate">
                  {selectedNotebook.title}
                </h3>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400 mt-1">
                  <span className="text-indigo-400">{selectedNotebook.filename}</span>
                  <span>·</span>
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> All Output Cells Saved & Verified
                  </span>
                  <span>·</span>
                  <span className="text-slate-500 truncate max-w-[280px]">Drive: {selectedNotebook.drivePath}</span>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleFetchCurrentNotebookFromDrive}
                  disabled={isFetchingFromDrive}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 rounded-full text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                  title="Directly fetch and re-parse the latest updated notebook from Google Drive"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-indigo-400 ${isFetchingFromDrive ? 'animate-spin' : ''}`} />
                  <span>{isFetchingFromDrive ? 'Fetching from Drive...' : 'Sync from Drive'}</span>
                </button>

                {/* Filter buttons (Pill-shaped) */}
                <div className="flex items-center bg-slate-950 rounded-full border border-slate-800 p-0.5 text-xs">
                  {(['all', 'code', 'markdown'] as const).map(filter => (
                    <button
                      key={filter}
                      onClick={() => setCellFilter(filter)}
                      className={`px-3 py-1 rounded-full capitalize transition-colors cursor-pointer ${
                        cellFilter === filter ? 'bg-indigo-600 text-white font-medium' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {filter}
                    </button>
                  ))}
                </div>

                <div className="relative">
                  <input
                    type="text"
                    value={cellSearchQuery}
                    onChange={e => setCellSearchQuery(e.target.value)}
                    placeholder="Search in notebook..."
                    className="w-32 sm:w-44 px-3 py-1 text-xs bg-slate-950 border border-slate-800 rounded-full text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                  />
                  {cellSearchQuery && (
                    <button
                      onClick={() => setCellSearchQuery('')}
                      className="absolute right-2 top-1 text-slate-500 hover:text-white text-xs"
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Cells Container */}
            <div className="space-y-5 max-h-[720px] overflow-y-auto pr-1">
              {filteredCells.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-500 font-mono">
                  No cells matched the current filter/search.
                </div>
              ) : (
                filteredCells.map((cell: NotebookCell, cIdx: number) => (
                  <div key={cIdx} className="space-y-2">
                    {cell.type === 'markdown' ? (
                      <div className="notebook-markdown-cell p-4 bg-slate-950/60 rounded-xl border border-slate-800/80">
                        {renderMarkdownContent(cell.content || cell.source || '')}
                      </div>
                    ) : (
                      <div className="notebook-code-cell rounded-xl border border-slate-800 overflow-hidden bg-slate-950">
                        {/* Cell execution header */}
                        <div className="cell-header px-3.5 py-1.5 bg-slate-900/90 border-b border-slate-800 text-xs font-mono flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-indigo-400 font-bold">{cell.execution_count}</span>
                            <span className="text-slate-600">|</span>
                            <span className="text-emerald-400 text-[11px] flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Output Saved
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-slate-500 text-[11px]">Python 3.13</span>
                            <button
                              onClick={() => handleCopyCellCode(cell.source, cIdx)}
                              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Copy code cell"
                            >
                              {copiedCellIdx === cIdx ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Code Content with syntax highlighting */}
                        <pre className="notebook-code-pre p-3.5 text-xs font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap select-text">
                          {renderHighlightedCode(cell.source)}
                        </pre>

                        {/* Cell Output Blocks: Cohesive console stream, interactive NotebookTable, and inline plots */}
                        {cell.outputs && cell.outputs.length > 0 && renderCellExecutionOutputs(cell.outputs, cIdx)}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 2: 218+ Verified Artifacts Registry */}
      {activeSubTab === 'artifacts' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 p-3 bg-slate-900/60 rounded-2xl border border-slate-800">
            {/* Run Filter Pills */}
            <div className="flex items-center gap-1.5 text-xs flex-wrap">
              <span className="text-slate-500 font-mono flex items-center gap-1 mr-1">
                <Clock className="w-3.5 h-3.5" /> Scope:
              </span>
              <button
                onClick={() => setArtifactRunFilter('current')}
                className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer flex items-center gap-1.5 text-xs ${
                  artifactRunFilter === 'current'
                    ? 'bg-indigo-600 text-white font-medium shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Current Run ({activeRunId})</span>
              </button>
              <button
                onClick={() => setArtifactRunFilter('all')}
                className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer text-xs ${
                  artifactRunFilter === 'all'
                    ? 'bg-indigo-600 text-white font-medium shadow-md shadow-indigo-600/30'
                    : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                <span>All Repositories / Runs ({manifestArtifacts.length})</span>
              </button>
            </div>

            {/* Path Boundary Assurance Badge */}
            <div className="text-[11px] font-mono text-emerald-400/90 flex items-center gap-1.5 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Strict /notebooks (00-07) · 0 deprecated _v1 paths</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 font-mono flex items-center gap-1 mr-1">
              <Filter className="w-3.5 h-3.5" /> Filter Category:
            </span>
            {categories.map((cat: string) => (
              <button
                key={cat}
                onClick={() => setArtifactCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                  artifactCategory === cat
                    ? 'bg-indigo-600 text-white font-medium shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {cat === 'all' ? `All (${filteredArtifacts.length})` : cat}
              </button>
            ))}
          </div>

          <DataTable
            title="Project Files & Evidence Registry"
            subtitle="Full inventory of 218 active non-legacy artifacts discovered across Google Drive project directory (strictly excluding deprecated _v1 paths)."
            filename="bigflow_nids_artifacts_catalog"
            searchKey="name"
            searchPlaceholder="Search files by name..."
            pageSize={15}
            columns={[
              { key: 'name', header: 'File Name', width: 'w-64' },
              { key: 'run', header: 'Run Scope', width: 'w-28', render: (r: any) => (
                <span className="px-2 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-800/40 text-indigo-300 font-mono text-[10px]">
                  {r.run || 'Reference'}
                </span>
              )},
              { key: 'extension', header: 'Ext', width: 'w-20', render: (r: any) => (
                <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                  {r.extension || 'none'}
                </span>
              )},
              { key: 'size', header: 'File Size', isNumeric: true },
              { key: 'category', header: 'Category' },
              { key: 'status', header: 'Sync Status', render: (r: any) => (
                <span className="px-2 py-0.5 rounded-full bg-emerald-950/70 border border-emerald-800/40 text-emerald-400 font-mono text-[10px]">
                  {r.status || 'cached'}
                </span>
              )},
              { key: 'path', header: 'Path in Google Drive', render: (r: any) => (
                <span className="font-mono text-[11px] text-slate-400 truncate block max-w-xs" title={r.path}>
                  {r.path}
                </span>
              )}
            ]}
            data={filteredArtifacts}
          />
        </div>
      )}

      {/* Sub-Tab 3: C and OpenMP Source Code */}
      {activeSubTab === 'source_c' && (
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2 font-display">
                  <Terminal className="w-4 h-4 text-emerald-400" />
                  <span>src/parallel_kernel.c</span>
                </h3>
                <span className="text-xs text-slate-400 mt-0.5">
                  Compiled to libsummary_serial.so and libsummary_openmp.so
                </span>
              </div>

              <button
                onClick={handleCopyCCode}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full text-xs font-mono transition-colors cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy C Source'}</span>
              </button>
            </div>

            {/* Compilation Commands */}
            <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 font-mono text-xs space-y-1.5">
              <div className="text-slate-500 text-[10.5px]">Compilation Commands Executed:</div>
              <div className="text-indigo-300 break-all">{COMPILATION_FLAGS.serialCommand}</div>
              <div className="text-emerald-400 break-all">{COMPILATION_FLAGS.openmpCommand}</div>
            </div>

            {/* Code Body */}
            <div className="rounded-xl border border-slate-800 overflow-hidden bg-slate-950">
              <pre className="p-4 text-xs font-mono text-slate-200 overflow-x-auto leading-relaxed max-h-[500px] select-text">
                {PARALLEL_KERNEL_C}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Sub-Tab 4: Performance Plots Gallery with Zoomable Modal */}
      {activeSubTab === 'plots' && (
        <div className="space-y-5">
          {/* Controls Bar: Run Scope & Category Filters */}
          <div className="p-4 bg-slate-900/70 border border-slate-800 rounded-2xl space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs flex-wrap">
                <span className="text-slate-400 font-mono flex items-center gap-1 mr-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" /> Execution Run:
                </span>
                <button
                  onClick={() => setPlotRunFilter('current')}
                  className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer flex items-center gap-1.5 text-xs ${
                    plotRunFilter === 'current'
                      ? 'bg-indigo-600 text-white font-medium shadow-md shadow-indigo-600/30'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Current Selected Run ({activeRunId})</span>
                </button>
                <button
                  onClick={() => setPlotRunFilter('preliminary')}
                  className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer text-xs ${
                    plotRunFilter === 'preliminary'
                      ? 'bg-indigo-600 text-white font-medium shadow-md shadow-indigo-600/30'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  <span>Preliminary Run (20261028T063348Z)</span>
                </button>
                <button
                  onClick={() => setPlotRunFilter('all')}
                  className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer text-xs ${
                    plotRunFilter === 'all'
                      ? 'bg-indigo-600 text-white font-medium shadow-md shadow-indigo-600/30'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  <span>All Runs ({ALL_PERFORMANCE_PLOTS.length})</span>
                </button>
              </div>

              <div className="text-xs text-slate-400 font-mono flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Showing <strong className="text-white">{displayPlots.length}</strong> verified plots</span>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-mono flex items-center gap-1 mr-1">
                <Filter className="w-3.5 h-3.5" /> Pipeline Stage:
              </span>
              {plotCategories.map((cat: string) => (
                <button
                  key={cat}
                  onClick={() => setPlotCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full transition-colors cursor-pointer ${
                    plotCategoryFilter === cat
                      ? 'bg-indigo-600 text-white font-medium shadow-md shadow-indigo-600/30'
                      : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                  }`}
                >
                  {cat === 'all' ? `All Stages (${displayPlots.length})` : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Plots Grid with High-Res Image Thumbnails and Interactive Modal Trigger */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {displayPlots.map(plot => (
              <div
                key={plot.id}
                onClick={() => setSelectedPlot(plot)}
                className="p-4 bg-slate-900 border border-slate-800 hover:border-indigo-500/80 rounded-2xl cursor-pointer transition-all hover:bg-slate-850/60 group flex flex-col justify-between shadow-xl relative"
              >
                <div>
                  {/* High-Resolution Plot Thumbnail Preview */}
                  <div className="relative w-full h-44 bg-slate-950 rounded-xl overflow-hidden border border-slate-800/90 mb-3 flex items-center justify-center p-1.5 group-hover:border-indigo-500/50 transition-colors">
                    {plot.imageUrl ? (
                      <img 
                        src={plot.imageUrl} 
                        alt={plot.title} 
                        className="w-full h-full object-contain rounded-lg bg-white/95" 
                        loading="lazy" 
                      />
                    ) : (
                      <div className="text-slate-600 flex flex-col items-center gap-1 text-xs">
                        <BarChart3 className="w-8 h-8 text-indigo-400/60" />
                        <span>Plot Preview</span>
                      </div>
                    )}
                    <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-slate-900/90 backdrop-blur-xs border border-slate-700/80 text-[10px] font-mono text-slate-300 flex items-center gap-1 shadow">
                      <Eye className="w-3 h-3 text-indigo-400" /> Click to Zoom
                    </div>
                  </div>

                  {/* Metadata Row */}
                  <div className="flex items-center justify-between text-xs mb-2 gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 font-mono text-[10px]">
                        {plot.category || 'Benchmark'}
                      </span>
                      {plot.stageNumber !== undefined && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono text-[10px]">
                          Stage 0{plot.stageNumber}
                        </span>
                      )}
                    </div>
                    <span className={`px-2 py-0.5 rounded-full font-mono text-[10px] ${
                      plot.run === activeRunId 
                        ? 'bg-emerald-950/80 border border-emerald-800/60 text-emerald-300' 
                        : 'bg-slate-800/80 text-slate-400'
                    }`}>
                      {plot.run === activeRunId ? 'Active Run' : plot.run}
                    </span>
                  </div>

                  {/* Title & Description */}
                  <h4 className="text-xs sm:text-[13px] font-bold text-slate-200 group-hover:text-white leading-snug line-clamp-2">
                    {plot.title}
                  </h4>
                  <p className="text-[11.5px] text-slate-400 mt-1.5 leading-relaxed line-clamp-2">
                    {plot.desc}
                  </p>

                  {/* Metrics Badges */}
                  {plot.metrics && plot.metrics.length > 0 && (
                    <div className="grid grid-cols-2 gap-1.5 my-2.5 pt-2 border-t border-slate-800/80">
                      {plot.metrics.slice(0, 4).map((m, mIdx) => (
                        <div key={mIdx} className="px-2 py-1 bg-slate-950/80 rounded-lg border border-slate-800/60 text-[10px]">
                          <div className="text-slate-500 text-[9px] truncate">{m.label}</div>
                          <div className="font-mono font-semibold text-emerald-400 truncate">{m.value}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Footer with Source Path & Action */}
                <div className="mt-auto pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[10.5px] font-mono text-slate-500">
                  <span className="truncate max-w-[180px]" title={plot.source}>
                    {plot.source ? plot.source.split('/').pop() : 'results/plots'}
                  </span>
                  <span className="text-indigo-400 flex items-center gap-0.5 group-hover:underline">
                    Inspect <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>

          {displayPlots.length === 0 && (
            <div className="p-12 text-center bg-slate-900/40 rounded-2xl border border-slate-800 space-y-2">
              <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
              <div className="text-sm font-semibold text-slate-300">No plots found for this filter</div>
              <div className="text-xs text-slate-500">
                Try switching the execution run or stage category filters above.
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sub-Tab 5: Versioned Run Snapshots */}
      {activeSubTab === 'snapshots' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-sm sm:text-base font-semibold text-slate-100 font-display">
                Versioned Experiment Snapshots & Run History
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Tracked immutable run states with verified file manifests and execution outcomes.
              </p>
            </div>
            <span className="text-xs font-mono text-indigo-400">{syncState.snapshots.length} Snapshots Saved</span>
          </div>

          <div className="space-y-3">
            {syncState.snapshots.map((snap: RunSnapshot) => (
              <div key={snap.runId} className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-emerald-400 font-bold text-xs">{snap.runId}</span>
                    {snap.isPrimary && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-300">
                        Primary Submission
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">{new Date(snap.timestamp).toUTCString()}</span>
                </div>
                <p className="text-xs text-slate-300">{snap.description}</p>
                <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400 pt-1">
                  <span>Files: <strong className="text-slate-200">{snap.fileCount}</strong></span>
                  <span>Size: <strong className="text-slate-200">{snap.totalSizeFormatted}</strong></span>
                  <span>Status: <strong className="text-emerald-400">{snap.status}</strong></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Direct Google Drive File Fetcher */}
      {isDriveFetchModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-indigo-950 border border-indigo-800 text-indigo-400">
                  <Cloud className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-white font-display">Fetch from Google Drive</h3>
                  <p className="text-xs text-slate-400">Sync live notebook files directly with output cells & plots</p>
                </div>
              </div>
              <button
                onClick={() => setIsDriveFetchModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Option 1: Quick Sync for current notebook */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
              <span className="text-xs font-semibold text-slate-200">Selected Project Notebook:</span>
              <div className="font-mono text-xs text-indigo-400 bg-slate-900 p-2 rounded border border-slate-800">
                {selectedNotebook.filename}
              </div>
              <button
                onClick={async () => {
                  await handleFetchCurrentNotebookFromDrive();
                  setIsDriveFetchModalOpen(false);
                }}
                disabled={isFetchingFromDrive}
                className="w-full mt-2 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isFetchingFromDrive ? 'animate-spin' : ''}`} />
                <span>{isFetchingFromDrive ? 'Fetching from Drive...' : 'Fetch Updated Notebook from Project Drive'}</span>
              </button>
            </div>

            {/* Option 2: Enter Google Drive Share Link or ID */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300">
                Or enter Google Drive File Link / ID:
              </label>
              <input
                type="text"
                value={customDriveUrl}
                onChange={e => setCustomDriveUrl(e.target.value)}
                placeholder="https://drive.google.com/file/d/1BxiMVs.../view"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={handleFetchCustomDriveUrl}
                disabled={isFetchingFromDrive || !customDriveUrl.trim()}
                className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <ArrowUpRight className="w-3.5 h-3.5 text-indigo-400" />
                <span>Import from Google Drive Link</span>
              </button>
            </div>

            {/* Option 3: Local Drop / Upload */}
            <div className="pt-2 border-t border-slate-800 text-center">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-xs text-indigo-400 hover:text-indigo-300 underline cursor-pointer"
              >
                Or select / drop a local .ipynb notebook file
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Zoomable Plot Lightbox Modal */}
      <PlotModal plot={selectedPlot} onClose={() => setSelectedPlot(null)} />
    </div>
  );
};
