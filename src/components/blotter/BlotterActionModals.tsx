import React, { useState, useEffect } from 'react';
import { BlotterColumnId, BlotterColumnMeta, BlotterRow } from '../../types/blotter';
import {
  X,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Command,
  Check,
  AlertTriangle
} from 'lucide-react';

interface ActionModalProps {
  mode: 'RESPOND' | 'REPLACE' | 'CANCEL' | null;
  row: BlotterRow | null;
  theme: 'dark' | 'light';
  onClose: () => void;
  onConfirmRespond: (row: BlotterRow, yieldOrPx: number, size: number, notes: string) => void;
  onConfirmReplace: (row: BlotterRow, newYieldOrPx: number, newAmountNgn: number, reason: string) => void;
  onConfirmCancel: (row: BlotterRow, reason: string) => void;
}

export const BlotterActionModal: React.FC<ActionModalProps> = ({
  mode,
  row,
  theme,
  onClose,
  onConfirmRespond,
  onConfirmReplace,
  onConfirmCancel
}) => {
  const [priceOrYield, setPriceOrYield] = useState('18.50');
  const [amountInput, setAmountInput] = useState('1500000000');
  const [reason, setReason] = useState('Bilateral desk adjustment');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (row) {
      setPriceOrYield(String(row.referenceIndex ?? row.refPrice ?? 18.5));
      setAmountInput(String(row.notionalNgn || 1000000000));
      setReason(mode === 'CANCEL' ? 'Desk withdrawal / counterparty request' : 'Bilateral market update');
      setErrorMsg('');
    }
  }, [row, mode]);

  if (!mode || !row) return null;
  const isDark = theme === 'dark';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'CANCEL') {
      if (!reason.trim()) {
        setErrorMsg('Cancellation reason is required for audit compliance.');
        return;
      }
      onConfirmCancel(row, reason);
      onClose();
      return;
    }

    const numPx = parseFloat(priceOrYield);
    const numAmt = parseFloat(amountInput);
    if (Number.isNaN(numPx) || numPx <= 0) {
      setErrorMsg('Enter a valid positive rate / price.');
      return;
    }
    if (Number.isNaN(numAmt) || numAmt <= 0) {
      setErrorMsg('Enter a valid positive notional amount.');
      return;
    }

    if (mode === 'RESPOND') {
      onConfirmRespond(row, numPx, numAmt, reason);
    } else if (mode === 'REPLACE') {
      onConfirmReplace(row, numPx, numAmt, reason);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4">
      <div
        className={`w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden ${
          isDark ? 'bg-[#0e131b] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div
          className={`px-5 py-3.5 border-b flex items-center justify-between ${
            isDark ? 'bg-[#090d13] border-slate-800' : 'bg-slate-50 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-extrabold ${
                mode === 'CANCEL'
                  ? 'bg-rose-600 text-white'
                  : mode === 'REPLACE'
                    ? 'bg-orange-600 text-white'
                    : 'bg-sky-600 text-white'
              }`}
            >
              {mode}
            </span>
            <h3 className="font-bold text-sm">{row.sourceId}</h3>
          </div>
          <button type="button" onClick={onClose} className="p-1 rounded hover:bg-slate-800 text-slate-400 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div className={`p-3 rounded-xl border ${isDark ? 'bg-slate-900/70 border-slate-800' : 'bg-slate-50 border-slate-200'}`}>
            <div className="font-bold text-amber-400 truncate">{row.strategyDescription}</div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              Counterparty: {row.status === 'Traded' ? row.counterpartyName : 'Anonymous Participant (disclosed after execution)'} •{' '}
              {row.source === 'COMMUNITY_QUOTE'
                ? row.side === 'Buy'
                  ? 'Your Direction: SELL (Sell at bid)'
                  : 'Your Direction: BUY (Buy at offer)'
                : `Side: ${row.side}`}
            </div>
            {row.source === 'COMMUNITY_QUOTE' && (
              <div className="text-[11px] font-mono text-emerald-300 mt-1">
                Full Quoted Quantity Only: {row.currency} {(row.notionalNgn / (row.currency === 'USD' ? (row.refPrice || 1) : 1)).toLocaleString()} @ {row.refPrice}
              </div>
            )}
          </div>

          {mode !== 'CANCEL' && row.source !== 'COMMUNITY_QUOTE' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1 text-slate-400">
                  {row.source === 'TRADE_TICKET' || row.source === 'RFQ' ? 'Yield Rate (%)' : 'Price / Rate'}
                </label>
                <input
                  type="number"
                  step="0.001"
                  value={priceOrYield}
                  onChange={e => setPriceOrYield(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border font-mono font-bold focus:outline-none ${
                    isDark ? 'bg-[#06090e] border-slate-700 text-white focus:border-amber-500' : 'bg-white border-slate-300'
                  }`}
                />
              </div>
              <div>
                <label className="block font-semibold mb-1 text-slate-400">Notional ({row.currency})</label>
                <input
                  type="number"
                  step="1000000"
                  value={amountInput}
                  onChange={e => setAmountInput(e.target.value)}
                  className={`w-full px-3 py-2 rounded-lg border font-mono font-bold focus:outline-none ${
                    isDark ? 'bg-[#06090e] border-slate-700 text-white focus:border-amber-500' : 'bg-white border-slate-300'
                  }`}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block font-semibold mb-1 text-slate-400">
              {mode === 'CANCEL' ? 'Cancellation Reason (Required)' : 'Audit Note / Reason'}
            </label>
            <input
              type="text"
              value={reason}
              onChange={e => setReason(e.target.value)}
              className={`w-full px-3 py-2 rounded-lg border focus:outline-none ${
                isDark ? 'bg-[#06090e] border-slate-700 text-white focus:border-amber-500' : 'bg-white border-slate-300'
              }`}
            />
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className={`px-4 py-2 rounded-lg font-semibold cursor-pointer ${
                isDark ? 'bg-slate-800 hover:bg-slate-700 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              Abort
            </button>
            <button
              type="submit"
              className={`px-4 py-2 rounded-lg font-bold text-white cursor-pointer ${
                mode === 'CANCEL'
                  ? 'bg-rose-600 hover:bg-rose-500'
                  : mode === 'REPLACE'
                    ? 'bg-orange-600 hover:bg-orange-500'
                    : 'bg-sky-600 hover:bg-sky-500'
              }`}
            >
              {mode === 'CANCEL' ? 'Confirm Cancel' : mode === 'REPLACE' ? 'Submit Replace' : 'Execute Response'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface SaveViewModalProps {
  open: boolean;
  theme: 'dark' | 'light';
  onClose: () => void;
  onSave: (name: string) => void;
}

export const SaveViewModal: React.FC<SaveViewModalProps> = ({ open, theme, onClose, onSave }) => {
  const [name, setName] = useState('');
  if (!open) return null;
  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        className={`w-full max-w-sm rounded-2xl border p-5 space-y-4 ${
          isDark ? 'bg-[#0e131b] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-sm">Save Custom Blotter View</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. CBN OMO Desk, USD Spot..."
          autoFocus
          className={`w-full px-3 py-2 rounded-lg border text-xs focus:outline-none ${
            isDark ? 'bg-[#06090e] border-slate-700 text-white focus:border-amber-500' : 'bg-white border-slate-300'
          }`}
        />
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 text-slate-300 cursor-pointer">
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (name.trim()) {
                onSave(name.trim());
                setName('');
                onClose();
              }
            }}
            className="px-4 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white cursor-pointer"
          >
            Save Layout
          </button>
        </div>
      </div>
    </div>
  );
};

interface ColumnConfigModalProps {
  open: boolean;
  theme: 'dark' | 'light';
  columns: BlotterColumnMeta[];
  onClose: () => void;
  onToggleColumn: (id: BlotterColumnId) => void;
  onMoveColumn: (id: BlotterColumnId, dir: 'UP' | 'DOWN') => void;
  onResetColumns: () => void;
}

export const ColumnConfigModal: React.FC<ColumnConfigModalProps> = ({
  open,
  theme,
  columns,
  onClose,
  onToggleColumn,
  onMoveColumn,
  onResetColumns
}) => {
  if (!open) return null;
  const isDark = theme === 'dark';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        className={`w-full max-w-md rounded-2xl border shadow-2xl flex flex-col max-h-[80vh] overflow-hidden ${
          isDark ? 'bg-[#0e131b] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-sm">Configure & Reorder Columns</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto space-y-1.5 text-xs">
          {columns.map((col, idx) => (
            <div
              key={col.id}
              className={`flex items-center justify-between px-3 py-2 rounded-lg border ${
                isDark ? 'bg-[#080b10] border-slate-800' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <label className="flex items-center gap-2.5 cursor-pointer flex-1">
                <input
                  type="checkbox"
                  checked={col.visible}
                  onChange={() => onToggleColumn(col.id)}
                  className="accent-amber-500 w-3.5 h-3.5"
                />
                <span className="font-semibold">{col.label}</span>
                {col.sticky && (
                  <span className="text-[9px] font-mono uppercase px-1.5 py-0.2 rounded bg-slate-800 text-amber-400">
                    Sticky {col.sticky}
                  </span>
                )}
              </label>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => onMoveColumn(col.id, 'UP')}
                  className="p-1 rounded hover:bg-slate-800 disabled:opacity-25 cursor-pointer"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === columns.length - 1}
                  onClick={() => onMoveColumn(col.id, 'DOWN')}
                  className="p-1 rounded hover:bg-slate-800 disabled:opacity-25 cursor-pointer"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="px-5 py-3 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onResetColumns}
            className="text-xs text-slate-400 hover:text-amber-400 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" /> Done
          </button>
        </div>
      </div>
    </div>
  );
};

interface CommandPaletteModalProps {
  open: boolean;
  theme: 'dark' | 'light';
  onClose: () => void;
  commands: { id: string; label: string; shortcut?: string; action: () => void }[];
}

export const BlotterCommandPalette: React.FC<CommandPaletteModalProps> = ({
  open,
  theme,
  onClose,
  commands
}) => {
  const [query, setQuery] = useState('');
  if (!open) return null;
  const isDark = theme === 'dark';

  const filtered = commands.filter(c => c.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/70 p-4" onClick={onClose}>
      <div
        onClick={e => e.stopPropagation()}
        className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden ${
          isDark ? 'bg-[#0e131b] border-slate-700 text-slate-100' : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="px-4 py-3 border-b border-slate-800 flex items-center gap-2">
          <Command className="w-4 h-4 text-amber-400" />
          <input
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Type a blotter command..."
            autoFocus
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>

        <div className="max-h-72 overflow-y-auto p-2 space-y-1 text-xs">
          {filtered.map(cmd => (
            <button
              key={cmd.id}
              type="button"
              onClick={() => {
                cmd.action();
                onClose();
              }}
              className={`w-full px-3 py-2 rounded-lg flex items-center justify-between text-left cursor-pointer ${
                isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
              }`}
            >
              <span className="font-medium">{cmd.label}</span>
              {cmd.shortcut && (
                <span className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-400 font-mono text-[10px]">
                  {cmd.shortcut}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
