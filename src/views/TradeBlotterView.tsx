import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useInstitution } from '../context/InstitutionContext';
import {
  BlotterColumnId,
  BlotterColumnMeta,
  BlotterRow,
  BlotterSortItem,
  BlotterViewPreset,
  StreamConnectionStatus
} from '../types/blotter';
import {
  DEFAULT_BLOTTER_COLUMNS,
  DEFAULT_VIEW_PRESETS,
  normalizeCommunityQuote,
  normalizeExchangeMessage,
  normalizeRFQ,
  normalizeTradeTicket
} from '../services/blotterNormalizer';
import {
  generateSeedBlotterRows,
  StreamEvent,
  subscribeBlotterStream
} from '../services/blotterStream';
import { BlotterToolbar } from '../components/blotter/BlotterToolbar';
import { BlotterGrid } from '../components/blotter/BlotterGrid';
import { BlotterDetailsDrawer } from '../components/blotter/BlotterDetailsDrawer';
import {
  BlotterActionModal,
  BlotterCommandPalette,
  ColumnConfigModal,
  SaveViewModal
} from '../components/blotter/BlotterActionModals';

export const TradeBlotterView: React.FC = () => {
  const {
    tradesList,
    rfqsList,
    exchangeMessages,
    communityQuotes,
    acceptCommunityQuote,
    cancelOwnFirmQuote,
    activeInstitutionId,
    activeInstitution,
    activePersona,
    openComposer,
    openStepUpAuth,
    approveTradeSupervisor,
    confirmTradeCounterparty,
    proposeTradeAmendment,
    cancelTradeTicket,
    submitRFQQuote,
    cancelRFQ,
    authorizeExchangeMessage,
    rejectExchangeMessage
  } = useInstitution();

  const storageKey = `nsm_blotter_prefs_${activePersona.id}`;

  // Theme (dark terminal default, light toggle supported)
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Saved Views & Active View
  const [views, setViews] = useState<BlotterViewPreset[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.views) && parsed.views.length > 0) return parsed.views;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_VIEW_PRESETS;
  });
  const [activeViewId, setActiveViewId] = useState<string>('trader');

  // Columns state (reorderable, show/hide, persisted)
  const [columns, setColumns] = useState<BlotterColumnMeta[]>(DEFAULT_BLOTTER_COLUMNS);

  // Query/Filter/Sort/Group state
  const [globalSearch, setGlobalSearch] = useState('');
  const [columnFilters, setColumnFilters] = useState<Partial<Record<BlotterColumnId, string>>>({});
  const [quickFilters, setQuickFilters] = useState<string[]>([]);
  const [sorting, setSorting] = useState<BlotterSortItem[]>([
    { id: 'strategyDescription', desc: false }
  ]);
  const [groupBy, setGroupBy] = useState<BlotterColumnId | null>(null);
  const [showHistory, setShowHistory] = useState<boolean>(true);

  // Seeded + live stream market rows
  const [marketRows, setMarketRows] = useState<BlotterRow[]>(() =>
    generateSeedBlotterRows(500)
  );
  const [streamStatus, setStreamStatus] = useState<StreamConnectionStatus>('CONNECTED');
  const [isLoading] = useState(false);
  const [streamError] = useState<string | null>(null);

  // Selection, Drawer, and Modals
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [detailsRow, setDetailsRow] = useState<BlotterRow | null>(null);
  const [actionModal, setActionModal] = useState<{
    mode: 'RESPOND' | 'REPLACE' | 'CANCEL' | null;
    row: BlotterRow | null;
  }>({ mode: null, row: null });
  const [isSaveViewOpen, setIsSaveViewOpen] = useState(false);
  const [isColumnConfigOpen, setIsColumnConfigOpen] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const streamControlRef = useRef<ReturnType<typeof subscribeBlotterStream> | null>(null);
  const marketIdsRef = useRef<string[]>([]);

  // Persist user views & column config
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ views, activeViewId, columns })
      );
    } catch {
      // ignore storage errors
    }
  }, [views, activeViewId, columns, storageKey]);

  // Normalize all live platform deals + merge with seeded market IOIs
  const allRows = useMemo(() => {
    const communityRows = communityQuotes.map(normalizeCommunityQuote);
    const tradeRows = tradesList.map(t => normalizeTradeTicket(t, activeInstitutionId));
    const rfqRows = rfqsList.map(r => normalizeRFQ(r));
    const exgRows = exchangeMessages.map(m => normalizeExchangeMessage(m));
    return [...communityRows, ...tradeRows, ...rfqRows, ...exgRows, ...marketRows];
  }, [communityQuotes, tradesList, rfqsList, exchangeMessages, marketRows, activeInstitutionId]);

  useEffect(() => {
    marketIdsRef.current = marketRows.map(r => r.id);
  }, [marketRows]);

  // Subscribe to real-time stream ticks
  useEffect(() => {
    const ctrl = subscribeBlotterStream(
      () => marketIdsRef.current,
      (events: StreamEvent[]) => {
        const patchMap = new Map<string, Partial<BlotterRow>>();
        events.forEach(ev => patchMap.set(ev.rowId, ev.patch));

        setMarketRows(prev =>
          prev.map(r => {
            const p = patchMap.get(r.id);
            if (!p) return r;
            const nextBid =
              r.bidPrice !== null && p.bidPxDelta !== undefined && p.bidPxDelta !== null
                ? Number((r.bidPrice + p.bidPxDelta * 0.05).toFixed(3))
                : r.bidPrice;
            const nextAsk =
              r.askPrice !== null && p.askPxDelta !== undefined && p.askPxDelta !== null
                ? Number((r.askPrice + p.askPxDelta * 0.05).toFixed(3))
                : r.askPrice;
            return {
              ...r,
              ...p,
              bidPrice: nextBid,
              askPrice: nextAsk
            };
          })
        );

        // Clear flash markers after 600ms
        setTimeout(() => {
          setMarketRows(prev =>
            prev.map(r =>
              patchMap.has(r.id)
                ? { ...r, _bidFlash: null, _askFlash: null, _refFlash: null }
                : r
            )
          );
        }, 600);
      },
      status => setStreamStatus(status)
    );

    streamControlRef.current = ctrl;
    return () => ctrl.disconnect();
  }, []);

  // Apply filters & sorting
  const filteredAndSortedRows = useMemo(() => {
    let result = allRows;

    if (!showHistory) {
      result = result.filter(r => r.status !== 'Cancelled');
    }

    if (quickFilters.length > 0) {
      result = result.filter(r =>
        quickFilters.every(qf => r.tags.includes(qf) || r.origin === qf)
      );
    }

    if (globalSearch.trim()) {
      const q = globalSearch.toLowerCase();
      result = result.filter(
        r =>
          r.strategyDescription.toLowerCase().includes(q) ||
          r.sourceId.toLowerCase().includes(q) ||
          r.creator.toLowerCase().includes(q) ||
          r.creatorCustomer.toLowerCase().includes(q) ||
          r.origin.toLowerCase().includes(q) ||
          r.status.toLowerCase().includes(q) ||
          r.instructions.toLowerCase().includes(q)
      );
    }

    const activeColFilters = Object.entries(columnFilters).filter(
      ([, v]) => v && v.trim() !== ''
    ) as [BlotterColumnId, string][];

    if (activeColFilters.length > 0) {
      result = result.filter(row => {
        return activeColFilters.every(([colId, filterVal]) => {
          const rawVal = String((row as unknown as Record<string, unknown>)[colId] ?? '');
          return rawVal.toLowerCase().includes(filterVal.toLowerCase());
        });
      });
    }

    if (sorting.length > 0) {
      result = [...result].sort((a, b) => {
        for (const s of sorting) {
          const valA = (a as unknown as Record<string, unknown>)[s.id];
          const valB = (b as unknown as Record<string, unknown>)[s.id];
          if (valA === valB) continue;
          if (valA === null || valA === undefined) return 1;
          if (valB === null || valB === undefined) return -1;

          let cmp = 0;
          if (typeof valA === 'number' && typeof valB === 'number') {
            cmp = valA - valB;
          } else {
            cmp = String(valA).localeCompare(String(valB));
          }
          if (cmp !== 0) return s.desc ? -cmp : cmp;
        }
        return 0;
      });
    }

    return result;
  }, [allRows, showHistory, quickFilters, globalSearch, columnFilters, sorting]);

  // Keep details drawer synced with latest row state
  const syncedDetailsRow = useMemo(() => {
    if (!detailsRow) return null;
    return allRows.find(r => r.id === detailsRow.id) || detailsRow;
  }, [detailsRow, allRows]);

  const selectedRow = useMemo(
    () => filteredAndSortedRows.find(r => r.id === selectedRowId) || null,
    [filteredAndSortedRows, selectedRowId]
  );

  // Live summary strip stats
  const stats = useMemo(() => {
    let tradedToday = 0;
    let openNew = 0;
    let replaced = 0;
    let cancelled = 0;
    let totalNotionalNgn = 0;

    for (const r of filteredAndSortedRows) {
      if (r.status === 'Traded') tradedToday += 1;
      else if (r.status === 'New') openNew += 1;
      else if (r.status === 'Replaced') replaced += 1;
      else if (r.status === 'Cancelled') cancelled += 1;
      if (r.status !== 'Cancelled') {
        totalNotionalNgn += r.notionalNgn || 0;
      }
    }

    return {
      total: filteredAndSortedRows.length,
      tradedToday,
      openNew,
      replaced,
      cancelled,
      totalNotionalNgn
    };
  }, [filteredAndSortedRows]);

  // Switch saved view preset
  const handleSelectView = (viewId: string) => {
    const found = views.find(v => v.id === viewId);
    if (!found) return;
    setActiveViewId(viewId);
    setGroupBy(found.groupBy);
    setSorting(found.sorting);
    setColumnFilters(found.columnFilters);
    setQuickFilters(found.quickFilters);
    setShowHistory(found.showHistory);
    setColumns(prev => {
      const orderMap = new Map(found.columnOrder.map((id, i) => [id, i]));
      return [...prev]
        .sort((a, b) => (orderMap.get(a.id) ?? 99) - (orderMap.get(b.id) ?? 99))
        .map(c => ({ ...c, visible: found.visibleColumns.includes(c.id) }));
    });
  };

  const handleSaveNewView = (name: string) => {
    const id = `custom_${Date.now()}`;
    const newView: BlotterViewPreset = {
      id,
      name,
      groupBy,
      sorting,
      columnFilters,
      quickFilters,
      visibleColumns: columns.filter(c => c.visible).map(c => c.id),
      columnOrder: columns.map(c => c.id),
      showHistory
    };
    setViews(prev => [...prev, newView]);
    setActiveViewId(id);
  };

  // Multi-column sort toggle
  const handleToggleSort = (id: BlotterColumnId, multi: boolean) => {
    setSorting(prev => {
      const existing = prev.find(s => s.id === id);
      if (!multi) {
        if (!existing) return [{ id, desc: false }];
        if (!existing.desc) return [{ id, desc: true }];
        return [];
      }
      if (!existing) return [...prev, { id, desc: false }];
      if (!existing.desc) return prev.map(s => (s.id === id ? { ...s, desc: true } : s));
      return prev.filter(s => s.id !== id);
    });
  };

  // Export filtered & visible columns to CSV
  const handleExportCsv = () => {
    const visibleCols = columns.filter(
      c => c.visible && c.id !== 'respond' && c.id !== 'details'
    );
    const headers = visibleCols.map(c => `"${c.label}"`).join(',');
    const csvRows = filteredAndSortedRows.map(row =>
      visibleCols
        .map(c => {
          const val = (row as unknown as Record<string, unknown>)[c.id];
          const str = val === null || val === undefined ? '' : String(val);
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(',')
    );
    const csvContent = [headers, ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nsm_blotter_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Keyboard shortcuts: ArrowUp/Down, Enter, /, Esc, Ctrl/Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
        return;
      }

      if (e.key === 'Escape') {
        setIsCommandPaletteOpen(false);
        setActionModal({ mode: null, row: null });
        setIsSaveViewOpen(false);
        setIsColumnConfigOpen(false);
        setDetailsRow(null);
        return;
      }

      if (isInput) return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (filteredAndSortedRows.length === 0) return;
        const currIdx = filteredAndSortedRows.findIndex(r => r.id === selectedRowId);
        const nextIdx =
          e.key === 'ArrowDown'
            ? Math.min(filteredAndSortedRows.length - 1, currIdx + 1)
            : Math.max(0, currIdx <= 0 ? 0 : currIdx - 1);
        setSelectedRowId(filteredAndSortedRows[nextIdx].id);
        return;
      }

      if (e.key === 'Enter' && selectedRow) {
        e.preventDefault();
        setDetailsRow(selectedRow);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [filteredAndSortedRows, selectedRowId, selectedRow]);

  // Wire Respond / Replace / Cancel actions to real InstitutionContext & live market rows
  const handleConfirmRespond = (
    row: BlotterRow,
    yieldOrPx: number,
    size: number,
    notes: string
  ) => {
    const nowTime = new Date().toTimeString().slice(0, 8);
    if (row.source === 'COMMUNITY_QUOTE') {
      const idempKey = `EXEC-${row.sourceId}-${activeInstitutionId}-${Date.now()}`;
      acceptCommunityQuote(row.sourceId, idempKey, row.quoteVersion);
    } else if (row.source === 'TRADE_TICKET') {
      confirmTradeCounterparty(row.sourceId);
    } else if (row.source === 'RFQ') {
      submitRFQQuote(row.sourceId, yieldOrPx, Number((100 - (yieldOrPx - 18) * 1.4).toFixed(3)));
    } else if (row.source === 'EXCHANGE_MSG') {
      authorizeExchangeMessage(row.sourceId);
    } else {
      setMarketRows(prev =>
        prev.map(r =>
          r.id === row.id
            ? {
                ...r,
                status: 'Traded',
                lastUpdateTime: nowTime,
                refPrice: yieldOrPx,
                instructions: `Responded (${notes})`,
                timeline: [
                  ...r.timeline,
                  {
                    timestamp: `${nowTime} WAT`,
                    actor: activePersona.name,
                    status: 'Traded',
                    action: `Responded @ ${yieldOrPx} for ${(size / 1e6).toFixed(0)}M`
                  }
                ]
              }
            : r
        )
      );
    }
  };

  const handleConfirmReplace = (
    row: BlotterRow,
    newYieldOrPx: number,
    newAmountNgn: number,
    reason: string
  ) => {
    const nowTime = new Date().toTimeString().slice(0, 8);
    if (row.source === 'TRADE_TICKET') {
      proposeTradeAmendment(row.sourceId, newYieldOrPx, newAmountNgn, row.settlementDate, reason);
    } else {
      setMarketRows(prev =>
        prev.map(r =>
          r.id === row.id
            ? {
                ...r,
                status: 'Replaced',
                lastUpdateTime: nowTime,
                bidPrice: newYieldOrPx,
                notionalNgn: newAmountNgn,
                instructions: `Replaced: ${reason}`,
                timeline: [
                  ...r.timeline,
                  {
                    timestamp: `${nowTime} WAT`,
                    actor: activePersona.name,
                    status: 'Replaced',
                    action: `Replaced to Px ${newYieldOrPx} • Reason: ${reason}`
                  }
                ]
              }
            : r
        )
      );
    }
  };

  const handleConfirmCancel = (row: BlotterRow, reason: string) => {
    const nowTime = new Date().toTimeString().slice(0, 8);
    if (row.source === 'COMMUNITY_QUOTE') {
      cancelOwnFirmQuote(row.sourceId);
    } else if (row.source === 'TRADE_TICKET') {
      cancelTradeTicket(row.sourceId, reason);
    } else if (row.source === 'RFQ') {
      cancelRFQ(row.sourceId, reason);
    } else if (row.source === 'EXCHANGE_MSG') {
      rejectExchangeMessage(row.sourceId, reason);
    } else {
      setMarketRows(prev =>
        prev.map(r =>
          r.id === row.id
            ? {
                ...r,
                status: 'Cancelled',
                lastUpdateTime: nowTime,
                instructions: `Cancelled: ${reason}`,
                timeline: [
                  ...r.timeline,
                  {
                    timestamp: `${nowTime} WAT`,
                    actor: activePersona.name,
                    status: 'Cancelled',
                    action: `Cancelled: ${reason}`
                  }
                ]
              }
            : r
        )
      );
    }
  };

  const handleSupervisorApprove = (row: BlotterRow) => {
    if (row.source !== 'TRADE_TICKET') return;
    openStepUpAuth(
      `Supervisor Trade Approval: ${row.sourceId}`,
      `Approving high-value trade exceeding dealer limit for ${activeInstitution.legalName}.`,
      () => approveTradeSupervisor(row.sourceId)
    );
  };

  const handleMoveColumn = (id: BlotterColumnId, dir: 'UP' | 'DOWN') => {
    setColumns(prev => {
      const idx = prev.findIndex(c => c.id === id);
      if (idx === -1) return prev;
      const targetIdx = dir === 'UP' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, item);
      return copy;
    });
  };

  return (
    <div
      className={`h-full flex flex-col overflow-hidden ${
        theme === 'dark' ? 'bg-[#05070a] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      <BlotterToolbar
        theme={theme}
        onToggleTheme={() => setTheme(t => (t === 'dark' ? 'light' : 'dark'))}
        views={views}
        activeViewId={activeViewId}
        onSelectView={handleSelectView}
        onOpenSaveView={() => setIsSaveViewOpen(true)}
        streamStatus={streamStatus}
        onTogglePause={() => {
          if (streamStatus === 'CONNECTED') streamControlRef.current?.pause();
          else streamControlRef.current?.resume();
        }}
        onReconnect={() => streamControlRef.current?.reconnect()}
        onSimulateDisconnect={() => streamControlRef.current?.disconnect()}
        stats={stats}
        globalSearch={globalSearch}
        onGlobalSearchChange={setGlobalSearch}
        searchInputRef={searchInputRef}
        quickFilters={quickFilters}
        onToggleQuickFilter={id =>
          setQuickFilters(prev =>
            prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
          )
        }
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
        sorting={sorting}
        onRemoveSort={id => setSorting(prev => prev.filter(s => s.id !== id))}
        columnFilters={columnFilters}
        onRemoveColumnFilter={id =>
          setColumnFilters(prev => {
            const copy = { ...prev };
            delete copy[id];
            return copy;
          })
        }
        onClearAllFilters={() => {
          setGlobalSearch('');
          setColumnFilters({});
          setQuickFilters([]);
        }}
        showHistory={showHistory}
        onToggleHistory={() => setShowHistory(h => !h)}
        columns={columns}
        selectedRow={selectedRow}
        canTrade={activePersona.canTrade || activePersona.canApproveTrades}
        canApprove={activePersona.canApproveTrades}
        onActionCancel={() => selectedRow && setActionModal({ mode: 'CANCEL', row: selectedRow })}
        onActionReplace={() => selectedRow && setActionModal({ mode: 'REPLACE', row: selectedRow })}
        onActionTicket={() => openComposer('trade')}
        onOpenColumnConfig={() => setIsColumnConfigOpen(true)}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onExportCsv={handleExportCsv}
      />

      <BlotterGrid
        theme={theme}
        rows={filteredAndSortedRows}
        columnsMeta={columns}
        sorting={sorting}
        onToggleSort={handleToggleSort}
        columnFilters={columnFilters}
        onColumnFilterChange={(id, val) =>
          setColumnFilters(prev => ({ ...prev, [id]: val }))
        }
        groupBy={groupBy}
        selectedRowId={selectedRowId}
        onSelectRow={row => setSelectedRowId(row.id)}
        onOpenDetails={row => {
          setSelectedRowId(row.id);
          setDetailsRow(row);
        }}
        onOpenRespond={row => {
          setSelectedRowId(row.id);
          setActionModal({ mode: 'RESPOND', row });
        }}
        canTrade={activePersona.canTrade || activePersona.canApproveTrades}
        isLoading={isLoading}
        error={streamError}
        streamStatus={streamStatus}
        onReconnect={() => streamControlRef.current?.reconnect()}
        onClearFilters={() => {
          setGlobalSearch('');
          setColumnFilters({});
          setQuickFilters([]);
        }}
      />

      <BlotterDetailsDrawer
        row={syncedDetailsRow}
        theme={theme}
        canTrade={activePersona.canTrade || activePersona.canApproveTrades}
        canApprove={activePersona.canApproveTrades}
        onClose={() => setDetailsRow(null)}
        onRespond={row => setActionModal({ mode: 'RESPOND', row })}
        onReplace={row => setActionModal({ mode: 'REPLACE', row })}
        onCancel={row => setActionModal({ mode: 'CANCEL', row })}
        onSupervisorApprove={handleSupervisorApprove}
      />

      <BlotterActionModal
        mode={actionModal.mode}
        row={actionModal.row}
        theme={theme}
        onClose={() => setActionModal({ mode: null, row: null })}
        onConfirmRespond={handleConfirmRespond}
        onConfirmReplace={handleConfirmReplace}
        onConfirmCancel={handleConfirmCancel}
      />

      <SaveViewModal
        open={isSaveViewOpen}
        theme={theme}
        onClose={() => setIsSaveViewOpen(false)}
        onSave={handleSaveNewView}
      />

      <ColumnConfigModal
        open={isColumnConfigOpen}
        theme={theme}
        columns={columns}
        onClose={() => setIsColumnConfigOpen(false)}
        onToggleColumn={id =>
          setColumns(prev =>
            prev.map(c => (c.id === id ? { ...c, visible: !c.visible } : c))
          )
        }
        onMoveColumn={handleMoveColumn}
        onResetColumns={() => setColumns(DEFAULT_BLOTTER_COLUMNS)}
      />

      <BlotterCommandPalette
        open={isCommandPaletteOpen}
        theme={theme}
        onClose={() => setIsCommandPaletteOpen(false)}
        commands={[
          {
            id: 'new_ticket',
            label: 'Create New Trade Ticket',
            shortcut: 'TICKET',
            action: () => openComposer('trade')
          },
          {
            id: 'toggle_theme',
            label: `Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Terminal Theme`,
            action: () => setTheme(t => (t === 'dark' ? 'light' : 'dark'))
          },
          {
            id: 'export_csv',
            label: 'Export Filtered Blotter to CSV',
            action: handleExportCsv
          },
          {
            id: 'col_config',
            label: 'Configure / Reorder Columns',
            action: () => setIsColumnConfigOpen(true)
          },
          {
            id: 'group_status',
            label: 'Group by Status',
            action: () => setGroupBy(g => (g === 'status' ? null : 'status'))
          },
          {
            id: 'focus_search',
            label: 'Focus Global Search',
            shortcut: '/',
            action: () => searchInputRef.current?.focus()
          }
        ]}
      />
    </div>
  );
};
