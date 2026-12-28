export type CaseStatus =
  | 'PENDING'
  | 'LISTED'
  | 'STAYED'
  | 'RESERVED'
  | 'DISPOSED';

export type AppTab = 'search' | 'cases' | 'diary' | 'portal';

export type SearchTabId =
  | 'case-no'
  | 'fir-no'
  | 'advocate-name'
  | 'party-name'
  | 'complaint-no'
  | 'impugned-order'
  | 'filing-search'
  | 'caveat-search'
  | 'lac-lr'
  | 'district'
  | 'referred-case';

export interface SearchTabMeta {
  id: SearchTabId;
  label: string;
  description: string;
  url: string;
}

export interface CaseTypeOption {
  code: string;
  name: string;
  category: 'Civil' | 'Criminal' | 'Writ' | 'Appeal' | 'Misc';
}

export interface SavedCase {
  id: string;
  caseType: string;
  caseNo: string;
  year: string;
  title: string;
  petitioner?: string;
  respondent?: string;
  // New fields
  diaryNo?: string;
  registrationDate?: string;
  category?: string;
  advocate?: string;
  respondentAdvocate?: string;
  district?: string;
  listType?: string;
  status: CaseStatus;
  statusRaw?: string;
  finalOrderUploadedOn?: string;
  cnrNo?: string;
  nextHearingDate?: string;
  
  courtRoom?: string;
  notes?: CaseNote[];
  lastCheckedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaseNote {
  id: string;
  text: string;
  createdAt: string;
}

export interface SearchHistoryItem {
  id: string;
  searchTab: SearchTabId;
  caseType: string;
  caseNo: string;
  year: string;
  searchedAt: string; // ISO string
}

export interface ActiveLookup {
  searchTab: SearchTabId;
  caseType?: string;
  caseNo?: string;
  year?: string;
  url: string;
}
