import {
  NigerianSovereignMessage,
  NSMMessageType,
  NSMChannel,
  NSMSecurityClassification,
  NSMLevyCategory
} from '../types/nigerianSovereignMessage';
import { amountToNairaWords, generateNibssSessionId } from './domesticMessageFormatter';

export const NSM_MESSAGE_CATALOG: Record<
  NSMMessageType,
  { code: NSMMessageType; title: string; subtitle: string; route: string; defaultLevy: NSMLevyCategory }
> = {
  'NSM-100': {
    code: 'NSM-100',
    title: 'Customer Credit Transfer',
    subtitle: 'Domestic Retail & Commercial NUBAN-to-NUBAN Direct Credit',
    route: 'NIBSS Instant Payment (NIP Switch)',
    defaultLevy: 'EMTL_PAID_50_NGN'
  },
  'NSM-202': {
    code: 'NSM-202',
    title: 'Interbank Gross Liquidity Settlement',
    subtitle: 'High-Value Financial Institution Funds Settlement (CBN RTGS)',
    route: 'CBN Real-Time Gross Settlement (RTGS)',
    defaultLevy: 'EXEMPT_GOVERNMENT'
  },
  'NSM-300': {
    code: 'NSM-300',
    title: 'Treasury Single Account (TSA) Mandate',
    subtitle: 'Federal MDA Revenue Collection & Direct Treasury Disbursement',
    route: 'CBN / Remita TSA Gateway',
    defaultLevy: 'EXEMPT_GOVERNMENT'
  },
  'NSM-400': {
    code: 'NSM-400',
    title: 'NAFEM Foreign Exchange Settlement',
    subtitle: 'Interbank FX Spot, Form A / Form M Import Trade Allocation',
    route: 'NAFEM Autonomous FX Mesh',
    defaultLevy: 'CORPORATE_STAMP_DUTY'
  },
  'NSM-500': {
    code: 'NSM-500',
    title: 'Interbank Dispute & Clearing Claim',
    subtitle: 'Automated POS / ATM Difference Trace & Chargeback Settlement',
    route: 'NIBSS Dispute Resolution Engine',
    defaultLevy: 'EXEMPT_GOVERNMENT'
  },
  'NSM-600': {
    code: 'NSM-600',
    title: 'Sovereign Debt & Fixed Income Settlement',
    subtitle: 'FGN Bonds, Nigerian Treasury Bills (NTB) & OBB Repos',
    route: 'CBN DMO / CSCS Settlement Mesh',
    defaultLevy: 'EXEMPT_GOVERNMENT'
  },
  'NSM-700': {
    code: 'NSM-700',
    title: 'Central Bank Statutory Return Filing',
    subtitle: 'Daily CRR, Liquidity Ratio & Large Exposure Prudential Filing',
    route: 'CBN Banking Supervision Directorate',
    defaultLevy: 'EXEMPT_GOVERNMENT'
  },
  'NSM-900': {
    code: 'NSM-900',
    title: 'CBN Sovereign Policy Directive',
    subtitle: 'Regulator Circular Broadcasting with Cryptographic Acknowledgment',
    route: 'CBN Executive Secretariat Mesh',
    defaultLevy: 'EXEMPT_GOVERNMENT'
  }
};

/**
 * Creates a fully initialized Nigerian Sovereign Message
 */
export function createNigerianSovereignMessage(params: {
  messageType: NSMMessageType;
  originatorCbnCode: string;
  originatorSortCode: string;
  originatorName: string;
  destinationCbnCode: string;
  destinationSortCode: string;
  destinationName: string;
  amount: number;
  currency?: 'NGN' | 'USD';
  originatorNuban: string;
  originatorBvn: string;
  beneficiaryName: string;
  beneficiaryNuban: string;
  beneficiaryBvn: string;
  narration: string;
  makerName: string;
  channel?: NSMChannel;
  securityClassification?: NSMSecurityClassification;
}): NigerianSovereignMessage {
  const ccy = params.currency || 'NGN';
  const nowIso = new Date().toISOString();
  const dateStr = nowIso.split('T')[0];
  const catalogEntry = NSM_MESSAGE_CATALOG[params.messageType];
  const sessionId = generateNibssSessionId(params.originatorCbnCode);
  const serialId = Math.random().toString(36).substring(2, 8).toUpperCase();
  const msgId = `${params.messageType}-${dateStr.replace(/-/g, '')}-${serialId}`;

  return {
    id: msgId,
    standard: 'NIGERIAN_SOVEREIGN_MESSAGE_STANDARD',
    version: '2.4',
    direction: 'OUT',
    status: 'AUTHORIZED',
    date: dateStr,
    block1Header: {
      schemeIdentifier: 'NG-NSMS-v2.4',
      serviceType: 'SOVEREIGN_INTERBANK',
      originatorCbnCode: params.originatorCbnCode,
      originatorSortCode: params.originatorSortCode,
      originatorInstitutionName: params.originatorName,
      clearingGatewayNode: 'LAGOS_PRIMARY_GW',
      securityClassification: params.securityClassification || 'INTERBANK_CONFIDENTIAL',
      creationTimestamp: nowIso
    },
    block2Envelope: {
      messageType: params.messageType,
      messageTypeName: catalogEntry.title,
      destinationCbnCode: params.destinationCbnCode,
      destinationSortCode: params.destinationSortCode,
      destinationInstitutionName: params.destinationName,
      nibssSessionId: sessionId,
      transactionReference: `TXN-${sessionId.slice(-12)}`,
      settlementPriority:
        params.messageType === 'NSM-202'
          ? 'RTGS_HIGH_VALUE'
          : params.messageType === 'NSM-300'
          ? 'CLEARING_CYCLE_BATCH'
          : 'INSTANT_REALTIME',
      settlementSession:
        params.messageType === 'NSM-202' ? 'CBN-RTGS-GROSS-02' : 'NIP-REALTIME-01',
      statutoryLevy: catalogEntry.defaultLevy
    },
    block3Identity: {
      originatorName: params.originatorName,
      originatorNuban: params.originatorNuban,
      originatorBvn: params.originatorBvn,
      originatorKycTier: 'TIER_3_VERIFIED',
      originatorTaxId: 'TIN-90812948-0001',
      beneficiaryName: params.beneficiaryName,
      beneficiaryNuban: params.beneficiaryNuban,
      beneficiaryBvn: params.beneficiaryBvn,
      beneficiaryKycTier: 'TIER_3_VERIFIED',
      makerOfficerName: params.makerName,
      makerOfficerPersonaId: 'tunde_adebayo',
      checkerSupervisorName: 'Ada Okafor',
      checkerSupervisorPersonaId: 'ada_okafor',
      dualControlStatus: 'CHECKER_AUTHORIZED'
    },
    block4Payload: {
      currency: ccy,
      amount: params.amount,
      amountInNairaWords: amountToNairaWords(params.amount),
      remittanceNarration: params.narration,
      centralBankEconomicSectorCode: 'SEC-108: Commercial & Institutional Infrastructure',
      channel: params.channel || '02-INTERBANK_PORTAL',
      chargeBearer: 'SHA',
      clearingFeeNgn: 10.75,
      stampDutyNgn: 50.00,
      effectiveSettlementDate: dateStr
    },
    block5Trailer: {
      cbnRegulatoryPkiSeal: `SIG-CBN-NG-${serialId}-${Date.now().toString().slice(-6)}`,
      sha256ChainedHash: `8f9b2a149c0048e${serialId.toLowerCase()}3c72b890a41d`,
      macSeal: `MAC-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
      auditLedgerBlockNumber: 1048
    }
  };
}

/**
 * Format 1: Native Nigerian Sovereign Wire Format (Block Structure)
 */
export function formatNsmsNativeWire(msg: NigerianSovereignMessage): string {
  const b1 = msg.block1Header;
  const b2 = msg.block2Envelope;
  const b3 = msg.block3Identity;
  const b4 = msg.block4Payload;
  const b5 = msg.block5Trailer;

  return `{1:NSMS-2.4:CBN${b1.originatorCbnCode}:${b1.originatorSortCode}:${b1.originatorInstitutionName.toUpperCase()}:${b1.clearingGatewayNode}:${b1.securityClassification}}
{2:${b2.messageType}:CBN${b2.destinationCbnCode}:${b2.destinationSortCode}:${b2.destinationInstitutionName.toUpperCase()}:${b2.nibssSessionId}:${b2.transactionReference}:${b2.settlementPriority}:${b2.statutoryLevy}}
{3:ORIG/NUBAN:${b3.originatorNuban}/BVN:${b3.originatorBvn}/KYC:${b3.originatorKycTier}/${b3.originatorName.toUpperCase()}
   BENE/NUBAN:${b3.beneficiaryNuban}/BVN:${b3.beneficiaryBvn}/KYC:${b3.beneficiaryKycTier}/${b3.beneficiaryName.toUpperCase()}
   MAKER:${b3.makerOfficerName.toUpperCase()}/CHECKER:${(b3.checkerSupervisorName || 'SUPERVISOR').toUpperCase()}:DUAL_CONTROL_STATUS:${b3.dualControlStatus}}
{4:CCY:${b4.currency}
   AMT:${b4.amount.toFixed(2)}
   WORDS:${b4.amountInNairaWords.toUpperCase()}
   PURPOSE:${b4.remittanceNarration.toUpperCase()}
   SECTOR:${b4.centralBankEconomicSectorCode}
   CHANNEL:${b4.channel}
   CHRG:${b4.chargeBearer}/FEE:${b4.clearingFeeNgn.toFixed(2)}/EMTL_STAMP:${b4.stampDutyNgn.toFixed(2)}
   VALUE_DATE:${b4.effectiveSettlementDate}}
{5:CBN_PKI_SEAL:${b5.cbnRegulatoryPkiSeal}
   SHA256_HASH:${b5.sha256ChainedHash}
   MAC_INTEGRITY:${b5.macSeal}
   AUDIT_LEDGER_BLOCK:#${b5.auditLedgerBlockNumber}}`;
}

/**
 * Format 2: Nigerian Sovereign XML Specification (NSMS-XML)
 */
export function formatNsmsXml(msg: NigerianSovereignMessage): string {
  const b1 = msg.block1Header;
  const b2 = msg.block2Envelope;
  const b3 = msg.block3Identity;
  const b4 = msg.block4Payload;
  const b5 = msg.block5Trailer;

  return `<?xml version="1.0" encoding="UTF-8"?>
<NigerianSovereignMessage xmlns="urn:cbn:gov:ng:nsms:v2.4"
                          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <!-- Sovereign Scheme: Nigerian Sovereign Message Standard (NSMS v2.4) -->
  <SovereignHeader>
    <SchemeIdentifier>${b1.schemeIdentifier}</SchemeIdentifier>
    <ServiceType>${b1.serviceType}</ServiceType>
    <OriginatingInstitution>
      <CbnCode>${b1.originatorCbnCode}</CbnCode>
      <SortCode>${b1.originatorSortCode}</SortCode>
      <InstitutionName>${b1.originatorInstitutionName}</InstitutionName>
    </OriginatingInstitution>
    <ClearingGatewayNode>${b1.clearingGatewayNode}</ClearingGatewayNode>
    <SecurityClassification>${b1.securityClassification}</SecurityClassification>
    <CreationTimestamp>${b1.creationTimestamp}</CreationTimestamp>
  </SovereignHeader>

  <ClearingEnvelope>
    <MessageType code="${b2.messageType}">${b2.messageTypeName}</MessageType>
    <DestinationInstitution>
      <CbnCode>${b2.destinationCbnCode}</CbnCode>
      <SortCode>${b2.destinationSortCode}</SortCode>
      <InstitutionName>${b2.destinationInstitutionName}</InstitutionName>
    </DestinationInstitution>
    <NibssSessionId>${b2.nibssSessionId}</NibssSessionId>
    <TransactionReference>${b2.transactionReference}</TransactionReference>
    <SettlementPriority>${b2.settlementPriority}</SettlementPriority>
    <SettlementSession>${b2.settlementSession}</SettlementSession>
    <StatutoryLevy category="${b2.statutoryLevy}">Electronic Money Transfer Levy (₦50.00)</StatutoryLevy>
  </ClearingEnvelope>

  <NationalIdentityBlock>
    <DebtorOriginator>
      <Name>${b3.originatorName}</Name>
      <NubanAccountNumber>${b3.originatorNuban}</NubanAccountNumber>
      <BankVerificationNumber>${b3.originatorBvn}</BankVerificationNumber>
      <KycTier>${b3.originatorKycTier}</KycTier>
      <TaxIdentificationNumber>${b3.originatorTaxId || 'N/A'}</TaxIdentificationNumber>
    </DebtorOriginator>
    <CreditorBeneficiary>
      <Name>${b3.beneficiaryName}</Name>
      <NubanAccountNumber>${b3.beneficiaryNuban}</NubanAccountNumber>
      <BankVerificationNumber>${b3.beneficiaryBvn}</BankVerificationNumber>
      <KycTier>${b3.beneficiaryKycTier}</KycTier>
    </CreditorBeneficiary>
    <DualControlVerification status="${b3.dualControlStatus}">
      <MakerOfficer>${b3.makerOfficerName}</MakerOfficer>
      <CheckerSupervisor>${b3.checkerSupervisorName || 'Ada Okafor'}</CheckerSupervisor>
    </DualControlVerification>
  </NationalIdentityBlock>

  <FinancialPayload>
    <SettlementAmount currency="${b4.currency}">${b4.amount.toFixed(2)}</SettlementAmount>
    <AmountInNairaWords>${b4.amountInNairaWords}</AmountInNairaWords>
    <RemittanceNarration>${b4.remittanceNarration}</RemittanceNarration>
    <CentralBankEconomicSector>${b4.centralBankEconomicSectorCode}</CentralBankEconomicSector>
    <OriginatingChannel>${b4.channel}</OriginatingChannel>
    <StatutoryFees>
      <ChargeBearer>${b4.chargeBearer}</ChargeBearer>
      <InterbankClearingFee currency="NGN">${b4.clearingFeeNgn.toFixed(2)}</InterbankClearingFee>
      <EmtlStampDuty currency="NGN">${b4.stampDutyNgn.toFixed(2)}</EmtlStampDuty>
    </StatutoryFees>
    <ValueSettlementDate>${b4.effectiveSettlementDate}</ValueSettlementDate>
  </FinancialPayload>

  <SovereignCryptographicTrailer>
    <CbnRegulatoryPkiSeal>${b5.cbnRegulatoryPkiSeal}</CbnRegulatoryPkiSeal>
    <Sha256ChainedHash>${b5.sha256ChainedHash}</Sha256ChainedHash>
    <MessageAuthenticationCode>${b5.macSeal}</MessageAuthenticationCode>
    <AuditLedgerBlockNumber>${b5.auditLedgerBlockNumber}</AuditLedgerBlockNumber>
  </SovereignCryptographicTrailer>
</NigerianSovereignMessage>`;
}

/**
 * Format 3: Nigerian Sovereign JSON API Payload
 */
export function formatNsmsJson(msg: NigerianSovereignMessage): string {
  return JSON.stringify(msg, null, 2);
}
