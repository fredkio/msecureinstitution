import React, { useState, useMemo } from 'react';
import { useInstitution } from '../context/InstitutionContext';
import { InstitutionId } from '../types/institution';
import {
  Plus,
  Search,
  ChevronDown,
  ChevronUp,
  CheckCircle,
  Clock,
  Send,
  Building2,
  ShieldCheck,
  FileText,
  Filter,
  Eye,
  Users,
  Radio,
  Globe,
  Landmark,
  Layers,
  AlertCircle,
  X,
  Download,
  Check,
  CheckSquare,
  Square,
  Sparkles
} from 'lucide-react';

export type TargetSegment =
  | 'ALL_NETWORK'
  | 'COMMERCIAL_BANKS'
  | 'OFIS_MFB'
  | 'MERCHANT_BANKS'
  | 'GOVERNMENT_MDAS'
  | 'SPECIFIC_ORGS';

interface OrgDirectoryItem {
  id: string;
  institutionId?: InstitutionId;
  name: string;
  rcNumber: string;
  category: 'COMMERCIAL_BANK' | 'OFI_MFB' | 'MERCHANT_BANK' | 'GOVERNMENT_MDA';
  categoryLabel: string;
  mdEmail: string;
  complianceEmail: string;
  infoEmail: string;
  treasuryEmail: string;
  operationsEmail: string;
}

const NETWORK_DIRECTORY: OrgDirectoryItem[] = [
  {
    id: 'org_mrd',
    institutionId: 'MERIDIAN_BANK',
    name: 'Meridian Bank Plc',
    rcNumber: 'RC-104928',
    category: 'COMMERCIAL_BANK',
    categoryLabel: 'Commercial Bank (Tier 1)',
    mdEmail: 'md.ceo@meridianbank.ng',
    complianceEmail: 'compliance@meridianbank.ng',
    infoEmail: 'desk@meridianbank.ng',
    treasuryEmail: 'treasury@meridianbank.ng',
    operationsEmail: 'settlement@meridianbank.ng'
  },
  {
    id: 'org_smt',
    institutionId: 'SUMMIT_BANK',
    name: 'Summit Bank Plc',
    rcNumber: 'RC-209482',
    category: 'COMMERCIAL_BANK',
    categoryLabel: 'Commercial Bank (Tier 1)',
    mdEmail: 'md.ceo@summitbank.ng',
    complianceEmail: 'compliance@summitbank.ng',
    infoEmail: 'info@summitbank.ng',
    treasuryEmail: 'treasury@summitbank.ng',
    operationsEmail: 'settlement@summitbank.ng'
  },
  {
    id: 'org_bnk_nat',
    name: 'Bank National Plc',
    rcNumber: 'RC-038291',
    category: 'COMMERCIAL_BANK',
    categoryLabel: 'Commercial Bank (Tier 1)',
    mdEmail: 'executive.desk@banknational.ng',
    complianceEmail: 'c.compliance@banknational.ng',
    infoEmail: 'corporate@banknational.ng',
    treasuryEmail: 'treasury.ops@banknational.ng',
    operationsEmail: 'ops.settlement@banknational.ng'
  },
  {
    id: 'org_afr_intl',
    name: 'Africa International Bank',
    rcNumber: 'RC-119284',
    category: 'COMMERCIAL_BANK',
    categoryLabel: 'Commercial Bank (Tier 2)',
    mdEmail: 'md@africaintlbank.ng',
    complianceEmail: 'mlro.compliance@africaintlbank.ng',
    infoEmail: 'desk@africaintlbank.ng',
    treasuryEmail: 'treasury@africaintlbank.ng',
    operationsEmail: 'settlement@africaintlbank.ng'
  },
  {
    id: 'org_zenith',
    name: 'Zenith Interbank Corporation',
    rcNumber: 'RC-094822',
    category: 'COMMERCIAL_BANK',
    categoryLabel: 'Commercial Bank (Tier 1)',
    mdEmail: 'md.office@zenithinterbank.ng',
    complianceEmail: 'compliance@zenithinterbank.ng',
    infoEmail: 'enquiries@zenithinterbank.ng',
    treasuryEmail: 'treasury@zenithinterbank.ng',
    operationsEmail: 'ops@zenithinterbank.ng'
  },
  {
    id: 'org_first_sov',
    name: 'First Sovereign Bank of Nigeria',
    rcNumber: 'RC-002934',
    category: 'COMMERCIAL_BANK',
    categoryLabel: 'Commercial Bank (Tier 1)',
    mdEmail: 'gmd@firstsovereign.ng',
    complianceEmail: 'regulatory.compliance@firstsovereign.ng',
    infoEmail: 'corporate@firstsovereign.ng',
    treasuryEmail: 'globalmarkets@firstsovereign.ng',
    operationsEmail: 'rtgs.ops@firstsovereign.ng'
  },
  {
    id: 'org_hmfb',
    institutionId: 'HORIZON_MFB',
    name: 'Horizon Microfinance Bank Ltd',
    rcNumber: 'RC-589301',
    category: 'OFI_MFB',
    categoryLabel: 'OFI / National Microfinance Bank',
    mdEmail: 'md@horizonmfb.ng',
    complianceEmail: 'compliance@horizonmfb.ng',
    infoEmail: 'info@horizonmfb.ng',
    treasuryEmail: 'finance@horizonmfb.ng',
    operationsEmail: 'clearing@horizonmfb.ng'
  },
  {
    id: 'org_mut_mfb',
    name: 'Mutual Trust Microfinance Bank',
    rcNumber: 'RC-482019',
    category: 'OFI_MFB',
    categoryLabel: 'OFI / State Microfinance Bank',
    mdEmail: 'md@mutualtrustmfb.ng',
    complianceEmail: 'control@mutualtrustmfb.ng',
    infoEmail: 'info@mutualtrustmfb.ng',
    treasuryEmail: 'treasury@mutualtrustmfb.ng',
    operationsEmail: 'ops@mutualtrustmfb.ng'
  },
  {
    id: 'org_inf_mort',
    name: 'Infinity Primary Mortgage Bank',
    rcNumber: 'RC-392019',
    category: 'OFI_MFB',
    categoryLabel: 'OFI / Primary Mortgage Institution',
    mdEmail: 'ceo@infinitymortgage.ng',
    complianceEmail: 'compliance@infinitymortgage.ng',
    infoEmail: 'info@infinitymortgage.ng',
    treasuryEmail: 'treasury@infinitymortgage.ng',
    operationsEmail: 'settlement@infinitymortgage.ng'
  },
  {
    id: 'org_coronation_mb',
    name: 'Coronation Merchant Bank',
    rcNumber: 'RC-204910',
    category: 'MERCHANT_BANK',
    categoryLabel: 'Merchant Bank & Issuing House',
    mdEmail: 'md@coronationmb.ng',
    complianceEmail: 'regulatory@coronationmb.ng',
    infoEmail: 'info@coronationmb.ng',
    treasuryEmail: 'fixedincome@coronationmb.ng',
    operationsEmail: 'operations@coronationmb.ng'
  },
  {
    id: 'org_fbnq_mb',
    name: 'FBNQuest Merchant Bank',
    rcNumber: 'RC-192840',
    category: 'MERCHANT_BANK',
    categoryLabel: 'Merchant Bank',
    mdEmail: 'md@fbnquestmb.ng',
    complianceEmail: 'compliance@fbnquestmb.ng',
    infoEmail: 'enquiries@fbnquestmb.ng',
    treasuryEmail: 'markets@fbnquestmb.ng',
    operationsEmail: 'settlements@fbnquestmb.ng'
  },
  {
    id: 'org_frsa',
    institutionId: 'FRSA',
    name: 'Federal Revenue Services Agency (FRSA)',
    rcNumber: 'MDA-FED-0482',
    category: 'GOVERNMENT_MDA',
    categoryLabel: 'Federal Government MDA',
    mdEmail: 'director.general@frsa.gov.ng',
    complianceEmail: 'legal.enforcement@frsa.gov.ng',
    infoEmail: 'info@frsa.gov.ng',
    treasuryEmail: 'revenue.accounts@frsa.gov.ng',
    operationsEmail: 'tsa.reconciliation@frsa.gov.ng'
  },
  {
    id: 'org_nfiu',
    name: 'Nigerian Financial Intelligence Unit (NFIU)',
    rcNumber: 'MDA-FED-0092',
    category: 'GOVERNMENT_MDA',
    categoryLabel: 'Federal Statutory MDA',
    mdEmail: 'director@nfiu.gov.ng',
    complianceEmail: 'aml.desk@nfiu.gov.ng',
    infoEmail: 'contact@nfiu.gov.ng',
    treasuryEmail: 'finance@nfiu.gov.ng',
    operationsEmail: 'systems@nfiu.gov.ng'
  }
];

interface BroadcastRecord {
  id: string;
  subject: string;
  channel: 'Email' | 'Notification' | 'SMS' | 'Multi-Channel';
  scope: string;
  scopeType: TargetSegment;
  status: 'Sent' | 'Delivered' | 'Partially Acknowledged' | 'Fully Acknowledged';
  recipientsCount: number;
  created: string;
  issuer: string;
  bodyPreview: string;
  priority: 'CRITICAL' | 'HIGH' | 'STANDARD';
  acknowledgedCount: number;
  requiresAck: boolean;
}

const INITIAL_BROADCASTS: BroadcastRecord[] = [
  {
    id: 'BC-202609-0004',
    subject: 'Review of Document from Fred Department',
    channel: 'Notification',
    scope: 'Sector',
    scopeType: 'COMMERCIAL_BANKS',
    status: 'Sent',
    recipientsCount: 9,
    created: '9/9/2026',
    issuer: 'Central Bank of Nigeria (Banking Supervision)',
    bodyPreview: 'Immediate review required regarding cross-border correspondent settlement document documentation from Fred Department.',
    priority: 'HIGH',
    acknowledgedCount: 7,
    requiresAck: true
  },
  {
    id: 'BC-202609-0003',
    subject: 'Compliance to ISO20022 Standards',
    channel: 'Notification',
    scope: 'Sector',
    scopeType: 'ALL_NETWORK',
    status: 'Sent',
    recipientsCount: 9,
    created: '9/7/2026',
    issuer: 'Central Bank of Nigeria (Payment System Management)',
    bodyPreview: 'Mandatory technical conformance circular for ISO 20022 pacs.008, pacs.009, and camt.053 message structures across all payment corridors.',
    priority: 'CRITICAL',
    acknowledgedCount: 9,
    requiresAck: true
  },
  {
    id: 'BC-202609-0002',
    subject: 'Interbank Settlement Window Maintenance Notice',
    channel: 'Email',
    scope: 'All Banks',
    scopeType: 'COMMERCIAL_BANKS',
    status: 'Sent',
    recipientsCount: 24,
    created: '9/5/2026',
    issuer: 'Central Bank of Nigeria (Financial Markets Directorate)',
    bodyPreview: 'Please be advised that the CBN RTGS and S4 interbank settlement systems will undergo scheduled routine synchronization between 18:00 WAT and 20:00 WAT.',
    priority: 'STANDARD',
    acknowledgedCount: 21,
    requiresAck: false
  },
  {
    id: 'BC-202609-0001',
    subject: 'MDA Treasury Single Account (TSA) Remittance Window Guidelines',
    channel: 'Multi-Channel',
    scope: 'Government MDAs',
    scopeType: 'GOVERNMENT_MDAS',
    status: 'Sent',
    recipientsCount: 4,
    created: '9/1/2026',
    issuer: 'Federal Revenue Services Agency (FRSA)',
    bodyPreview: 'Statutory circular to all collecting deposit money banks and public agencies on direct automated TSA credit reconciliation.',
    priority: 'HIGH',
    acknowledgedCount: 4,
    requiresAck: true
  }
];

export const NoticesView: React.FC = () => {
  const {
    activePersona,
    activeInstitution,
    broadcastCircular
  } = useInstitution();

  const isRegulatorOrMda =
    activeInstitution.id === 'CBN' ||
    activeInstitution.id === 'FRSA' ||
    activeInstitution.type === 'REGULATOR' ||
    activeInstitution.type === 'FEDERAL_MDA' ||
    activeInstitution.type === 'STATE_MDA';

  if (!isRegulatorOrMda) {
    return (
      <div className="p-8 max-w-3xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6 text-amber-700" />
          </div>
          <h2 className="text-lg font-extrabold text-slate-950">Broadcast Module Restricted</h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Creating and managing network broadcasts is restricted to the <strong>Central Bank of Nigeria (CBN)</strong> and authorised <strong>Government MDAs</strong>. Commercial Banks and OFIs receive circulars via Notifications and Inbox.
          </p>
        </div>
      </div>
    );
  }

  // Tabs: 'LIST' or 'COMPOSE'
  const [activeTab, setActiveTab] = useState<'LIST' | 'COMPOSE'>('LIST');

  // Broadcasts state
  const [broadcasts, setBroadcasts] = useState<BroadcastRecord[]>(INITIAL_BROADCASTS);
  const [selectedDocket, setSelectedDocket] = useState<BroadcastRecord | null>(null);
  const [isPreviewRecipientsOpen, setIsPreviewRecipientsOpen] = useState<boolean>(false);
  const [filterScope, setFilterScope] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Form State
  const [channel, setChannel] = useState<'Email' | 'Notification' | 'SMS' | 'Multi-Channel'>('Email');
  const [targetSegment, setTargetSegment] = useState<TargetSegment>('SPECIFIC_ORGS');
  const [selectedOrgIds, setSelectedOrgIds] = useState<string[]>(['org_bnk_nat', 'org_afr_intl']);
  const [orgSearchTerm, setOrgSearchTerm] = useState<string>('');
  const [selectedRoles, setSelectedRoles] = useState({
    mdCeo: true,
    compliance: true,
    info: false,
    treasury: true,
    operations: true
  });
  const [subject, setSubject] = useState<string>('');
  const [priority, setPriority] = useState<'CRITICAL' | 'HIGH' | 'STANDARD'>('HIGH');
  const [classification, setClassification] = useState<string>('REGULATORY_DIRECTIVE');
  const [requiresAck, setRequiresAck] = useState<boolean>(true);
  const [bodyText, setBodyText] = useState<string>('');
  const [refNumber, setRefNumber] = useState<string>(
    `BC-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-0005`
  );

  // Compute targeted organizations based on segment
  const targetedOrganizations = useMemo(() => {
    switch (targetSegment) {
      case 'ALL_NETWORK':
        return NETWORK_DIRECTORY;
      case 'COMMERCIAL_BANKS':
        return NETWORK_DIRECTORY.filter(o => o.category === 'COMMERCIAL_BANK');
      case 'OFIS_MFB':
        return NETWORK_DIRECTORY.filter(o => o.category === 'OFI_MFB');
      case 'MERCHANT_BANKS':
        return NETWORK_DIRECTORY.filter(o => o.category === 'MERCHANT_BANK');
      case 'GOVERNMENT_MDAS':
        return NETWORK_DIRECTORY.filter(o => o.category === 'GOVERNMENT_MDA');
      case 'SPECIFIC_ORGS':
      default:
        return NETWORK_DIRECTORY.filter(o => selectedOrgIds.includes(o.id));
    }
  }, [targetSegment, selectedOrgIds]);

  // Total inboxes targeted
  const totalInboxesTargeted = useMemo(() => {
    let rolesPerOrg = 0;
    if (selectedRoles.mdCeo) rolesPerOrg += 1;
    if (selectedRoles.compliance) rolesPerOrg += 1;
    if (selectedRoles.info) rolesPerOrg += 1;
    if (selectedRoles.treasury) rolesPerOrg += 1;
    if (selectedRoles.operations) rolesPerOrg += 1;
    return targetedOrganizations.length * Math.max(1, rolesPerOrg);
  }, [targetedOrganizations, selectedRoles]);

  // Quick template inserters
  const handleInsertTemplate = (type: 'SETTLEMENT' | 'COMPLIANCE' | 'OFI') => {
    if (type === 'SETTLEMENT') {
      setSubject('Directive on RTGS Settlement Cut-Off Extension & Weekend Window');
      setTargetSegment('COMMERCIAL_BANKS');
      setPriority('CRITICAL');
      setRequiresAck(true);
      setBodyText(
        `Pursuant to the powers conferred on the Central Bank of Nigeria under BOFIA 2020:\n\n1. All licensed Commercial Banks, Merchant Banks, and Switching Centers are hereby notified of a 90-minute operational extension to the interbank RTGS settlement window.\n\n2. Mandatory Actions:\n- All pending bilateral payment settlements must be authorized by 18:30 WAT.\n- All Heads of Operations and Treasury must acknowledge receipt of this directive within two (2) hours.\n\nNon-compliance attracts statutory penalties as stipulated under Section 45 of BOFIA.`
      );
    } else if (type === 'COMPLIANCE') {
      setSubject('Compliance Notice: Enforcement of ISO 20022 Cross-Border Message Formats');
      setTargetSegment('ALL_NETWORK');
      setPriority('HIGH');
      setRequiresAck(true);
      setBodyText(
        `To All Regulated Financial Institutions:\n\nIn furtherance of Nigeria's sovereign digital payments roadmap, this circular prescribes strict adherence to ISO 20022 messaging syntax for all interbank funds transfers and customer-initiated payment requests.\n\nEffective immediately, messages lacking valid NUBAN verification and BIC destination routing codes will be rejected by the central switch.`
      );
    } else {
      setSubject('Prudential Liquidity & Capital Adequacy Reporting for OFIs & Microfinance Banks');
      setTargetSegment('OFIS_MFB');
      setPriority('STANDARD');
      setRequiresAck(true);
      setBodyText(
        `To All Managing Directors and Heads of Internal Control, Licensed Microfinance Banks:\n\nPlease find attached the revised prudential returns reporting calendar for the current quarter.\n\nAll submissions must be uploaded via the Sovereign Messages Regulatory Data Portal no later than the 15th working day of the month.`
      );
    }
  };

  const handleToggleOrg = (orgId: string) => {
    setSelectedOrgIds(prev =>
      prev.includes(orgId) ? prev.filter(id => id !== orgId) : [...prev, orgId]
    );
  };

  const handleSelectAllOrgs = () => {
    const ids = NETWORK_DIRECTORY.map(o => o.id);
    setSelectedOrgIds(ids);
  };

  const handleDeselectAllOrgs = () => {
    setSelectedOrgIds([]);
  };

  // Filtered organizations in the dropdown selector
  const filteredDirectory = useMemo(() => {
    if (!orgSearchTerm.trim()) return NETWORK_DIRECTORY;
    const term = orgSearchTerm.toLowerCase();
    return NETWORK_DIRECTORY.filter(
      o => o.name.toLowerCase().includes(term) || o.categoryLabel.toLowerCase().includes(term)
    );
  }, [orgSearchTerm]);

  // Dispatch circular
  const handleDispatch = () => {
    if (!subject.trim()) {
      alert('Please enter a broadcast subject.');
      return;
    }

    if (targetedOrganizations.length === 0) {
      alert('Please select at least one target organization or segment.');
      return;
    }

    // Call context broadcastCircular
    let contextScope: 'ALL_INSTITUTIONS' | 'COMMERCIAL_BANKS' | 'OFI_ONLY' | 'GOVERNMENT_ENTITIES' | 'SPECIFIC_ORGS' = 'SPECIFIC_ORGS';
    if (targetSegment === 'ALL_NETWORK') contextScope = 'ALL_INSTITUTIONS';
    else if (targetSegment === 'COMMERCIAL_BANKS') contextScope = 'COMMERCIAL_BANKS';
    else if (targetSegment === 'OFIS_MFB') contextScope = 'OFI_ONLY';
    else if (targetSegment === 'GOVERNMENT_MDAS') contextScope = 'GOVERNMENT_ENTITIES';

    const selectedInstIds = targetedOrganizations
      .map(o => o.institutionId)
      .filter((id): id is InstitutionId => Boolean(id));

    broadcastCircular({
      subject,
      channel: channel === 'Multi-Channel' ? 'Email' : channel,
      targetRoles: {
        mdCeo: selectedRoles.mdCeo,
        compliance: selectedRoles.compliance,
        info: selectedRoles.info,
        treasury: selectedRoles.treasury,
        operations: selectedRoles.operations
      },
      targetScope: contextScope,
      selectedOrgIds: selectedInstIds,
      priority,
      referenceNumber: refNumber,
      contentMarkdown: bodyText || subject,
      requiresAcknowledgement: requiresAck
    });

    // Add to local broadcast list
    const scopeLabel =
      targetSegment === 'ALL_NETWORK'
        ? 'Entire Network'
        : targetSegment === 'COMMERCIAL_BANKS'
        ? 'Commercial Banks'
        : targetSegment === 'OFIS_MFB'
        ? 'OFIs & MFBs'
        : targetSegment === 'MERCHANT_BANKS'
        ? 'Merchant Banks'
        : targetSegment === 'GOVERNMENT_MDAS'
        ? 'Government MDAs'
        : 'Specific Orgs';

    const newRecord: BroadcastRecord = {
      id: refNumber,
      subject,
      channel,
      scope: scopeLabel,
      scopeType: targetSegment,
      status: 'Sent',
      recipientsCount: targetedOrganizations.length,
      created: `${new Date().getMonth() + 1}/${new Date().getDate()}/${new Date().getFullYear()}`,
      issuer: `${activeInstitution.displayName} (${activePersona.department || 'Regulatory Directorate'})`,
      bodyPreview: bodyText.slice(0, 160) || subject,
      priority,
      acknowledgedCount: 0,
      requiresAck
    };

    setBroadcasts(prev => [newRecord, ...prev]);
    setActiveTab('LIST');
  };

  // Filtered broadcast table
  const displayedBroadcasts = useMemo(() => {
    return broadcasts.filter(b => {
      const matchesSearch =
        searchQuery === '' ||
        b.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.scope.toLowerCase().includes(searchQuery.toLowerCase());

      if (!matchesSearch) return false;
      if (filterScope === 'ALL') return true;
      if (filterScope === 'COMMERCIAL_BANKS') return b.scopeType === 'COMMERCIAL_BANKS';
      if (filterScope === 'ALL_NETWORK') return b.scopeType === 'ALL_NETWORK';
      if (filterScope === 'OFIS_MFB') return b.scopeType === 'OFIS_MFB';
      if (filterScope === 'GOVERNMENT_MDAS') return b.scopeType === 'GOVERNMENT_MDAS';
      return true;
    });
  }, [broadcasts, searchQuery, filterScope]);

  return (
    <div className="p-8 space-y-6 text-slate-900 max-w-7xl mx-auto overflow-y-auto">
      {/* Regulator / MDA Authority Badge */}
      {isRegulatorOrMda && (
        <div className="bg-gradient-to-r from-emerald-900 via-[#008751] to-teal-900 text-white rounded-2xl p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 border border-emerald-600/30">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center border border-white/20">
              <Landmark className="w-5 h-5 text-emerald-200" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-extrabold text-sm tracking-wide">
                  {activeInstitution.displayName}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-200 text-[10px] font-bold border border-emerald-400/30">
                  APEX SOVEREIGN AUTHORITY
                </span>
              </div>
              <p className="text-xs text-emerald-100 font-medium">
                Connected Persona: <strong className="text-white">{activePersona.name}</strong> •{' '}
                {activePersona.title} ({activePersona.department || 'Banking Supervision'})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-emerald-100 bg-white/10 px-3 py-1.5 rounded-xl border border-white/15">
              Sector Broadcast Channel: Active
            </span>
          </div>
        </div>
      )}

      {/* Top Page Header (Matching Screenshot Reference) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950">Broadcast</h1>
          <p className="text-xs text-slate-500 mt-0.5 font-normal">
            Compose and send broadcasts to organizations or platform users
          </p>
        </div>

        {activeTab === 'LIST' ? (
          <button
            onClick={() => {
              setActiveTab('COMPOSE');
              setSubject('');
              setBodyText('');
              setRefNumber(`BC-${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`);
            }}
            className="px-5 py-2.5 bg-[#008751] hover:bg-[#006e42] text-white font-bold text-xs rounded-xl shadow-md transition cursor-pointer flex items-center gap-2"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>+ New Broadcast</span>
          </button>
        ) : (
          <button
            onClick={() => setActiveTab('LIST')}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer flex items-center gap-2"
          >
            <span>← Back to Broadcasts</span>
          </button>
        )}
      </div>

      {activeTab === 'LIST' ? (
        /* Broadcast Table View (Matching Screenshot 3) */
        <div className="space-y-4">
          {/* Quick Filter bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200/90 shadow-sm">
            <div className="flex items-center space-x-1.5 overflow-x-auto text-xs">
              <button
                onClick={() => setFilterScope('ALL')}
                className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition ${
                  filterScope === 'ALL'
                    ? 'bg-[#008751] text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                All Broadcasts ({broadcasts.length})
              </button>
              <button
                onClick={() => setFilterScope('COMMERCIAL_BANKS')}
                className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition ${
                  filterScope === 'COMMERCIAL_BANKS'
                    ? 'bg-[#008751] text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Commercial Banks
              </button>
              <button
                onClick={() => setFilterScope('ALL_NETWORK')}
                className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition ${
                  filterScope === 'ALL_NETWORK'
                    ? 'bg-[#008751] text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Entire Network
              </button>
              <button
                onClick={() => setFilterScope('GOVERNMENT_MDAS')}
                className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer transition ${
                  filterScope === 'GOVERNMENT_MDAS'
                    ? 'bg-[#008751] text-white'
                    : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                Government MDAs
              </button>
            </div>

            <div className="relative min-w-[240px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search reference, subject..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#008751]"
              />
            </div>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                    <th className="py-4 px-6">REFERENCE</th>
                    <th className="py-4 px-6">SUBJECT</th>
                    <th className="py-4 px-4">CHANNEL</th>
                    <th className="py-4 px-4">SCOPE</th>
                    <th className="py-4 px-4">STATUS</th>
                    <th className="py-4 px-4">RECIPIENTS</th>
                    <th className="py-4 px-6">CREATED</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans">
                  {displayedBroadcasts.map(bc => (
                    <tr
                      key={bc.id}
                      onClick={() => setSelectedDocket(bc)}
                      className="hover:bg-slate-50/80 transition cursor-pointer group"
                    >
                      <td className="py-4 px-6 font-mono font-semibold text-slate-600 text-[11px] group-hover:text-[#008751]">
                        {bc.id}
                      </td>

                      <td className="py-4 px-6">
                        <div className="font-bold text-slate-950 flex items-center space-x-2">
                          <span>{bc.subject}</span>
                          {bc.priority === 'CRITICAL' && (
                            <span className="px-1.5 py-0.5 rounded bg-red-100 text-red-700 text-[9px] font-extrabold uppercase">
                              CRITICAL
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                          {bc.bodyPreview}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        <span className="inline-flex items-center px-2.5 py-1 bg-cyan-50 text-cyan-700 border border-cyan-200 rounded-full text-[10px] font-bold">
                          {bc.channel}
                        </span>
                      </td>

                      <td className="py-4 px-4 text-slate-600 font-medium">
                        <span className="px-2 py-0.5 bg-slate-100 rounded-md font-semibold text-[11px] text-slate-700">
                          {bc.scope}
                        </span>
                      </td>

                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                          <span>{bc.status}</span>
                        </span>
                      </td>

                      <td className="py-4 px-4 font-bold text-slate-800 font-mono">
                        <div className="flex items-center space-x-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400" />
                          <span>{bc.recipientsCount}</span>
                        </div>
                      </td>

                      <td className="py-4 px-6 font-mono text-slate-500">
                        <div className="flex items-center justify-between">
                          <span>{bc.created}</span>
                          <ChevronDown className="w-4 h-4 text-slate-400 group-hover:text-[#008751] transition" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        /* Compose Broadcast Form (Matching Screenshot 1 & Extended for Segments) */
        <div className="bg-white border border-slate-200/90 rounded-2xl shadow-sm p-8 space-y-6 max-w-4xl mx-auto">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="font-extrabold text-base text-slate-950">
                Compose Broadcast
              </h2>
              <p className="text-xs text-slate-500">
                Centralized regulatory dispatch to commercial banks, OFIs, and public MDAs
              </p>
            </div>

            {/* Quick Templates for Regulators */}
            <div className="flex items-center space-x-2">
              <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-[#008751]" /> Quick Load:
              </span>
              <button
                type="button"
                onClick={() => handleInsertTemplate('SETTLEMENT')}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 font-bold px-2 py-1 rounded text-slate-700 cursor-pointer"
              >
                RTGS Window
              </button>
              <button
                type="button"
                onClick={() => handleInsertTemplate('COMPLIANCE')}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 font-bold px-2 py-1 rounded text-slate-700 cursor-pointer"
              >
                ISO 20022
              </button>
              <button
                type="button"
                onClick={() => handleInsertTemplate('OFI')}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 font-bold px-2 py-1 rounded text-slate-700 cursor-pointer"
              >
                OFIs & MFBs
              </button>
            </div>
          </div>

          <div className="space-y-6 text-xs">
            {/* Channel Selection */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold">Channel</label>
              <select
                value={channel}
                onChange={e => setChannel(e.target.value as any)}
                className="w-64 bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-slate-900 font-medium focus:outline-none focus:border-[#008751]"
              >
                <option value="Email">Email</option>
                <option value="Notification">Notification</option>
                <option value="SMS">SMS</option>
                <option value="Multi-Channel">Multi-Channel (Email + Notification + SMS)</option>
              </select>
            </div>

            {/* Email Target Checkboxes (Matching Screenshot 1) */}
            <div className="space-y-1.5">
              <label className="block text-slate-500 font-normal">
                Email Target{' '}
                <span className="text-[11px] text-slate-400">
                  (select which org email addresses to send to)
                </span>
              </label>
              <div className="flex flex-wrap items-center gap-4 pt-1 font-bold text-slate-800">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedRoles.mdCeo}
                    onChange={e =>
                      setSelectedRoles(prev => ({ ...prev, mdCeo: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#008751] rounded"
                  />
                  <span>MD / CEO</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedRoles.compliance}
                    onChange={e =>
                      setSelectedRoles(prev => ({ ...prev, compliance: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#008751] rounded"
                  />
                  <span>Compliance</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedRoles.info}
                    onChange={e =>
                      setSelectedRoles(prev => ({ ...prev, info: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#008751] rounded"
                  />
                  <span>Info</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedRoles.treasury}
                    onChange={e =>
                      setSelectedRoles(prev => ({ ...prev, treasury: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#008751] rounded"
                  />
                  <span>Head of Treasury</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedRoles.operations}
                    onChange={e =>
                      setSelectedRoles(prev => ({ ...prev, operations: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#008751] rounded"
                  />
                  <span>Head of Operations</span>
                </label>
              </div>
            </div>

            {/* Recipients & Segment Selection (Matching Screenshot 1 + Sector Segment Targeting) */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-slate-700 font-bold">Recipients</label>
                <button
                  type="button"
                  onClick={() => setIsPreviewRecipientsOpen(true)}
                  className="text-[#008751] font-bold text-xs hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview Recipient Roster ({targetedOrganizations.length} Orgs)</span>
                </button>
              </div>

              <div className="p-5 bg-slate-50/70 border border-slate-200/80 rounded-2xl space-y-4">
                {/* 1. Recipient Scope Dropdown */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-slate-400 font-mono font-bold">1.</span>
                    <select
                      value={targetSegment}
                      onChange={e => setTargetSegment(e.target.value as TargetSegment)}
                      className="bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 font-bold focus:outline-none focus:border-[#008751] text-xs shadow-sm"
                    >
                      <option value="SPECIFIC_ORGS">Specific Organization</option>
                      <option value="ALL_NETWORK">
                        Entire Network (All Commercial Banks, OFIs & MDAs)
                      </option>
                      <option value="COMMERCIAL_BANKS">
                        Commercial Banks (Tier 1 & Tier 2 Only)
                      </option>
                      <option value="OFIS_MFB">
                        Other Financial Institutions (OFIs & Microfinance Banks)
                      </option>
                      <option value="MERCHANT_BANKS">
                        Merchant Banks & Discount Houses
                      </option>
                      <option value="GOVERNMENT_MDAS">
                        Government MDAs & Public Entities
                      </option>
                    </select>
                  </div>

                  {/* Dynamic Summary Chip */}
                  <div className="flex items-center space-x-2 text-[11px] font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-slate-200">
                    <Users className="w-3.5 h-3.5 text-[#008751]" />
                    <span>
                      Targeting <strong className="text-slate-900">{targetedOrganizations.length}</strong> orgs •{' '}
                      <strong className="text-[#008751]">{totalInboxesTargeted}</strong> executive inboxes
                    </span>
                  </div>
                </div>

                {/* Segment Explanation Banner if Whole Segment Selected */}
                {targetSegment !== 'SPECIFIC_ORGS' && (
                  <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/60 text-slate-700 flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-[#008751] shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <div className="font-bold text-slate-900">
                        {targetSegment === 'ALL_NETWORK' && 'Broadcasting to the Complete Financial Network'}
                        {targetSegment === 'COMMERCIAL_BANKS' && 'Broadcasting to All Commercial Banks (Tier 1 & Tier 2)'}
                        {targetSegment === 'OFIS_MFB' && 'Broadcasting to Other Financial Institutions & Microfinance Banks'}
                        {targetSegment === 'MERCHANT_BANKS' && 'Broadcasting to Wholesale Merchant Banks & Issuing Houses'}
                        {targetSegment === 'GOVERNMENT_MDAS' && 'Broadcasting to Federal Ministries, Departments & Agencies'}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        {targetSegment === 'ALL_NETWORK' &&
                          'All commercial banks, merchant banks, microfinance banks, and MDAs will receive this circular via designated executive endpoints.'}
                        {targetSegment === 'COMMERCIAL_BANKS' &&
                          'Includes Meridian Bank, Summit Bank, Bank National Plc, Africa International Bank, Zenith, Access, and all DMBs.'}
                        {targetSegment === 'OFIS_MFB' &&
                          'Includes Horizon MFB, Mutual Trust MFB, Infinity Primary Mortgage Bank, and all registered OFIs.'}
                        {targetSegment === 'MERCHANT_BANKS' &&
                          'Includes Coronation Merchant Bank, FBNQuest Merchant Bank, Nova Merchant Bank, and wholesale discount institutions.'}
                        {targetSegment === 'GOVERNMENT_MDAS' &&
                          'Includes Federal Revenue Services Agency (FRSA), Nigerian Financial Intelligence Unit (NFIU), and related statutory agencies.'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Specific Organizations Picker (Matches Screenshot 1) */}
                {targetSegment === 'SPECIFIC_ORGS' ? (
                  <div className="space-y-2 pl-6">
                    <div className="flex items-center justify-between">
                      <div className="relative flex-1 max-w-md">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          type="text"
                          value={orgSearchTerm}
                          onChange={e => setOrgSearchTerm(e.target.value)}
                          placeholder="Search organizations..."
                          className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#008751]"
                        />
                      </div>

                      <div className="flex items-center space-x-2 text-[11px] font-bold">
                        <button
                          type="button"
                          onClick={handleSelectAllOrgs}
                          className="text-[#008751] hover:underline cursor-pointer"
                        >
                          Select All
                        </button>
                        <span className="text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={handleDeselectAllOrgs}
                          className="text-slate-500 hover:underline cursor-pointer"
                        >
                          Clear
                        </button>
                      </div>
                    </div>

                    <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2 text-slate-800 font-medium max-h-52 overflow-y-auto">
                      {filteredDirectory.map(org => {
                        const isChecked = selectedOrgIds.includes(org.id);
                        return (
                          <label
                            key={org.id}
                            className="flex items-center justify-between p-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
                          >
                            <div className="flex items-center space-x-2.5">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleToggleOrg(org.id)}
                                className="w-3.5 h-3.5 accent-[#008751] rounded"
                              />
                              <span className="font-semibold text-slate-900">{org.name}</span>
                              <span className="text-[10px] text-slate-400 font-mono">
                                ({org.rcNumber})
                              </span>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              {org.categoryLabel}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* Segment Preview Chips */
                  <div className="pl-6 space-y-1.5">
                    <span className="text-[11px] font-bold text-slate-500">
                      Targeted Institutions in this Segment:
                    </span>
                    <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto p-2 bg-white rounded-xl border border-slate-200">
                      {targetedOrganizations.map(o => (
                        <span
                          key={o.id}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-50 border border-slate-200 text-slate-700 rounded-lg text-[10px] font-semibold"
                        >
                          <Building2 className="w-3 h-3 text-[#008751]" />
                          <span>{o.name}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Circular Metadata (Ref, Priority, Classification) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
              <div>
                <label className="block text-slate-600 font-bold mb-1 text-[11px]">
                  Circular Reference No.
                </label>
                <input
                  type="text"
                  value={refNumber}
                  onChange={e => setRefNumber(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-mono font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1 text-[11px]">
                  Priority
                </label>
                <select
                  value={priority}
                  onChange={e => setPriority(e.target.value as any)}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900"
                >
                  <option value="CRITICAL">Critical (Immediate Compliance)</option>
                  <option value="HIGH">High Priority (Within 24 Hours)</option>
                  <option value="STANDARD">Standard Advisory</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-600 font-bold mb-1 text-[11px]">
                  Formal Acknowledgment
                </label>
                <label className="flex items-center space-x-2 pt-2 cursor-pointer font-bold text-slate-800">
                  <input
                    type="checkbox"
                    checked={requiresAck}
                    onChange={e => setRequiresAck(e.target.checked)}
                    className="w-4 h-4 accent-[#008751] rounded"
                  />
                  <span>Mandatory Sign-off</span>
                </label>
              </div>
            </div>

            {/* Subject (Matching Screenshot 1) */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold">Subject</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="Broadcast subject..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-slate-900 font-medium focus:outline-none focus:border-[#008751]"
              />
            </div>

            {/* Body Rich Text Input (Matching Screenshot 1) */}
            <div className="space-y-1.5">
              <label className="block text-slate-700 font-bold">Body</label>
              <div className="border border-slate-300 rounded-2xl overflow-hidden bg-white">
                {/* Editor Toolbar (Visual Match) */}
                <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center space-x-3 text-slate-600 text-xs">
                  <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 bg-white border border-slate-200 rounded">
                    14 v
                  </span>
                  <div className="h-4 w-px bg-slate-300" />
                  <button type="button" className="hover:text-slate-900 font-bold p-1">B</button>
                  <button type="button" className="hover:text-slate-900 italic p-1">I</button>
                  <button type="button" className="hover:text-slate-900 underline p-1">U</button>
                  <button type="button" className="hover:text-slate-900 line-through p-1 font-bold">S</button>
                  <div className="h-4 w-px bg-slate-300" />
                  <button type="button" className="hover:text-slate-900 p-1">A</button>
                  <button type="button" className="hover:text-slate-900 p-1">Align</button>
                  <button type="button" className="hover:text-slate-900 p-1">List</button>
                </div>

                <textarea
                  rows={8}
                  value={bodyText}
                  onChange={e => setBodyText(e.target.value)}
                  placeholder="Write your message..."
                  className="w-full p-4 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none resize-none leading-relaxed font-sans"
                />
              </div>
            </div>

            {/* Bottom Actions (Matching Screenshot 1) */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-4 border-t border-slate-100">
              <div className="text-[11px] text-slate-500 font-medium">
                Issuing as: <strong className="text-slate-900">{activePersona.name}</strong> •{' '}
                {activeInstitution.displayName}
              </div>

              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('LIST')}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => setIsPreviewRecipientsOpen(true)}
                  className="px-5 py-2.5 bg-white hover:bg-blue-50 text-blue-700 border border-blue-300 rounded-xl font-bold cursor-pointer transition"
                >
                  Preview Recipients
                </button>
                <button
                  type="button"
                  onClick={handleDispatch}
                  className="px-6 py-2.5 bg-[#008751] hover:bg-[#006e42] text-white font-bold rounded-xl shadow-md cursor-pointer transition flex items-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Save Draft & Send</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Recipient Roster Preview Modal */}
      {isPreviewRecipientsOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <h3 className="font-extrabold text-base text-slate-950">
                  Target Recipient Roster
                </h3>
                <p className="text-xs text-slate-500">
                  Audited roster of institutions and designated executive roles for this broadcast
                </p>
              </div>
              <button
                onClick={() => setIsPreviewRecipientsOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Summary Banner */}
            <div className="px-6 py-3 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between text-xs">
              <span className="font-bold text-emerald-950">
                Segment Scope: {targetSegment.replace(/_/g, ' ')}
              </span>
              <span className="font-extrabold text-[#008751]">
                {targetedOrganizations.length} Institutions • {totalInboxesTargeted} Inboxes
              </span>
            </div>

            {/* Table of Recipients */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase text-[10px]">
                    <th className="py-2">ORGANIZATION</th>
                    <th className="py-2">LICENSE CATEGORY</th>
                    <th className="py-2">TARGETED ROLES</th>
                    <th className="py-2">DESIGNATED DISPATCH ENDPOINTS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {targetedOrganizations.map(org => (
                    <tr key={org.id} className="hover:bg-slate-50">
                      <td className="py-3 font-bold text-slate-900">
                        {org.name}
                        <div className="text-[10px] text-slate-400 font-mono font-normal">
                          {org.rcNumber}
                        </div>
                      </td>
                      <td className="py-3">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                          {org.categoryLabel}
                        </span>
                      </td>
                      <td className="py-3 text-[11px] text-slate-700">
                        <div className="flex flex-wrap gap-1">
                          {selectedRoles.mdCeo && (
                            <span className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[9px]">
                              MD/CEO
                            </span>
                          )}
                          {selectedRoles.compliance && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[9px]">
                              Compliance
                            </span>
                          )}
                          {selectedRoles.treasury && (
                            <span className="px-1.5 py-0.5 rounded bg-purple-50 text-purple-700 font-bold text-[9px]">
                              Treasury
                            </span>
                          )}
                          {selectedRoles.operations && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 font-bold text-[9px]">
                              Operations
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 font-mono text-[10px] text-slate-500">
                        <div>{org.complianceEmail}</div>
                        {selectedRoles.mdCeo && <div>{org.mdEmail}</div>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end items-center space-x-3">
              <button
                type="button"
                onClick={() => setIsPreviewRecipientsOpen(false)}
                className="px-5 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delivery Docket & Acknowledgment Audit Modal */}
      {selectedDocket && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-mono text-xs font-bold text-slate-500">
                    {selectedDocket.id}
                  </span>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full text-[10px] font-bold">
                    {selectedDocket.status}
                  </span>
                </div>
                <h3 className="font-extrabold text-base text-slate-950 mt-1">
                  {selectedDocket.subject}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDocket(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs">
              {/* Metadata strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px]">
                <div>
                  <span className="text-slate-400 block font-bold">Issuing Authority</span>
                  <span className="font-bold text-slate-900">{selectedDocket.issuer}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">Channel</span>
                  <span className="font-bold text-slate-900">{selectedDocket.channel}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">Target Scope</span>
                  <span className="font-bold text-slate-900">{selectedDocket.scope}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-bold">Date Created</span>
                  <span className="font-bold text-slate-900">{selectedDocket.created}</span>
                </div>
              </div>

              {/* Progress Bar of Acknowledgments */}
              {selectedDocket.requiresAck && (
                <div className="p-4 bg-emerald-50/50 border border-emerald-200/60 rounded-xl space-y-2">
                  <div className="flex justify-between items-center font-bold text-xs">
                    <span className="text-slate-800">Regulatory Acknowledgment Progress</span>
                    <span className="text-[#008751]">
                      {selectedDocket.acknowledgedCount} of {selectedDocket.recipientsCount} Institutions Signed
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-[#008751] h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.round(
                          (selectedDocket.acknowledgedCount / selectedDocket.recipientsCount) * 100
                        )}%`
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Message Payload */}
              <div className="space-y-1.5">
                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  Official Message Content
                </span>
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-slate-800 leading-relaxed font-sans whitespace-pre-wrap">
                  {selectedDocket.bodyPreview}
                </div>
              </div>

              {/* Recipient institutions acknowledgment docket */}
              <div className="space-y-2">
                <span className="text-slate-500 font-bold uppercase text-[10px] tracking-wider">
                  Institution Delivery & Sign-off Audit
                </span>
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px] border-b border-slate-200">
                        <th className="py-2.5 px-4">PARTICIPANT</th>
                        <th className="py-2.5 px-4">SECTOR</th>
                        <th className="py-2.5 px-4">STATUS</th>
                        <th className="py-2.5 px-4">SIGNATORY</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-900">Meridian Bank Plc</td>
                        <td className="py-2.5 px-4 text-slate-500">Commercial Bank</td>
                        <td className="py-2.5 px-4">
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[10px]">
                            <Check className="w-3 h-3 text-emerald-600" /> Acknowledged
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-700">Ada Okafor (Treasury)</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-900">Summit Bank Plc</td>
                        <td className="py-2.5 px-4 text-slate-500">Commercial Bank</td>
                        <td className="py-2.5 px-4">
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[10px]">
                            <Check className="w-3 h-3 text-emerald-600" /> Acknowledged
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-700">Sanusi Garba (Compliance)</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-900">Horizon Microfinance Bank</td>
                        <td className="py-2.5 px-4 text-slate-500">OFI / MFB</td>
                        <td className="py-2.5 px-4">
                          <span className="inline-flex items-center gap-1 text-blue-700 font-bold text-[10px]">
                            <Clock className="w-3 h-3 text-blue-600" /> Delivered
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-400">Pending Sign-off</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 px-4 font-bold text-slate-900">Bank National Plc</td>
                        <td className="py-2.5 px-4 text-slate-500">Commercial Bank</td>
                        <td className="py-2.5 px-4">
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold text-[10px]">
                            <Check className="w-3 h-3 text-emerald-600" /> Acknowledged
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-medium text-slate-700">Executive Desk</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-mono">
                Cryptographic Audit Hash: 0x8a92...ef41
              </span>
              <button
                type="button"
                onClick={() => setSelectedDocket(null)}
                className="px-5 py-2 bg-[#008751] hover:bg-[#006e42] text-white font-bold rounded-xl text-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
