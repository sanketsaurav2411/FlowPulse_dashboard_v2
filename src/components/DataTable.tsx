import React, { useState, useMemo } from 'react';
import { Search, Download, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';

export interface ColumnDef<T> {
  key: keyof T | string;
  header: string;
  isNumeric?: boolean;
  render?: (row: T) => React.ReactNode;
  width?: string;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  searchPlaceholder?: string;
  searchKey?: keyof T;
  title?: string;
  subtitle?: string;
  pageSize?: number;
  filename?: string;
}

export function DataTable<T extends Record<string, any>>({
  columns,
  data,
  searchPlaceholder = 'Search records...',
  searchKey,
  title,
  subtitle,
  pageSize = 10,
  filename = 'hpc_benchmark_data'
}: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(0);

  // Filter
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data;
    const term = searchTerm.toLowerCase();
    return data.filter(row => {
      if (searchKey) {
        return String(row[searchKey] || '').toLowerCase().includes(term);
      }
      return Object.values(row).some(v => String(v || '').toLowerCase().includes(term));
    });
  }, [data, searchTerm, searchKey]);

  // Sort
  const sortedData = useMemo(() => {
    if (!sortKey) return filteredData;
    return [...filteredData].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortAsc ? aVal - bVal : bVal - aVal;
      }
      return sortAsc
        ? String(aVal || '').localeCompare(String(bVal || ''))
        : String(bVal || '').localeCompare(String(aVal || ''));
    });
  }, [filteredData, sortKey, sortAsc]);

  // Paginate
  const totalPages = Math.ceil(sortedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = page * pageSize;
    return sortedData.slice(start, start + pageSize);
  }, [sortedData, page, pageSize]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const exportCSV = () => {
    if (!sortedData.length) return;
    const headers = columns.map(c => `"${c.header}"`).join(',');
    const rows = sortedData.map(row =>
      columns.map(c => `"${String(row[c.key as string] ?? '').replace(/"/g, '""')}"`).join(',')
    );
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="data-table-container bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-lg">
      {(title || subtitle || searchKey || columns) && (
        <div className="p-3 sm:p-4 border-b border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-slate-900/80">
          <div>
            {title && <h3 className="text-sm font-semibold text-slate-100">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>

          <div className="flex items-center gap-2 text-xs w-full sm:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={e => {
                  setSearchTerm(e.target.value);
                  setPage(0);
                }}
                className="pl-8 pr-4 py-1.5 bg-slate-950 border border-slate-800 rounded-full text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 text-xs w-full sm:w-60"
              />
            </div>

            {/* Export CSV button */}
            <button
              onClick={exportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-full border border-slate-700 transition-colors shrink-0"
              title="Export visible rows as CSV"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="data-table-header-row bg-slate-950/60 border-b border-slate-800 text-slate-400 font-medium">
              {columns.map(col => (
                <th
                  key={col.key as string}
                  onClick={() => handleSort(col.key as string)}
                  className={`py-3 px-4 cursor-pointer hover:text-slate-200 transition-colors select-none ${
                    col.isNumeric ? 'text-right' : 'text-left'
                  } ${col.width || ''}`}
                >
                  <div className={`inline-flex items-center gap-1.5 ${col.isNumeric ? 'justify-end' : ''}`}>
                    <span>{col.header}</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-600 hover:text-slate-400" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-8 text-center text-slate-500">
                  No records match your criteria.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, idx) => (
                <tr
                  key={idx}
                  className="data-table-row hover:bg-slate-800/30 transition-colors font-mono text-slate-300 group"
                >
                  {columns.map(col => {
                    const val = row[col.key as string];
                    return (
                      <td
                        key={col.key as string}
                        className={`py-2.5 px-4 whitespace-nowrap ${
                          col.isNumeric ? 'text-right tabular-nums' : 'text-left'
                        }`}
                      >
                        {col.render ? col.render(row) : String(val ?? '—')}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="p-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-slate-400 bg-slate-950/40 text-center sm:text-left">
        <div className="text-[11px] sm:text-xs">
          Showing <span className="font-mono text-slate-200">{sortedData.length ? page * pageSize + 1 : 0}</span> to{' '}
          <span className="font-mono text-slate-200">{Math.min((page + 1) * pageSize, sortedData.length)}</span> of{' '}
          <span className="font-mono text-slate-200">{sortedData.length.toLocaleString()}</span> entries
        </div>

        <div className="flex items-center gap-1.5">
          <button
            disabled={page === 0}
            onClick={() => setPage(p => Math.max(0, p - 1))}
            className="p-1.5 rounded-full hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent text-slate-300 cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 font-mono text-[11px]">
            Page {page + 1} of {totalPages}
          </span>
          <button
            disabled={page >= totalPages - 1}
            onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
            className="p-1.5 rounded-full hover:bg-slate-800 disabled:opacity-40 disabled:hover:bg-transparent text-slate-300 cursor-pointer min-w-[32px] min-h-[32px] flex items-center justify-center"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
