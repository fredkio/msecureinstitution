import { InstitutionId, PersonaId } from './institution';

export type FirmQuoteSide = 'BID' | 'OFFER';
export type FirmQuoteStatus = 'OPEN' | 'EXECUTED' | 'CANCELLED';
export type TradeSettlementStatus = 'Pending settlement' | 'Settled';
export type InstrumentCategory = 'FIXED_INCOME' | 'TREASURY_BILLS' | 'FX' | 'MONEY_MARKET';

/**
 * Full internal server-side quote record.
 * NEVER exposed directly to Community Blotter API responses.
 */
export interface InternalFirmQuote {
  quoteId: string;
  postingInstitutionId: InstitutionId;
  postingInstitutionName: string;
  postingPersonaId: PersonaId;
  postingPersonaName: string;
  instrument: string;
  instrumentName: string;
  category: InstrumentCategory;
  side: FirmQuoteSide; // BID = firm bid to buy, OFFER = firm offer to sell
  quantity: number;
  quantityCurrency: 'NGN' | 'USD' | 'EUR' | 'GBP';
  rateOrPrice: number;
  quoteConvention: string; // e.g., '% Yield', 'NGN per 1 USD'
  fxPair?: string; // e.g., 'USD / NGN'
  rateQuotation?: string; // e.g., 'NGN per 1 USD (Base: USD)'
  status: FirmQuoteStatus;
  version: number;
  postedAt: string;
  updatedAt: string;
  cancelledAt?: string;
  executedTradeId?: string;
}

/**
 * Strictly anonymized Community Blotter DTO.
 * Posting institution identity and user details are stripped.
 */
export interface CommunityQuoteDTO {
  quoteId: string;
  instrument: string;
  instrumentName: string;
  category: InstrumentCategory;
  side: FirmQuoteSide;
  quantity: number;
  quantityCurrency: 'NGN' | 'USD' | 'EUR' | 'GBP';
  rateOrPrice: number;
  quoteConvention: string;
  fxPair?: string;
  rateQuotation?: string;
  status: FirmQuoteStatus;
  version: number;
  postedAt: string;
  isOwnQuote: boolean;
}

/**
 * Executed trade record persisted in the transaction store.
 */
export interface InstitutionalTradeRecord {
  tradeReference: string;
  quoteId: string;
  instrument: string;
  instrumentName: string;
  category: InstrumentCategory;
  quantity: number;
  quantityCurrency: 'NGN' | 'USD' | 'EUR' | 'GBP';
  executedRate: number;
  quoteConvention: string;
  fxPair?: string;
  rateQuotation?: string;
  buyerInstitutionId: InstitutionId;
  buyerInstitutionName: string;
  buyerPersonaId: PersonaId;
  buyerPersonaName: string;
  sellerInstitutionId: InstitutionId;
  sellerInstitutionName: string;
  sellerPersonaId: PersonaId;
  sellerPersonaName: string;
  executedAt: string;
  executedDate: string; // YYYY-MM-DD
  settlementStatus: TradeSettlementStatus;
  settlementConfirmedAt?: string;
  settlementChannel?: string;
  settlementReference?: string;
  settledBy?: string;
}

/**
 * Institution-scoped Trade View DTO returned only to Buyer or Seller.
 */
export interface InstitutionTradeViewDTO {
  tradeReference: string;
  quoteId: string;
  instrument: string;
  instrumentName: string;
  category: InstrumentCategory;
  direction: 'BUY' | 'SELL';
  counterpartyInstitutionId: InstitutionId;
  counterpartyInstitutionName: string;
  quantity: number;
  quantityCurrency: 'NGN' | 'USD' | 'EUR' | 'GBP';
  executedRate: number;
  quoteConvention: string;
  fxPair?: string;
  rateQuotation?: string;
  executedAt: string;
  executedDate: string;
  settlementStatus: TradeSettlementStatus;
  settlementConfirmedAt?: string;
  settlementChannel?: string;
  settlementReference?: string;
  settledBy?: string;
}

export interface EngineResult<T> {
  ok: boolean;
  code:
    | 'OK'
    | 'UNAUTHORIZED'
    | 'VALIDATION_ERROR'
    | 'NOT_FOUND'
    | 'SELF_ACCEPTANCE_BLOCKED'
    | 'QUOTE_UNAVAILABLE'
    | 'ACCESS_DENIED';
  message: string;
  data?: T;
}
