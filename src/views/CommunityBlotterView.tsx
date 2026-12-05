import React, { useMemo, useState } from 'react';
import { useInstitution } from '../context/InstitutionContext';
import { CommunityQuoteDTO } from '../types/trading';
import {
  Shield,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  EyeOff,
  ArrowRight,
  Lock,
  X
} from 'lucide-react';

export const CommunityBlotterView: React.FC = () => {
  const {
    communityQuotes,
    activeInstitution,
    activePersona,
    acceptCommunityQuote,
    refreshTradingBlotters,
    setActiveView
  } = useInstitution();

  const [sideFilter, setSideFilter] = useState<'ALL' | 'BID' | 'OFFER'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [confirmQuote, setConfirmQuote] = useState<CommunityQuoteDTO | null>(null);
  const [pendingIdempKey, setPendingIdempKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const filteredQuotes = useMemo(() => {
    return communityQuotes.filter(q => {
      if (sideFilter !== 'ALL' && q.side !== sideFilter) return false;
      if (searchTerm.trim()) {
        const s = searchTerm.toLowerCase();
        return (
          q.instrument.toLowerCase().includes(s) ||
          q.quoteId.toLowerCase().includes(s) ||
          q.category.toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [communityQuotes, sideFilter, searchTerm]);

  const openConfirmation = (quote: CommunityQuoteDTO) => {
    setBanner(null);
    setConfirmQuote(quote);
    setPendingIdempKey(`EXEC-${quote.quoteId}-${activeInstitution.id}-${Date.now()}`);
  };

  const handleConfirmExecute = () => {
    if (!confirmQuote) return;
    const res = acceptCommunityQuote(
      confirmQuote.quoteId,
      pendingIdempKey || undefined,
      confirmQuote.version
    );

    setConfirmQuote(null);
    setPendingIdempKey(null);

    if (res.ok && res.data) {
      setBanner({
        type: 'ok',
        text: `Trade ${res.data.tradeReference} executed for full quantity (${res.data.quantityCurrency} ${res.data.quantity.toLocaleString()}) @ ${res.data.executedRate} ${res.data.quoteConvention}.`
      });
    } else {
      refreshTradingBlotters();
      setBanner({
        type: 'err',
        text: res.message
      });
    }
  };

  return (
    <div className="p-8 space-y-6 text-slate-900 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-[#05362a] text-white rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wide border border-emerald-400/30">
            <EyeOff className="w-3.5 h-3.5" />
            <span>Pre-Trade Anonymous • Screen 2 of 3</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight mt-1">Community Blotter</h1>
          <p className="text-emerald-100/80 text-xs mt-0.5">
            Live open firm bids &amp; offers across eligible institutions. Counterparty identities are withheld until execution.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              refreshTradingBlotters();
              setBanner(null);
            }}
            className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white font-semibold text-xs rounded-xl border border-white/20 transition cursor-pointer flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button
            type="button"
            onClick={() => setActiveView('trade_entry')}
            className="px-4 py-2 bg-[#10b981] hover:bg-[#059669] text-slate-950 font-bold text-xs rounded-xl shadow transition cursor-pointer"
          >
            + Post Quote
          </button>
          <button
            type="button"
            onClick={() => setActiveView('institution_blotter')}
            className="px-4 py-2 bg-white text-slate-950 font-bold text-xs rounded-xl shadow transition cursor-pointer flex items-center gap-1.5"
          >
            <span>Institution Blotter</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {banner && (
        <div
          className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-3 ${
            banner.type === 'ok'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {banner.type === 'ok' ? (
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span className="font-semibold">{banner.text}</span>
          </div>
          {banner.type === 'ok' && (
            <button
              type="button"
              onClick={() => setActiveView('institution_blotter')}
              className="px-3 py-1.5 rounded-lg bg-[#008751] text-white font-bold cursor-pointer shrink-0"
            >
              Open Institution Blotter →
            </button>
          )}
        </div>
      )}

      {/* Filter Strip */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5">
          {(['ALL', 'BID', 'OFFER'] as const).map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setSideFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl font-bold cursor-pointer transition ${
                sideFilter === tab
                  ? 'bg-[#008751] text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab === 'ALL' ? `All Open (${communityQuotes.length})` : tab === 'BID' ? 'Open Bids (Buyers)' : 'Open Offers (Sellers)'}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder="Search instrument or quote ID..."
          className="bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs w-full sm:w-64 focus:outline-none focus:border-[#008751]"
        />
      </div>

      {/* Anonymized Quotes Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 text-slate-400 font-bold uppercase text-[10px]">
                <th className="py-3.5 px-5">Quote Ref</th>
                <th className="py-3.5 px-5">Instrument</th>
                <th className="py-3.5 px-4">Counterparty</th>
                <th className="py-3.5 px-4">Quote Side</th>
                <th className="py-3.5 px-4 text-right">Full Quantity</th>
                <th className="py-3.5 px-4 text-right">Quoted Rate / Price</th>
                <th className="py-3.5 px-5 text-right">Execution Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredQuotes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No open firm quotes currently available on the Community Blotter.
                  </td>
                </tr>
              ) : (
                filteredQuotes.map(q => {
                  const isBid = q.side === 'BID';
                  const actionLabel = isBid ? 'Sell at bid' : 'Buy at offer';
                  const disabled = !activePersona.canTrade || q.isOwnQuote;

                  return (
                    <tr key={q.quoteId} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-5 font-mono font-bold text-slate-600">{q.quoteId}</td>
                      <td className="py-3.5 px-5">
                        <div className="font-bold text-slate-950">{q.instrument}</div>
                        <div className="text-[11px] text-slate-500">
                          {q.fxPair ? `${q.fxPair} • ${q.rateQuotation}` : q.instrumentName}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-semibold text-[10px]">
                          <Lock className="w-3 h-3 text-slate-400" />
                          {q.isOwnQuote ? 'Your Institution (Own Quote)' : 'Anonymous Participant'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            isBid
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {isBid ? 'OPEN BID' : 'OPEN OFFER'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        {q.quantityCurrency} {q.quantity.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-950">
                        {q.rateOrPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}{' '}
                        <span className="text-[10px] text-slate-400 font-normal">{q.quoteConvention}</span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => openConfirmation(q)}
                          title={
                            q.isOwnQuote
                              ? 'Self-acceptance is blocked'
                              : !activePersona.canTrade
                                ? 'Requires authorised Dealer role'
                                : `${actionLabel} for full quantity`
                          }
                          className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            isBid
                              ? 'bg-rose-600 hover:bg-rose-700 text-white'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                        >
                          {q.isOwnQuote ? 'Own Quote' : actionLabel}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pre-Execution Confirmation Modal */}
      {confirmQuote && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#008751]" />
                <h3 className="font-extrabold text-sm text-slate-950">
                  Confirm Trade Execution
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setConfirmQuote(null)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <p className="text-slate-600">
                You are about to accept the <strong>full quoted quantity</strong> in a single atomic transaction. Counterparty identity will be disclosed in the Institution Blotter upon execution.
              </p>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Instrument</span>
                  <span className="font-bold text-slate-950 text-right">{confirmQuote.instrument}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Your Trade Direction</span>
                  <span
                    className={`font-extrabold ${
                      confirmQuote.side === 'BID' ? 'text-rose-600' : 'text-emerald-700'
                    }`}
                  >
                    {confirmQuote.side === 'BID' ? 'SELL (Sell at bid)' : 'BUY (Buy at offer)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Full Quantity</span>
                  <span className="font-mono font-bold text-slate-950">
                    {confirmQuote.quantityCurrency} {confirmQuote.quantity.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Rate / Price</span>
                  <span className="font-mono font-bold text-slate-950">
                    {confirmQuote.rateOrPrice} {confirmQuote.quoteConvention}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setConfirmQuote(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmExecute}
                  className="px-5 py-2 rounded-xl bg-[#008751] hover:bg-[#006e42] text-white font-bold shadow cursor-pointer"
                >
                  Confirm {confirmQuote.side === 'BID' ? 'Sell at bid' : 'Buy at offer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
