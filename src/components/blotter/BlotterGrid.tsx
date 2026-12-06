import React, { useMemo, useRef, useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  ColumnDef,
  flexRender,
  ColumnSizingState
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  BlotterColumnId,
  BlotterColumnMeta,
  BlotterRow,
  BlotterSortItem,
  StreamConnectionStatus
} from '../../types/blotter';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  WifiOff,
  RefreshCw,
  AlertTriangle,
  Inbox
} from 'lucide-react';

interface BlotterGridProps {
  theme: 'dark' | 'light';
  rows: BlotterRow[];
  columnsMeta: BlotterColumnMeta[];
  sorting: BlotterSortItem[];
  onToggleSort: (id: BlotterColumnId, multi: boolean) => void;
  columnFilters: Partial<Record<BlotterColumnId, string>>;
  onColumnFilterChange: (id: BlotterColumnId, val: string) => void;
  groupBy: BlotterColumnId | null;
  selectedRowId: string | null;
  onSelectRow: (row: BlotterRow) => void;
  onOpenDetails: (row: BlotterRow) => void;
  onOpenRespond: (row: BlotterRow) => void;
  canTrade: boolean;
  isLoading: boolean;
  error: string | null;
  streamStatus: StreamConnectionStatus;
  onReconnect: () => void;
  onClearFilters: () => void;
}

type VirtualItemData =
  | { type: 'GROUP_HEADER'; groupKey: string; count: number; totalSize: number; avgPrice: number; collapsed: boolean }
  | { type: 'ROW'; row: BlotterRow; rowIndex: number };

function formatNum(val: number | null | undefined, decimals = 2): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '';
  return val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

function formatInt(val: number | null | undefined): string {
  if (val === null || val === undefined || Number.isNaN(val)) return '';
  return val.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

export const BlotterGrid: React.FC<BlotterGridProps> = ({
  theme,
  rows,
  columnsMeta,
  sorting,
  onToggleSort,
  columnFilters,
  onColumnFilterChange,
  groupBy,
  selectedRowId,
  onSelectRow,
  onOpenDetails,
  onOpenRespond,
  canTrade,
  isLoading,
  error,
  streamStatus,
  onReconnect,
  onClearFilters
}) => {
  const isDark = theme === 'dark';
  const parentRef = useRef<HTMLDivElement>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(() => {
    const initial: ColumnSizingState = {};
    columnsMeta.forEach(c => {
      initial[c.id] = c.width;
    });
    return initial;
  });

  const toggleGroup = (key: string) => {
    setCollapsedGroups(prev => ({ ...prev, [key]: !prev[key] }));
  };

  // Build flat list of virtual items (with optional collapsible group headers)
  const virtualItemsData: VirtualItemData[] = useMemo(() => {
    if (!groupBy) {
      return rows.map((row, idx) => ({ type: 'ROW', row, rowIndex: idx }));
    }

    const groups = new Map<string, BlotterRow[]>();
    for (const r of rows) {
      const rawKey = String((r as unknown as Record<string, unknown>)[groupBy] ?? 'Unassigned');
      const arr = groups.get(rawKey) || [];
      arr.push(r);
      groups.set(rawKey, arr);
    }

    const result: VirtualItemData[] = [];
    groups.forEach((groupRows, groupKey) => {
      const collapsed = Boolean(collapsedGroups[groupKey]);
      const totalSize = groupRows.reduce((acc, r) => acc + (r.bidSize || r.askSize || 0), 0);
      const pricedRows = groupRows.filter(r => r.refPrice !== null);
      const avgPrice =
        pricedRows.length > 0
          ? pricedRows.reduce((acc, r) => acc + (r.refPrice || 0), 0) / pricedRows.length
          : 0;

      result.push({
        type: 'GROUP_HEADER',
        groupKey,
        count: groupRows.length,
        totalSize,
        avgPrice,
        collapsed
      });

      if (!collapsed) {
        groupRows.forEach((row, idx) => {
          result.push({ type: 'ROW', row, rowIndex: idx });
        });
      }
    });

    return result;
  }, [rows, groupBy, collapsedGroups]);

  const visibleColumnsMeta = useMemo(
    () => columnsMeta.filter(c => c.visible),
    [columnsMeta]
  );

  // Sticky left offsets calculation
  const stickyLeftOffsets = useMemo(() => {
    const offsets: Record<string, number> = {};
    let left = 0;
    for (const col of visibleColumnsMeta) {
      if (col.sticky === 'left') {
        offsets[col.id] = left;
        left += columnSizing[col.id] ?? col.width;
      }
    }
    return offsets;
  }, [visibleColumnsMeta, columnSizing]);

  // Sticky right offsets calculation
  const stickyRightOffsets = useMemo(() => {
    const offsets: Record<string, number> = {};
    let right = 0;
    for (let i = visibleColumnsMeta.length - 1; i >= 0; i--) {
      const col = visibleColumnsMeta[i];
      if (col.sticky === 'right') {
        offsets[col.id] = right;
        right += columnSizing[col.id] ?? col.width;
      }
    }
    return offsets;
  }, [visibleColumnsMeta, columnSizing]);

  const columns = useMemo<ColumnDef<BlotterRow>[]>(() => {
    return visibleColumnsMeta.map(meta => ({
      id: meta.id,
      accessorFn: row => (row as unknown as Record<string, unknown>)[meta.id],
      header: () => meta.shortLabel,
      size: columnSizing[meta.id] ?? meta.width,
      minSize: meta.minWidth
    }));
  }, [visibleColumnsMeta, columnSizing]);

  const table = useReactTable({
    data: rows,
    columns,
    state: { columnSizing },
    onColumnSizingChange: setColumnSizing,
    columnResizeMode: 'onChange',
    getCoreRowModel: getCoreRowModel()
  });

  const rowVirtualizer = useVirtualizer({
    count: virtualItemsData.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 30,
    overscan: 18
  });

  const renderCellContent = (colId: BlotterColumnId, row: BlotterRow) => {
    switch (colId) {
      case 'lastUpdateTime':
        return (
          <span className="font-mono tabular-nums text-[11px] text-amber-400/90">
            {row.lastUpdateTime}
          </span>
        );
      case 'status':
        if (row.status === 'Traded') {
          return (
            <span className="inline-block px-1.5 py-0.5 rounded bg-sky-600 text-white font-semibold text-[10px] leading-none">
              Traded
            </span>
          );
        }
        if (row.status === 'Replaced') {
          return (
            <span className="inline-block px-1.5 py-0.5 rounded bg-amber-500 text-slate-950 font-bold text-[10px] leading-none">
              Replaced
            </span>
          );
        }
        if (row.status === 'Cancelled') {
          return (
            <span className="inline-block px-1.5 py-0.5 rounded bg-rose-900/60 text-rose-300 border border-rose-500/40 font-semibold text-[10px] leading-none">
              Cancelled
            </span>
          );
        }
        return (
          <span className={`text-[11px] font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            New
          </span>
        );
      case 'ratio':
        return <span className="font-mono tabular-nums text-[11px] text-slate-300">{row.ratio}</span>;
      case 'strategyDescription':
        return (
          <span
            className={`font-semibold text-[11px] truncate block ${
              isDark ? 'text-amber-100' : 'text-slate-900'
            }`}
            title={row.strategyDescription}
          >
            {row.strategyDescription}
          </span>
        );
      case 'side':
        return (
          <span
            className={`font-semibold text-[11px] ${
              row.side === 'Buy'
                ? 'text-emerald-400'
                : row.side === 'Sell'
                  ? 'text-rose-400'
                  : isDark
                    ? 'text-slate-200'
                    : 'text-slate-800'
            }`}
          >
            {row.side}
          </span>
        );
      case 'bidSize':
        return <span className="font-mono tabular-nums text-rose-400 font-semibold">{formatInt(row.bidSize)}</span>;
      case 'bidPxDelta':
        return <span className="font-mono tabular-nums">{formatNum(row.bidPxDelta, 2)}</span>;
      case 'bidPrice':
        return <span className="font-mono tabular-nums font-bold">{formatNum(row.bidPrice, 3)}</span>;
      case 'midPxDelta':
        return <span className="font-mono tabular-nums">{formatNum(row.midPxDelta, 2)}</span>;
      case 'askPrice':
        return <span className="font-mono tabular-nums font-bold">{formatNum(row.askPrice, 3)}</span>;
      case 'askPxDelta':
        return <span className="font-mono tabular-nums">{formatNum(row.askPxDelta, 2)}</span>;
      case 'askSize':
        return <span className="font-mono tabular-nums text-emerald-400 font-semibold">{formatInt(row.askSize)}</span>;
      case 'refPrice':
        return <span className="font-mono tabular-nums text-sky-400 font-semibold">{formatNum(row.refPrice, 2)}</span>;
      case 'referenceIndex':
        return <span className="font-mono tabular-nums">{formatNum(row.referenceIndex, 2)}</span>;
      case 'delta':
        return <span className="font-mono tabular-nums text-sky-300">{formatNum(row.delta, 2)}</span>;
      case 'marketPct':
        return <span className="font-mono tabular-nums text-sky-300">{formatNum(row.marketPct, 2)}</span>;
      case 'creator':
        return (
          <span className="text-[10px] font-semibold text-sky-400 truncate block" title={row.creator}>
            {row.creator}
          </span>
        );
      case 'creatorCustomer':
        return (
          <span className="text-[10px] font-semibold text-sky-300 truncate block" title={row.creatorCustomer}>
            {row.creatorCustomer}
          </span>
        );
      case 'origin':
        return <span className="font-mono text-[10px] font-bold text-amber-400">{row.origin}</span>;
      case 'respond': {
        const isCommunity = row.source === 'COMMUNITY_QUOTE';
        const isOwn = Boolean(row.isOwnQuote);
        const btnLabel = isCommunity
          ? isOwn
            ? 'Own Quote'
            : row.side === 'Buy'
              ? 'Sell at bid'
              : 'Buy at offer'
          : 'Respond';
        return (
          <button
            type="button"
            disabled={!canTrade || row.status === 'Cancelled' || isOwn}
            onClick={e => {
              e.stopPropagation();
              onOpenRespond(row);
            }}
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-xs disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed ${
              isCommunity && !isOwn
                ? row.side === 'Buy'
                  ? 'bg-rose-600 hover:bg-rose-500'
                  : 'bg-emerald-600 hover:bg-emerald-500'
                : 'bg-sky-600/90 hover:bg-sky-500 hover:shadow-[0_0_8px_rgba(56,189,248,0.5)]'
            }`}
          >
            {btnLabel}
          </button>
        );
      }
      case 'details':
        return (
          <button
            type="button"
            onClick={e => {
              e.stopPropagation();
              onOpenDetails(row);
            }}
            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border transition cursor-pointer ${
              isDark
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-600 hover:shadow-[0_0_8px_rgba(148,163,184,0.35)]'
                : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
            }`}
          >
            Details
          </button>
        );
      case 'instructions':
        return (
          <span className="text-[10px] text-amber-300/90 truncate block" title={row.instructions}>
            {row.instructions}
          </span>
        );
      default:
        return null;
    }
  };

  if (error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mb-3">
          <AlertTriangle className="w-6 h-6 text-rose-400" />
        </div>
        <h3 className="font-bold text-sm text-rose-300">Blotter Stream Error</h3>
        <p className="text-xs text-slate-400 mt-1 max-w-md">{error}</p>
        <button
          type="button"
          onClick={onReconnect}
          className="mt-4 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`flex-1 p-4 space-y-2 ${isDark ? 'bg-[#06080c]' : 'bg-white'}`}>
        {Array.from({ length: 14 }).map((_, i) => (
          <div
            key={i}
            className={`h-7 rounded animate-pulse ${
              isDark ? 'bg-slate-800/60' : 'bg-slate-200/70'
            }`}
          />
        ))}
      </div>
    );
  }

  const totalTableWidth = visibleColumnsMeta.reduce(
    (sum, c) => sum + (columnSizing[c.id] ?? c.width),
    0
  );

  return (
    <div className="flex-1 flex flex-col min-h-0 relative">
      {/* Disconnected Banner */}
      {streamStatus === 'DISCONNECTED' && (
        <div className="px-4 py-1.5 bg-rose-950/90 border-b border-rose-600/50 text-rose-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <WifiOff className="w-3.5 h-3.5 text-rose-400" />
            <span>Real-time market stream disconnected. Showing last cached snapshot.</span>
          </div>
          <button
            type="button"
            onClick={onReconnect}
            className="px-2.5 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> Reconnect
          </button>
        </div>
      )}

      {/* Desktop High-Density Virtualized Grid */}
      <div
        ref={parentRef}
        role="grid"
        aria-label="Institutional Trade & IOI Blotter"
        aria-rowcount={virtualItemsData.length}
        className={`hidden md:block flex-1 overflow-auto relative focus:outline-none ${
          isDark ? 'bg-[#05070a]' : 'bg-white'
        }`}
      >
        <div style={{ width: `${totalTableWidth}px`, minWidth: '100%' }}>
          {/* Sticky Orange-Accented Header + Inline Filter Row */}
          <div className="sticky top-0 z-20">
            {/* Column Headers */}
            <div
              role="row"
              className={`flex items-stretch border-b ${
                isDark
                  ? 'bg-[#1a120b] border-amber-700/60 text-amber-300'
                  : 'bg-amber-600 border-amber-700 text-white'
              }`}
            >
              {table.getFlatHeaders().map(header => {
                const colId = header.column.id as BlotterColumnId;
                const meta = visibleColumnsMeta.find(c => c.id === colId)!;
                const sortEntry = sorting.find(s => s.id === colId);
                const w = columnSizing[colId] ?? meta.width;
                const isStickyLeft = meta.sticky === 'left';
                const isStickyRight = meta.sticky === 'right';

                return (
                  <div
                    key={header.id}
                    role="columnheader"
                    style={{
                      width: `${w}px`,
                      minWidth: `${w}px`,
                      maxWidth: `${w}px`,
                      position: isStickyLeft || isStickyRight ? 'sticky' : 'relative',
                      left: isStickyLeft ? `${stickyLeftOffsets[colId]}px` : undefined,
                      right: isStickyRight ? `${stickyRightOffsets[colId]}px` : undefined,
                      zIndex: isStickyLeft || isStickyRight ? 30 : 1
                    }}
                    onClick={e => {
                      if (colId !== 'respond' && colId !== 'details') {
                        onToggleSort(colId, e.shiftKey);
                      }
                    }}
                    className={`px-2 py-1.5 text-[11px] font-bold border-r flex items-center justify-between gap-1 select-none cursor-pointer transition-colors ${
                      isDark
                        ? 'bg-[#2a1708] border-amber-800/50 hover:bg-[#3d210c]'
                        : 'bg-amber-600 border-amber-500/60 hover:bg-amber-700'
                    } ${meta.numeric ? 'justify-end text-right' : ''}`}
                    title={`${meta.label} (Click to sort, Shift+Click for multi-sort)`}
                  >
                    <span className="truncate">{flexRender(header.column.columnDef.header, header.getContext())}</span>
                    {sortEntry && (
                      <span className="shrink-0">
                        {sortEntry.desc ? (
                          <ArrowDown className="w-3 h-3 text-amber-200" />
                        ) : (
                          <ArrowUp className="w-3 h-3 text-amber-200" />
                        )}
                      </span>
                    )}
                    {/* Column Resize Handle */}
                    <div
                      onMouseDown={header.getResizeHandler()}
                      onTouchStart={header.getResizeHandler()}
                      onClick={e => e.stopPropagation()}
                      className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-amber-300/80"
                    />
                  </div>
                );
              })}
            </div>

            {/* Inline Filter Row */}
            <div
              role="row"
              className={`flex items-stretch border-b ${
                isDark
                  ? 'bg-[#0e1218] border-slate-800'
                  : 'bg-slate-100 border-slate-300'
              }`}
            >
              {visibleColumnsMeta.map(meta => {
                const w = columnSizing[meta.id] ?? meta.width;
                const isStickyLeft = meta.sticky === 'left';
                const isStickyRight = meta.sticky === 'right';
                const isAction = meta.id === 'respond' || meta.id === 'details';

                return (
                  <div
                    key={`filter-${meta.id}`}
                    style={{
                      width: `${w}px`,
                      minWidth: `${w}px`,
                      maxWidth: `${w}px`,
                      position: isStickyLeft || isStickyRight ? 'sticky' : 'relative',
                      left: isStickyLeft ? `${stickyLeftOffsets[meta.id]}px` : undefined,
                      right: isStickyRight ? `${stickyRightOffsets[meta.id]}px` : undefined,
                      zIndex: isStickyLeft || isStickyRight ? 30 : 1
                    }}
                    className={`px-1 py-1 border-r ${
                      isDark
                        ? 'bg-[#0e1218] border-slate-800/80'
                        : 'bg-slate-100 border-slate-200'
                    }`}
                  >
                    {!isAction ? (
                      <input
                        type="text"
                        value={columnFilters[meta.id] || ''}
                        onChange={e => onColumnFilterChange(meta.id, e.target.value)}
                        placeholder="Filter..."
                        aria-label={`Filter ${meta.label}`}
                        className={`w-full px-1.5 py-0.5 text-[10px] font-mono rounded border focus:outline-none ${
                          isDark
                            ? 'bg-[#06080b] border-slate-700/70 text-slate-200 placeholder:text-slate-600 focus:border-amber-500'
                            : 'bg-white border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-emerald-600'
                        }`}
                      />
                    ) : (
                      <div className="h-4" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Virtualized Rows */}
          {virtualItemsData.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center text-center">
              <Inbox className="w-8 h-8 text-slate-500 mb-2" />
              <div className="text-xs font-bold text-slate-400">No matching blotter records</div>
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-3 px-3 py-1.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-semibold cursor-pointer hover:bg-amber-500/30"
              >
                Reset Active Filters
              </button>
            </div>
          ) : (
            <div
              style={{
                height: `${rowVirtualizer.getTotalSize()}px`,
                position: 'relative',
                width: '100%'
              }}
            >
              {rowVirtualizer.getVirtualItems().map(vItem => {
                const item = virtualItemsData[vItem.index];

                if (item.type === 'GROUP_HEADER') {
                  return (
                    <div
                      key={`grp-${item.groupKey}`}
                      onClick={() => toggleGroup(item.groupKey)}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${vItem.size}px`,
                        transform: `translateY(${vItem.start}px)`
                      }}
                      className={`flex items-center justify-between px-3 border-b cursor-pointer font-mono text-[11px] font-bold ${
                        isDark
                          ? 'bg-[#121923] border-slate-800 text-amber-300 hover:bg-[#18212e]'
                          : 'bg-slate-200/80 border-slate-300 text-slate-900 hover:bg-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2 sticky left-3">
                        {item.collapsed ? (
                          <ChevronRight className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                        <span>{item.groupKey}</span>
                        <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[10px]">
                          {item.count} deals
                        </span>
                        <span className="text-slate-400 text-[10px] font-normal">
                          Sum Size: {item.totalSize.toLocaleString()} • Avg Px: {item.avgPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                }

                const { row, rowIndex } = item;
                const isSelected = row.id === selectedRowId;
                const isCancelled = row.status === 'Cancelled';
                const zebraBg =
                  rowIndex % 2 === 0
                    ? isDark
                      ? 'bg-[#070a0e]'
                      : 'bg-white'
                    : isDark
                      ? 'bg-[#0b0f16]'
                      : 'bg-slate-50/70';

                return (
                  <div
                    key={row.id}
                    role="row"
                    aria-selected={isSelected}
                    onClick={() => onSelectRow(row)}
                    onDoubleClick={() => onOpenDetails(row)}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: `${vItem.size}px`,
                      transform: `translateY(${vItem.start}px)`
                    }}
                    className={`flex items-stretch border-b transition-colors duration-150 cursor-pointer ${
                      isDark ? 'border-slate-800/60' : 'border-slate-200/80'
                    } ${
                      isSelected
                        ? isDark
                          ? 'bg-[#172536] border-l-2 border-l-amber-400'
                          : 'bg-emerald-50 border-l-2 border-l-emerald-600'
                        : `${zebraBg} ${isDark ? 'hover:bg-[#111824]' : 'hover:bg-slate-100'}`
                    } ${isCancelled ? 'opacity-50 line-through' : ''}`}
                  >
                    {visibleColumnsMeta.map(meta => {
                      const w = columnSizing[meta.id] ?? meta.width;
                      const isStickyLeft = meta.sticky === 'left';
                      const isStickyRight = meta.sticky === 'right';
                      const isBidCell = meta.id === 'bidPrice';
                      const isAskCell = meta.id === 'askPrice';

                      let cellTint = '';
                      if (isBidCell && row.bidPrice !== null) {
                        cellTint = isDark
                          ? 'bg-rose-950/70 text-rose-100'
                          : 'bg-rose-100/90 text-rose-950';
                      } else if (isAskCell && row.askPrice !== null) {
                        cellTint = isDark
                          ? 'bg-emerald-950/75 text-emerald-100'
                          : 'bg-emerald-100/90 text-emerald-950';
                      }

                      const flashClass =
                        isBidCell && row._bidFlash === 'UP'
                          ? 'animate-tick-up'
                          : isBidCell && row._bidFlash === 'DOWN'
                            ? 'animate-tick-down'
                            : isAskCell && row._askFlash === 'UP'
                              ? 'animate-tick-up'
                              : isAskCell && row._askFlash === 'DOWN'
                                ? 'animate-tick-down'
                                : '';

                      const stickyBg =
                        isStickyLeft || isStickyRight
                          ? isSelected
                            ? isDark
                              ? 'bg-[#172536]'
                              : 'bg-emerald-50'
                            : rowIndex % 2 === 0
                              ? isDark
                                ? 'bg-[#070a0e]'
                                : 'bg-white'
                              : isDark
                                ? 'bg-[#0b0f16]'
                                : 'bg-slate-50'
                          : '';

                      return (
                        <div
                          key={`${row.id}-${meta.id}`}
                          role="gridcell"
                          style={{
                            width: `${w}px`,
                            minWidth: `${w}px`,
                            maxWidth: `${w}px`,
                            position: isStickyLeft || isStickyRight ? 'sticky' : 'relative',
                            left: isStickyLeft ? `${stickyLeftOffsets[meta.id]}px` : undefined,
                            right: isStickyRight ? `${stickyRightOffsets[meta.id]}px` : undefined,
                            zIndex: isStickyLeft || isStickyRight ? 10 : 1
                          }}
                          className={`px-2 flex items-center border-r text-[11px] overflow-hidden ${
                            isDark ? 'border-slate-800/50' : 'border-slate-200/70'
                          } ${meta.numeric ? 'justify-end text-right' : 'justify-start'} ${
                            cellTint || stickyBg
                          } ${flashClass}`}
                        >
                          {renderCellContent(meta.id, row)}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Responsive Tablet/Mobile Card Fallback */}
      <div
        className={`md:hidden flex-1 overflow-y-auto p-3 space-y-2 ${
          isDark ? 'bg-[#05070a]' : 'bg-slate-50'
        }`}
      >
        {rows.slice(0, 60).map(row => (
          <div
            key={`mob-${row.id}`}
            onClick={() => {
              onSelectRow(row);
              onOpenDetails(row);
            }}
            className={`p-3 rounded-xl border text-xs space-y-1.5 ${
              isDark
                ? 'bg-[#0d1219] border-slate-800 text-slate-200'
                : 'bg-white border-slate-200 text-slate-900'
            } ${row.status === 'Cancelled' ? 'opacity-50 line-through' : ''}`}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-amber-400">{row.lastUpdateTime} • {row.origin}</span>
              <span className="px-2 py-0.5 rounded bg-sky-600 text-white text-[10px] font-bold">
                {row.status}
              </span>
            </div>
            <div className="font-bold truncate">{row.strategyDescription}</div>
            <div className="flex items-center justify-between font-mono text-[11px] tabular-nums">
              <span className={row.side === 'Buy' ? 'text-emerald-400' : 'text-rose-400'}>
                {row.side}
              </span>
              <span>
                Bid {formatNum(row.bidPrice, 2)} / Ask {formatNum(row.askPrice, 2)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
