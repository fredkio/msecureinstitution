import { InstitutionalTradeRecord, InternalFirmQuote } from '../types/trading';

const DB_QUOTES_KEY = 'nsm_trading_db_quotes_v1';
const DB_TRADES_KEY = 'nsm_trading_db_trades_v1';

export const SEED_10_COMMUNITY_QUOTES: InternalFirmQuote[] = [
  {
    quoteId: 'QTE-100001',
    postingInstitutionId: 'SUMMIT_BANK',
    postingInstitutionName: 'Summit Bank Plc',
    postingPersonaId: 'ngozi_umeh',
    postingPersonaName: 'Ngozi Umeh',
    instrument: 'FGN 2031 (12.40% 18-MAR-2031)',
    instrumentName: 'Federal Government of Nigeria 7-Year Benchmark Bond',
    category: 'FIXED_INCOME',
    side: 'BID',
    quantity: 1500000000,
    quantityCurrency: 'NGN',
    rateOrPrice: 18.42,
    quoteConvention: '% Yield',
    status: 'OPEN',
    version: 1,
    postedAt: '2026-12-06 09:05:12 WAT',
    updatedAt: '2026-12-06 09:05:12 WAT'
  },
  {
    quoteId: 'QTE-100002',
    postingInstitutionId: 'SUMMIT_BANK',
    postingInstitutionName: 'Summit Bank Plc',
    postingPersonaId: 'ngozi_umeh',
    postingPersonaName: 'Ngozi Umeh',
    instrument: 'USD / NGN NAFEM Spot',
    instrumentName: 'Nigerian Autonomous Foreign Exchange Market Spot',
    category: 'FX',
    side: 'OFFER',
    quantity: 5000000,
    quantityCurrency: 'USD',
    rateOrPrice: 1585.0,
    quoteConvention: 'NGN per 1 USD',
    fxPair: 'USD / NGN',
    rateQuotation: 'Quoted in NGN per 1 USD (Quantity in USD)',
    status: 'OPEN',
    version: 1,
    postedAt: '2026-12-06 09:12:40 WAT',
    updatedAt: '2026-12-06 09:12:40 WAT'
  },
  {
    quoteId: 'QTE-100003',
    postingInstitutionId: 'MERIDIAN_BANK',
    postingInstitutionName: 'Meridian Bank Plc',
    postingPersonaId: 'tunde_adebayo',
    postingPersonaName: 'Tunde Adebayo',
    instrument: 'NTB 364D (12-AUG-2027)',
    instrumentName: 'Nigerian Treasury Bill 364-Day Tenor',
    category: 'TREASURY_BILLS',
    side: 'OFFER',
    quantity: 2000000000,
    quantityCurrency: 'NGN',
    rateOrPrice: 21.35,
    quoteConvention: '% Yield',
    status: 'OPEN',
    version: 1,
    postedAt: '2026-12-06 09:18:05 WAT',
    updatedAt: '2026-12-06 09:18:05 WAT'
  },
  {
    quoteId: 'QTE-100004',
    postingInstitutionId: 'SUMMIT_BANK',
    postingInstitutionName: 'Summit Bank Plc',
    postingPersonaId: 'femi_adeyemi',
    postingPersonaName: 'Femi Adeyemi',
    instrument: 'FGN 2037 (16.2884% 18-APR-2037)',
    instrumentName: 'Federal Government of Nigeria 13-Year Benchmark Bond',
    category: 'FIXED_INCOME',
    side: 'OFFER',
    quantity: 1000000000,
    quantityCurrency: 'NGN',
    rateOrPrice: 19.15,
    quoteConvention: '% Yield',
    status: 'OPEN',
    version: 1,
    postedAt: '2026-12-06 09:24:30 WAT',
    updatedAt: '2026-12-06 09:24:30 WAT'
  },
  {
    quoteId: 'QTE-100005',
    postingInstitutionId: 'MERIDIAN_BANK',
    postingInstitutionName: 'Meridian Bank Plc',
    postingPersonaId: 'tunde_adebayo',
    postingPersonaName: 'Tunde Adebayo',
    instrument: 'CBN Open Buy Back (OBB) / Repo O/N',
    instrumentName: 'Money Market Interbank Overnight Repurchase Agreement',
    category: 'MONEY_MARKET',
    side: 'BID',
    quantity: 5000000000,
    quantityCurrency: 'NGN',
    rateOrPrice: 28.5,
    quoteConvention: '% Yield',
    status: 'OPEN',
    version: 1,
    postedAt: '2026-12-06 09:31:18 WAT',
    updatedAt: '2026-12-06 09:31:18 WAT'
  },
  {
    quoteId: 'QTE-100006',
    postingInstitutionId: 'SUMMIT_BANK',
    postingInstitutionName: 'Summit Bank Plc',
    postingPersonaId: 'ngozi_umeh',
    postingPersonaName: 'Ngozi Umeh',
    instrument: 'USD / NGN NAFEM Spot',
    instrumentName: 'Nigerian Autonomous Foreign Exchange Market Spot',
    category: 'FX',
    side: 'BID',
    quantity: 3250000,
    quantityCurrency: 'USD',
    rateOrPrice: 1582.75,
    quoteConvention: 'NGN per 1 USD',
    fxPair: 'USD / NGN',
    rateQuotation: 'Quoted in NGN per 1 USD (Quantity in USD)',
    status: 'OPEN',
    version: 1,
    postedAt: '2026-12-06 09:38:52 WAT',
    updatedAt: '2026-12-06 09:38:52 WAT'
  },
  {
    quoteId: 'QTE-100007',
    postingInstitutionId: 'HORIZON_MFB',
    postingInstitutionName: 'Horizon Microfinance Bank',
    postingPersonaId: 'mary_okoye',
    postingPersonaName: 'Mary Okoye',
    instrument: 'NTB 364D (12-AUG-2027)',
    instrumentName: 'Nigerian Treasury Bill 364-Day Tenor',
    category: 'TREASURY_BILLS',
    side: 'BID',
    quantity: 750000000,
    quantityCurrency: 'NGN',
    rateOrPrice: 21.2,
    quoteConvention: '% Yield',
    status: 'OPEN',
    version: 1,
    postedAt: '2026-12-06 09:44:11 WAT',
    updatedAt: '2026-12-06 09:44:11 WAT'
  },
  {
    quoteId: 'QTE-100008',
    postingInstitutionId: 'SUMMIT_BANK',
    postingInstitutionName: 'Summit Bank Plc',
    postingPersonaId: 'ngozi_umeh',
    postingPersonaName: 'Ngozi Umeh',
    instrument: 'FGN 2031 (12.40% 18-MAR-2031)',
    instrumentName: 'Federal Government of Nigeria 7-Year Benchmark Bond',
    category: 'FIXED_INCOME',
    side: 'OFFER',
    quantity: 2500000000,
    quantityCurrency: 'NGN',
    rateOrPrice: 18.48,
    quoteConvention: '% Yield',
    status: 'OPEN',
    version: 1,
    postedAt: '2026-12-06 09:50:00 WAT',
    updatedAt: '2026-12-06 09:50:00 WAT'
  },
  {
    quoteId: 'QTE-100009',
    postingInstitutionId: 'MERIDIAN_BANK',
    postingInstitutionName: 'Meridian Bank Plc',
    postingPersonaId: 'ada_okafor',
    postingPersonaName: 'Ada Okafor',
    instrument: 'FGN 2037 (16.2884% 18-APR-2037)',
    instrumentName: 'Federal Government of Nigeria 13-Year Benchmark Bond',
    category: 'FIXED_INCOME',
    side: 'BID',
    quantity: 1200000000,
    quantityCurrency: 'NGN',
    rateOrPrice: 19.08,
    quoteConvention: '% Yield',
    status: 'OPEN',
    version: 1,
    postedAt: '2026-12-06 09:55:27 WAT',
    updatedAt: '2026-12-06 09:55:27 WAT'
  },
  {
    quoteId: 'QTE-100010',
    postingInstitutionId: 'SUMMIT_BANK',
    postingInstitutionName: 'Summit Bank Plc',
    postingPersonaId: 'femi_adeyemi',
    postingPersonaName: 'Femi Adeyemi',
    instrument: 'CBN Open Buy Back (OBB) / Repo O/N',
    instrumentName: 'Money Market Interbank Overnight Repurchase Agreement',
    category: 'MONEY_MARKET',
    side: 'OFFER',
    quantity: 3500000000,
    quantityCurrency: 'NGN',
    rateOrPrice: 28.95,
    quoteConvention: '% Yield',
    status: 'OPEN',
    version: 1,
    postedAt: '2026-12-06 10:01:45 WAT',
    updatedAt: '2026-12-06 10:01:45 WAT'
  }
];

export const tradingDatabase = {
  loadQuotes(): InternalFirmQuote[] {
    if (typeof window === 'undefined') return [...SEED_10_COMMUNITY_QUOTES];
    try {
      const raw = localStorage.getItem(DB_QUOTES_KEY);
      if (!raw) {
        localStorage.setItem(DB_QUOTES_KEY, JSON.stringify(SEED_10_COMMUNITY_QUOTES));
        return [...SEED_10_COMMUNITY_QUOTES];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [...SEED_10_COMMUNITY_QUOTES];
    } catch {
      return [...SEED_10_COMMUNITY_QUOTES];
    }
  },

  saveQuotes(quotes: InternalFirmQuote[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(DB_QUOTES_KEY, JSON.stringify(quotes));
    } catch {
      // ignore quota errors
    }
  },

  loadTrades(): InstitutionalTradeRecord[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(DB_TRADES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  saveTrades(trades: InstitutionalTradeRecord[]): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(DB_TRADES_KEY, JSON.stringify(trades));
    } catch {
      // ignore quota errors
    }
  },

  reset(): { quotes: InternalFirmQuote[]; trades: InstitutionalTradeRecord[] } {
    const quotes = [...SEED_10_COMMUNITY_QUOTES];
    const trades: InstitutionalTradeRecord[] = [];
    this.saveQuotes(quotes);
    this.saveTrades(trades);
    return { quotes, trades };
  }
};
