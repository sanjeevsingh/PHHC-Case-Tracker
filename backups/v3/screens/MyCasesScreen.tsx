import React, { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CASE_STATUS_OPTIONS } from '../data/phhc';
import { CaseStatus, SavedCase } from '../types';
import { colors, radius, spacing, statusPalette } from '../theme';
import {
  formatCaseLabel,
  formatCaseSummary,
  formatDisplayDate,
  formatRelativeDateTime,
  getDaysUntil,
  getHearingBadgeText,
} from '../utils/caseHelpers';

interface MyCasesScreenProps {
  cases: SavedCase[];
  onAddNew: () => void;
  onEdit: (item: SavedCase) => void;
  onDelete: (id: string) => void;
  onCheckPortal: (item: SavedCase) => void;
  onLoadSamples: () => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export function MyCasesScreen({
  cases,
  onAddNew,
  onEdit,
  onDelete,
  onCheckPortal,
  onLoadSamples,
  onNotify,
}: MyCasesScreenProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | CaseStatus>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cases.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        formatCaseLabel(c.caseType, c.caseNo, c.year).toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        (c.petitioner || '').toLowerCase().includes(q) ||
        (c.respondent || '').toLowerCase().includes(q) ||
        (c.advocate || '').toLowerCase().includes(q) ||
        (c.notes || []).some((n) => n.text.toLowerCase().includes(q))
      );
    });
  }, [cases, query, statusFilter]);

  const counts = useMemo(() => {
    const upcoming = cases.filter((c) => {
      const d = getDaysUntil(c.nextHearingDate);
      return d !== null && d >= 0;
    }).length;
    const listed = cases.filter((c) => c.status === 'LISTED').length;
    return { total: cases.length, upcoming, listed };
  }, [cases]);

  const handleDeletePress = (item: SavedCase) => {
    const label = formatCaseLabel(item.caseType, item.caseNo, item.year);
    if (Platform.OS === 'web') {
      onDelete(item.id);
      onNotify(`Removed ${label}`);
      return;
    }
    Alert.alert(
      'Remove Case?',
      `Delete ${label} from your saved tracker?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(item.id),
        },
      ]
    );
  };

  const handleShare = async (item: SavedCase) => {
    try {
      await Share.share({
        message: formatCaseSummary(item),
      });
    } catch {
      onNotify('Could not open share menu.', 'error');
    }
  };

  return (
    <View style={styles.screen}>
      {/* Stats Strip */}
      <View style={styles.statsBar}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{counts.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: colors.warning }]}>
            {counts.listed}
          </Text>
          <Text style={styles.statLabel}>Listed</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statBox}>
          <Text style={[styles.statNum, { color: colors.blue }]}>
            {counts.upcoming}
          </Text>
          <Text style={styles.statLabel}>Upcoming</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={onAddNew}>
          <Ionicons name="add" size={19} color={colors.white} />
          <Text style={styles.addBtnText}>Add</Text>
        </TouchableOpacity>
      </View>

      {/* Search & Filters */}
      {cases.length > 0 ? (
        <View style={styles.filterArea}>
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={17} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Filter by number, party, or title..."
              placeholderTextColor={colors.textMuted}
              style={styles.searchInput}
            />
            {query ? (
              <TouchableOpacity onPress={() => setQuery('')}>
                <Ionicons
                  name="close-circle"
                  size={17}
                  color={colors.textMuted}
                />
              </TouchableOpacity>
            ) : null}
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {(['All', ...CASE_STATUS_OPTIONS] as const).map((st) => {
              const active = statusFilter === st;
              return (
                <TouchableOpacity
                  key={st}
                  onPress={() => setStatusFilter(st)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {st}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.listContent}>
        {cases.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons
                name="folder-open-outline"
                size={34}
                color={colors.blue}
              />
            </View>
            <Text style={styles.emptyTitle}>No saved cases yet</Text>
            <Text style={styles.emptyBody}>
              Save your PHHC case numbers to track hearing dates, notes, and
              jump straight to the official portal with one tap.
            </Text>
            <TouchableOpacity style={styles.emptyPrimaryBtn} onPress={onAddNew}>
              <Ionicons name="add-circle-outline" size={18} color={colors.white} />
              <Text style={styles.emptyPrimaryText}>Add Your First Case</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.emptySecondaryBtn}
              onPress={onLoadSamples}
            >
              <Text style={styles.emptySecondaryText}>
                Load 3 Sample Cases (Demo)
              </Text>
            </TouchableOpacity>
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.noMatch}>
            <Text style={styles.noMatchText}>
              No cases match your current search or filter.
            </Text>
          </View>
        ) : (
          filtered.map((item) => {
            const pal = statusPalette[item.status] || statusPalette.Pending;
            const days = getDaysUntil(item.nextHearingDate);
            const badgeText = getHearingBadgeText(days);
            const urgent = days !== null && days >= 0 && days <= 2;
            return (
              <View key={item.id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.caseRefWrap}>
                    <Text style={styles.caseRef}>
                      {formatCaseLabel(item.caseType, item.caseNo, item.year)}
                    </Text>
                    <Text style={styles.caseTitle} numberOfLines={2}>
                      {item.title}
                    </Text>
                  </View>
                  <View style={styles.statusCol}>
                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: pal.bg, borderColor: pal.border },
                      ]}
                    >
                      <Text style={[styles.statusText, { color: pal.text }]}>
                        {item.status}
                      </Text>
                    </View>
                    {item.statusRaw && 
                     item.statusRaw.split(' ')[0] !== item.status ? (
                      <Text style={styles.statusRaw} numberOfLines={1}>
                        {item.statusRaw}
                      </Text>
                    ) : null}
                  </View>
                </View>

                {item.petitioner || item.respondent ? (
                  <Text style={styles.parties} numberOfLines={1}>
                    {item.petitioner || '—'}{' '}
                    <Text style={styles.vsText}>vs.</Text>{' '}
                    {item.respondent || '—'}
                  </Text>
                ) : null}

                {item.diaryNo ? (
                  <Text style={styles.metaText}>Diary: {item.diaryNo}</Text>
                ) : null}
                {item.cnrNo ? (
                  <Text style={styles.metaText}>CNR: {item.cnrNo}</Text>
                ) : null}

                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons
                      name="calendar-outline"
                      size={14}
                      color={urgent ? colors.danger : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.metaText,
                        urgent && { color: colors.danger, fontWeight: '700' },
                      ]}
                    >
                      {item.nextHearingDate
                        ? formatDisplayDate(item.nextHearingDate)
                        : 'No date set'}
                    </Text>
                  </View>

                  {item.category ? (
                    <View style={styles.metaItem}>
                      <Ionicons name="layers-outline" size={14} color={colors.textMuted} />
                      <Text style={styles.metaText}>{item.category}</Text>
                    </View>
                  ) : null}

                  {badgeText ? (
                    <View
                      style={[
                        styles.countdownPill,
                        urgent && { backgroundColor: colors.dangerSoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.countdownText,
                          urgent && { color: colors.danger },
                        ]}
                      >
                        {badgeText}
                      </Text>
                    </View>
                  ) : null}
                </View>
                {item.courtRoom ? (
                  <View style={styles.metaItem}>
                    <Ionicons
                      name="business-outline"
                      size={14}
                      color={colors.textMuted}
                    />
                    <Text style={styles.metaText}>{item.courtRoom}</Text>
                  </View>
                ) : null}

                {item.notes && item.notes.length > 0 ? (
                  <Text style={styles.notes} numberOfLines={2}>
                    {item.notes[item.notes.length - 1].text}
                  </Text>
                ) : null}

                <Text style={styles.lastChecked}>
                  Last portal check: {formatRelativeDateTime(item.lastCheckedAt)}
                </Text>

                <View style={styles.actionsRow}>
                  <TouchableOpacity
                    style={styles.actionPrimary}
                    onPress={() => onCheckPortal(item)}
                  >
                    <Ionicons
                      name="globe-outline"
                      size={15}
                      color={colors.white}
                    />
                    <Text style={styles.actionPrimaryText}>Check Portal</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.iconAction}
                    onPress={() => onEdit(item)}
                  >
                    <Ionicons
                      name="create-outline"
                      size={18}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.iconAction}
                    onPress={() => handleShare(item)}
                  >
                    <Ionicons
                      name="share-social-outline"
                      size={18}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.iconAction}
                    onPress={() => handleDeletePress(item)}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={colors.danger}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 1,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.border,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.blue,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    marginLeft: spacing.sm,
  },
  addBtnText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  filterArea: {
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    backgroundColor: colors.bg,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: Platform.OS === 'ios' ? 9 : 5,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
    paddingVertical: 3,
  },
  chipsRow: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  chipTextActive: {
    color: colors.white,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: 100,
    gap: spacing.md,
  },
  emptyCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xxl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.md,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  emptyBody: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: spacing.lg,
  },
  emptyPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.xl,
    width: '100%',
  },
  emptyPrimaryText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  emptySecondaryBtn: {
    marginTop: spacing.md,
    paddingVertical: 8,
  },
  emptySecondaryText: {
    color: colors.blue,
    fontSize: 13,
    fontWeight: '600',
  },
  noMatch: {
    paddingVertical: spacing.xxl,
    alignItems: 'center',
  },
  noMatchText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0B2545',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 1,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  caseRefWrap: {
    flex: 1,
  },
  caseRef: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy,
  },
  caseTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
    marginTop: 2,
  },
  statusCol: {
    alignItems: 'flex-end',
    maxWidth: 120,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  statusRaw: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 4,
    textAlign: 'right',
  },
  parties: {
    fontSize: 13,
    color: colors.text,
    marginTop: spacing.sm,
  },
  vsText: {
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  metaText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  countdownPill: {
    backgroundColor: colors.blueSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  countdownText: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.blue,
  },
  notes: {
    fontSize: 12,
    color: colors.textSecondary,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    marginTop: spacing.sm,
    lineHeight: 17,
  },
  lastChecked: {
    fontSize: 11,
    color: colors.textMuted,
    marginTop: spacing.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.bg,
  },
  actionPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.blue,
    borderRadius: radius.sm,
    paddingVertical: 9,
  },
  actionPrimaryText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  iconAction: {
    width: 38,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
