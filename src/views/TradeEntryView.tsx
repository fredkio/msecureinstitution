import React, { useMemo, useState } from 'react';
import { useInstitution } from '../context/InstitutionContext';
import { FirmQuoteSide } from '../types/trading';
import {
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  TrendingUp,
  Info,
  ArrowRight
} from 'lucide-react';

export const TradeEntryView: React.FC = () => {
  const {
    marketQuotes,
    activeInstitution,
    activePersona,
    ownOpenQuotes,
    postFirmQuote,
    cancelOwnFirmQuote,
    setActiveView
  } = useInstitution();

  const [selectedInstrument, setSelectedInstrument] = useState<string>(
    marketQuotes[0]?.instrument || 'FGN 2031 (12.40% 18-MAR-2031)'
  );
  const [side, setSide] = useState<FirmQuoteSide>('BID');
  const [quantity, setQuantity] = useState<string>('1000000000');
  const [rateOrPrice, setRateOrPrice] = useState<string>('18.42');
  const [fxBaseCurrency, setFxBaseCurrency] = useState<'USD' | 'EUR' | 'GBP'>('USD');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const selectedQuoteMeta = useMemo(
    () => marketQuotes.find(m => m.instrument === selectedInstrument),
    [marketQuotes, selectedInstrument]
  );

  const isFx = selectedQuoteMeta?.category === 'FX';

  const handleInstrumentChange = (instName: string) => {
    setSelectedInstrument(instName);
    const meta = marketQuotes.find(m => m.instrument === instName);
    if (meta) {
      setRateOrPrice(String(side === 'BID' ? meta.bidYield : meta.offerYield));
      if (meta.category === 'FX') {
        setQuantity('2500000');
        setFxBaseCurrency('USD');
      } else {
        setQuantity('1000000000');
      }
    }
    setFeedback(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const parsedQty = parseFloat(quantity);
    const parsedRate = parseFloat(rateOrPrice);

    const res = postFirmQuote({
      instrument: selectedInstrument,
      side,
      quantity: parsedQty,
      rateOrPrice: parsedRate,
      quantityCurrency: isFx ? fxBaseCurrency : 'NGN',
      fxPair: isFx ? `${fxBaseCurrency} / NGN` : undefined
    });

    if (res.ok) {
      setFeedback({ type: 'ok', text: res.message });
    } else {
      setFeedback({ type: 'err', text: res.message });
    }
  };

  const handleCancel = (quoteId: string) => {
    const res = cancelOwnFirmQuote(quoteId);
    setFeedback({
      type: res.ok ? 'ok' : 'err',
      text: res.message
    });
  };

  const numericQty = parseFloat(quantity) || 0;
  const numericRate = parseFloat(rateOrPrice) || 0;

  return (
    <div className="p-8 space-y-6 text-slate-900 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-[#05362a] text-white rounded-3xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs font-semibold uppercase tracking-wide border border-emerald-400/30">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Institutional Trading • Screen 1 of 3</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight mt-1">Trade Entry — Post Firm Quote</h1>
          <p className="text-emerald-100/80 text-xs mt-0.5">
            Post anonymous firm bids or offers to the Community Blotter as{' '}
            <strong className="text-white">{activeInstitution.legalName}</strong> ({activePersona.name})
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveView('community_blotter')}
          className="px-4 py-2.5 bg-[#10b981] hover:bg-[#059669] text-slate-950 font-bold text-xs rounded-xl shadow transition cursor-pointer flex items-center gap-2"
        >
          <span>View Community Blotter</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Permission Guard Banner */}
      {!activePersona.canTrade && (
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
          <div>
            <div className="font-bold">Read-Only Trading Access</div>
            <div>
              Your active persona ({activePersona.title}) does not hold trading permissions (`canTrade = false`). Switch to an authorised Dealer persona to post or cancel firm quotes.
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Firm Quote Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5 text-xs"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="font-extrabold text-sm text-slate-950">New Firm Quote Ticket</h2>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[10px] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> Pre-Trade Anonymous
            </span>
          </div>

          {/* Instrument */}
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700">Instrument</label>
            <select
              value={selectedInstrument}
              onChange={e => handleInstrumentChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 font-semibold focus:outline-none focus:border-[#008751]"
            >
              {marketQuotes.map(m => (
                <option key={m.instrument} value={m.instrument}>
                  {m.instrument} [{m.category.replace('_', ' ')}]
                </option>
              ))}
            </select>
            {selectedQuoteMeta && (
              <div className="text-[11px] text-slate-500">
                {selectedQuoteMeta.name} • Tenor: <strong>{selectedQuoteMeta.tenor}</strong>
              </div>
            )}
          </div>

          {/* FX Clarity Box */}
          {isFx && (
            <div className="p-3.5 rounded-xl bg-sky-50 border border-sky-200 space-y-2 text-[11px] text-sky-950">
              <div className="flex items-center justify-between font-bold">
                <span className="flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-sky-700" />
                  FX Pair & Quotation Convention
                </span>
                <select
                  value={fxBaseCurrency}
                  onChange={e => setFxBaseCurrency(e.target.value as 'USD' | 'EUR' | 'GBP')}
                  aria-label="FX Base Currency"
                  className="bg-white border border-sky-300 rounded-lg px-2 py-0.5 font-mono font-bold text-sky-900"
                >
                  <option value="USD">USD / NGN</option>
                  <option value="EUR">EUR / NGN</option>
                  <option value="GBP">GBP / NGN</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sky-900">
                <div>
                  <span className="text-sky-700 block">Quantity Currency:</span>
                  <strong>{fxBaseCurrency} (Base Currency)</strong>
                </div>
                <div>
                  <span className="text-sky-700 block">Rate Quoted As:</span>
                  <strong>NGN per 1 {fxBaseCurrency}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Side: Firm Bid vs Firm Offer */}
          <div className="space-y-1.5">
            <label className="block font-bold text-slate-700">Side (Firm Commitment)</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSide('BID')}
                className={`p-3 rounded-xl border font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                  side === 'BID'
                    ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <ArrowDownLeft className="w-4 h-4" />
                <span>Firm Bid (Buy)</span>
              </button>
              <button
                type="button"
                onClick={() => setSide('OFFER')}
                className={`p-3 rounded-xl border font-bold flex items-center justify-center gap-2 cursor-pointer transition ${
                  side === 'OFFER'
                    ? 'bg-rose-600 text-white border-rose-700 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>Firm Offer (Sell)</span>
              </button>
            </div>
          </div>

          {/* Quantity & Rate/Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block font-bold text-slate-700">
                Quantity ({isFx ? fxBaseCurrency : 'NGN'})
              </label>
              <input
                type="number"
                min="1"
                step={isFx ? '10000' : '1000000'}
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono font-bold text-slate-900 focus:outline-none focus:border-[#008751]"
              />
              <div className="text-[10px] text-slate-500 font-mono">
                {isFx
                  ? `${fxBaseCurrency} ${numericQty.toLocaleString()}`
                  : `₦${(numericQty / 1e9).toFixed(3)}B`}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-bold text-slate-700">
                {isFx ? `Rate (NGN per 1 ${fxBaseCurrency})` : 'Yield / Rate (%)'}
              </label>
              <input
                type="number"
                min="0.0001"
                step="0.01"
                value={rateOrPrice}
                onChange={e => setRateOrPrice(e.target.value)}
                required
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-mono font-bold text-slate-900 focus:outline-none focus:border-[#008751]"
              />
              {isFx && numericQty > 0 && numericRate > 0 && (
                <div className="text-[10px] text-slate-500 font-mono">
                  Countervalue: ₦{(numericQty * numericRate).toLocaleString()}
                </div>
              )}
            </div>
          </div>

          {feedback && (
            <div
              className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                feedback.type === 'ok'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              {feedback.type === 'ok' ? (
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!activePersona.canTrade}
            className="w-full py-3 bg-[#008751] hover:bg-[#006e42] disabled:opacity-40 text-white font-bold rounded-xl shadow transition cursor-pointer disabled:cursor-not-allowed"
          >
            Post Firm {side === 'BID' ? 'Bid' : 'Offer'} to Community Blotter
          </button>
        </form>

        {/* Right: Own Open Quotes */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <div>
              <h2 className="font-extrabold text-sm text-slate-950">
                Your Institution’s Open Quotes ({ownOpenQuotes.length})
              </h2>
              <p className="text-[11px] text-slate-500">
                Posted anonymously to Community Blotter; only {activeInstitution.displayName} can cancel these quotes.
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-x-auto">
            {ownOpenQuotes.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-400">
                No open firm quotes currently posted by {activeInstitution.displayName}.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="py-3 px-4">Quote ID</th>
                    <th className="py-3 px-4">Instrument</th>
                    <th className="py-3 px-4">Side</th>
                    <th className="py-3 px-4 text-right">Quantity</th>
                    <th className="py-3 px-4 text-right">Rate / Price</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {ownOpenQuotes.map(q => (
                    <tr key={q.quoteId} className="hover:bg-slate-50/80">
                      <td className="py-3 px-4 font-mono font-bold text-slate-600">{q.quoteId}</td>
                      <td className="py-3 px-4 font-bold text-slate-900">
                        <div>{q.instrument}</div>
                        {q.fxPair && (
                          <div className="text-[10px] text-sky-700 font-normal">
                            {q.fxPair} • {q.rateQuotation}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            q.side === 'BID'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}
                        >
                          {q.side === 'BID' ? 'FIRM BID' : 'FIRM OFFER'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold">
                        {q.quantityCurrency} {q.quantity.toLocaleString()}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-900">
                        {q.rateOrPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })}{' '}
                        <span className="text-[10px] text-slate-400 font-normal">{q.quoteConvention}</span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          disabled={!activePersona.canTrade}
                          onClick={() => handleCancel(q.quoteId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-[11px] cursor-pointer disabled:opacity-40"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Cancel
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
