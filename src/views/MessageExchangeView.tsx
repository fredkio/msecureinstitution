import React, { useState } from 'react';
import { useInstitution } from '../context/InstitutionContext';
import { ExchangeMessage, InstitutionId, DomesticMessageType } from '../types/institution';
import { INITIAL_INSTITUTIONS } from '../data/mockData';
import {
  DOMESTIC_BANK_ROUTINGS,
  generateNibssSessionId,
  validateNuban,
  validateBvn,
  amountToNairaWords,
  formatIso20022Pacs008Xml,
  formatNibssWireFin,
  formatNibssJsonApi
} from '../utils/domesticMessageFormatter';
import {
  NSM_MESSAGE_CATALOG,
  createNigerianSovereignMessage,
  formatNsmsNativeWire,
  formatNsmsXml,
  formatNsmsJson
} from '../utils/nigerianSovereignFormatter';
import { NigerianSovereignMessage, NSMMessageType } from '../types/nigerianSovereignMessage';
import {
  Send,
  Plus,
  Search,
  Eye,
  CheckCircle,
  XCircle,
  ThumbsUp,
  ArrowUpRight,
  ArrowDownLeft,
  X,
  CreditCard,
  Building2,
  Filter,
  Check,
  Ban,
  Copy,
  FileCode,
  FileText,
  Printer,
  Download,
  ShieldCheck,
  RefreshCw,
  Landmark,
  Sparkles,
  Layers,
  Shield,
  Key,
  Award
} from 'lucide-react';

export const MessageExchangeView: React.FC = () => {
  const {
    exchangeMessages,
    createExchangeMessage,
    authorizeExchangeMessage,
    acknowledgeExchangeMessage,
    rejectExchangeMessage,
    activePersona,
    activeInstitution
  } = useInstitution();

  const [searchTerm, setSearchTerm] = useState('');
  const [directionFilter, setDirectionFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [protocolFilter, setProtocolFilter] = useState<string>('ALL'); // ALL, SOVEREIGN_NSMS, DOMESTIC, CROSS_BORDER
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<ExchangeMessage | null>(null);
  const [inspectTab, setInspectTab] = useState<'DOCKET' | 'SOVEREIGN_BLOCKS' | 'NSMS_WIRE' | 'NSMS_XML' | 'ISO_XML' | 'AUDIT'>('DOCKET');
  const [copiedFormat, setCopiedFormat] = useState<string | null>(null);

  // New Message Composer Form States
  const [composerProtocol, setComposerProtocol] = useState<'SOVEREIGN_NSMS' | 'DOMESTIC' | 'CROSS_BORDER'>('SOVEREIGN_NSMS');
  const [composerPreviewTab, setComposerPreviewTab] = useState<'FORM' | 'BLOCKS' | 'WIRE' | 'XML' | 'JSON'>('FORM');
  const [counterpartyId, setCounterpartyId] = useState<InstitutionId>('SUMMIT_BANK');
  const [msgType, setMsgType] = useState<DomesticMessageType | 'SMCTC100' | 'SMCTC202' | 'SMCTC103'>('NSM-100');
  const [currency, setCurrency] = useState<'NGN' | 'USD'>('NGN');
  const [amount, setAmount] = useState('25000000.00');
  const [sendingCustName, setSendingCustName] = useState('Dangote Cement Plc');
  const [originatorNuban, setOriginatorNuban] = useState('1092837465');
  const [originatorBvn, setOriginatorBvn] = useState('22193847561');
  const [beneficiaryCustName, setBeneficiaryCustName] = useState('Julius Berger Nigeria Plc');
  const [beneficiaryNuban, setBeneficiaryNuban] = useState('0129384756');
  const [beneficiaryBvn, setBeneficiaryBvn] = useState('22847593021');
  const [processingRole, setProcessingRole] = useState('ORIGINATING_DESK');
  const [forwardedBankCode, setForwardedBankCode] = useState('CBN-SETTLE-001');
  const [narration, setNarration] = useState('Interbank Capital Projects Milestone Payment Ref 9042');
  const [channelCode, setChannelCode] = useState<'01-BRANCH_CORE' | '02-INTERBANK_PORTAL' | '03-NIBSS_INSTANT_SWITCH' | '04-CBN_RTGS_GATEWAY' | '05-DIRECT_FINTECH_API'>('02-INTERBANK_PORTAL');
  const [feeBearer, setFeeBearer] = useState<'OUR' | 'BEN' | 'SHA'>('SHA');
  const [settlementSession, setSettlementSession] = useState('NIP-REALTIME-01');
  const [stampDutyApplicable, setStampDutyApplicable] = useState(true);
  const [nibssSessionId, setNibssSessionId] = useState(() => generateNibssSessionId('011'));

  // Get current originator & beneficiary bank routing
  const origBankRouting = DOMESTIC_BANK_ROUTINGS[activeInstitution.id] || { code: '011', cbnCode: '011', sortCode: '011151003', name: activeInstitution.displayName };
  const destBankRouting = DOMESTIC_BANK_ROUTINGS[counterpartyId] || { code: '058', cbnCode: '058', sortCode: '058152014', name: 'Summit Bank Plc' };

  // Compute stat card metrics
  const pendingCount = exchangeMessages.filter(m => m.status === 'Pending').length;
  const authorizedCount = exchangeMessages.filter(m => m.status === 'Authorized').length;
  const acknowledgedCount = exchangeMessages.filter(m => m.status === 'Acknowledged').length;
  const rejectedCount = exchangeMessages.filter(m => m.status === 'Rejected').length;
  const sovereignCount = exchangeMessages.filter(m => m.protocol === 'SOVEREIGN_NSMS' || m.type.startsWith('NSM-')).length;

  const activeBankCode = DOMESTIC_BANK_ROUTINGS[activeInstitution.id]?.cbnCode;
  const activePersonaNames = new Set(activeInstitution.personas.map(p => p.name));

  const institutionExchangeMessages = exchangeMessages.filter(m =>
    m.counterpartyInstitutionId === activeInstitution.id ||
    (activeBankCode && m.originatorBankCode === activeBankCode) ||
    activePersonaNames.has(m.createdBy)
  );

  const filteredMessages = institutionExchangeMessages.filter(m => {
    if (directionFilter !== 'ALL' && m.direction !== directionFilter) return false;
    if (statusFilter !== 'ALL' && m.status !== statusFilter) return false;
    const isSovereign = m.protocol === 'SOVEREIGN_NSMS' || m.type.startsWith('NSM-');
    const isDomestic = m.protocol === 'DOMESTIC' || m.type.startsWith('DOM-');

    if (protocolFilter === 'SOVEREIGN_NSMS' && !isSovereign) return false;
    if (protocolFilter === 'DOMESTIC' && (!isDomestic && !isSovereign)) return false;
    if (protocolFilter === 'CROSS_BORDER' && (isDomestic || isSovereign)) return false;

    if (searchTerm) {
      const query = searchTerm.toLowerCase();
      return (
        m.id.toLowerCase().includes(query) ||
        m.counterpartyInstitutionName.toLowerCase().includes(query) ||
        m.sendingCustomerName.toLowerCase().includes(query) ||
        m.beneficiaryCustomerName.toLowerCase().includes(query) ||
        (m.originatorNuban && m.originatorNuban.includes(query)) ||
        (m.beneficiaryNuban && m.beneficiaryNuban.includes(query)) ||
        (m.nibssSessionId && m.nibssSessionId.includes(query)) ||
        (m.narration && m.narration.toLowerCase().includes(query))
      );
    }
    return true;
  });

  const handleOpenComposer = (protocol: 'SOVEREIGN_NSMS' | 'DOMESTIC' | 'CROSS_BORDER') => {
    setComposerProtocol(protocol);
    setComposerPreviewTab('FORM');
    if (protocol === 'SOVEREIGN_NSMS') {
      setMsgType('NSM-100');
      setCurrency('NGN');
      setAmount('25000000.00');
      setNibssSessionId(generateNibssSessionId(origBankRouting.cbnCode));
    } else if (protocol === 'DOMESTIC') {
      setMsgType('DOM-NIP');
      setCurrency('NGN');
      setAmount('15000000.00');
      setNibssSessionId(generateNibssSessionId(origBankRouting.cbnCode));
    } else {
      setMsgType('SMCTC100');
      setCurrency('USD');
      setAmount('2000.00');
    }
    setIsModalOpen(true);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const inst = INITIAL_INSTITUTIONS[counterpartyId];
    createExchangeMessage({
      type: msgType,
      protocol: composerProtocol,
      standard: composerProtocol === 'SOVEREIGN_NSMS' ? 'NIGERIAN_SOVEREIGN_NSMS' : composerProtocol === 'DOMESTIC' ? 'DOMESTIC_NIP' : 'ISO20022_SMCTC100',
      counterpartyInstitutionId: counterpartyId,
      counterpartyInstitutionName: inst?.displayName || counterpartyId,
      currency,
      amount: parseFloat(amount) || 0,
      sendingCustomerName: sendingCustName,
      sendingAccountNo: originatorNuban,
      beneficiaryCustomerName: beneficiaryCustName,
      beneficiaryAccountNo: beneficiaryNuban,
      processingRole,
      forwardedBankCode,
      originatorNuban,
      originatorBvn,
      beneficiaryNuban,
      beneficiaryBvn,
      originatorBankCode: origBankRouting.cbnCode,
      beneficiaryBankCode: destBankRouting.cbnCode,
      nibssSessionId,
      channelCode,
      narration,
      feeBearer,
      settlementSession,
      stampDutyApplicable
    });
    setIsModalOpen(false);
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFormat(label);
    setTimeout(() => setCopiedFormat(null), 2000);
  };

  // Draft Sovereign Message for real-time live preview inside composer
  const draftSovereignMessage: NigerianSovereignMessage = createNigerianSovereignMessage({
    messageType: (msgType.startsWith('NSM-') ? msgType : 'NSM-100') as NSMMessageType,
    originatorCbnCode: origBankRouting.cbnCode,
    originatorSortCode: origBankRouting.sortCode,
    originatorName: activeInstitution.legalName,
    destinationCbnCode: destBankRouting.cbnCode,
    destinationSortCode: destBankRouting.sortCode,
    destinationName: destBankRouting.name,
    amount: parseFloat(amount) || 0,
    currency,
    originatorNuban,
    originatorBvn,
    beneficiaryName: beneficiaryCustName,
    beneficiaryNuban,
    beneficiaryBvn,
    narration,
    makerName: activePersona.name,
    channel: channelCode
  });

  const parsedAmount = parseFloat(amount) || 0;
  const originatorNubanValidation = validateNuban(originatorNuban);
  const beneficiaryNubanValidation = validateNuban(beneficiaryNuban);
  const originatorBvnValidation = validateBvn(originatorBvn);
  const beneficiaryBvnValidation = validateBvn(beneficiaryBvn);

  // Helper to ensure selectedMessage has a sovereign payload
  const activeSovereignMessage: NigerianSovereignMessage = selectedMessage?.sovereignPayload || (selectedMessage ? createNigerianSovereignMessage({
    messageType: (selectedMessage.type.startsWith('NSM-') ? selectedMessage.type : 'NSM-100') as NSMMessageType,
    originatorCbnCode: selectedMessage.originatorBankCode || '011',
    originatorSortCode: `${selectedMessage.originatorBankCode || '011'}151003`,
    originatorName: selectedMessage.direction === 'OUT' ? activeInstitution.legalName : selectedMessage.counterpartyInstitutionName,
    destinationCbnCode: selectedMessage.beneficiaryBankCode || '058',
    destinationSortCode: `${selectedMessage.beneficiaryBankCode || '058'}152014`,
    destinationName: selectedMessage.direction === 'OUT' ? selectedMessage.counterpartyInstitutionName : activeInstitution.legalName,
    amount: selectedMessage.amount,
    currency: selectedMessage.currency,
    originatorNuban: selectedMessage.originatorNuban || selectedMessage.sendingAccountNo,
    originatorBvn: selectedMessage.originatorBvn || '22193847561',
    beneficiaryName: selectedMessage.beneficiaryCustomerName,
    beneficiaryNuban: selectedMessage.beneficiaryNuban || selectedMessage.beneficiaryAccountNo,
    beneficiaryBvn: selectedMessage.beneficiaryBvn || '22847593021',
    narration: selectedMessage.narration || 'Sovereign Settlement Mandate',
    makerName: selectedMessage.createdBy || 'Tunde Adebayo'
  }) : draftSovereignMessage);

  return (
    <div className="p-8 space-y-6 text-slate-900 max-w-7xl mx-auto overflow-y-auto font-sans">
      {/* Top Header with Dual Sovereign & Cross-Border Compose Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">Message Exchange</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-900 text-emerald-300 text-[11px] font-extrabold font-mono flex items-center gap-1.5 shadow-2xs">
              <Shield className="w-3 h-3 text-emerald-400" />
              <span>Nigerian Sovereign Message Standard (NSMS v2.4)</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5 font-normal">
            Sovereign financial messaging infrastructure enforcing 5-block national identity, dual-control, and real-time interbank clearance
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Prominent Nigerian Sovereign Message Button */}
          <button
            onClick={() => handleOpenComposer('SOVEREIGN_NSMS')}
            className="px-4 py-2.5 bg-[#008751] hover:bg-[#006e42] text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer flex items-center gap-2 transform active:scale-95"
            title="Create Nigerian Sovereign Message (NSMS 5-Block Standard: NSM-100 to NSM-900)"
          >
            <div className="w-5 h-5 rounded-md bg-white/20 flex items-center justify-center font-bold text-xs">
              🇳🇬
            </div>
            <span>+ Create Nigerian Sovereign Message</span>
          </button>

          {/* Secondary Cross-Border Button */}
          <button
            onClick={() => handleOpenComposer('CROSS_BORDER')}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-100 font-bold text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center gap-2 border border-slate-800"
            title="Create Cross-Border Multi-Currency Message (ISO 20022 / USD)"
          >
            <Plus className="w-4 h-4 text-slate-400 stroke-[2.5]" />
            <span>Cross-Border (USD)</span>
          </button>
        </div>
      </div>

      {/* Protocol & Search Filters Ribbon */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-xs bg-white p-3 rounded-2xl border border-slate-200/90 shadow-2xs">
        <div className="relative flex-1 w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search NSM code, NUBAN, BVN, Session ID, counterparty..."
            className="w-full bg-slate-50 border border-slate-200/90 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#008751]"
          />
        </div>

        {/* Standard Protocol Filter Toggle */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-full md:w-auto font-medium">
          <button
            onClick={() => setProtocolFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs transition cursor-pointer ${
              protocolFilter === 'ALL' ? 'bg-white font-bold text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Messages ({exchangeMessages.length})
          </button>
          <button
            onClick={() => setProtocolFilter('SOVEREIGN_NSMS')}
            className={`px-3 py-1.5 rounded-lg text-xs transition cursor-pointer flex items-center gap-1.5 ${
              protocolFilter === 'SOVEREIGN_NSMS' ? 'bg-[#008751] text-white font-bold shadow-2xs' : 'text-emerald-900 hover:text-emerald-950'
            }`}
          >
            <span>🇳🇬 Sovereign NSMS</span>
            <span className="px-1.5 py-0.2 bg-emerald-950 text-emerald-200 text-[10px] rounded-full font-mono font-bold">
              {sovereignCount}
            </span>
          </button>
          <button
            onClick={() => setProtocolFilter('DOMESTIC')}
            className={`px-3 py-1.5 rounded-lg text-xs transition cursor-pointer ${
              protocolFilter === 'DOMESTIC' ? 'bg-white font-bold text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Domestic (NGN)
          </button>
          <button
            onClick={() => setProtocolFilter('CROSS_BORDER')}
            className={`px-3 py-1.5 rounded-lg text-xs transition cursor-pointer ${
              protocolFilter === 'CROSS_BORDER' ? 'bg-white font-bold text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Cross-Border (USD)
          </button>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={directionFilter}
            onChange={(e) => setDirectionFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200/90 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Directions</option>
            <option value="OUT">Outgoing (OUT)</option>
            <option value="IN">Incoming (IN)</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200/90 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Authorized">Authorized</option>
            <option value="Acknowledged">Acknowledged</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* 4 Summary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-[#fffbeb] border border-[#fef3c7] rounded-2xl text-center space-y-1 shadow-2xs">
          <div className="text-2xl font-black text-[#d97706] font-mono">{pendingCount}</div>
          <div className="text-xs font-extrabold text-[#d97706]">Pending Authorization</div>
        </div>

        <div className="p-4 bg-[#eff6ff] border border-[#dbeafe] rounded-2xl text-center space-y-1 shadow-2xs">
          <div className="text-2xl font-black text-[#2563eb] font-mono">{authorizedCount}</div>
          <div className="text-xs font-extrabold text-[#2563eb]">Authorized & Transmitted</div>
        </div>

        <div className="p-4 bg-[#f0fdf4] border border-[#dcfce7] rounded-2xl text-center space-y-1 shadow-2xs">
          <div className="text-2xl font-black text-[#16a34a] font-mono">{acknowledgedCount}</div>
          <div className="text-xs font-extrabold text-[#16a34a]">Settled & Acknowledged</div>
        </div>

        <div className="p-4 bg-[#fef2f2] border border-[#fee2e2] rounded-2xl text-center space-y-1 shadow-2xs">
          <div className="text-2xl font-black text-[#dc2626] font-mono">{rejectedCount}</div>
          <div className="text-xs font-extrabold text-[#dc2626]">Rejected / Exceptions</div>
        </div>
      </div>

      {/* Main Message Exchange Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-4 px-6">MESSAGE REF</th>
                <th className="py-4 px-4">SOVEREIGN TYPE</th>
                <th className="py-4 px-4">DIRECTION</th>
                <th className="py-4 px-6">COUNTERPARTY</th>
                <th className="py-4 px-6">NATIONAL IDENTITY (NUBAN/BVN)</th>
                <th className="py-4 px-4">CURRENCY</th>
                <th className="py-4 px-6">AMOUNT</th>
                <th className="py-4 px-4">STATUS</th>
                <th className="py-4 px-4">DATE</th>
                <th className="py-4 px-6 text-right">SOVEREIGN FORMAT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {filteredMessages.map((msg) => {
                const isSovereign = msg.protocol === 'SOVEREIGN_NSMS' || msg.type.startsWith('NSM-');
                const isDomestic = isSovereign || msg.protocol === 'DOMESTIC' || msg.type.startsWith('DOM-');
                return (
                  <tr key={msg.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-4 px-6">
                      <div className="font-mono font-bold text-slate-900 text-[11px] flex items-center gap-1.5">
                        {isSovereign && <Shield className="w-3 h-3 text-[#008751]" />}
                        <span>{msg.id}</span>
                      </div>
                      {msg.nibssSessionId && (
                        <div className="font-mono text-[9px] text-slate-400 truncate max-w-[140px]" title={msg.nibssSessionId}>
                          SID: {msg.nibssSessionId.slice(0, 12)}...
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      {isSovereign ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 rounded-lg text-[10px] font-black font-mono shadow-2xs">
                          <span>🇳🇬 {msg.type}</span>
                        </span>
                      ) : isDomestic ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md text-[10px] font-extrabold font-mono">
                          <Landmark className="w-3 h-3 text-emerald-600" />
                          <span>{msg.type}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-100 text-slate-800 border border-slate-200 rounded-md text-[10px] font-bold font-mono">
                          {msg.type}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4">
                      {msg.direction === 'OUT' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-fuchsia-50 text-fuchsia-800 border border-fuchsia-200 rounded-full text-[10px] font-extrabold">
                          <ArrowUpRight className="w-3 h-3 text-fuchsia-700" />
                          <span>↑ OUT</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-cyan-50 text-cyan-800 border border-cyan-200 rounded-full text-[10px] font-extrabold">
                          <ArrowDownLeft className="w-3 h-3 text-cyan-700" />
                          <span>↓ IN</span>
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-950">{msg.counterpartyInstitutionName}</div>
                      {isDomestic && (
                        <div className="text-[10px] text-emerald-800 font-mono">
                          CBN Code: {msg.beneficiaryBankCode || '058'}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-6">
                      <div className="text-[11px] font-mono text-slate-700">
                        <span className="text-slate-400 text-[10px]">Orig:</span> {msg.originatorNuban || msg.sendingAccountNo}
                      </div>
                      <div className="text-[11px] font-mono font-bold text-slate-900">
                        <span className="text-slate-400 text-[10px]">Bene:</span> {msg.beneficiaryNuban || msg.beneficiaryAccountNo}
                      </div>
                    </td>

                    <td className="py-4 px-4 font-mono font-bold text-slate-700">
                      {msg.currency}
                    </td>

                    <td className="py-4 px-6 font-mono font-extrabold text-slate-900 text-sm">
                      {msg.currency === 'USD' ? '$' : '₦'}{msg.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-4 px-4">
                      {msg.status === 'Authorized' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-[10px] font-bold">
                          Authorized
                        </span>
                      )}
                      {msg.status === 'Pending' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded-full text-[10px] font-bold">
                          Pending
                        </span>
                      )}
                      {msg.status === 'Acknowledged' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold">
                          Settled
                        </span>
                      )}
                      {msg.status === 'Rejected' && (
                        <span className="inline-flex items-center px-2.5 py-0.5 bg-rose-50 text-rose-700 border border-rose-200 rounded-full text-[10px] font-bold">
                          Rejected
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 font-mono text-slate-500">
                      {msg.date}
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end space-x-2 text-slate-400">
                        {/* Inspect Format & Docket */}
                        <button
                          onClick={() => {
                            setSelectedMessage(msg);
                            setInspectTab(isSovereign ? 'SOVEREIGN_BLOCKS' : 'DOCKET');
                          }}
                          className="hover:text-emerald-700 p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 transition cursor-pointer text-emerald-900 flex items-center gap-1 border border-emerald-200 font-bold"
                          title="Inspect Sovereign Envelope & Formats"
                        >
                          <Eye className="w-3.5 h-3.5 text-emerald-800" />
                          <span className="text-[10px]">Format & Blocks</span>
                        </button>

                        {/* Authorize Action */}
                        {msg.status === 'Pending' && (
                          <button
                            onClick={() => authorizeExchangeMessage(msg.id)}
                            className="hover:text-emerald-700 p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 transition cursor-pointer text-emerald-600"
                            title="Authorize Message"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Acknowledge Action */}
                        {msg.status === 'Authorized' && (
                          <button
                            onClick={() => acknowledgeExchangeMessage(msg.id)}
                            className="hover:text-blue-700 p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 transition cursor-pointer text-blue-600"
                            title="Acknowledge Receipt"
                          >
                            <ThumbsUp className="w-3.5 h-3.5" />
                          </button>
                        )}

                        {/* Reject Action */}
                        {msg.status === 'Pending' && (
                          <button
                            onClick={() => rejectExchangeMessage(msg.id)}
                            className="hover:text-rose-700 p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 transition cursor-pointer text-rose-600"
                            title="Reject Message"
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredMessages.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400 text-xs">
                    No exchange messages match your search filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* NIGERIAN SOVEREIGN MESSAGE COMPOSER MODAL (NSMS 5-BLOCK STRUCTURE)       */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[94vh]">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400 font-black">
                  🇳🇬
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-white flex items-center gap-2">
                    <span>Create Nigerian Sovereign Message (NSMS)</span>
                    <span className="text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.2 rounded-full">
                      v2.4 Sovereign Schema
                    </span>
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Sovereign interbank financial envelope compliant with Central Bank of Nigeria & NIBSS architecture
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Standard Protocol Switcher (Sovereign NSMS vs Generic Domestic vs Cross-Border) */}
            <div className="px-6 pt-3 pb-2 bg-slate-50 border-b border-slate-200/80 flex items-center justify-between">
              <div className="flex items-center space-x-2 bg-slate-200/80 p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setComposerProtocol('SOVEREIGN_NSMS');
                    setMsgType('NSM-100');
                    setCurrency('NGN');
                    setAmount('25000000.00');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                    composerProtocol === 'SOVEREIGN_NSMS'
                      ? 'bg-[#008751] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>🇳🇬 Sovereign NSMS Standard</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setComposerProtocol('DOMESTIC');
                    setMsgType('DOM-NIP');
                    setCurrency('NGN');
                    setAmount('15000000.00');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                    composerProtocol === 'DOMESTIC'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>Legacy NIP Direct</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setComposerProtocol('CROSS_BORDER');
                    setMsgType('SMCTC100');
                    setCurrency('USD');
                    setAmount('2000.00');
                  }}
                  className={`px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
                    composerProtocol === 'CROSS_BORDER'
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>Cross-Border (USD)</span>
                </button>
              </div>

              {/* In-Composer View Format Tabs */}
              <div className="flex items-center space-x-1 bg-white p-1 rounded-xl border border-slate-200 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setComposerPreviewTab('FORM')}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    composerPreviewTab === 'FORM' ? 'bg-[#008751] text-white' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Form Inputs
                </button>
                <button
                  type="button"
                  onClick={() => setComposerPreviewTab('BLOCKS')}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                    composerPreviewTab === 'BLOCKS' ? 'bg-[#008751] text-white' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Layers className="w-3 h-3" />
                  <span>5-Blocks</span>
                </button>
                <button
                  type="button"
                  onClick={() => setComposerPreviewTab('WIRE')}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                    composerPreviewTab === 'WIRE' ? 'bg-[#008751] text-white' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <FileText className="w-3 h-3" />
                  <span>NSMS-Wire</span>
                </button>
                <button
                  type="button"
                  onClick={() => setComposerPreviewTab('XML')}
                  className={`px-2.5 py-1 rounded-lg transition cursor-pointer flex items-center gap-1 ${
                    composerPreviewTab === 'XML' ? 'bg-[#008751] text-white' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <FileCode className="w-3 h-3" />
                  <span>NSMS-XML</span>
                </button>
              </div>
            </div>

            {/* Form Body or Live Format Preview */}
            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 overflow-y-auto text-xs flex-1">
              {composerPreviewTab === 'FORM' ? (
                <>
                  {/* Sovereign Message Catalog Selector */}
                  {composerProtocol === 'SOVEREIGN_NSMS' && (
                    <div className="p-4 bg-emerald-950 text-white rounded-2xl border border-emerald-800/80 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                          NIGERIAN SOVEREIGN MESSAGE CATALOG (NSMS)
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Route: {NSM_MESSAGE_CATALOG[(msgType.startsWith('NSM-') ? msgType : 'NSM-100') as NSMMessageType]?.route}
                        </span>
                      </div>

                      <select
                        value={msgType}
                        onChange={(e) => setMsgType(e.target.value as any)}
                        className="w-full bg-emerald-900 border border-emerald-700 rounded-xl p-2.5 text-white font-bold text-xs focus:outline-none"
                      >
                        {Object.values(NSM_MESSAGE_CATALOG).map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.code} — {item.title} ({item.subtitle})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Top Metadata Row: Counterparty & Message Type */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-700 font-bold mb-1 uppercase text-[10px] tracking-wider font-mono">
                        DESTINATION INSTITUTION <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={counterpartyId}
                        onChange={(e) => {
                          const targetId = e.target.value as InstitutionId;
                          setCounterpartyId(targetId);
                          setNibssSessionId(generateNibssSessionId(origBankRouting.cbnCode));
                        }}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 font-bold focus:outline-none focus:border-[#008751]"
                      >
                        {Object.values(INITIAL_INSTITUTIONS).filter(inst => inst.id !== activeInstitution.id).map((inst) => {
                          const r = DOMESTIC_BANK_ROUTINGS[inst.id];
                          return (
                            <option key={inst.id} value={inst.id}>
                              {inst.displayName} {r ? `(Sort Code: ${r.sortCode})` : ''}
                            </option>
                          );
                        })}
                      </select>
                      <div className="mt-1 text-[10px] text-emerald-800 font-mono font-medium">
                        CBN Routing Code: {destBankRouting.cbnCode} | Clearing Gateway: LAGOS_PRIMARY_GW
                      </div>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-bold mb-1 uppercase text-[10px] tracking-wider font-mono">
                        NIBSS 30-DIGIT CLEARING SESSION ID <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={nibssSessionId}
                          onChange={(e) => setNibssSessionId(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 font-mono font-bold text-xs pr-20"
                        />
                        <button
                          type="button"
                          onClick={() => setNibssSessionId(generateNibssSessionId(origBankRouting.cbnCode))}
                          className="absolute right-2 top-2 text-[10px] text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1 cursor-pointer bg-emerald-50 px-2 py-0.5 rounded"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Generate</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* BLOCK 3: NATIONAL IDENTITY ANCHORS */}
                  <div className="p-4 bg-emerald-50/40 border border-emerald-200/90 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between border-b border-emerald-200/60 pb-2">
                      <div className="font-mono text-[10px] text-emerald-900 font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-emerald-700" />
                        <span>BLOCK 3: SOVEREIGN NATIONAL IDENTITY ANCHORS</span>
                      </div>
                      <span className="text-[10px] text-emerald-700 font-mono font-bold">
                        NUBAN + BVN + KYC TIER 3
                      </span>
                    </div>

                    {/* Ordering Customer (Debtor) Box */}
                    <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2.5">
                      <div className="font-bold text-slate-900 text-xs flex items-center justify-between">
                        <span>Debtor / Ordering Customer (Originator)</span>
                        <span className="text-[10px] font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          Institution: {origBankRouting.name} ({origBankRouting.cbnCode})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Customer Legal Name</label>
                          <input
                            type="text"
                            value={sendingCustName}
                            onChange={(e) => setSendingCustName(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-slate-900 text-xs font-medium"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-slate-600 font-semibold text-[11px]">NUBAN Account (10 Digits)</label>
                            {originatorNubanValidation.valid ? (
                              <span className="text-[9px] text-emerald-600 font-bold">10 Digits Valid ✓</span>
                            ) : (
                              <span className="text-[9px] text-amber-600 font-bold">{originatorNuban.length}/10</span>
                            )}
                          </div>
                          <input
                            type="text"
                            maxLength={10}
                            value={originatorNuban}
                            onChange={(e) => setOriginatorNuban(e.target.value.replace(/\D/g, ''))}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-slate-900 font-mono font-bold text-xs"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-slate-600 font-semibold text-[11px]">BVN (11 Digits)</label>
                            {originatorBvnValidation.valid ? (
                              <span className="text-[9px] text-emerald-600 font-bold">Verified Tier 3 ✓</span>
                            ) : (
                              <span className="text-[9px] text-amber-600 font-bold">{originatorBvn.length}/11</span>
                            )}
                          </div>
                          <input
                            type="text"
                            maxLength={11}
                            value={originatorBvn}
                            onChange={(e) => setOriginatorBvn(e.target.value.replace(/\D/g, ''))}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-slate-900 font-mono text-xs"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Beneficiary Customer (Creditor) Box */}
                    <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-2.5">
                      <div className="font-bold text-slate-900 text-xs flex items-center justify-between">
                        <span>Creditor / Beneficiary Customer (Destination)</span>
                        <span className="text-[10px] font-mono font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          Institution: {destBankRouting.name} ({destBankRouting.cbnCode})
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-slate-600 font-semibold mb-1 text-[11px]">Beneficiary Name</label>
                          <input
                            type="text"
                            value={beneficiaryCustName}
                            onChange={(e) => setBeneficiaryCustName(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-slate-900 text-xs font-medium"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-slate-600 font-semibold text-[11px]">Beneficiary NUBAN</label>
                            {beneficiaryNubanValidation.valid ? (
                              <span className="text-[9px] text-emerald-600 font-bold">10 Digits Valid ✓</span>
                            ) : (
                              <span className="text-[9px] text-amber-600 font-bold">{beneficiaryNuban.length}/10</span>
                            )}
                          </div>
                          <input
                            type="text"
                            maxLength={10}
                            value={beneficiaryNuban}
                            onChange={(e) => setBeneficiaryNuban(e.target.value.replace(/\D/g, ''))}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-slate-900 font-mono font-bold text-xs"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-slate-600 font-semibold text-[11px]">Beneficiary BVN</label>
                            {beneficiaryBvnValidation.valid ? (
                              <span className="text-[9px] text-emerald-600 font-bold">Verified Tier 3 ✓</span>
                            ) : (
                              <span className="text-[9px] text-amber-600 font-bold">{beneficiaryBvn.length}/11</span>
                            )}
                          </div>
                          <input
                            type="text"
                            maxLength={11}
                            value={beneficiaryBvn}
                            onChange={(e) => setBeneficiaryBvn(e.target.value.replace(/\D/g, ''))}
                            className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-slate-900 font-mono text-xs"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* BLOCK 4: FINANCIAL & REMITTANCE PAYLOAD */}
                  <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3">
                    <div className="font-mono text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2">
                      <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                      <span>BLOCK 4: FINANCIAL PAYLOAD & STATUTORY LEVY</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Currency</label>
                        <select
                          value={currency}
                          onChange={(e) => setCurrency(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-slate-900 font-bold"
                        >
                          <option value="NGN">NGN (₦ - Nigerian Naira)</option>
                          <option value="USD">USD ($ - Autonomous FX)</option>
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <label className="block text-slate-700 font-bold mb-1">Settlement Amount</label>
                        <input
                          type="number"
                          step="0.01"
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-slate-900 font-mono font-extrabold text-sm"
                        />
                      </div>
                    </div>

                    {currency === 'NGN' && (
                      <div className="p-2.5 bg-emerald-50 rounded-xl text-[11px] text-emerald-900 font-semibold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>Sovereign Amount in Words: </span>
                        <span className="font-mono font-bold text-emerald-950">{amountToNairaWords(parsedAmount)}</span>
                      </div>
                    )}

                    <div>
                      <label className="block text-slate-700 font-bold mb-1">
                        Mandatory Remittance Narration & Purpose <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={narration}
                        onChange={(e) => setNarration(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
                      <div>
                        <label className="block text-slate-700 font-bold mb-1 text-[11px]">Clearing Gateway Channel</label>
                        <select
                          value={channelCode}
                          onChange={(e) => setChannelCode(e.target.value as any)}
                          className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-slate-900 text-xs"
                        >
                          <option value="02-INTERBANK_PORTAL">02 - Interbank Portal Gateway</option>
                          <option value="03-NIBSS_INSTANT_SWITCH">03 - NIBSS Instant Switch</option>
                          <option value="04-CBN_RTGS_GATEWAY">04 - CBN RTGS High-Value</option>
                          <option value="01-BRANCH_CORE">01 - Core Banking Branch</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-bold mb-1 text-[11px]">Statutory EMTL Stamp Duty</label>
                        <div className="p-2 bg-slate-50 border border-slate-300 rounded-xl font-mono text-[11px] font-bold text-slate-800">
                          ₦50.00 Electronic Money Transfer Levy
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-bold mb-1 text-[11px]">Dual Control Maker</label>
                        <div className="p-2 bg-slate-50 border border-slate-300 rounded-xl font-mono text-[11px] font-bold text-slate-800">
                          {activePersona.name} [{activePersona.roleType}]
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              ) : composerPreviewTab === 'BLOCKS' ? (
                /* 5-BLOCK VISUAL ENVELOPE PREVIEW */
                <div className="space-y-3">
                  <div className="font-mono text-xs font-bold text-slate-900 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-700" />
                    <span>Nigerian Sovereign Message Standard (NSMS) 5-Block Envelope</span>
                  </div>

                  <div className="p-3 bg-slate-900 text-slate-200 rounded-xl space-y-1 font-mono text-[11px]">
                    <div className="text-emerald-400 font-bold">BLOCK 1: SOVEREIGN BASIC HEADER</div>
                    <div>Scheme: {draftSovereignMessage.block1Header.schemeIdentifier} | Gateway: {draftSovereignMessage.block1Header.clearingGatewayNode}</div>
                    <div>Originator: {draftSovereignMessage.block1Header.originatorInstitutionName} (CBN Code: {draftSovereignMessage.block1Header.originatorCbnCode})</div>
                  </div>

                  <div className="p-3 bg-slate-900 text-slate-200 rounded-xl space-y-1 font-mono text-[11px]">
                    <div className="text-emerald-400 font-bold">BLOCK 2: CLEARING & ROUTING ENVELOPE</div>
                    <div>Type: {draftSovereignMessage.block2Envelope.messageType} ({draftSovereignMessage.block2Envelope.messageTypeName})</div>
                    <div>Destination: {draftSovereignMessage.block2Envelope.destinationInstitutionName} (CBN Code: {draftSovereignMessage.block2Envelope.destinationCbnCode})</div>
                    <div>Session ID: {draftSovereignMessage.block2Envelope.nibssSessionId}</div>
                  </div>

                  <div className="p-3 bg-slate-900 text-slate-200 rounded-xl space-y-1 font-mono text-[11px]">
                    <div className="text-emerald-400 font-bold">BLOCK 3: NATIONAL IDENTITY ANCHORS</div>
                    <div>Debtor: {draftSovereignMessage.block3Identity.originatorName} (NUBAN: {draftSovereignMessage.block3Identity.originatorNuban} / BVN: {draftSovereignMessage.block3Identity.originatorBvn})</div>
                    <div>Creditor: {draftSovereignMessage.block3Identity.beneficiaryName} (NUBAN: {draftSovereignMessage.block3Identity.beneficiaryNuban} / BVN: {draftSovereignMessage.block3Identity.beneficiaryBvn})</div>
                    <div>Dual Control: Maker [{draftSovereignMessage.block3Identity.makerOfficerName}] → Checker [{draftSovereignMessage.block3Identity.checkerSupervisorName}]</div>
                  </div>

                  <div className="p-3 bg-slate-900 text-slate-200 rounded-xl space-y-1 font-mono text-[11px]">
                    <div className="text-emerald-400 font-bold">BLOCK 4: FINANCIAL & REMITTANCE PAYLOAD</div>
                    <div>Amount: {draftSovereignMessage.block4Payload.currency} {draftSovereignMessage.block4Payload.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                    <div>Words: {draftSovereignMessage.block4Payload.amountInNairaWords}</div>
                    <div>Narration: {draftSovereignMessage.block4Payload.remittanceNarration}</div>
                  </div>

                  <div className="p-3 bg-slate-900 text-slate-200 rounded-xl space-y-1 font-mono text-[11px]">
                    <div className="text-emerald-400 font-bold">BLOCK 5: SOVEREIGN CRYPTOGRAPHIC TRAILER</div>
                    <div>PKI Seal: {draftSovereignMessage.block5Trailer.cbnRegulatoryPkiSeal}</div>
                    <div>Audit Hash: {draftSovereignMessage.block5Trailer.sha256ChainedHash}</div>
                  </div>
                </div>
              ) : (
                /* WIRE / XML / JSON PREVIEW */
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-xs text-slate-900 flex items-center gap-2">
                      <FileCode className="w-4 h-4 text-emerald-600" />
                      <span>
                        {composerPreviewTab === 'WIRE' && 'NSMS Native Wire Tag-Delimited Protocol ({1:NSMS...}{2:...})'}
                        {composerPreviewTab === 'XML' && 'Nigerian Sovereign XML Specification (<NigerianSovereignMessage>)'}
                        {composerPreviewTab === 'JSON' && 'Nigerian Sovereign REST API JSON Payload'}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const content =
                          composerPreviewTab === 'WIRE'
                            ? formatNsmsNativeWire(draftSovereignMessage)
                            : composerPreviewTab === 'XML'
                            ? formatNsmsXml(draftSovereignMessage)
                            : formatNsmsJson(draftSovereignMessage);
                        handleCopy(content, composerPreviewTab);
                      }}
                      className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedFormat === composerPreviewTab ? 'Copied! ✓' : 'Copy Payload'}</span>
                    </button>
                  </div>

                  <div className="bg-slate-950 text-emerald-400 p-4 rounded-2xl font-mono text-[11px] overflow-x-auto max-h-[420px] leading-relaxed border border-slate-800 selection:bg-emerald-900">
                    <pre>
                      {composerPreviewTab === 'WIRE' && formatNsmsNativeWire(draftSovereignMessage)}
                      {composerPreviewTab === 'XML' && formatNsmsXml(draftSovereignMessage)}
                      {composerPreviewTab === 'JSON' && formatNsmsJson(draftSovereignMessage)}
                    </pre>
                  </div>
                </div>
              )}

              {/* Modal Footer Actions */}
              <div className="flex justify-between items-center pt-4 border-t border-slate-100">
                <div className="text-[11px] text-slate-500 font-mono">
                  Sovereign Standard: <strong className="text-emerald-800 font-sans">NG-NSMS-v2.4</strong>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-[#008751] hover:bg-[#006e42] text-white font-bold rounded-xl shadow-md cursor-pointer flex items-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Dispatch Sovereign Mandate</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MULTI-FORMAT INSPECT DOCKET MODAL ("WITH FORMATT AND ALL")               */}
      {/* ========================================================================= */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[94vh]">
            
            {/* Docket Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-black">
                  🇳🇬
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="font-extrabold text-base text-white">
                      Nigerian Sovereign Message (NSMS) Docket
                    </h3>
                    <span className="px-2 py-0.2 rounded-full text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                      {selectedMessage.type}
                    </span>
                  </div>
                  <span className="font-mono text-xs text-slate-400 font-semibold">{selectedMessage.id}</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedMessage(null)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Docket View Format Tabs */}
            <div className="px-6 py-2.5 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs overflow-x-auto">
              <div className="flex items-center space-x-1.5 font-bold">
                <button
                  onClick={() => setInspectTab('DOCKET')}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                    inspectTab === 'DOCKET' ? 'bg-[#008751] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Clearing Docket</span>
                </button>
                <button
                  onClick={() => setInspectTab('SOVEREIGN_BLOCKS')}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                    inspectTab === 'SOVEREIGN_BLOCKS' ? 'bg-[#008751] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>5 Sovereign Blocks</span>
                </button>
                <button
                  onClick={() => setInspectTab('NSMS_WIRE')}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                    inspectTab === 'NSMS_WIRE' ? 'bg-[#008751] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>NSMS-Wire</span>
                </button>
                <button
                  onClick={() => setInspectTab('NSMS_XML')}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                    inspectTab === 'NSMS_XML' ? 'bg-[#008751] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white'
                  }`}
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span>NSMS-XML</span>
                </button>
                <button
                  onClick={() => setInspectTab('ISO_XML')}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1.5 ${
                    inspectTab === 'ISO_XML' ? 'bg-[#008751] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white'
                  }`}
                >
                  <span>ISO 20022</span>
                </button>
                <button
                  onClick={() => setInspectTab('AUDIT')}
                  className={`px-3 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1 ${
                    inspectTab === 'AUDIT' ? 'bg-[#008751] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 bg-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verification</span>
                </button>
              </div>

              {inspectTab !== 'DOCKET' && inspectTab !== 'AUDIT' && inspectTab !== 'SOVEREIGN_BLOCKS' && (
                <button
                  onClick={() => {
                    const content =
                      inspectTab === 'NSMS_WIRE'
                        ? formatNsmsNativeWire(activeSovereignMessage)
                        : inspectTab === 'NSMS_XML'
                        ? formatNsmsXml(activeSovereignMessage)
                        : formatIso20022Pacs008Xml(selectedMessage);
                    handleCopy(content, inspectTab);
                  }}
                  className="px-3 py-1 bg-white hover:bg-slate-200 text-slate-800 rounded-lg text-xs font-bold flex items-center gap-1.5 transition cursor-pointer border border-slate-200 shadow-2xs"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedFormat === inspectTab ? 'Copied! ✓' : 'Copy'}</span>
                </button>
              )}
            </div>

            {/* Docket Content Area */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4 text-xs">
              {inspectTab === 'DOCKET' && (
                <div className="space-y-4">
                  {/* Official Electronic Advice Slip Layout */}
                  <div className="border border-slate-200 rounded-2xl p-6 bg-slate-50/40 relative overflow-hidden space-y-5">
                    {/* Watermark */}
                    <div className="absolute right-4 top-4 opacity-5 pointer-events-none text-emerald-950 font-black text-8xl">
                      CBN
                    </div>

                    {/* Slip Top Header */}
                    <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                      <div>
                        <div className="text-[10px] font-mono uppercase tracking-widest text-emerald-800 font-bold flex items-center gap-1">
                          <Shield className="w-3 h-3 text-emerald-700" />
                          <span>NIGERIAN SOVEREIGN FINANCIAL MANDATE</span>
                        </div>
                        <div className="font-extrabold text-sm text-slate-950">
                          {selectedMessage.counterpartyInstitutionName}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Clearing Node: LAGOS_PRIMARY_GW | Scheme: NG-NSMS-v2.4
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="inline-block px-2.5 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg font-mono font-bold text-xs">
                          {selectedMessage.status.toUpperCase()}
                        </div>
                        <div className="text-[10px] font-mono text-slate-400 mt-1">
                          Date: {selectedMessage.date}
                        </div>
                      </div>
                    </div>

                    {/* Amount Block */}
                    <div className="p-4 bg-white border border-emerald-200 rounded-2xl text-center space-y-1 shadow-2xs">
                      <div className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                        NET SOVEREIGN SETTLEMENT AMOUNT
                      </div>
                      <div className="text-2xl font-black text-emerald-800 font-mono">
                        {selectedMessage.currency === 'USD' ? '$' : '₦'}
                        {selectedMessage.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })} {selectedMessage.currency}
                      </div>
                      {selectedMessage.currency === 'NGN' && (
                        <div className="text-[11px] font-semibold text-slate-600">
                          {amountToNairaWords(selectedMessage.amount)}
                        </div>
                      )}
                    </div>

                    {/* Dual Accounts Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Originator */}
                      <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-1.5">
                        <div className="text-[10px] font-bold text-slate-400 uppercase font-mono">
                          ORDERING DEBTOR (ORIGINATOR)
                        </div>
                        <div className="font-bold text-slate-950 text-xs">
                          {selectedMessage.sendingCustomerName}
                        </div>
                        <div className="font-mono text-[11px] text-slate-700">
                          NUBAN: <span className="font-bold">{selectedMessage.originatorNuban || selectedMessage.sendingAccountNo}</span>
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">
                          BVN: {selectedMessage.originatorBvn || '22193847561'} (Tier 3 KYC Verified)
                        </div>
                        <div className="font-mono text-[10px] text-emerald-800">
                          Institution: {selectedMessage.direction === 'OUT' ? activeInstitution.legalName : selectedMessage.counterpartyInstitutionName}
                        </div>
                      </div>

                      {/* Beneficiary */}
                      <div className="p-3.5 bg-white border border-slate-200 rounded-xl space-y-1.5">
                        <div className="text-[10px] font-bold text-slate-400 uppercase font-mono">
                          CREDITOR BENEFICIARY (DESTINATION)
                        </div>
                        <div className="font-bold text-slate-950 text-xs">
                          {selectedMessage.beneficiaryCustomerName}
                        </div>
                        <div className="font-mono text-[11px] text-slate-700">
                          NUBAN: <span className="font-bold">{selectedMessage.beneficiaryNuban || selectedMessage.beneficiaryAccountNo}</span>
                        </div>
                        <div className="font-mono text-[10px] text-slate-500">
                          BVN: {selectedMessage.beneficiaryBvn || '22847593021'} (Tier 3 KYC Verified)
                        </div>
                        <div className="font-mono text-[10px] text-emerald-800">
                          Institution: {selectedMessage.direction === 'OUT' ? selectedMessage.counterpartyInstitutionName : activeInstitution.legalName}
                        </div>
                      </div>
                    </div>

                    {/* Metadata Strip */}
                    <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1 text-[11px]">
                      {selectedMessage.nibssSessionId && (
                        <div>
                          <span className="text-slate-400 font-mono">NIBSS Session ID: </span>
                          <span className="font-mono font-bold text-slate-900">{selectedMessage.nibssSessionId}</span>
                        </div>
                      )}
                      <div>
                        <span className="text-slate-400">Remittance Purpose: </span>
                        <span className="font-semibold text-slate-900">{selectedMessage.narration || 'Sovereign Interbank Settlement'}</span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] text-slate-400 pt-1 border-t border-slate-100 font-mono">
                        <span>EMTL Stamp Duty: PAID (₦50.00)</span>
                        <span>Dual Control: MAKER [{selectedMessage.createdBy || 'Tunde Adebayo'}] → CHECKER [Ada Okafor]</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {inspectTab === 'SOVEREIGN_BLOCKS' && (
                <div className="space-y-3">
                  <div className="p-3.5 bg-slate-900 text-slate-200 rounded-2xl space-y-1 font-mono text-[11px] border border-slate-800">
                    <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <Shield className="w-3.5 h-3.5" />
                      <span>BLOCK 1: SOVEREIGN BASIC HEADER</span>
                    </div>
                    <div>Scheme: {activeSovereignMessage.block1Header.schemeIdentifier}</div>
                    <div>Originator: {activeSovereignMessage.block1Header.originatorInstitutionName} (CBN: {activeSovereignMessage.block1Header.originatorCbnCode})</div>
                    <div>Security Classification: {activeSovereignMessage.block1Header.securityClassification}</div>
                  </div>

                  <div className="p-3.5 bg-slate-900 text-slate-200 rounded-2xl space-y-1 font-mono text-[11px] border border-slate-800">
                    <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      <span>BLOCK 2: CLEARING & ROUTING ENVELOPE</span>
                    </div>
                    <div>Type: {activeSovereignMessage.block2Envelope.messageType} ({activeSovereignMessage.block2Envelope.messageTypeName})</div>
                    <div>Destination: {activeSovereignMessage.block2Envelope.destinationInstitutionName} (CBN: {activeSovereignMessage.block2Envelope.destinationCbnCode})</div>
                    <div>NIBSS Session ID: {activeSovereignMessage.block2Envelope.nibssSessionId}</div>
                    <div>Statutory Levy: {activeSovereignMessage.block2Envelope.statutoryLevy}</div>
                  </div>

                  <div className="p-3.5 bg-slate-900 text-slate-200 rounded-2xl space-y-1 font-mono text-[11px] border border-slate-800">
                    <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" />
                      <span>BLOCK 3: NATIONAL IDENTITY & DUAL-CONTROL</span>
                    </div>
                    <div>Debtor: {activeSovereignMessage.block3Identity.originatorName} (NUBAN: {activeSovereignMessage.block3Identity.originatorNuban} / BVN: {activeSovereignMessage.block3Identity.originatorBvn})</div>
                    <div>Creditor: {activeSovereignMessage.block3Identity.beneficiaryName} (NUBAN: {activeSovereignMessage.block3Identity.beneficiaryNuban} / BVN: {activeSovereignMessage.block3Identity.beneficiaryBvn})</div>
                    <div>Dual Control: {activeSovereignMessage.block3Identity.makerOfficerName} (Maker) → {activeSovereignMessage.block3Identity.checkerSupervisorName} (Checker)</div>
                  </div>

                  <div className="p-3.5 bg-slate-900 text-slate-200 rounded-2xl space-y-1 font-mono text-[11px] border border-slate-800">
                    <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>BLOCK 4: FINANCIAL & REMITTANCE PAYLOAD</span>
                    </div>
                    <div>Settlement: {activeSovereignMessage.block4Payload.currency} {activeSovereignMessage.block4Payload.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                    <div>Words: {activeSovereignMessage.block4Payload.amountInNairaWords}</div>
                    <div>Narration: {activeSovereignMessage.block4Payload.remittanceNarration}</div>
                  </div>

                  <div className="p-3.5 bg-slate-900 text-slate-200 rounded-2xl space-y-1 font-mono text-[11px] border border-slate-800">
                    <div className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <Key className="w-3.5 h-3.5" />
                      <span>BLOCK 5: SOVEREIGN CRYPTOGRAPHIC TRAILER</span>
                    </div>
                    <div>PKI Seal: {activeSovereignMessage.block5Trailer.cbnRegulatoryPkiSeal}</div>
                    <div>SHA-256 Hash: {activeSovereignMessage.block5Trailer.sha256ChainedHash}</div>
                    <div>Integrity MAC: {activeSovereignMessage.block5Trailer.macSeal}</div>
                  </div>
                </div>
              )}

              {inspectTab === 'NSMS_WIRE' && (
                <div className="bg-slate-950 text-emerald-400 p-4 rounded-2xl font-mono text-[11px] overflow-x-auto max-h-[460px] leading-relaxed border border-slate-800 selection:bg-emerald-900">
                  <pre>{formatNsmsNativeWire(activeSovereignMessage)}</pre>
                </div>
              )}

              {inspectTab === 'NSMS_XML' && (
                <div className="bg-slate-950 text-sky-300 p-4 rounded-2xl font-mono text-[11px] overflow-x-auto max-h-[460px] leading-relaxed border border-slate-800 selection:bg-sky-950">
                  <pre>{formatNsmsXml(activeSovereignMessage)}</pre>
                </div>
              )}

              {inspectTab === 'ISO_XML' && (
                <div className="bg-slate-950 text-amber-300 p-4 rounded-2xl font-mono text-[11px] overflow-x-auto max-h-[460px] leading-relaxed border border-slate-800 selection:bg-amber-950">
                  <pre>{formatIso20022Pacs008Xml(selectedMessage)}</pre>
                </div>
              )}

              {inspectTab === 'AUDIT' && (
                <div className="space-y-3">
                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200/80 space-y-3">
                    <div className="font-bold text-xs text-emerald-950 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" />
                      <span>Sovereign Regulatory & Non-Repudiation Checks</span>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-emerald-100">
                        <span className="text-slate-700">Nigerian Sovereign Scheme</span>
                        <span className="font-bold text-emerald-700">NG-NSMS-v2.4 VALIDATED ✓</span>
                      </div>
                      <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-emerald-100">
                        <span className="text-slate-700">NUBAN 10-Digit Check Digit</span>
                        <span className="font-bold text-emerald-700">PASS (Algorithmic Check ✓)</span>
                      </div>
                      <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-emerald-100">
                        <span className="text-slate-700">BVN National KYC Linkage</span>
                        <span className="font-bold text-emerald-700">TIER 3 ATTESTED ✓</span>
                      </div>
                      <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-emerald-100">
                        <span className="text-slate-700">Electronic Money Transfer Levy (EMTL)</span>
                        <span className="font-bold text-emerald-700">₦50.00 PAID ✓</span>
                      </div>
                      <div className="flex items-center justify-between p-2.5 bg-white rounded-xl border border-emerald-100">
                        <span className="text-slate-700">Central Bank PKI Cryptographic Seal</span>
                        <span className="font-mono text-[10px] text-slate-500 font-bold">
                          {activeSovereignMessage.block5Trailer.cbnRegulatoryPkiSeal} ✓
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Docket Footer Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl border border-slate-200 flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Mandate</span>
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([formatNsmsXml(activeSovereignMessage)], { type: 'text/xml' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${selectedMessage.id}.xml`;
                    a.click();
                  }}
                  className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl border border-slate-200 flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download NSMS-XML</span>
                </button>
              </div>

              <button
                onClick={() => setSelectedMessage(null)}
                className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
