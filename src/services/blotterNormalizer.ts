import { ExchangeMessage, InstitutionId, RFQRequest, TradeTicket } from '../types/institution';
import {
  BlotterColumnId,
  BlotterColumnMeta,
  BlotterRow,
  BlotterStatus,
  BlotterViewPreset,
  QuickFilterDef
} from '../types/blotter';

export const DEFAULT_BLOTTER_COLUMNS: BlotterColumnMeta[] = [
  { id: 'lastUpdateTime', label: 'Last Update Time', shortLabel: 'Last Update...', width: 92, minWidth: 78, sticky: 'left', visible: true },
  { id: 'status', label: 'Status', shortLabel: 'Status', width: 92, minWidth: 80, sticky: 'left', visible: true },
  { id: 'ratio', label: 'Ratio', shortLabel: 'Ratio', width: 66, minWidth: 54, visible: true },
  { id: 'strategyDescription', label: 'Strat Description', shortLabel: 'Strat Description', width: 250, minWidth: 160, sticky: 'left', visible: true },
  { id: 'side', label: 'Side', shortLabel: 'Side', width: 78, minWidth: 64, visible: true },
  { id: 'bidSize', label: 'Bid Size', shortLabel: 'Bid Size', width: 82, minWidth: 64, numeric: true, visible: true },
  { id: 'bidPxDelta', label: 'Bid Px Delta', shortLabel: 'Bid Px D...', width: 86, minWidth: 70, numeric: true, visible: true },
  { id: 'bidPrice', label: 'Bid Price', shortLabel: 'Bid Price', width: 92, minWidth: 74, numeric: true, visible: true },
  { id: 'midPxDelta', label: 'Mid Px Delta', shortLabel: 'Mid Px D...', width: 86, minWidth: 70, numeric: true, visible: true },
  { id: 'askPrice', label: 'Ask Price', shortLabel: 'Ask Price', width: 92, minWidth: 74, numeric: true, visible: true },
  { id: 'askPxDelta', label: 'Ask Px Delta', shortLabel: 'Ask Px D...', width: 86, minWidth: 70, numeric: true, visible: true },
  { id: 'askSize', label: 'Ask Size', shortLabel: 'Ask Size', width: 82, minWidth: 64, numeric: true, visible: true },
  { id: 'refPrice', label: 'Ref Price', shortLabel: 'Ref Price', width: 92, minWidth: 74, numeric: true, visible: true },
  { id: 'referenceIndex', label: 'Reference Index', shortLabel: 'Reference I...', width: 98, minWidth: 78, numeric: true, visible: true },
  { id: 'delta', label: 'Delta', shortLabel: 'Del...', width: 68, minWidth: 54, numeric: true, visible: true },
  { id: 'marketPct', label: 'Market %', shortLabel: 'Mrkt...', width: 68, minWidth: 54, numeric: true, visible: true },
  { id: 'creator', label: 'Creator', shortLabel: 'Creator', width: 120, minWidth: 90, visible: true },
  { id: 'creatorCustomer', label: 'Creator Customer', shortLabel: 'Creator Cust', width: 130, minWidth: 95, visible: true },
  { id: 'origin', label: 'Origin', shortLabel: 'Origin', width: 66, minWidth: 54, visible: true },
  { id: 'respond', label: 'Respond', shortLabel: 'Respond', width: 82, minWidth: 76, sticky: 'right', visible: true },
  { id: 'details', label: 'Details', shortLabel: 'Details', width: 76, minWidth: 70, sticky: 'right', visible: true },
  { id: 'instructions', label: 'Instructions', shortLabel: 'Instructions', width: 170, minWidth: 110, visible: true }
];

export const QUICK_FILTER_DEFS: QuickFilterDef[] = [
  { id: 'ETE', label: 'ETE', description: 'Electronic Trade Execution' },
  { id: 'CP', label: 'CP', description: 'Commercial Paper / Counterparty' },
  { id: 'OMON', label: 'OMON', description: 'Options & Fixed Income Monitor' },
  { id: 'BTM', label: 'BTM', description: 'Bilateral Trade Match' },
  { id: 'GIV', label: 'GIV', description: 'Give-Up / Clearing' },
  { id: 'IB', label: 'IB', description: 'Instant Bloomberg / Interbank Chat' },
  { id: 'OPX', label: 'OPX', description: 'Options & Structured Derivatives' },
  { id: 'DES', label: 'DES', description: 'Bond / Security Description' },
  { id: 'HVG', label: 'HVG', description: 'High Value / >₦2B' },
  { id: 'BDVD', label: 'BDVD', description: 'Coupon / Dividend Adjusted' },
  { id: 'HP', label: 'HP', description: 'Historical Pricing' },
  { id: 'EVT', label: 'EVT', description: 'Event / Settlement Window' },
  { id: 'GP', label: 'GP', description: 'Price Graph / Yield Curve' }
];

export const DEFAULT_VIEW_PRESETS: BlotterViewPreset[] = [
  {
    id: 'trader',
    name: 'Trader',
    isDefault: true,
    groupBy: null,
    sorting: [{ id: 'strategyDescription', desc: false }],
    columnFilters: {},
    quickFilters: [],
    visibleColumns: DEFAULT_BLOTTER_COLUMNS.map(c => c.id),
    columnOrder: DEFAULT_BLOTTER_COLUMNS.map(c => c.id),
    showHistory: false
  },
  {
    id: 'broker',
    name: 'Broker',
    groupBy: 'status',
    sorting: [{ id: 'lastUpdateTime', desc: true }],
    columnFilters: {},
    quickFilters: ['IB', 'BTM'],
    visibleColumns: DEFAULT_BLOTTER_COLUMNS.filter(c => c.id !== 'bidPxDelta' && c.id !== 'askPxDelta').map(c => c.id),
    columnOrder: DEFAULT_BLOTTER_COLUMNS.map(c => c.id),
    showHistory: true
  },
  {
    id: '5_window',
    name: '5 Window',
    groupBy: null,
    sorting: [{ id: 'lastUpdateTime', desc: true }],
    columnFilters: {},
    quickFilters: ['OMON'],
    visibleColumns: [
      'lastUpdateTime', 'status', 'strategyDescription', 'side',
      'bidSize', 'bidPrice', 'askPrice', 'askSize', 'refPrice',
      'creator', 'origin', 'respond', 'details', 'instructions'
    ] as BlotterColumnId[],
    columnOrder: DEFAULT_BLOTTER_COLUMNS.map(c => c.id),
    showHistory: false
  }
];

function extractHHMMSS(rawTime?: string): string {
  if (!rawTime) {
    const d = new Date();
    return d.toTimeString().slice(0, 8);
  }
  const match = rawTime.match(/(\d{2}:\d{2}:\d{2})/);
  if (match) return match[1];
  const shortMatch = rawTime.match(/(\d{2}:\d{2})/);
  if (shortMatch) return `${shortMatch[1]}:00`;
  return new Date().toTimeString().slice(0, 8);
}

function mapTradeStatusToBlotter(status: TradeTicket['status']): BlotterStatus {
  switch (status) {
    case 'CONFIRMED':
    case 'SETTLED':
      return 'Traded';
    case 'AMENDMENT_REQUESTED':
      return 'Replaced';
    case 'CANCELLED':
    case 'REJECTED':
      return 'Cancelled';
    case 'PENDING_SUPERVISOR_APPROVAL':
    case 'PENDING_COUNTERPARTY_CONFIRMATION':
    default:
      return 'New';
  }
}

export function normalizeTradeTicket(
  trade: TradeTicket,
  activeInstitutionId: InstitutionId
): BlotterRow {
  const isBuyer = trade.buyerInstitutionId === activeInstitutionId;
  const side = isBuyer ? 'Buy' : 'Sell';
  const sizeLots = Math.round((trade.amountNgn || 0) / 1_000_000); // Millions NGN as lot size
  const basePx = Number((100 - (trade.yieldRate - 18) * 1.45).toFixed(3));
  const bidPx = isBuyer ? basePx : Number((basePx - 0.125).toFixed(3));
  const askPx = isBuyer ? Number((basePx + 0.125).toFixed(3)) : basePx;
  const midPx = Number(((bidPx + askPx) / 2).toFixed(3));
  const lastAudit = trade.auditTrail[trade.auditTrail.length - 1];
  const timeStr = extractHHMMSS(lastAudit?.timestamp);

  const tags: string[] = ['ETE', 'BTM'];
  if (trade.amountNgn >= 2_000_000_000) tags.push('HVG');
  if (trade.originatingChatId) tags.push('IB');
  if (trade.instrumentType === 'COMMERCIAL_PAPER') tags.push('CP');
  if (trade.instrumentType === 'FGN_BOND' || trade.instrumentType === 'TREASURY_BILL') tags.push('DES', 'OMON');

  return {
    id: `TRD-${trade.id}`,
    source: 'TRADE_TICKET',
    sourceId: trade.id,
    lastUpdateTime: timeStr,
    lastUpdateEpoch: Date.now(),
    status: mapTradeStatusToBlotter(trade.status),
    ratio: trade.settlementConvention?.split(' ')[0] || 'T+2',
    strategyDescription: `${trade.instrument} • ${trade.yieldRate.toFixed(2)}% YLD`,
    side,
    bidSize: isBuyer ? sizeLots : Math.round(sizeLots * 0.8),
    bidPxDelta: Number((bidPx - basePx).toFixed(2)),
    bidPrice: bidPx,
    midPxDelta: Number((midPx - basePx).toFixed(2)),
    askPrice: askPx,
    askPxDelta: Number((askPx - basePx).toFixed(2)),
    askSize: !isBuyer ? sizeLots : Math.round(sizeLots * 0.8),
    refPrice: basePx,
    referenceIndex: trade.yieldRate,
    delta: Number((isBuyer ? 0.45 : -0.45).toFixed(2)),
    marketPct: Number((trade.yieldRate - 18.0).toFixed(2)),
    creator: (isBuyer ? trade.buyerDealerName : trade.sellerDealerName).toUpperCase(),
    creatorCustomer: isBuyer ? trade.sellerInstitutionName : trade.buyerInstitutionName,
    origin: trade.originatingChatId ? 'IB' : trade.originatingRfqId ? 'RFQ' : 'TRD',
    instructions: trade.amendmentProposed
      ? `Amend v${trade.currentVersion + 1}: ${trade.amendmentProposed.reason}`
      : trade.settlementReference
        ? `Settle ${trade.settlementReference} (${trade.settlementDate})`
        : `Via ${trade.settlementConvention}`,
    currency: 'NGN',
    notionalNgn: trade.amountNgn,
    counterpartyInstitutionId: isBuyer ? trade.sellerInstitutionId : trade.buyerInstitutionId,
    counterpartyName: isBuyer ? trade.sellerInstitutionName : trade.buyerInstitutionName,
    settlementDate: trade.settlementDate,
    settlementStatus: trade.settlementStatus,
    rawStatus: trade.status,
    tags,
    timeline: trade.auditTrail.map(a => ({
      timestamp: a.timestamp,
      actor: a.actor,
      status: mapTradeStatusToBlotter(trade.status),
      action: a.action
    })),
    rawPayload: trade as unknown as Record<string, unknown>
  };
}

export function normalizeRFQ(rfq: RFQRequest): BlotterRow {
  const bestQuote = rfq.quotes[0];
  const baseYield = bestQuote?.yieldRate ?? 18.45;
  const refPx = bestQuote?.price ?? Number((100 - (baseYield - 18) * 1.4).toFixed(3));
  const sizeLots = Math.round((rfq.amountNgn || 0) / 1_000_000);
  const status: BlotterStatus =
    rfq.status === 'EXECUTED_TO_TRADE' || rfq.status === 'ACCEPTED'
      ? 'Traded'
      : rfq.status === 'CANCELLED' || rfq.status === 'EXPIRED'
        ? 'Cancelled'
        : rfq.status === 'QUOTED'
          ? 'Replaced'
          : 'New';

  const tags = ['OMON', 'DES'];
  if (rfq.amountNgn >= 2_000_000_000) tags.push('HVG');

  return {
    id: `RFQ-${rfq.id}`,
    source: 'RFQ',
    sourceId: rfq.id,
    lastUpdateTime: extractHHMMSS(rfq.createdAt),
    lastUpdateEpoch: Date.now() - 1000,
    status,
    ratio: rfq.settlementConvention || 'T+2',
    strategyDescription: `RFQ: ${rfq.instrument} (${rfq.tenor})`,
    side: rfq.side === 'BUY' ? 'Buy' : 'Sell',
    bidSize: rfq.side === 'BUY' ? sizeLots : null,
    bidPxDelta: rfq.side === 'BUY' ? -0.08 : null,
    bidPrice: rfq.side === 'BUY' ? refPx : Number((refPx - 0.15).toFixed(3)),
    midPxDelta: 0.0,
    askPrice: rfq.side === 'SELL' ? refPx : Number((refPx + 0.15).toFixed(3)),
    askPxDelta: rfq.side === 'SELL' ? 0.08 : null,
    askSize: rfq.side === 'SELL' ? sizeLots : null,
    refPrice: refPx,
    referenceIndex: baseYield,
    delta: rfq.side === 'BUY' ? 0.35 : -0.35,
    marketPct: Number((baseYield - 18.0).toFixed(2)),
    creator: rfq.initiatingDealerName.toUpperCase(),
    creatorCustomer: rfq.selectedCounterparties.map(c => c.institutionName.split(' ')[0]).join('/') || 'MARKET',
    origin: 'RFQ',
    instructions: `${rfq.quotes.length} quote(s) • Exp ${rfq.expiresAt}`,
    currency: 'NGN',
    notionalNgn: rfq.amountNgn,
    counterpartyInstitutionId: rfq.selectedCounterparties[0]?.institutionId,
    counterpartyName: rfq.selectedCounterparties[0]?.institutionName || rfq.initiatingInstitutionName,
    settlementDate: rfq.settlementDate,
    rawStatus: rfq.status,
    tags,
    timeline: [
      {
        timestamp: rfq.createdAt,
        actor: rfq.initiatingDealerName,
        status: 'New',
        action: `Initiated RFQ ${rfq.id} for ₦${(rfq.amountNgn / 1e9).toFixed(2)}B`
      },
      ...rfq.quotes.map(q => ({
        timestamp: q.validUntil,
        actor: q.dealerName,
        status: 'Replaced' as BlotterStatus,
        action: `Quoted ${q.yieldRate}% (Px ${q.price})`
      }))
    ],
    rawPayload: rfq as unknown as Record<string, unknown>
  };
}

export function normalizeExchangeMessage(msg: ExchangeMessage): BlotterRow {
  const status: BlotterStatus =
    msg.status === 'Authorized' || msg.status === 'Acknowledged'
      ? 'Traded'
      : msg.status === 'Rejected'
        ? 'Cancelled'
        : 'New';

  const side = msg.direction === 'IN' ? 'Buy' : 'Sell';
  const fxRate = msg.currency === 'USD' ? 1620 : 1;
  const notionalNgn = msg.amount * fxRate;
  const sizeLots = Math.max(1, Math.round(msg.amount / 1000)); // in K

  return {
    id: `EXG-${msg.id}`,
    source: 'EXCHANGE_MSG',
    sourceId: msg.id,
    lastUpdateTime: extractHHMMSS(msg.date),
    lastUpdateEpoch: Date.now() - 2000,
    status,
    ratio: msg.currency === 'USD' ? 'FX/USD' : 'NGN/NIP',
    strategyDescription: `${msg.type} ${msg.currency} ${msg.amount.toLocaleString()} → ${msg.beneficiaryCustomerName}`,
    side,
    bidSize: side === 'Buy' ? sizeLots : null,
    bidPxDelta: side === 'Buy' ? 0.0 : null,
    bidPrice: msg.currency === 'USD' ? 1618.5 : 1.0,
    midPxDelta: 0.0,
    askPrice: msg.currency === 'USD' ? 1622.0 : 1.0,
    askPxDelta: side === 'Sell' ? 0.0 : null,
    askSize: side === 'Sell' ? sizeLots : null,
    refPrice: msg.currency === 'USD' ? 1620.0 : 1.0,
    referenceIndex: msg.currency === 'USD' ? 1620.25 : 100.0,
    delta: 0.0,
    marketPct: 0.0,
    creator: msg.createdBy.toUpperCase(),
    creatorCustomer: msg.sendingCustomerName,
    origin: msg.protocol === 'SOVEREIGN_NSMS' ? 'NSM' : 'GIV',
    instructions: `${msg.processingRole} • ${msg.counterpartyInstitutionName}`,
    currency: msg.currency,
    notionalNgn,
    counterpartyInstitutionId: msg.counterpartyInstitutionId,
    counterpartyName: msg.counterpartyInstitutionName,
    settlementDate: msg.date,
    rawStatus: msg.status,
    tags: ['GIV', 'EVT', msg.currency === 'USD' ? 'OPX' : 'ETE'],
    timeline: [
      {
        timestamp: msg.date,
        actor: msg.createdBy,
        status,
        action: `${msg.type} (${msg.currency} ${msg.amount.toLocaleString()}) — ${msg.status}`
      }
    ],
    rawPayload: msg as unknown as Record<string, unknown>
  };
}
