import { InstitutionId } from './institution';

export type BlotterStatus = 'New' | 'Traded' | 'Replaced' | 'Cancelled';
export type BlotterSide = 'Buy' | 'Sell' | 'Two Way';
export type BlotterSource = 'COMMUNITY_QUOTE' | 'TRADE_TICKET' | 'RFQ' | 'EXCHANGE_MSG' | 'MARKET_IOI';
export type StreamConnectionStatus = 'CONNECTED' | 'RECONNECTING' | 'DISCONNECTED' | 'PAUSED';

export interface BlotterTimelineEvent {
  timestamp: string;
  actor: string;
  status: BlotterStatus | string;
  action: string;
}

export interface BlotterRow {
  id: string;
  source: BlotterSource;
  sourceId: string;

  // Core 22 Bloomberg IOI-aligned columns
  lastUpdateTime: string; // HH:MM:SS
  lastUpdateEpoch: number;
  status: BlotterStatus;
  ratio: string; // e.g., "1/-2", "1/1", "SPOT", "T+2"
  strategyDescription: string; // Strategy / Instrument Description
  side: BlotterSide;

  bidSize: number | null;
  bidPxDelta: number | null;
  bidPrice: number | null;
  midPxDelta: number | null;
  askPrice: number | null;
  askPxDelta: number | null;
  askSize: number | null;

  refPrice: number | null;
  referenceIndex: number | null;
  delta: number | null;
  marketPct: number | null;

  creator: string;
  creatorCustomer: string;
  origin: string; // e.g., "IB", "RFQ", "TRD", "NSM", "OMON"
  instructions: string;

  // Extended platform & audit metadata
  currency: 'NGN' | 'USD';
  notionalNgn: number;
  counterpartyInstitutionId?: InstitutionId;
  counterpartyName: string;
  settlementDate: string;
  settlementStatus?: string;
  rawStatus: string;
  isOwnQuote?: boolean;
  quoteVersion?: number;
  tags: string[]; // Quick-filter tags e.g., ['ETE', 'IB', 'OPX']
  timeline: BlotterTimelineEvent[];
  rawPayload: Record<string, unknown>;

  // Real-time tick flash indicators
  _bidFlash?: 'UP' | 'DOWN' | null;
  _askFlash?: 'UP' | 'DOWN' | null;
  _refFlash?: 'UP' | 'DOWN' | null;
}

export type BlotterColumnId =
  | 'lastUpdateTime'
  | 'status'
  | 'ratio'
  | 'strategyDescription'
  | 'side'
  | 'bidSize'
  | 'bidPxDelta'
  | 'bidPrice'
  | 'midPxDelta'
  | 'askPrice'
  | 'askPxDelta'
  | 'askSize'
  | 'refPrice'
  | 'referenceIndex'
  | 'delta'
  | 'marketPct'
  | 'creator'
  | 'creatorCustomer'
  | 'origin'
  | 'respond'
  | 'details'
  | 'instructions';

export interface BlotterColumnMeta {
  id: BlotterColumnId;
  label: string;
  shortLabel: string;
  width: number;
  minWidth: number;
  numeric?: boolean;
  sticky?: 'left' | 'right';
  visible: boolean;
}

export interface BlotterSortItem {
  id: BlotterColumnId;
  desc: boolean;
}

export interface BlotterViewPreset {
  id: string;
  name: string;
  isDefault?: boolean;
  groupBy: BlotterColumnId | null;
  sorting: BlotterSortItem[];
  columnFilters: Partial<Record<BlotterColumnId, string>>;
  quickFilters: string[];
  visibleColumns: BlotterColumnId[];
  columnOrder: BlotterColumnId[];
  showHistory: boolean;
}

export interface QuickFilterDef {
  id: string;
  label: string;
  description: string;
}
