import { InstitutionId, PersonaId } from './institution';

/**
 * NIGERIAN SOVEREIGN MESSAGE STANDARD (NSMS)
 * The sovereign, indigenous financial messaging architecture for the Nigerian Financial System.
 * Developed for Central Bank of Nigeria (CBN), NIBSS, Commercial Banks, OFIs, and Government MDAs.
 */

export type NSMMessageType =
  | 'NSM-100' // Nigerian Sovereign Customer Credit Transfer (Retail & Commercial Funds Movement)
  | 'NSM-202' // Nigerian Sovereign Interbank Liquidity & Gross Settlement (CBN RTGS)
  | 'NSM-300' // Nigerian Federal Treasury Single Account & MDA Mandate Message (FGN Collections/Disbursements)
  | 'NSM-400' // Nigerian Autonomous Foreign Exchange Settlement (NAFEM / FX Spot / Form A/M)
  | 'NSM-500' // Nigerian Interbank Dispute, Exception & Claim Reconciliation Message
  | 'NSM-600' // Nigerian Sovereign Fixed Income & Debt Settlement (FGN Bonds / Treasury Bills)
  | 'NSM-700' // Central Bank Regulatory Statutory Return & Prudential Filing Message
  | 'NSM-900'; // Central Bank Sovereign Policy Circular & Regulatory Directive Broadcast

export type NSMSecurityClassification =
  | 'SOVEREIGN_RESTRICTED'
  | 'INTERBANK_CONFIDENTIAL'
  | 'REGULATORY_OFFICIAL'
  | 'PUBLIC_DIRECTIVE';

export type NSMChannel =
  | '01-BRANCH_CORE'
  | '02-INTERBANK_PORTAL'
  | '03-NIBSS_INSTANT_SWITCH'
  | '04-CBN_RTGS_GATEWAY'
  | '05-DIRECT_FINTECH_API';

export type NSMLevyCategory =
  | 'EMTL_PAID_50_NGN' // Electronic Money Transfer Levy (₦50)
  | 'EXEMPT_GOVERNMENT'
  | 'EXEMPT_UNDER_10K'
  | 'CORPORATE_STAMP_DUTY';

/**
 * Block 1: Sovereign Basic Header
 */
export interface NSMBlock1BasicHeader {
  schemeIdentifier: 'NG-NSMS-v2.4';
  serviceType: 'SOVEREIGN_INTERBANK';
  originatorCbnCode: string; // e.g. '011'
  originatorSortCode: string; // e.g. '011151003'
  originatorInstitutionName: string;
  clearingGatewayNode: 'LAGOS_PRIMARY_GW' | 'ABUJA_DISASTER_RECOVERY';
  securityClassification: NSMSecurityClassification;
  creationTimestamp: string;
}

/**
 * Block 2: Sovereign Application & Routing Envelope
 */
export interface NSMBlock2ClearingEnvelope {
  messageType: NSMMessageType;
  messageTypeName: string;
  destinationCbnCode: string; // e.g. '058'
  destinationSortCode: string; // e.g. '058152014'
  destinationInstitutionName: string;
  nibssSessionId: string; // 30-digit NIBSS session ID
  transactionReference: string; // e.g. NSM-100-20260913-88912A
  settlementPriority: 'INSTANT_REALTIME' | 'RTGS_HIGH_VALUE' | 'CLEARING_CYCLE_BATCH';
  settlementSession: string; // e.g. 'NIP-RT-01' or 'CBN-RTGS-S2'
  statutoryLevy: NSMLevyCategory;
}

/**
 * Block 3: Sovereign National Identity & Dual-Control Block
 */
export interface NSMBlock3IdentityBlock {
  // Originating Debtor Identity Anchor
  originatorName: string;
  originatorNuban: string; // 10 digits
  originatorBvn: string; // 11 digits
  originatorKycTier: 'TIER_1' | 'TIER_2' | 'TIER_3_VERIFIED';
  originatorNin?: string; // Optional 11 digits National Identity Number
  originatorTaxId?: string; // FIRS/JTB Tax Identification Number

  // Beneficiary Creditor Identity Anchor
  beneficiaryName: string;
  beneficiaryNuban: string; // 10 digits
  beneficiaryBvn: string; // 11 digits
  beneficiaryKycTier: 'TIER_1' | 'TIER_2' | 'TIER_3_VERIFIED';

  // Institutional Dual-Control & Maker-Checker Signature
  makerOfficerName: string;
  makerOfficerPersonaId: PersonaId;
  checkerSupervisorName?: string;
  checkerSupervisorPersonaId?: PersonaId;
  dualControlStatus: 'MAKER_INITIATED' | 'CHECKER_AUTHORIZED' | 'INSTITUTION_SEALED';
}

/**
 * Block 4: Sovereign Financial & Remittance Payload
 */
export interface NSMBlock4FinancialPayload {
  currency: 'NGN' | 'USD';
  amount: number;
  amountInNairaWords: string; // e.g. "Fifteen Million Naira Only"
  remittanceNarration: string; // Compulsory economic purpose
  centralBankEconomicSectorCode: string; // e.g. "SEC-102: Manufacturing & Industrial Supply"
  channel: NSMChannel;
  chargeBearer: 'SHA' | 'OUR' | 'BEN';
  clearingFeeNgn: number; // e.g. 10.75
  stampDutyNgn: number; // e.g. 50.00
  effectiveSettlementDate: string;
}

/**
 * Block 5: Sovereign Cryptographic Trailer & Non-Repudiation Mesh
 */
export interface NSMBlock5SovereignTrailer {
  cbnRegulatoryPkiSeal: string; // PKI signature
  sha256ChainedHash: string; // Chained ledger hash
  macSeal: string; // Message authentication code
  auditLedgerBlockNumber: number;
}

/**
 * The Complete Nigerian Sovereign Message (NSM) Structure
 */
export interface NigerianSovereignMessage {
  id: string; // e.g. NSM-100-20260913-A882B
  standard: 'NIGERIAN_SOVEREIGN_MESSAGE_STANDARD';
  version: '2.4';
  direction: 'IN' | 'OUT';
  status: 'PENDING_SUPERVISOR' | 'AUTHORIZED' | 'DELIVERED_TO_SWITCH' | 'ACKNOWLEDGED' | 'REJECTED';
  date: string;
  
  // 5-Block Sovereign Architecture
  block1Header: NSMBlock1BasicHeader;
  block2Envelope: NSMBlock2ClearingEnvelope;
  block3Identity: NSMBlock3IdentityBlock;
  block4Payload: NSMBlock4FinancialPayload;
  block5Trailer: NSMBlock5SovereignTrailer;
}
