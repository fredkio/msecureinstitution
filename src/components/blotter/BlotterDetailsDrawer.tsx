import React, { useState } from 'react';
import { BlotterRow } from '../../types/blotter';
import {
  X,
  Clock,
  ShieldCheck,
  Building2,
  FileCode2,
  CheckCircle,
  AlertTriangle,
  ArrowRightLeft
} from 'lucide-react';

interface BlotterDetailsDrawerProps {
  row: BlotterRow | null;
  theme: 'dark' | 'light';
  canTrade: boolean;
  canApprove: boolean;
  onClose: () => void;
  onRespond: (row: BlotterRow) => void;
  onReplace: (row: BlotterRow) => void;
  onCancel: (row: BlotterRow) => void;
  onSupervisorApprove?: (row: BlotterRow) => void;
}

export const BlotterDetailsDrawer: React.FC<BlotterDetailsDrawerProps> = ({
  row,
  theme,
  canTrade,
  canApprove,
  onClose,
  onRespond,
  onReplace,
  onCancel,
  onSupervisorApprove
}) => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'TIMELINE' | 'PAYLOAD'>('OVERVIEW');

  if (!row) return null;

  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/50 backdrop-blur-[1px]">
      <div
        className={`w-full max-w-lg h-full flex flex-col border-l shadow-2xl overflow-hidden transition-transform duration-200 ${
          isDark
            ? 'bg-[#0b0f15] border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        {/* Header */}
        <div
          className={`px-5 py-4 border-b flex items-start justify-between gap-3 ${
            isDark ? 'bg-[#080b10] border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-amber-400">{row.sourceId}</span>
              <span className="px-2 py-0.5 rounded bg-sky-600 text-white text-[10px] font-bold">
                {row.status}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[10px]">
                {row.source}
              </span>
            </div>
            <h3 className="font-bold text-sm mt-1 truncate">{row.strategyDescription}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
              Updated {row.lastUpdateTime} • Origin: {row.origin}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details drawer"
            className={`p-1.5 rounded-lg cursor-pointer transition ${
              isDark ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-600'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-tabs */}
        <div
          className={`px-5 flex items-center gap-4 border-b text-xs font-semibold ${
            isDark ? 'border-slate-800 bg-[#0d121a]' : 'border-slate-200 bg-slate-50/70'
          }`}
        >
          {(['OVERVIEW', 'TIMELINE', 'PAYLOAD'] as const).map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTab(t)}
              className={`py-2.5 border-b-2 transition cursor-pointer ${
                activeTab === t
                  ? 'border-amber-400 text-amber-400'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              {t === 'OVERVIEW' ? 'Overview & Market' : t === 'TIMELINE' ? 'Timeline & Audit' : 'Raw Payload'}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {activeTab === 'OVERVIEW' && (
            <>
              {/* Bid / Ask / Ref Pricing Grid */}
              <div className="grid grid-cols-3 gap-2 font-mono tabular-nums">
                <div
                  className={`p-3 rounded-xl border ${
                    isDark ? 'bg-rose-950/30 border-rose-900/50' : 'bg-rose-50 border-rose-200'
                  }`}
                >
                  <div className="text-[10px] text-rose-400 uppercase font-bold">Bid Price</div>
                  <div className="text-base font-bold mt-0.5">
                    {row.bidPrice !== null ? row.bidPrice.toFixed(3) : '—'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Size: {row.bidSize?.toLocaleString() || '—'}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="text-[10px] text-sky-400 uppercase font-bold">Ref Price</div>
                  <div className="text-base font-bold mt-0.5">
                    {row.refPrice !== null ? row.refPrice.toFixed(3) : '—'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Idx: {row.referenceIndex?.toFixed(2) || '—'}
                  </div>
                </div>

                <div
                  className={`p-3 rounded-xl border ${
                    isDark ? 'bg-emerald-950/30 border-emerald-900/50' : 'bg-emerald-50 border-emerald-200'
                  }`}
                >
                  <div className="text-[10px] text-emerald-400 uppercase font-bold">Ask Price</div>
                  <div className="text-base font-bold mt-0.5">
                    {row.askPrice !== null ? row.askPrice.toFixed(3) : '—'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Size: {row.askSize?.toLocaleString() || '—'}
                  </div>
                </div>
              </div>

              {/* Counterparty & Settlement */}
              <div
                className={`p-4 rounded-xl border space-y-3 ${
                  isDark ? 'bg-[#101620] border-slate-800' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-slate-300">
                  <Building2 className="w-4 h-4 text-emerald-400" />
                  <span>Counterparty & Settlement</span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-slate-500 block">Counterparty</span>
                    <span className="font-semibold">
                      {row.status === 'Traded' ? row.counterpartyName : 'Anonymous Participant'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Creator / Desk</span>
                    <span className="font-semibold">
                      {row.status === 'Traded' ? row.creator : 'Anonymous'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Notional Value</span>
                    <span className="font-mono font-bold text-amber-300">
                      {row.currency} {(row.notionalNgn / 1e6).toLocaleString()}M
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Settlement Date</span>
                    <span className="font-mono font-semibold">{row.settlementDate}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-slate-500 block">Instructions / Routing</span>
                    <span className="font-mono text-amber-200/90">{row.instructions}</span>
                  </div>
                </div>
              </div>

              {/* Quick Preview of Latest Timeline */}
              <div className="space-y-2">
                <div className="font-bold text-slate-400 uppercase text-[10px] tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> Lifecycle Progression
                </div>
                <div className="space-y-2">
                  {row.timeline.map((ev, idx) => (
                    <div
                      key={idx}
                      className={`p-2.5 rounded-lg border flex items-start justify-between gap-2 ${
                        isDark ? 'bg-[#0d121a] border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div>
                        <div className="font-semibold">{ev.action}</div>
                        <div className="text-[10px] text-slate-500 mt-0.5">Actor: {ev.actor}</div>
                      </div>
                      <span className="font-mono text-[10px] text-amber-400 shrink-0">
                        {ev.timestamp}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'TIMELINE' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold">
                <ShieldCheck className="w-4 h-4" />
                <span>Immutable Audit Trail ({row.timeline.length} Events)</span>
              </div>
              <div className="relative pl-4 border-l border-slate-700 space-y-4">
                {row.timeline.map((ev, idx) => (
                  <div key={idx} className="relative">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 absolute -left-[21px] top-1 ring-4 ring-[#0b0f15]" />
                    <div className="font-mono text-[10px] text-amber-400">{ev.timestamp}</div>
                    <div className="font-bold mt-0.5">{ev.action}</div>
                    <div className="text-[11px] text-slate-400">
                      Status: {ev.status} • By {ev.actor}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'PAYLOAD' && (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sky-400 font-bold">
                <FileCode2 className="w-4 h-4" />
                <span>Normalized Source Payload</span>
              </div>
              <pre
                className={`p-3 rounded-xl border text-[11px] font-mono overflow-x-auto leading-relaxed ${
                  isDark
                    ? 'bg-[#05070a] border-slate-800 text-emerald-300'
                    : 'bg-slate-950 border-slate-800 text-emerald-300'
                }`}
              >
                {JSON.stringify(row.rawPayload, null, 2)}
              </pre>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          className={`px-5 py-3 border-t flex flex-wrap items-center justify-between gap-2 ${
            isDark ? 'bg-[#080b10] border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {row.rawStatus === 'PENDING_SUPERVISOR_APPROVAL' && canApprove && onSupervisorApprove && (
              <button
                type="button"
                onClick={() => onSupervisorApprove(row)}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle className="w-3.5 h-3.5" /> Supervisor Seal
              </button>
            )}
            <button
              type="button"
              disabled={!canTrade || row.status === 'Cancelled'}
              onClick={() => onRespond(row)}
              className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white font-bold text-xs cursor-pointer"
            >
              Respond
            </button>
            <button
              type="button"
              disabled={!canTrade || row.status === 'Cancelled'}
              onClick={() => onReplace(row)}
              className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
            >
              <ArrowRightLeft className="w-3 h-3" /> Replace
            </button>
          </div>

          <button
            type="button"
            disabled={!canTrade || row.status === 'Cancelled'}
            onClick={() => onCancel(row)}
            className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-600 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            <AlertTriangle className="w-3 h-3" /> Cancel
          </button>
        </div>
      </div>
    </div>
  );
};
