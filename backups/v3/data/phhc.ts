import { CaseTypeOption, SavedCase, SearchTabMeta } from '../types';

export const PHHC_BASE_URL = 'https://new.phhc.gov.in';
export const PHHC_CASE_NO_URL = 'https://new.phhc.gov.in/case-status/case-no';
export const PHHC_STATUS_CHECK_SCRIPT = `(function() {
  var statusEls = Array.prototype.slice.call(document.querySelectorAll('*'));
  var statusEl = statusEls.find(function(el) {
    var txt = (el.textContent || '').trim();
    return txt.length > 5 && txt.length < 150 && 
           (txt.toUpperCase().includes('DISPOSED') || txt.toUpperCase().includes('STATUS:'));
  });

  if (statusEl && window.ReactNativeWebView) {
    window.ReactNativeWebView.postMessage(JSON.stringify({
      type: 'phhc-status-result',
      statusText: statusEl.textContent
    }));
  }
})(); true;`;

export const PHHC_LEGACY_URL = 'https://phhc.gov.in';
export const ECOURTS_HC_URL = 'https://hcservices.ecourts.gov.in';

export const OFFICIAL_PORTAL_MIRRORS = [
  { id: 'new-phhc', label: 'PHHC New', url: PHHC_CASE_NO_URL },
  { id: 'ecourts', label: 'eCourts Mirror', url: ECOURTS_HC_URL },
  { id: 'phhc-main', label: 'phhc.gov.in', url: PHHC_LEGACY_URL },
] as const;

export const PHHC_SEARCH_TABS: SearchTabMeta[] = [
  {
    id: 'case-no',
    label: 'Case No',
    description: 'Search by Case Type, Case Number, and Year',
    url: PHHC_CASE_NO_URL,
  },
  {
    id: 'fir-no',
    label: 'FIR No',
    description: 'Select the "FIR No" tab on the official PHHC portal',
    url: PHHC_CASE_NO_URL,
  },
  {
    id: 'advocate-name',
    label: 'Advocate Name',
    description: 'Select the "Advocate Name" tab on the official PHHC portal',
    url: PHHC_CASE_NO_URL,
  },
  {
    id: 'party-name',
    label: 'Party Name',
    description: 'Select the "Party Name" tab on the official PHHC portal',
    url: PHHC_CASE_NO_URL,
  },
  {
    id: 'complaint-no',
    label: 'Complaint No',
    description: 'Select the "Complaint No" tab on the official PHHC portal',
    url: PHHC_CASE_NO_URL,
  },
  {
    id: 'impugned-order',
    label: 'Impugned Order',
    description: 'Select the "Impugned Order" tab on the official PHHC portal',
    url: PHHC_CASE_NO_URL,
  },
  {
    id: 'filing-search',
    label: 'Filing Search',
    description: 'Select the "Filing Search" tab on the official PHHC portal',
    url: PHHC_CASE_NO_URL,
  },
  {
    id: 'caveat-search',
    label: 'Caveat Search',
    description: 'Select the "Caveat Search" tab on the official PHHC portal',
    url: PHHC_CASE_NO_URL,
  },
  {
    id: 'lac-lr',
    label: 'LAC/LR',
    description: 'Select the "LAC/LR" tab on the official PHHC portal',
    url: PHHC_CASE_NO_URL,
  },
  {
    id: 'district',
    label: 'District',
    description: 'Select the "District" tab on the official PHHC portal',
    url: PHHC_CASE_NO_URL,
  },
  {
    id: 'referred-case',
    label: 'Referred Case',
    description: 'Select the "Referred Case" tab on the official PHHC portal',
    url: PHHC_CASE_NO_URL,
  },
];

// Common Punjab & Haryana High Court case type abbreviations.
// Users can also enter any custom code directly from the Case Type picker.
export const PHHC_CASE_TYPES: CaseTypeOption[] = [
  { code: 'CWP', name: 'Civil Writ Petition', category: 'Writ' },
  { code: 'CRM-M', name: 'Criminal Miscellaneous (Main)', category: 'Criminal' },
  { code: 'RSA', name: 'Regular Second Appeal', category: 'Appeal' },
  { code: 'FAO', name: 'First Appeal from Order', category: 'Appeal' },
  { code: 'LPA', name: 'Letters Patent Appeal', category: 'Appeal' },
  { code: 'CR', name: 'Civil Revision', category: 'Civil' },
  { code: 'CRR', name: 'Criminal Revision', category: 'Criminal' },
  { code: 'CRA-S', name: 'Criminal Appeal (Single Judge)', category: 'Criminal' },
  { code: 'CRA-D', name: 'Criminal Appeal (Division Bench)', category: 'Criminal' },
  { code: 'CRWP', name: 'Criminal Writ Petition', category: 'Writ' },
  { code: 'COCP', name: 'Civil Original Contempt Petition', category: 'Civil' },
  { code: 'CM', name: 'Civil Miscellaneous', category: 'Misc' },
  { code: 'CRM', name: 'Criminal Miscellaneous', category: 'Criminal' },
  { code: 'RFA', name: 'Regular First Appeal', category: 'Appeal' },
  { code: 'TA', name: 'Transfer Application', category: 'Civil' },
  { code: 'ARB', name: 'Arbitration Case', category: 'Civil' },
  { code: 'CRM-A', name: 'Criminal Misc - Leave to Appeal', category: 'Criminal' },
  { code: 'CRR(F)', name: 'Criminal Revision (Family)', category: 'Criminal' },
  { code: 'FAO-M', name: 'First Appeal from Order (Matrimonial)', category: 'Appeal' },
  { code: 'FAO-CARB', name: 'Commercial Arbitration Appeal', category: 'Appeal' },
  { code: 'EFA', name: 'Execution First Appeal', category: 'Appeal' },
  { code: 'ESA', name: 'Execution Second Appeal', category: 'Appeal' },
  { code: 'CA', name: 'Company Application', category: 'Civil' },
  { code: 'CP', name: 'Company Petition', category: 'Civil' },
  { code: 'CAPP', name: 'Company Appeal', category: 'Appeal' },
  { code: 'ITA', name: 'Income Tax Appeal', category: 'Appeal' },
  { code: 'VATAP', name: 'VAT Appeal', category: 'Appeal' },
  { code: 'CEA', name: 'Central Excise Appeal', category: 'Appeal' },
  { code: 'CUSAP', name: 'Customs Appeal', category: 'Appeal' },
  { code: 'STR', name: 'Sales Tax Reference', category: 'Misc' },
  { code: 'GSTR', name: 'General Sales Tax Reference', category: 'Misc' },
  { code: 'XOBJ', name: 'Cross Objections', category: 'Civil' },
  { code: 'XOBJC', name: 'Cross Objections (Civil)', category: 'Civil' },
  { code: 'IOIN', name: 'Index Order / Office Note', category: 'Misc' },
  { code: 'RA-CW', name: 'Review Application (Civil Writ)', category: 'Writ' },
  { code: 'RA-RS', name: 'Review Application (RSA)', category: 'Appeal' },
  { code: 'RA-CR', name: 'Review Application (Civil Revision)', category: 'Civil' },
  { code: 'RA-LP', name: 'Review Application (LPA)', category: 'Appeal' },
  { code: 'CWP-PIL', name: 'Public Interest Litigation', category: 'Writ' },
  { code: 'CWP-COM', name: 'Commercial Writ Petition', category: 'Writ' },
  { code: 'CROCP', name: 'Criminal Original Contempt Petition', category: 'Criminal' },
  { code: 'CACP', name: 'Contempt Appeal', category: 'Appeal' },
  { code: 'EP', name: 'Election Petition', category: 'Civil' },
  { code: 'COMA', name: 'Commercial Miscellaneous Application', category: 'Misc' },
  { code: 'CRM-W', name: 'Criminal Misc in Writ', category: 'Criminal' },
  { code: 'WTA', name: 'Wealth Tax Appeal', category: 'Appeal' },
  { code: 'SAO', name: 'Second Appeal from Order', category: 'Appeal' },
  { code: 'CM-INCOMP', name: 'Incomplete / Pending Scrutiny Filing', category: 'Misc' },
];

export const PHHC_YEARS: string[] = Array.from({ length: 100 }, (_, i) =>
  String(2026 - i)
);

export const CASE_STATUS_OPTIONS = [
  'PENDING',
  'DISPOSED',
  'LISTED',
  'STAYED',
  'RESERVED', 
] as const;

export function buildSampleCases(): SavedCase[] {
  const now = new Date();
  const plusDays = (days: number): string => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };
  const isoNow = now.toISOString();

  return [
    {
      id: 'sample_cwp_1',
      caseType: 'CWP',
      caseNo: '10421',
      year: '2026',
      title: 'Sample Service Matter (Demo)',
      petitioner: 'Sample Petitioner',
      respondent: 'State of Haryana & Ors.',
      advocate: 'Demo Counsel',
      status: 'LISTED',
      nextHearingDate: plusDays(2),
      courtRoom: 'Court Room 12',
      notes: [],
      lastCheckedAt: isoNow,
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: 'sample_crmm_2',
      caseType: 'CRM-M',
      caseNo: '5832',
      year: '2026',
      title: 'Sample Anticipatory Bail (Demo)',
      petitioner: 'Sample Applicant',
      respondent: 'State of Punjab',
      status: 'PENDING',
      nextHearingDate: plusDays(9),
      courtRoom: 'Court Room 24',
      notes: [],
      createdAt: isoNow,
      updatedAt: isoNow,
    },
    {
      id: 'sample_rsa_3',
      caseType: 'RSA',
      caseNo: '1488',
      year: '2024',
      title: 'Sample Property Appeal (Demo)',
      petitioner: 'Appellant Demo',
      respondent: 'Respondent Demo',
      status: 'STAYED',
      nextHearingDate: plusDays(21),
      notes: [],
      createdAt: isoNow,
      updatedAt: isoNow,
    },
  ];
}
