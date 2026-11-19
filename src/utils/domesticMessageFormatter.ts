import { ExchangeMessage, InstitutionId } from '../types/institution';

export interface DomesticBankRouting {
  code: string;
  cbnCode: string;
  sortCode: string;
  name: string;
}

export const DOMESTIC_BANK_ROUTINGS: Record<InstitutionId, DomesticBankRouting> = {
  CBN: {
    code: '000',
    cbnCode: '000',
    sortCode: '000001001',
    name: 'Central Bank of Nigeria (CBN RTGS / S4)'
  },
  MERIDIAN_BANK: {
    code: '011',
    cbnCode: '011',
    sortCode: '011151003',
    name: 'Meridian Bank Plc'
  },
  SUMMIT_BANK: {
    code: '058',
    cbnCode: '058',
    sortCode: '058152014',
    name: 'Summit Bank Plc'
  },
  HORIZON_MFB: {
    code: '090',
    cbnCode: '090',
    sortCode: '090267001',
    name: 'Horizon Microfinance Bank'
  },
  FRSA: {
    code: '001',
    cbnCode: '001',
    sortCode: '001000001',
    name: 'Federal Revenue Services Agency (TSA)'
  }
};

/**
 * Generates a 30-digit NIBSS Session ID conforming to the standard:
 * 999 (3 digits NIBSS prefix) + Bank CBN Code (3 digits) + Date (YYMMDD - 6 digits) + Time (HHMMSS - 6 digits) + Serial (12 digits)
 */
export function generateNibssSessionId(bankCode: string = '011'): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  const paddedBank = bankCode.padEnd(3, '0').slice(0, 3);
  const randomSerial = Array.from({ length: 12 }, () => Math.floor(Math.random() * 10)).join('');
  return `999${paddedBank}${yy}${mm}${dd}${hh}${min}${ss}${randomSerial}`;
}

/**
 * Validates a 10-digit NUBAN account number
 */
export function validateNuban(accountNo: string): { valid: boolean; reason?: string } {
  const clean = accountNo.trim();
  if (!/^\d{10}$/.test(clean)) {
    return { valid: false, reason: 'NUBAN must be exactly 10 numeric digits' };
  }
  return { valid: true };
}

/**
 * Validates an 11-digit Bank Verification Number (BVN)
 */
export function validateBvn(bvn: string): { valid: boolean; reason?: string } {
  const clean = bvn.trim();
  if (!/^\d{11}$/.test(clean)) {
    return { valid: false, reason: 'BVN must be exactly 11 numeric digits' };
  }
  return { valid: true };
}

/**
 * Converts a numerical amount into Naira wording
 */
export function amountToNairaWords(amount: number): string {
  if (!amount || isNaN(amount)) return 'Zero Naira Only';
  const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const thousands = ['', 'Thousand', 'Million', 'Billion', 'Trillion'];

  function convertGroup(n: number): string {
    let group = '';
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    if (hundred > 0) group += units[hundred] + ' Hundred ';
    if (rest >= 10 && rest < 20) {
      group += teens[rest - 10] + ' ';
    } else {
      const t = Math.floor(rest / 10);
      const u = rest % 10;
      if (t > 0) group += tens[t] + ' ';
      if (u > 0) group += units[u] + ' ';
    }
    return group.trim();
  }

  const integerPart = Math.floor(amount);
  const kobo = Math.round((amount - integerPart) * 100);

  if (integerPart === 0) {
    return kobo > 0 ? `${kobo} Kobo Only` : 'Zero Naira Only';
  }

  let temp = integerPart;
  let groupIdx = 0;
  let words = '';

  while (temp > 0) {
    const group = temp % 1000;
    if (group > 0) {
      const groupWords = convertGroup(group);
      words = `${groupWords} ${thousands[groupIdx]} ${words}`.trim();
    }
    temp = Math.floor(temp / 1000);
    groupIdx++;
  }

  words = `${words} Naira`;
  if (kobo > 0) {
    words += ` and ${kobo}/100 Kobo`;
  }
  return `${words} Only`;
}

/**
 * Formats a domestic payment message into ISO 20022 pacs.008.001.08 XML
 */
export function formatIso20022Pacs008Xml(msg: Partial<ExchangeMessage>): string {
  const sessionId = msg.nibssSessionId || generateNibssSessionId(msg.originatorBankCode || '011');
  const nowIso = new Date().toISOString();
  const dateStr = msg.date || nowIso.split('T')[0];
  const origBank = msg.originatorBankCode || '011';
  const destBank = msg.beneficiaryBankCode || '058';
  const amountStr = (msg.amount || 0).toFixed(2);
  const ccy = msg.currency || 'NGN';
  const origNuban = msg.originatorNuban || msg.sendingAccountNo || '1092837465';
  const origBvn = msg.originatorBvn || '22193847561';
  const destNuban = msg.beneficiaryNuban || msg.beneficiaryAccountNo || '0129384756';
  const destBvn = msg.beneficiaryBvn || '22847593021';
  const narration = msg.narration || 'Domestic Interbank Electronic Funds Transfer';
  const feeBearer = msg.feeBearer || 'SHA';

  return `<?xml version="1.0" encoding="UTF-8"?>
<Document xmlns="urn:iso:std:iso:20022:tech:xsd:pacs.008.001.08"
          xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
  <!-- NSMessages Sovereign Payment Infrastructure: Domestic Nigerian Profile -->
  <FIToFICstmrCdtTrf>
    <GrpHdr>
      <MsgId>${msg.id || 'DOM-NIP-20260913-A1B2C3D4'}</MsgId>
      <CreDtTm>${nowIso}</CreDtTm>
      <NbOfTxs>1</NbOfTxs>
      <SttlmInf>
        <SttlmMtd>CLRG</SttlmMtd>
        <ClrSys>
          <Prtry>NIBSS_INSTANT_PAYMENT</Prtry>
        </ClrSys>
      </SttlmInf>
      <InstgAgt>
        <FinInstnId>
          <ClrSysMmbId>
            <MmbId>${origBank}</MmbId>
          </ClrSysMmbId>
          <Nm>Meridian Bank Plc</Nm>
        </FinInstnId>
      </InstgAgt>
      <InstdAgt>
        <FinInstnId>
          <ClrSysMmbId>
            <MmbId>${destBank}</MmbId>
          </ClrSysMmbId>
          <Nm>${msg.counterpartyInstitutionName || 'Beneficiary Institution'}</Nm>
        </FinInstnId>
      </InstdAgt>
    </GrpHdr>

    <CdtTrfTxInf>
      <PmtId>
        <EndToEndId>${sessionId}</EndToEndId>
        <TxId>TXN-${sessionId.slice(-12)}</TxId>
      </PmtId>
      <PmtTpInf>
        <SvcLvl>
          <Cd>SDVA</Cd>
        </SvcLvl>
        <LclInstrm>
          <Prtry>${msg.type || 'DOM-NIP'}</Prtry>
        </LclInstrm>
        <CtgyPurp>
          <Cd>CASH</Cd>
        </CtgyPurp>
      </PmtTpInf>
      <IntrBkSttlmAmt Ccy="${ccy}">${amountStr}</IntrBkSttlmAmt>
      <IntrBkSttlmDt>${dateStr}</IntrBkSttlmDt>
      <ChrgBr>${feeBearer}</ChrgBr>

      <!-- Ordering Customer (Debtor) with NUBAN & BVN -->
      <Dbtr>
        <Nm>${msg.sendingCustomerName || 'Originating Customer'}</Nm>
        <Id>
          <PrvtId>
            <Othr>
              <Id>${origBvn}</Id>
              <SchmeNm>
                <Prtry>BVN</Prtry>
              </SchmeNm>
            </Othr>
          </PrvtId>
        </Id>
      </Dbtr>
      <DbtrAcct>
        <Id>
          <Othr>
            <Id>${origNuban}</Id>
            <SchmeNm>
              <Prtry>NUBAN</Prtry>
            </SchmeNm>
          </Othr>
        </Id>
        <Ccy>${ccy}</Ccy>
      </DbtrAcct>
      <DbtrAgt>
        <FinInstnId>
          <ClrSysMmbId>
            <MmbId>${origBank}</MmbId>
          </ClrSysMmbId>
          <Nm>Meridian Bank Plc</Nm>
        </FinInstnId>
      </DbtrAgt>

      <!-- Beneficiary Customer (Creditor) with NUBAN & BVN -->
      <CdtrAgt>
        <FinInstnId>
          <ClrSysMmbId>
            <MmbId>${destBank}</MmbId>
          </ClrSysMmbId>
          <Nm>${msg.counterpartyInstitutionName || 'Beneficiary Bank'}</Nm>
        </FinInstnId>
      </CdtrAgt>
      <Cdtr>
        <Nm>${msg.beneficiaryCustomerName || 'Beneficiary Customer'}</Nm>
        <Id>
          <PrvtId>
            <Othr>
              <Id>${destBvn}</Id>
              <SchmeNm>
                <Prtry>BVN</Prtry>
              </SchmeNm>
            </Othr>
          </PrvtId>
        </Id>
      </Cdtr>
      <CdtrAcct>
        <Id>
          <Othr>
            <Id>${destNuban}</Id>
            <SchmeNm>
              <Prtry>NUBAN</Prtry>
            </SchmeNm>
          </Othr>
        </Id>
        <Ccy>${ccy}</Ccy>
      </CdtrAcct>

      <!-- Remittance Information / Domestic Narration -->
      <RmtInf>
        <Ustrd>${narration}</Ustrd>
      </RmtInf>
    </CdtTrfTxInf>
  </FIToFICstmrCdtTrf>
</Document>`;
}

/**
 * Formats a domestic payment message into NIBSS Wire FIN text representation
 */
export function formatNibssWireFin(msg: Partial<ExchangeMessage>): string {
  const sessionId = msg.nibssSessionId || generateNibssSessionId(msg.originatorBankCode || '011');
  const now = new Date();
  const yymmdd = String(now.getFullYear()).slice(-2) + String(now.getMonth() + 1).padStart(2, '0') + String(now.getDate()).padStart(2, '0');
  const amountStr = (msg.amount || 0).toFixed(2).replace('.', ',');
  const ccy = msg.currency || 'NGN';
  const origNuban = msg.originatorNuban || msg.sendingAccountNo || '1092837465';
  const origBvn = msg.originatorBvn || '22193847561';
  const destNuban = msg.beneficiaryNuban || msg.beneficiaryAccountNo || '0129384756';
  const destBvn = msg.beneficiaryBvn || '22847593021';
  const origBank = msg.originatorBankCode || '011';
  const destBank = msg.beneficiaryBankCode || '058';
  const narration = (msg.narration || 'DOMESTIC INTERBANK FUNDS TRANSFER').toUpperCase();
  const channel = msg.channelCode || '2-INTERNET';
  const fee = msg.feeBearer || 'SHA';

  return `{1:F01NIBSSNGLAXXX0000000000}{2:I100CBNNGLAXXXXN}{3:{108:${sessionId}}}{4:
:20:${sessionId}
:23B:CRED
:26T:NIP
:32A:${yymmdd}${ccy}${amountStr}
:50K:/${origNuban}/BVN:${origBvn}
${(msg.sendingCustomerName || 'ORIGINATING CUSTOMER').toUpperCase()}
LAGOS, NIGERIA
:52A:${origBank}-MERIDIAN
:57A:${destBank}-${(msg.counterpartyInstitutionName || 'DESTINATION BANK').toUpperCase().slice(0, 12)}
:59:/${destNuban}/BVN:${destBvn}
${(msg.beneficiaryCustomerName || 'BENEFICIARY CUSTOMER').toUpperCase()}
:70:${narration}
:71A:${fee}
:77B:/CHANNEL:${channel}/STAMP_DUTY:PAID/SESSION:${msg.settlementSession || 'NIP-REALTIME-01'}
-}{5:{MAC:4D2E81A0}{CHK:93F14BC8}}`;
}

/**
 * Formats a domestic payment message into NIBSS REST API payload
 */
export function formatNibssJsonApi(msg: Partial<ExchangeMessage>): string {
  const sessionId = msg.nibssSessionId || generateNibssSessionId(msg.originatorBankCode || '011');
  return JSON.stringify(
    {
      Header: {
        SessionID: sessionId,
        TransactionType: msg.type || 'DOM-NIP',
        OriginatorBankCode: msg.originatorBankCode || '011',
        DestinationBankCode: msg.beneficiaryBankCode || '058',
        Timestamp: new Date().toISOString(),
        ChannelCode: msg.channelCode || '2'
      },
      PaymentDetails: {
        Currency: msg.currency || 'NGN',
        Amount: msg.amount || 0,
        AmountInWords: amountToNairaWords(msg.amount || 0),
        Narration: msg.narration || 'Domestic Transfer',
        FeeBearer: msg.feeBearer || 'SHA',
        StampDutyPaid: msg.stampDutyApplicable ?? true
      },
      Originator: {
        AccountNumber: msg.originatorNuban || msg.sendingAccountNo || '1092837465',
        AccountName: msg.sendingCustomerName || 'Originating Customer',
        BankVerificationNumber: msg.originatorBvn || '22193847561',
        KYCLevel: 'Tier 3 Verified'
      },
      Beneficiary: {
        AccountNumber: msg.beneficiaryNuban || msg.beneficiaryAccountNo || '0129384756',
        AccountName: msg.beneficiaryCustomerName || 'Beneficiary Customer',
        BankVerificationNumber: msg.beneficiaryBvn || '22847593021',
        BankCode: msg.beneficiaryBankCode || '058',
        InstitutionName: msg.counterpartyInstitutionName || 'Summit Bank Plc'
      }
    },
    null,
    2
  );
}
