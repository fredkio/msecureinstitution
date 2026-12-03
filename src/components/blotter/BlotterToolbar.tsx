import React from 'react';
import {
  BlotterColumnId,
  BlotterColumnMeta,
  BlotterRow,
  BlotterSortItem,
  BlotterViewPreset,
  StreamConnectionStatus
} from '../../types/blotter';
import { QUICK_FILTER_DEFS } from '../../services/blotterNormalizer';
import {
  Plus,
  Search,
  X,
  Download,
  SlidersHorizontal,
  Sun,
  Moon,
  History,
  Save,
  Command,
  Pause,
  Play,
  RefreshCw,
  WifiOff,
  Layers
} from 'lucide-react';

interface BlotterToolbarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  views: BlotterViewPreset[];
  activeViewId: string;
  onSelectView: (id: string) => void;
  onOpenSaveView: () => void;
  streamStatus: StreamConnectionStatus;
  onTogglePause: () => void;
  onReconnect: () => void;
  onSimulateDisconnect: () => void;

  // Summary counts
  stats: {
    total: number;
    tradedToday: number;
    openNew: number;
    replaced: number;
    cancelled: number;
    totalNotionalNgn: number;
  };

  // Filters, sorting, grouping
  globalSearch: string;
  onGlobalSearchChange: (val: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  quickFilters: string[];
  onToggleQuickFilter: (id: string) => void;
  groupBy: BlotterColumnId | null;
  onGroupByChange: (col: BlotterColumnId | null) => void;
  sorting: BlotterSortItem[];
  onRemoveSort: (id: BlotterColumnId) => void;
  columnFilters: Partial<Record<BlotterColumnId, string>>;
  onRemoveColumnFilter: (id: BlotterColumnId) => void;
  onClearAllFilters: () => void;
  showHistory: boolean;
  onToggleHistory: () => void;
  columns: BlotterColumnMeta[];

  // Actions
  selectedRow: BlotterRow | null;
  canTrade: boolean;
  canApprove: boolean;
  onActionCancel: () => void;
  onActionReplace: () => void;
  onActionTicket: () => void;
  onOpenColumnConfig: () => void;
  onOpenCommandPalette: () => void;
  onExportCsv: () => void;
}

export const BlotterToolbar: React.FC<BlotterToolbarProps> = ({
  theme,
  onToggleTheme,
  views,
  activeViewId,
  onSelectView,
  onOpenSaveView,
  streamStatus,
  onTogglePause,
  onReconnect,
  stats,
  globalSearch,
  onGlobalSearchChange,
  searchInputRef,
  quickFilters,
  onToggleQuickFilter,
  groupBy,
  onGroupByChange,
  sorting,
  onRemoveSort,
  columnFilters,
  onRemoveColumnFilter,
  onClearAllFilters,
  showHistory,
  onToggleHistory,
  columns,
  selectedRow,
  canTrade,
  onActionCancel,
  onActionReplace,
  onActionTicket,
  onOpenColumnConfig,
  onOpenCommandPalette,
  onExportCsv
}) => {
  const isDark = theme === 'dark';

  const activeFilterEntries = Object.entries(columnFilters).filter(
    ([, val]) => Boolean(val && val.trim() !== '')
  ) as [BlotterColumnId, string][];

  const getColLabel = (id: BlotterColumnId) =>
    columns.find(c => c.id === id)?.label || id;

  return (
    <div
      className={`border-b select-none transition-colors duration-200 ${
        isDark
          ? 'bg-[#090c10] border-slate-800/90 text-slate-200'
          : 'bg-white border-slate-200 text-slate-900'
      }`}
    >
      {/* 1. Top Terminal Header + Live Summary Strip */}
      <div
        className={`px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b text-[11px] ${
          isDark ? 'bg-[#06080b] border-slate-800/80' : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="font-black tracking-tight text-xs uppercase text-amber-400">
              NSM BLOTTER
            </span>
            <span
              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-700'
              }`}
            >
              IOI / TRD
            </span>
          </div>

          {/* LIVE FEED Indicator */}
          <div className="flex items-center gap-1.5">
            {streamStatus === 'CONNECTED' && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-mono font-bold text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                LIVE FEED
              </span>
            )}
            {streamStatus === 'PAUSED' && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono font-bold text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                PAUSED
              </span>
            )}
            {streamStatus === 'RECONNECTING' && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-400 font-mono font-bold text-[10px]">
                <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                RECONNECTING
              </span>
            )}
            {streamStatus === 'DISCONNECTED' && (
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-500/15 border border-rose-500/30 text-rose-400 font-mono font-bold text-[10px]">
                <WifiOff className="w-2.5 h-2.5" />
                DISCONNECTED
              </span>
            )}

            <button
              type="button"
              onClick={streamStatus === 'DISCONNECTED' ? onReconnect : onTogglePause}
              className={`p-1 rounded border transition cursor-pointer ${
                isDark
                  ? 'border-slate-700/80 hover:bg-slate-800 text-slate-400 hover:text-white'
                  : 'border-slate-300 hover:bg-slate-100 text-slate-600'
              }`}
              title={streamStatus === 'CONNECTED' ? 'Pause live feed' : 'Resume / Reconnect feed'}
            >
              {streamStatus === 'CONNECTED' ? (
                <Pause className="w-3 h-3" />
              ) : (
                <Play className="w-3 h-3" />
              )}
            </button>
          </div>
        </div>

        {/* Live Summary Strip */}
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] tabular-nums">
          <div className="flex items-center gap-1">
            <span className="text-slate-500 uppercase text-[10px]">Total:</span>
            <span className="font-bold">{stats.total.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500 uppercase text-[10px]">Traded:</span>
            <span className="font-bold text-sky-400">{stats.tradedToday.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500 uppercase text-[10px]">Open:</span>
            <span className="font-bold text-emerald-400">{stats.openNew.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500 uppercase text-[10px]">Replaced:</span>
            <span className="font-bold text-amber-400">{stats.replaced.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-slate-500 uppercase text-[10px]">Cancelled:</span>
            <span className="font-bold text-rose-400">{stats.cancelled.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-1 pl-2 border-l border-slate-700/60">
            <span className="text-slate-500 uppercase text-[10px]">Notional:</span>
            <span className="font-bold text-amber-300">
              ₦{(stats.totalNotionalNgn / 1e9).toFixed(2)}B
            </span>
          </div>
        </div>

        {/* Utility Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className={`px-2 py-1 rounded text-[10px] font-mono font-semibold border flex items-center gap-1 cursor-pointer transition ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-500/60 hover:text-white'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
            title="Command Palette (Ctrl/Cmd + K)"
          >
            <Command className="w-3 h-3" />
            <span>K</span>
          </button>

          <button
            type="button"
            onClick={onOpenColumnConfig}
            className={`px-2 py-1 rounded text-[10px] font-semibold border flex items-center gap-1 cursor-pointer transition ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
            title="Configure, Reorder & Show/Hide Columns"
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>Columns</span>
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className={`px-2 py-1 rounded text-[10px] font-semibold border flex items-center gap-1 cursor-pointer transition ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-500/60 hover:text-emerald-300'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
            title="Export filtered visible columns to CSV"
          >
            <Download className="w-3 h-3" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className={`p-1 rounded border cursor-pointer transition ${
              isDark
                ? 'bg-slate-900 border-slate-700 text-amber-300 hover:bg-slate-800'
                : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Terminal Dark Mode'}
          >
            {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* 2. View Tabs Row (Trader | Broker | 5 Window | +) */}
      <div
        className={`px-3 flex items-center justify-between border-b text-[11px] ${
          isDark ? 'bg-[#0d1117] border-slate-800' : 'bg-slate-100/80 border-slate-200'
        }`}
      >
        <div className="flex items-center gap-0.5 overflow-x-auto pt-1">
          {views.map(v => {
            const active = v.id === activeViewId;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => onSelectView(v.id)}
                className={`px-3 py-1.5 font-semibold rounded-t border-t border-x transition cursor-pointer whitespace-nowrap ${
                  active
                    ? isDark
                      ? 'bg-[#161b22] text-amber-400 border-slate-700 border-b-transparent'
                      : 'bg-white text-emerald-700 border-slate-300 border-b-transparent'
                    : isDark
                      ? 'bg-transparent text-slate-400 border-transparent hover:text-slate-200'
                      : 'bg-transparent text-slate-600 border-transparent hover:text-slate-900'
                }`}
              >
                {v.name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={onOpenSaveView}
            className={`px-2 py-1.5 rounded-t transition cursor-pointer ${
              isDark ? 'text-slate-400 hover:text-amber-400' : 'text-slate-500 hover:text-emerald-700'
            }`}
            title="Save New Custom View"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex items-center gap-2 py-1 text-[10px] text-slate-500 font-mono">
          <span>Arrows: Nav</span>
          <span>•</span>
          <span>Enter: Details</span>
          <span>•</span>
          <span>/: Search</span>
        </div>
      </div>

      {/* 3. Quick-Filter Pills + Action Buttons (CNCL / REPLACE / TICKET) */}
      <div
        className={`px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b ${
          isDark ? 'bg-[#10141b] border-slate-800/80' : 'bg-slate-50 border-slate-200'
        }`}
      >
        <div className="flex flex-wrap items-center gap-1">
          {QUICK_FILTER_DEFS.map(qf => {
            const active = quickFilters.includes(qf.id);
            return (
              <button
                key={qf.id}
                type="button"
                onClick={() => onToggleQuickFilter(qf.id)}
                title={qf.description}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border transition cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-xs'
                    : isDark
                      ? 'bg-[#1a2029] text-slate-300 border-slate-700/80 hover:border-slate-500 hover:text-white'
                      : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                {qf.label}
              </button>
            );
          })}
        </div>

        {/* Action Buttons: CNCL (Red), REPLACE (Orange/Red), TICKET (Yellow) */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={!selectedRow || !canTrade}
            onClick={onActionCancel}
            title={
              !canTrade
                ? 'Requires Dealer/Authorizer role'
                : !selectedRow
                  ? 'Select a row first'
                  : `Cancel ${selectedRow.sourceId}`
            }
            className="px-2.5 py-0.5 rounded text-[10px] font-mono font-extrabold bg-rose-700 hover:bg-rose-600 disabled:opacity-40 text-white border border-rose-500/60 transition cursor-pointer disabled:cursor-not-allowed"
          >
            CNCL
          </button>
          <button
            type="button"
            disabled={!selectedRow || !canTrade}
            onClick={onActionReplace}
            title={
              !canTrade
                ? 'Requires Dealer/Authorizer role'
                : !selectedRow
                  ? 'Select a row first'
                  : `Replace / Amend ${selectedRow.sourceId}`
            }
            className="px-2.5 py-0.5 rounded text-[10px] font-mono font-extrabold bg-orange-600 hover:bg-orange-500 disabled:opacity-40 text-white border border-orange-400/60 transition cursor-pointer disabled:cursor-not-allowed"
          >
            REPLACE
          </button>
          <button
            type="button"
            disabled={!canTrade}
            onClick={onActionTicket}
            title={!canTrade ? 'Requires Dealer role' : 'Create New Trade Ticket'}
            className="px-2.5 py-0.5 rounded text-[10px] font-mono font-extrabold bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 border border-amber-300 transition cursor-pointer disabled:cursor-not-allowed"
          >
            TICKET
          </button>
        </div>
      </div>

      {/* 4. Group / Filter / Sort Chips Bar + History + Save View */}
      <div
        className={`px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] ${
          isDark ? 'bg-[#0b0e14]' : 'bg-white'
        }`}
      >
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
          {/* Group selector */}
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-semibold text-slate-500 flex items-center gap-1">
              <Layers className="w-3 h-3" /> Group
            </span>
            <select
              value={groupBy || ''}
              onChange={e => onGroupByChange((e.target.value || null) as BlotterColumnId | null)}
              aria-label="Group blotter rows by column"
              className={`px-2 py-0.5 rounded text-[10px] font-semibold border focus:outline-none ${
                isDark
                  ? 'bg-[#151a22] border-slate-700 text-amber-300'
                  : 'bg-slate-50 border-slate-300 text-slate-800'
              }`}
            >
              <option value="">None</option>
              <option value="status">Status</option>
              <option value="side">Side</option>
              <option value="origin">Origin</option>
              <option value="creator">Creator</option>
              <option value="creatorCustomer">Counterparty</option>
              <option value="ratio">Ratio / Tenor</option>
            </select>
          </div>

          {/* Global Search Input */}
          <div className="relative flex items-center">
            <Search className="w-3 h-3 text-slate-500 absolute left-2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="text"
              value={globalSearch}
              onChange={e => onGlobalSearchChange(e.target.value)}
              placeholder="Filter all columns (/)"
              className={`pl-6 pr-6 py-0.5 rounded text-[11px] w-44 sm:w-56 border focus:outline-none transition ${
                isDark
                  ? 'bg-[#151a22] border-slate-700 text-slate-100 placeholder:text-slate-500 focus:border-amber-500'
                  : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600'
              }`}
            />
            {globalSearch && (
              <button
                type="button"
                onClick={() => onGlobalSearchChange('')}
                className="absolute right-1.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Removable Sort Chips */}
          {sorting.map(s => (
            <span
              key={s.id}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${
                isDark
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  : 'bg-amber-50 text-amber-800 border-amber-300'
              }`}
            >
              <span>
                {getColLabel(s.id)} {s.desc ? 'Desc' : 'Asc'}
              </span>
              <button
                type="button"
                onClick={() => onRemoveSort(s.id)}
                className="hover:text-white cursor-pointer"
                aria-label={`Remove sort on ${s.id}`}
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </span>
          ))}

          {/* Removable Column Filter Chips */}
          {activeFilterEntries.map(([colId, val]) => (
            <span
              key={colId}
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border ${
                isDark
                  ? 'bg-sky-500/15 text-sky-300 border-sky-500/40'
                  : 'bg-sky-50 text-sky-800 border-sky-300'
              }`}
            >
              <span>
                {getColLabel(colId)}: "{val}"
              </span>
              <button
                type="button"
                onClick={() => onRemoveColumnFilter(colId)}
                className="hover:text-white cursor-pointer"
                aria-label={`Remove filter on ${colId}`}
              >
                <X className="w-2.5 h-2.5" />
              </button>
            </span>
          ))}

          {(activeFilterEntries.length > 0 || quickFilters.length > 0 || globalSearch) && (
            <button
              type="button"
              onClick={onClearAllFilters}
              className="text-[10px] text-rose-400 hover:underline font-semibold cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleHistory}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold border flex items-center gap-1 cursor-pointer transition ${
              showHistory
                ? 'bg-sky-600 text-white border-sky-500'
                : isDark
                  ? 'bg-[#151a22] text-slate-300 border-slate-700 hover:border-slate-500'
                  : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
            title="Include/Exclude Cancelled & Settled History"
          >
            <History className="w-3 h-3" />
            <span>History</span>
          </button>

          <button
            type="button"
            onClick={onOpenSaveView}
            className={`px-2 py-0.5 rounded text-[10px] font-semibold border flex items-center gap-1 cursor-pointer transition ${
              isDark
                ? 'bg-[#151a22] text-slate-300 border-slate-700 hover:border-amber-500/60 hover:text-amber-300'
                : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
            }`}
          >
            <Save className="w-3 h-3" />
            <span>Save View</span>
          </button>
        </div>
      </div>
    </div>
  );
};
