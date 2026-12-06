import {
  FormalMessage,
  Institution,
  InstitutionId,
  MarketQuote,
  Persona
} from '../types/institution';
import {
  CommunityQuoteDTO,
  EngineResult,
  FirmQuoteSide,
  InstitutionalTradeRecord,
  InstitutionTradeViewDTO,
  InstrumentCategory,
  InternalFirmQuote
} from '../types/trading';

export interface PostQuoteInput {
  instrument: string;
  side: FirmQuoteSide;
  quantity: number;
  rateOrPrice: number;
  quantityCurrency?: 'NGN' | 'USD' | 'EUR' | 'GBP';
  fxPair?: string;
}

export class InstitutionalTradingEngine {
  private quotes: InternalFirmQuote[] = [];
  private trades: InstitutionalTradeRecord[] = [];
  private idempotencyResults = new Map<string, InstitutionalTradeRecord>();
  private dispatchedMessageKeys = new Set<string>();
  private availableInstruments: MarketQuote[] = [];
  private onPersist?: (quotes: InternalFirmQuote[], trades: InstitutionalTradeRecord[]) => void;

  constructor(
    instruments: MarketQuote[],
    initialQuotes: InternalFirmQuote[] = [],
    initialTrades: InstitutionalTradeRecord[] = [],
    onPersist?: (quotes: InternalFirmQuote[], trades: InstitutionalTradeRecord[]) => void
  ) {
    this.availableInstruments = instruments;
    this.quotes = [...initialQuotes];
    this.trades = [...initialTrades];
    this.onPersist = onPersist;
  }

  public replaceAll(quotes: InternalFirmQuote[], trades: InstitutionalTradeRecord[]): void {
    this.quotes = [...quotes];
    this.trades = [...trades];
    this.idempotencyResults.clear();
  }

  private nowWat(): string {
    return (
      new Date().toISOString().split('T')[0] +
      ' ' +
      new Date().toLocaleTimeString('en-GB') +
      ' WAT'
    );
  }

  private todayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  private validateTraderAuth(
    institution: Institution,
    persona: Persona
  ): EngineResult<null> | null {
    if (!institution.verified) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'Institution is not verified for institutional trading.'
      };
    }
    if (persona.institutionId !== institution.id) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'User does not belong to the active institution.'
      };
    }
    if (!persona.canTrade) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: `Role "${persona.title}" is not authorised to post or execute firm quotes.`
      };
    }
    return null;
  }

  public postFirmQuote(
    institution: Institution,
    persona: Persona,
    input: PostQuoteInput
  ): EngineResult<InternalFirmQuote> {
    const authErr = this.validateTraderAuth(institution, persona);
    if (authErr) return authErr as unknown as EngineResult<InternalFirmQuote>;

    const matchedInstrument = this.availableInstruments.find(
      m => m.instrument === input.instrument
    );
    if (!matchedInstrument) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Selected instrument is not registered in the platform instrument directory.'
      };
    }

    if (!Number.isFinite(input.quantity) || input.quantity <= 0) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Quantity must be a positive number.'
      };
    }

    if (!Number.isFinite(input.rateOrPrice) || input.rateOrPrice <= 0) {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: 'Quoted price or rate must be greater than zero.'
      };
    }

    const isFx = matchedInstrument.category === 'FX';
    const fxPair = isFx ? input.fxPair || 'USD / NGN' : undefined;
    const quantityCurrency: 'NGN' | 'USD' | 'EUR' | 'GBP' = isFx
      ? input.quantityCurrency || 'USD'
      : 'NGN';
    const quoteConvention = isFx ? `NGN per 1 ${quantityCurrency}` : '% Yield';
    const rateQuotation = isFx
      ? `Quoted in NGN per 1 ${quantityCurrency} (Quantity in ${quantityCurrency})`
      : undefined;

    const now = this.nowWat();
    const quote: InternalFirmQuote = {
      quoteId: `QTE-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
      postingInstitutionId: institution.id,
      postingInstitutionName: institution.legalName,
      postingPersonaId: persona.id,
      postingPersonaName: persona.name,
      instrument: matchedInstrument.instrument,
      instrumentName: matchedInstrument.name,
      category: matchedInstrument.category as InstrumentCategory,
      side: input.side,
      quantity: input.quantity,
      quantityCurrency,
      rateOrPrice: Number(input.rateOrPrice.toFixed(4)),
      quoteConvention,
      fxPair,
      rateQuotation,
      status: 'OPEN',
      version: 1,
      postedAt: now,
      updatedAt: now
    };

    this.quotes = [quote, ...this.quotes];
    this.onPersist?.(this.quotes, this.trades);
    return {
      ok: true,
      code: 'OK',
      message: `Firm ${input.side === 'BID' ? 'Bid' : 'Offer'} ${quote.quoteId} posted to Community Blotter.`,
      data: quote
    };
  }

  public getOwnOpenQuotes(
    institution: Institution,
    persona: Persona
  ): EngineResult<InternalFirmQuote[]> {
    const authErr = this.validateTraderAuth(institution, persona);
    if (authErr) return authErr as unknown as EngineResult<InternalFirmQuote[]>;

    const own = this.quotes.filter(
      q => q.postingInstitutionId === institution.id && q.status === 'OPEN'
    );
    return {
      ok: true,
      code: 'OK',
      message: 'Retrieved own open quotes.',
      data: own
    };
  }

  public cancelFirmQuote(
    quoteId: string,
    institution: Institution,
    persona: Persona
  ): EngineResult<InternalFirmQuote> {
    const authErr = this.validateTraderAuth(institution, persona);
    if (authErr) return authErr as unknown as EngineResult<InternalFirmQuote>;

    const idx = this.quotes.findIndex(q => q.quoteId === quoteId);
    if (idx === -1) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Quote not found.'
      };
    }

    const quote = this.quotes[idx];
    if (quote.postingInstitutionId !== institution.id) {
      return {
        ok: false,
        code: 'ACCESS_DENIED',
        message: 'You can only cancel quotes posted by your own institution.'
      };
    }

    if (quote.status !== 'OPEN') {
      return {
        ok: false,
        code: 'QUOTE_UNAVAILABLE',
        message: `Cannot cancel quote ${quoteId}: current status is ${quote.status}.`
      };
    }

    const now = this.nowWat();
    const updated: InternalFirmQuote = {
      ...quote,
      status: 'CANCELLED',
      version: quote.version + 1,
      updatedAt: now,
      cancelledAt: now
    };
    this.quotes[idx] = updated;
    this.onPersist?.(this.quotes, this.trades);

    return {
      ok: true,
      code: 'OK',
      message: `Quote ${quoteId} cancelled.`,
      data: updated
    };
  }

  /**
   * Pre-trade anonymized Community Blotter projection.
   * Strips postingInstitutionId, postingInstitutionName, postingPersonaId, postingPersonaName.
   */
  public getCommunityBlotterQuotes(
    viewerInstitutionId: InstitutionId
  ): CommunityQuoteDTO[] {
    return this.quotes
      .filter(q => q.status === 'OPEN')
      .map(q => ({
        quoteId: q.quoteId,
        instrument: q.instrument,
        instrumentName: q.instrumentName,
        category: q.category,
        side: q.side,
        quantity: q.quantity,
        quantityCurrency: q.quantityCurrency,
        rateOrPrice: q.rateOrPrice,
        quoteConvention: q.quoteConvention,
        fxPair: q.fxPair,
        rateQuotation: q.rateQuotation,
        status: q.status,
        version: q.version,
        postedAt: q.postedAt,
        isOwnQuote: q.postingInstitutionId === viewerInstitutionId
      }));
  }

  /**
   * Atomic single-transaction quote acceptance.
   * Handles idempotency retries, self-acceptance blocking, and concurrent/cancel races.
   */
  public acceptCommunityQuote(
    quoteId: string,
    acceptorInstitution: Institution,
    acceptorPersona: Persona,
    idempotencyKey?: string,
    expectedVersion?: number
  ): EngineResult<InstitutionalTradeRecord> {
    const authErr = this.validateTraderAuth(acceptorInstitution, acceptorPersona);
    if (authErr) return authErr as unknown as EngineResult<InstitutionalTradeRecord>;

    if (idempotencyKey && this.idempotencyResults.has(idempotencyKey)) {
      const existingTrade = this.idempotencyResults.get(idempotencyKey)!;
      return {
        ok: true,
        code: 'OK',
        message: `Idempotent replay: trade ${existingTrade.tradeReference} already committed.`,
        data: existingTrade
      };
    }

    const idx = this.quotes.findIndex(q => q.quoteId === quoteId);
    if (idx === -1) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Quote no longer exists.'
      };
    }

    const quote = this.quotes[idx];

    if (quote.postingInstitutionId === acceptorInstitution.id) {
      return {
        ok: false,
        code: 'SELF_ACCEPTANCE_BLOCKED',
        message: 'Self-acceptance is blocked: an institution cannot accept its own quote.'
      };
    }

    if (quote.status !== 'OPEN') {
      return {
        ok: false,
        code: 'QUOTE_UNAVAILABLE',
        message:
          quote.status === 'CANCELLED'
            ? `Quote ${quoteId} was cancelled by the posting desk and is no longer available.`
            : `Quote ${quoteId} has already been executed and is no longer available.`
      };
    }

    if (expectedVersion !== undefined && quote.version !== expectedVersion) {
      return {
        ok: false,
        code: 'QUOTE_UNAVAILABLE',
        message: `Quote ${quoteId} changed before confirmation. Blotter refreshed.`
      };
    }

    // Atomic state transition: mark quote EXECUTED and create single trade
    const now = this.nowWat();
    const tradeRef = `TRD-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;

    // If quote is BID (poster wants to BUY), acceptor is SELLER ("Sell at bid").
    // If quote is OFFER (poster wants to SELL), acceptor is BUYER ("Buy at offer").
    const posterIsBuyer = quote.side === 'BID';

    const trade: InstitutionalTradeRecord = {
      tradeReference: tradeRef,
      quoteId: quote.quoteId,
      instrument: quote.instrument,
      instrumentName: quote.instrumentName,
      category: quote.category,
      quantity: quote.quantity,
      quantityCurrency: quote.quantityCurrency,
      executedRate: quote.rateOrPrice,
      quoteConvention: quote.quoteConvention,
      fxPair: quote.fxPair,
      rateQuotation: quote.rateQuotation,
      buyerInstitutionId: posterIsBuyer
        ? quote.postingInstitutionId
        : acceptorInstitution.id,
      buyerInstitutionName: posterIsBuyer
        ? quote.postingInstitutionName
        : acceptorInstitution.legalName,
      buyerPersonaId: posterIsBuyer ? quote.postingPersonaId : acceptorPersona.id,
      buyerPersonaName: posterIsBuyer ? quote.postingPersonaName : acceptorPersona.name,
      sellerInstitutionId: posterIsBuyer
        ? acceptorInstitution.id
        : quote.postingInstitutionId,
      sellerInstitutionName: posterIsBuyer
        ? acceptorInstitution.legalName
        : quote.postingInstitutionName,
      sellerPersonaId: posterIsBuyer ? acceptorPersona.id : quote.postingPersonaId,
      sellerPersonaName: posterIsBuyer ? acceptorPersona.name : quote.postingPersonaName,
      executedAt: now,
      executedDate: this.todayDate(),
      settlementStatus: 'Pending settlement'
    };

    this.quotes[idx] = {
      ...quote,
      status: 'EXECUTED',
      version: quote.version + 1,
      updatedAt: now,
      executedTradeId: tradeRef
    };

    this.trades = [trade, ...this.trades];
    this.onPersist?.(this.quotes, this.trades);
    if (idempotencyKey) {
      this.idempotencyResults.set(idempotencyKey, trade);
    }

    return {
      ok: true,
      code: 'OK',
      message: `Trade ${tradeRef} executed at ${trade.executedRate} ${trade.quoteConvention}.`,
      data: trade
    };
  }

  /**
   * Institution-scoped trade list.
   * Only returns trades where viewerInstitutionId is Buyer or Seller.
   */
  public getInstitutionTrades(
    viewerInstitution: Institution,
    viewerPersona: Persona
  ): EngineResult<InstitutionTradeViewDTO[]> {
    if (!viewerInstitution.verified || viewerPersona.institutionId !== viewerInstitution.id) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'Unauthorized institution access.'
      };
    }

    const scoped = this.trades
      .filter(
        t =>
          t.buyerInstitutionId === viewerInstitution.id ||
          t.sellerInstitutionId === viewerInstitution.id
      )
      .map(t => this.projectTradeForInstitution(t, viewerInstitution.id));

    return {
      ok: true,
      code: 'OK',
      message: 'Retrieved institution trades.',
      data: scoped
    };
  }

  /**
   * Institution-scoped single trade detail retrieval.
   * Blocks any 3rd institution (e.g. Institution C) with ACCESS_DENIED.
   */
  public getInstitutionTradeById(
    tradeReference: string,
    viewerInstitution: Institution,
    viewerPersona: Persona
  ): EngineResult<InstitutionTradeViewDTO> {
    if (!viewerInstitution.verified || viewerPersona.institutionId !== viewerInstitution.id) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'Unauthorized institution access.'
      };
    }

    const trade = this.trades.find(t => t.tradeReference === tradeReference);
    if (!trade) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: 'Trade reference not found.'
      };
    }

    if (
      trade.buyerInstitutionId !== viewerInstitution.id &&
      trade.sellerInstitutionId !== viewerInstitution.id
    ) {
      return {
        ok: false,
        code: 'ACCESS_DENIED',
        message: `Access denied: ${viewerInstitution.legalName} is not a party to trade ${tradeReference}.`
      };
    }

    return {
      ok: true,
      code: 'OK',
      message: 'Trade detail authorized.',
      data: this.projectTradeForInstitution(trade, viewerInstitution.id)
    };
  }

  private projectTradeForInstitution(
    trade: InstitutionalTradeRecord,
    viewerInstitutionId: InstitutionId
  ): InstitutionTradeViewDTO {
    const isBuyer = trade.buyerInstitutionId === viewerInstitutionId;
    return {
      tradeReference: trade.tradeReference,
      quoteId: trade.quoteId,
      instrument: trade.instrument,
      instrumentName: trade.instrumentName,
      category: trade.category,
      direction: isBuyer ? 'BUY' : 'SELL',
      counterpartyInstitutionId: isBuyer
        ? trade.sellerInstitutionId
        : trade.buyerInstitutionId,
      counterpartyInstitutionName: isBuyer
        ? trade.sellerInstitutionName
        : trade.buyerInstitutionName,
      quantity: trade.quantity,
      quantityCurrency: trade.quantityCurrency,
      executedRate: trade.executedRate,
      quoteConvention: trade.quoteConvention,
      fxPair: trade.fxPair,
      rateQuotation: trade.rateQuotation,
      executedAt: trade.executedAt,
      executedDate: trade.executedDate,
      settlementStatus: trade.settlementStatus,
      settlementConfirmedAt: trade.settlementConfirmedAt,
      settlementChannel: trade.settlementChannel,
      settlementReference: trade.settlementReference,
      settledBy: trade.settledBy
    };
  }

  /**
   * Payment / Operations Settlement Confirmation.
   * Transitions a trade from 'Pending settlement' to 'Settled' and persists to DB.
   */
  public confirmTradeSettlement(
    tradeReference: string,
    actorInstitution: Institution,
    actorPersona: Persona,
    settlementChannel: string,
    settlementReference: string
  ): EngineResult<InstitutionalTradeRecord> {
    if (!actorInstitution.verified || actorPersona.institutionId !== actorInstitution.id) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: 'Unauthorized institution access.'
      };
    }

    const canSettle =
      actorPersona.roleType === 'OPERATIONS' ||
      actorPersona.roleType === 'SUPERVISOR' ||
      actorPersona.roleType === 'AUTHORIZER' ||
      actorPersona.canApproveTrades;

    if (!canSettle) {
      return {
        ok: false,
        code: 'UNAUTHORIZED',
        message: `Role "${actorPersona.title}" is not authorised to process settlement.`
      };
    }

    const idx = this.trades.findIndex(t => t.tradeReference === tradeReference);
    if (idx === -1) {
      return {
        ok: false,
        code: 'NOT_FOUND',
        message: `Trade ${tradeReference} not found.`
      };
    }

    const trade = this.trades[idx];
    if (
      trade.buyerInstitutionId !== actorInstitution.id &&
      trade.sellerInstitutionId !== actorInstitution.id
    ) {
      return {
        ok: false,
        code: 'ACCESS_DENIED',
        message: `Access denied: ${actorInstitution.legalName} is not a party to ${tradeReference}.`
      };
    }

    if (trade.settlementStatus === 'Settled') {
      return {
        ok: false,
        code: 'VALIDATION_ERROR',
        message: `Trade ${tradeReference} is already settled (Ref: ${trade.settlementReference || 'N/A'}).`
      };
    }

    const now = this.nowWat();
    const updated: InstitutionalTradeRecord = {
      ...trade,
      settlementStatus: 'Settled',
      settlementConfirmedAt: now,
      settlementChannel: settlementChannel || 'CBN RTGS',
      settlementReference:
        settlementReference.trim() ||
        `SET-${Date.now().toString().slice(-6)}`,
      settledBy: `${actorPersona.name} (${actorInstitution.code})`
    };

    this.trades[idx] = updated;
    this.onPersist?.(this.quotes, this.trades);

    return {
      ok: true,
      code: 'OK',
      message: `Settlement processed for ${tradeReference} via ${updated.settlementChannel} (Ref: ${updated.settlementReference}).`,
      data: updated
    };
  }

  /**
   * Reliable idempotent private message builder for both counterparties.
   * Ensures retries never emit duplicate messages to the same institution.
   */
  public buildTradeNotificationMessages(
    trade: InstitutionalTradeRecord,
    existingMessages: FormalMessage[]
  ): FormalMessage[] {
    const messagesToCreate: FormalMessage[] = [];
    const parties: Array<{
      instId: InstitutionId;
      instName: string;
      personaId: Persona['id'];
      counterpartyName: string;
      direction: 'BUY' | 'SELL';
    }> = [
      {
        instId: trade.buyerInstitutionId,
        instName: trade.buyerInstitutionName,
        personaId: trade.buyerPersonaId,
        counterpartyName: trade.sellerInstitutionName,
        direction: 'BUY'
      },
      {
        instId: trade.sellerInstitutionId,
        instName: trade.sellerInstitutionName,
        personaId: trade.sellerPersonaId,
        counterpartyName: trade.buyerInstitutionName,
        direction: 'SELL'
      }
    ];

    for (const p of parties) {
      const idempKey = `TRADE_EXEC_NOTIFY:${trade.tradeReference}:${p.instId}`;
      const alreadySent =
        this.dispatchedMessageKeys.has(idempKey) ||
        existingMessages.some(m => m.idempotencyKey === idempKey);

      if (alreadySent) continue;
      this.dispatchedMessageKeys.add(idempKey);

      messagesToCreate.push({
        id: `MSC-MSG-${Math.floor(10000 + Math.random() * 90000)}`,
        idempotencyKey: idempKey,
        linkedTradeId: trade.tradeReference,
        subject: `Trade Execution Confirmation: ${trade.tradeReference} (${p.direction} ${trade.instrument})`,
        senderPersonaId: p.personaId,
        senderName: 'NSMessages Trade Execution Engine',
        senderInstitutionId: p.instId,
        senderInstitutionName: 'NSMessages Central Matching',
        senderTeam: 'Treasury Execution & Clearing',
        recipientInstitutionId: p.instId,
        recipientInstitutionName: p.instName,
        recipientTeam: 'Treasury / Operations',
        recipientPersonaId: p.personaId,
        body: `Trade Reference: ${trade.tradeReference}\nDirection: ${p.direction}\nInstrument: ${trade.instrument}\nCounterparty: ${p.counterpartyName}\nQuantity: ${trade.quantityCurrency} ${trade.quantity.toLocaleString()}\nExecuted Rate: ${trade.executedRate} (${trade.quoteConvention})\nExecution Time: ${trade.executedAt}\nSettlement Status: ${trade.settlementStatus}\n\nOpen the Authorised Trade Detail view in Institution Blotter for full ticket records.`,
        priority: 'HIGH_PRIORITY',
        classification: 'COMMERCIAL',
        responseRequired: false,
        createdAt: trade.executedAt,
        status: 'DELIVERED',
        targetInbox: 'INSTITUTION',
        attachments: [],
        replies: []
      });
    }

    return messagesToCreate;
  }

  public getAllInternalQuotes(): InternalFirmQuote[] {
    return [...this.quotes];
  }

  public getAllInternalTrades(): InstitutionalTradeRecord[] {
    return [...this.trades];
  }
}
