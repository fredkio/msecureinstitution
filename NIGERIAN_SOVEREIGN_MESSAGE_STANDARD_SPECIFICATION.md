# Nigerian Sovereign Message Standard (NSMS)
## Official Architecture & Format Specification (v2.4)
**Authority**: Central Bank of Nigeria (CBN) / Sovereign Interbank Payment Infrastructure  
**Specification Code**: `NG-NSMS-v2.4`  
**Security Level**: Financial National Critical Infrastructure (FNCI)  

---

## 1. Vision & Purpose: Why Nigerian-Owned Messaging?

Historically, interbank and high-value payments across the Nigerian financial ecosystem relied on international networks (e.g., SWIFT) or fragmented messaging formats. This introduced significant foreign-currency operational overhead, dependency on external routing switches, and misalignment with domestic regulatory instruments such as **NUBAN (Nigerian Uniform Bank Account Number)**, **BVN (Bank Verification Number)**, **EMTL (Electronic Money Transfer Levy)**, and the **Treasury Single Account (TSA)**.

The **Nigerian Sovereign Message Standard (NSMS)** defines a fully indigenous, cryptographically sealed, 5-block financial messaging architecture designed to execute on sovereign servers within Nigeria.

---

## 2. The 5-Block Sovereign Architecture

Every Nigerian Sovereign Message is organized into **five immutable structural blocks**:

```
+-------------------------------------------------------------------------------+
| BLOCK 1: SOVEREIGN BASIC HEADER                                                |
| Scheme Identifier (NG-NSMS-v2.4) | Originating Bank CBN Code | Gateway Node   |
+-------------------------------------------------------------------------------+
| BLOCK 2: CLEARING & APPLICATION ENVELOPE                                      |
| Message Type (NSM-100...900) | Destination Sort Code | NIBSS 30-Digit Session |
+-------------------------------------------------------------------------------+
| BLOCK 3: NATIONAL IDENTITY & DUAL-CONTROL ANCHOR                              |
| Debtor: NUBAN + BVN + KYC Tier 3 | Creditor: NUBAN + BVN | Maker/Checker Sign  |
+-------------------------------------------------------------------------------+
| BLOCK 4: FINANCIAL & REMITTANCE PAYLOAD                                       |
| Currency (NGN) | Amount in Figures & Words | CBN Economic Purpose | EMTL Levy |
+-------------------------------------------------------------------------------+
| BLOCK 5: SOVEREIGN CRYPTOGRAPHIC NON-REPUDIATION TRAILER                       |
| Central Bank PKI Seal | SHA-256 Chained Hash | MAC Integrity Seal             |
+-------------------------------------------------------------------------------+
```

---

## 3. The NSMS Message Catalog (NSM-100 to NSM-900)

| Message Code | Standard Title | Description & Regulatory Scope | Clearing Route |
| :--- | :--- | :--- | :--- |
| **`NSM-100`** | **Customer Credit Transfer** | Retail and corporate NUBAN-to-NUBAN customer funds movement. | NIBSS Instant Payment (NIP) |
| **`NSM-202`** | **Interbank Gross Settlement** | Financial institution liquidity, call placements, and overnight repos. | Central Bank RTGS |
| **`NSM-300`** | **Federal TSA Mandate** | Government MDA revenue collections, TSA remittances & sub-treasury debits. | CBN / Remita TSA Mesh |
| **`NSM-400`** | **NAFEM FX Settlement** | Nigerian Autonomous Foreign Exchange Market spot and Form A/M trade finance. | NAFEM Interbank FX |
| **`NSM-500`** | **Dispute & Claim Resolution**| Electronic claim trace, clearing difference reconciliation, and POS chargebacks. | NIBSS Dispute Engine |
| **`NSM-600`** | **Sovereign Debt & Fixed Income** | FGN Benchmark Bonds, Nigerian Treasury Bills (NTB), and DMO debt settlement. | CBN DMO / CSCS |
| **`NSM-700`** | **Statutory Regulatory Return** | Mandatory daily/monthly prudential filings, CRR, and liquidity reports. | CBN Banking Supervision |
| **`NSM-900`** | **CBN Policy Directive** | Sovereign circular broadcasting requiring mandatory C-Suite acknowledgment. | CBN Executive Secretariat |

---

## 4. Technical Format Specifications

### 4.1 Format 1: NSMS Native Sovereign Wire (Tag-Delimited)
Designed for high-throughput, low-latency execution across domestic bank host systems and switch gateways:

```text
{1:NSMS-2.4:CBN011:011151003:MERIDIAN BANK PLC:LAGOS_PRIMARY_GW:INTERBANK_CONFIDENTIAL}
{2:NSM-100:CBN058:058152014:SUMMIT BANK PLC:999011260913190500000192837465:TXN-0192837465:INSTANT_REALTIME:EMTL_PAID_50_NGN}
{3:ORIG/NUBAN:1092837465/BVN:22193847561/KYC:TIER_3_VERIFIED/DANGOTE CEMENT PLC
   BENE/NUBAN:0129384756/BVN:22847593021/KYC:TIER_3_VERIFIED/JULIUS BERGER NIGERIA PLC
   MAKER:TUNDE ADEBAYO/CHECKER:ADA OKAFOR:DUAL_CONTROL_STATUS:CHECKER_AUTHORIZED}
{4:CCY:NGN
   AMT:25000000.00
   WORDS:TWENTY-FIVE MILLION NAIRA ONLY
   PURPOSE:INTERBANK CAPITAL PROJECTS MILESTONE PAYMENT REF 9042
   SECTOR:SEC-108: COMMERCIAL & INSTITUTIONAL INFRASTRUCTURE
   CHANNEL:02-INTERBANK_PORTAL
   CHRG:SHA/FEE:10.75/EMTL_STAMP:50.00
   VALUE_DATE:2026-09-13}
{5:CBN_PKI_SEAL:SIG-CBN-NG-88219A-901824
   SHA256_HASH:8f9b2a149c0048e88219a3c72b890a41d
   MAC_INTEGRITY:MAC-93F14BC821
   AUDIT_LEDGER_BLOCK:#1048}
```

### 4.2 Format 2: NSMS Sovereign XML (`<NigerianSovereignMessage>`)
For structured enterprise core banking and straight-through processing (STP):

```xml
<?xml version="1.0" encoding="UTF-8"?>
<NigerianSovereignMessage xmlns="urn:cbn:gov:ng:nsms:v2.4">
  <SovereignHeader>
    <SchemeIdentifier>NG-NSMS-v2.4</SchemeIdentifier>
    <ServiceType>SOVEREIGN_INTERBANK</ServiceType>
    <OriginatingInstitution>
      <CbnCode>011</CbnCode>
      <SortCode>011151003</SortCode>
      <InstitutionName>Meridian Bank Plc</InstitutionName>
    </OriginatingInstitution>
    <ClearingGatewayNode>LAGOS_PRIMARY_GW</ClearingGatewayNode>
    <SecurityClassification>INTERBANK_CONFIDENTIAL</SecurityClassification>
    <CreationTimestamp>2026-09-13T19:15:00+01:00</CreationTimestamp>
  </SovereignHeader>

  <ClearingEnvelope>
    <MessageType code="NSM-100">Customer Credit Transfer</MessageType>
    <DestinationInstitution>
      <CbnCode>058</CbnCode>
      <SortCode>058152014</SortCode>
      <InstitutionName>Summit Bank Plc</InstitutionName>
    </DestinationInstitution>
    <NibssSessionId>999011260913190500000192837465</NibssSessionId>
    <TransactionReference>TXN-0192837465</TransactionReference>
    <SettlementPriority>INSTANT_REALTIME</SettlementPriority>
    <SettlementSession>NIP-REALTIME-01</SettlementSession>
    <StatutoryLevy category="EMTL_PAID_50_NGN">Electronic Money Transfer Levy (₦50.00)</StatutoryLevy>
  </ClearingEnvelope>

  <NationalIdentityBlock>
    <DebtorOriginator>
      <Name>Dangote Cement Plc</Name>
      <NubanAccountNumber>1092837465</NubanAccountNumber>
      <BankVerificationNumber>22193847561</BankVerificationNumber>
      <KycTier>TIER_3_VERIFIED</KycTier>
      <TaxIdentificationNumber>TIN-90812948-0001</TaxIdentificationNumber>
    </DebtorOriginator>
    <CreditorBeneficiary>
      <Name>Julius Berger Nigeria Plc</Name>
      <NubanAccountNumber>0129384756</NubanAccountNumber>
      <BankVerificationNumber>22847593021</BankVerificationNumber>
      <KycTier>TIER_3_VERIFIED</KycTier>
    </CreditorBeneficiary>
    <DualControlVerification status="CHECKER_AUTHORIZED">
      <MakerOfficer>Tunde Adebayo</MakerOfficer>
      <CheckerSupervisor>Ada Okafor</CheckerSupervisor>
    </DualControlVerification>
  </NationalIdentityBlock>

  <FinancialPayload>
    <SettlementAmount currency="NGN">25000000.00</SettlementAmount>
    <AmountInNairaWords>Twenty-Five Million Naira Only</AmountInNairaWords>
    <RemittanceNarration>Interbank Capital Projects Milestone Payment Ref 9042</RemittanceNarration>
    <CentralBankEconomicSector>SEC-108: Commercial &amp; Institutional Infrastructure</CentralBankEconomicSector>
    <OriginatingChannel>02-INTERBANK_PORTAL</OriginatingChannel>
    <StatutoryFees>
      <ChargeBearer>SHA</ChargeBearer>
      <InterbankClearingFee currency="NGN">10.75</InterbankClearingFee>
      <EmtlStampDuty currency="NGN">50.00</EmtlStampDuty>
    </StatutoryFees>
    <ValueSettlementDate>2026-09-13</ValueSettlementDate>
  </FinancialPayload>

  <SovereignCryptographicTrailer>
    <CbnRegulatoryPkiSeal>SIG-CBN-NG-88219A-901824</CbnRegulatoryPkiSeal>
    <Sha256ChainedHash>8f9b2a149c0048e88219a3c72b890a41d</Sha256ChainedHash>
    <MessageAuthenticationCode>MAC-93F14BC821</MessageAuthenticationCode>
    <AuditLedgerBlockNumber>1048</AuditLedgerBlockNumber>
  </SovereignCryptographicTrailer>
</NigerianSovereignMessage>
```

---

## 5. Implementation in NSMessages Platform

1. **Native Creation Modal**: Users can select `+ Create Nigerian Sovereign Message` from the Message Exchange header to compose any message in the `NSM-100` to `NSM-900` series.
2. **Real-Time 5-Block Viewer**: Form inputs immediately populate the 5 sovereign blocks, wire string, and XML document.
3. **Regulatory Verification Checklist**: Automated checks verify NUBAN algorithm validity, BVN KYC Tier 3 link, EMTL levy compliance, and SHA-256 chained hash integrity.
4. **Export & Print**: Full support for printing the Official Nigerian Sovereign Financial Mandate slip or downloading the raw XML payload.
