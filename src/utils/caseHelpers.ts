import { SavedCase } from '../types';

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function formatCaseLabel(
  caseType: string,
  caseNo: string,
  year: string
): string {
  const parts = [caseType.trim(), caseNo.trim()].filter(Boolean).join(' ');
  return year.trim() ? `${parts} of ${year.trim()}` : parts;
}

export function formatShortCaseRef(
  caseType: string,
  caseNo: string,
  year: string
): string {
  return `${caseType.trim()}-${caseNo.trim()}-${year.trim()}`;
}

export function normalizeDate(dateStr?: string): string | null {
  if (!dateStr) return null;
  // Handle DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr.trim())) {
    const [d, m, y] = dateStr.trim().split('/');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  // Already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
    return dateStr.trim();
  }
  return null;
}

export function isValidIsoDate(value?: string): boolean {
  if (!value) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) return false;
  const parsed = new Date(`${value.trim()}T00:00:00`);
  return !Number.isNaN(parsed.getTime());
}

export function formatDisplayDate(isoOrDate?: string): string {
  if (!isoOrDate) return 'Not set';
  const iso = normalizeDate(isoOrDate);
  if (!iso) return isoOrDate;
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return isoOrDate;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRelativeDateTime(iso?: string): string {
  if (!iso) return 'Never';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const diffMs = Date.now() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDisplayDate(iso);
}

export function getDaysUntil(dateStr?: string): number | null {
  const iso = normalizeDate(dateStr);
  if (!iso) return null;
  const target = new Date(`${iso}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}


export function getHearingBadgeText(days: number | null): string | null {
  if (days === null) return null;
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `In ${days}d`;
  if (days === -1) return 'Yesterday';
  return `${Math.abs(days)}d ago`;
}

export function formatCaseSummary(c: SavedCase): string {
  const lines = [
    `PHHC Case: ${formatCaseLabel(c.caseType, c.caseNo, c.year)}`,
    c.title ? `Title: ${c.title}` : null,
    c.petitioner || c.respondent
      ? `Parties: ${c.petitioner || '—'} vs. ${c.respondent || '—'}`
      : null,
    `Status: ${c.status}`,
    c.nextHearingDate
      ? `Next Hearing: ${formatDisplayDate(c.nextHearingDate)}`
      : null,
    c.courtRoom ? `Court / Bench: ${c.courtRoom}` : null,
    c.advocate ? `Advocate: ${c.advocate}` : null,
    c.notes ? `Notes: ${c.notes}` : null,
    `Official Portal: https://new.phhc.gov.in/case-status/case-no`,
  ];
  return lines.filter(Boolean).join('\n');
}
export function parseStatusFromText(text: string): string {
  if (!text) return 'Unknown';
  const upper = text.toUpperCase();
  if (upper.includes('DISPOSED')) return 'Disposed';
  if (upper.includes('PENDING')) return 'Pending';
  if (upper.includes('STAY')) return 'Stayed';
  if (upper.includes('RESERVED')) return 'Reserved';
  if (upper.includes('LISTED')) return 'Listed';
  return text;
}

