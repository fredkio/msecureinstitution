import React, { useMemo, useState } from 'react';
import { useInstitution } from '../context/InstitutionContext';
import { InstitutionTradeViewDTO } from '../types/trading';
import {
  Building2,
  Clock,
  CheckCircle,
  Search,
  ShieldCheck,
  X,
  ArrowRight,
  FileText,
  Download
} from 'lucide-react';

export const InstitutionBlotterView: React.FC = () => {
  const {
    institutionTrades,
    activeInstitution,
    selectedInstitutionTradeId,
    setSelectedInstitutionTradeId,
    getInstitutionTradeDetail,
    setActiveView
  } = useInstitution();

  const [instrumentSearch, setInstrumentSearch] = useState('');
  const [sideFilter, setSideFilter] = useState<'ALL' | 'BUY' | 'SELL'>('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [settlementFilter, setSettlementFilter] = useState<'ALL' | 'Pending settlement' | 'Settled'>('ALL');

  const filteredTrades = useMemo(() => {
    return institutionTrades.filter(t => {
      if (sideFilter !== 'ALL' && t.direction !== sideFilter) return false;
      if (settlementFilter !== 'ALL' && t.settlementStatus !== settlementFilter) return false;
      if (dateFilter && t.executedDate !== dateFilter) return false;
      if (instrumentSearch.trim()) {
        const q = instrumentSearch.toLowerCase();
        return (
          t.instrument.toLowerCase().includes(q) ||
          t.tradeReference.toLowerCase().includes(q) ||
          t.counterpartyInstitutionName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [institutionTrades, sideFilter, settlementFilter, dateFilter, instrumentSearch]);

  const activeDetailResult = useMemo(() => {
    if (!selectedInstitutionTradeId) return null;
    return getInstitutionTradeDetail(selectedInstitutionTradeId);
  }, [selectedInstitutionTradeId, getInstitutionTradeDetail]);

  const detailTrade: InstitutionTradeViewDTO | null =
    activeDetailResult?.ok && activeDetailResult.data ? activeDetailResult.data : null;

  const handleDownloadCsv = () => {
    const headers = [
      'Trade Reference',
      'Quote ID',
      'Direction',
      'Instrument',
      'FX Pair',
      'Counterparty Institution',
      'Quantity',
      'Currency',
      'Executed Rate',
      'Quote Convention',
      'Execution Time',
      'Execution Date',
      'Settlement Status'
    ];

    const escapeCell = (val: unknown) => {
      const str = val === null || val === undefined ? '' : String(val);
      return `"${str.replace(/"/g, '""')}"`;
    };

    const rows = filteredTrades.map(t =>
      [
        t.tradeReference,
        t.quoteId,
        t.direction,
        t.instrument,
        t.fxPair || '',
        t.counterpartyInstitutionName,
        t.quantity,
        t.quantityCurrency,
        t.executedRate,
        t.quoteConvention,
        t.executedAt,
        t.executedDate,
        t.settlementStatus
      ]
        .map(escapeCell)
        .join(',')
    );

    const csv = [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `institution_blotter_${activeInstitution.code}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-8 space-y-6 text-slate-900 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-[#05362a] text-white rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wide border border-emerald-400/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Institution-Scoped Post-Trade • Screen 3 of 3</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight mt-1">
            Institution Blotter — {activeInstitution.displayName}
          </h1>
          <p className="text-emerald-100/80 text-xs mt-0.5">
            Authorised post-trade executions for {activeInstitution.legalName}. Counterparties are disclosed upon execution; third-party institutions cannot access these records.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={filteredTrades.length === 0}
            onClick={handleDownloadCsv}
            className="px-4 py-2.5 bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white font-bold text-xs rounded-xl border border-white/20 transition cursor-pointer disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download CSV ({filteredTrades.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView('blotter')}
            className="px-4 py-2.5 bg-[#10b981] hover:bg-[#059669] text-slate-950 font-bold text-xs rounded-xl shadow transition cursor-pointer flex items-center gap-2"
          >
            <span>Back to Community Blotter</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={instrumentSearch}
            onChange={e => setInstrumentSearch(e.target.value)}
            placeholder="Filter instrument, ref, counterparty..."
            className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 focus:outline-none focus:border-[#008751]"
          />
        </div>

        <select
          value={sideFilter}
          onChange={e => setSideFilter(e.target.value as 'ALL' | 'BUY' | 'SELL')}
          aria-label="Filter by side"
          className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-semibold focus:outline-none focus:border-[#008751]"
        >
          <option value="ALL">All Sides (Buy &amp; Sell)</option>
          <option value="BUY">Buy Only</option>
          <option value="SELL">Sell Only</option>
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
          aria-label="Filter by execution date"
          className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-mono focus:outline-none focus:border-[#008751]"
        />

        <select
          value={settlementFilter}
          onChange={e =>
            setSettlementFilter(e.target.value as 'ALL' | 'Pending settlement' | 'Settled')
          }
          aria-label="Filter by settlement status"
          className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 font-semibold focus:outline-none focus:border-[#008751]"
        >
          <option value="ALL">All Settlement Statuses</option>
          <option value="Pending settlement">Pending settlement</option>
          <option value="Settled">Settled</option>
        </select>
      </div>

      {/* Trades Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-slate-400 font-bold uppercase text-[10px]">
                <th className="py-3.5 px-5">Trade Ref</th>
                <th className="py-3.5 px-4">Direction</th>
                <th className="py-3.5 px-5">Instrument</th>
                <th className="py-3.5 px-4">Counterparty Institution</th>
                <th className="py-3.5 px-4 text-right">Quantity</th>
                <th className="py-3.5 px-4 text-right">Executed Rate</th>
                <th className="py-3.5 px-4">Execution Time</th>
                <th className="py-3.5 px-5">Settlement Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTrades.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    No executed trades visible to {activeInstitution.displayName} for the selected filters.
                  </td>
                </tr>
              ) : (
                filteredTrades.map(t => (
                  <tr
                    key={t.tradeReference}
                    onClick={() => setSelectedInstitutionTradeId(t.tradeReference)}
                    className="hover:bg-emerald-50/40 transition cursor-pointer"
                  >
                    <td className="py-3.5 px-5 font-mono font-bold text-[#008751]">
                      {t.tradeReference}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                          t.direction === 'BUY'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        {t.direction}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-bold text-slate-900">
                      <div>{t.instrument}</div>
                      {t.fxPair && (
                        <div className="text-[10px] text-sky-700 font-normal">{t.fxPair}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        <span>{t.counterpartyInstitutionName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                      {t.quantityCurrency} {t.quantity.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-950">
                      {t.executedRate}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">{t.quoteConvention}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                      {t.executedAt}
                    </td>
                    <td className="py-3.5 px-5">
                      {t.settlementStatus === 'Settled' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                          <CheckCircle className="w-3 h-3" /> Settled
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[10px]">
                          <Clock className="w-3 h-3" /> Pending settlement
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Authorised Trade Detail Modal */}
      {selectedInstitutionTradeId && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#008751]" />
                <h3 className="font-extrabold text-sm text-slate-950">
                  Authorised Trade Detail — {selectedInstitutionTradeId}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInstitutionTradeId(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailTrade ? (
              <div className="p-6 space-y-4 text-xs">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Trade Reference</span>
                    <span className="font-mono font-bold text-slate-950">{detailTrade.tradeReference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Your Direction</span>
                    <span className="font-extrabold text-slate-950">{detailTrade.direction}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Counterparty Institution</span>
                    <span className="font-bold text-slate-950">{detailTrade.counterpartyInstitutionName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Instrument</span>
                    <span className="font-bold text-slate-950">{detailTrade.instrument}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Quantity</span>
                    <span className="font-mono font-bold text-slate-950">
                      {detailTrade.quantityCurrency} {detailTrade.quantity.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Executed Rate</span>
                    <span className="font-mono font-bold text-slate-950">
                      {detailTrade.executedRate} {detailTrade.quoteConvention}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Execution Time</span>
                    <span className="font-mono text-slate-700">{detailTrade.executedAt}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Settlement Status</span>
                    <span className="font-bold text-amber-700">{detailTrade.settlementStatus}</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-500 bg-amber-50/60 border border-amber-200/70 rounded-xl p-3">
                  Execution and settlement are separated: this trade remains <strong>Pending settlement</strong> until confirmed by the external clearing/settlement workflow.
                </div>
              </div>
            ) : (
              <div className="p-6 text-xs text-rose-700 bg-rose-50">
                {activeDetailResult?.message || 'Access denied: your institution is not authorised to view this trade.'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
