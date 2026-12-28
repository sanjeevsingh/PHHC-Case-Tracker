import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PHHC_SEARCH_TABS } from '../data/phhc';
import { SavedCase, SearchHistoryItem } from '../types';
import { colors, radius, spacing, statusPalette } from '../theme';
import {
  formatCaseLabel,
  formatDisplayDate,
  formatRelativeDateTime,
  getDaysUntil,
  getHearingBadgeText,
} from '../utils/caseHelpers';

interface DiaryScreenProps {
  cases: SavedCase[];
  history: SearchHistoryItem[];
  onCheckCase: (item: SavedCase) => void;
  onReplaySearch: (item: SearchHistoryItem) => void;
  onClearHistory: () => void;
}

export function DiaryScreen({
  cases,
  history,
  onCheckCase,
  onReplaySearch,
  onClearHistory,
}: DiaryScreenProps) {
  const [segment, setSegment] = useState<'hearings' | 'history'>('hearings');

  const grouped = useMemo(() => {
    const withDates = cases
      .filter((c) => Boolean(c.nextHearingDate))
      .map((c) => ({ item: c, days: getDaysUntil(c.nextHearingDate) }))
      .filter((x) => x.days !== null)
      .sort((a, b) => (a.days ?? 0) - (b.days ?? 0));

    return {
      today: withDates.filter((x) => x.days === 0),
      week: withDates.filter((x) => x.days !== null && x.days > 0 && x.days <= 7),
      later: withDates.filter((x) => x.days !== null && x.days > 7),
      past: withDates.filter((x) => x.days !== null && x.days < 0).reverse(),
    };
  }, [cases]);

  const totalScheduled =
    grouped.today.length +
    grouped.week.length +
    grouped.later.length +
    grouped.past.length;

  const renderGroup = (
    title: string,
    accent: string,
    rows: Array<{ item: SavedCase; days: number | null }>
  ) => {
    if (rows.length === 0) return null;
    return (
      <View style={styles.group}>
        <View style={styles.groupHeader}>
          <View style={[styles.dot, { backgroundColor: accent }]} />
          <Text style={styles.groupTitle}>{title}</Text>
          <Text style={styles.groupCount}>{rows.length}</Text>
        </View>
        {rows.map(({ item, days }) => {
          const pal = statusPalette[item.status] || statusPalette.Pending;
          const badge = getHearingBadgeText(days);
          return (
            <TouchableOpacity
              key={item.id}
              style={styles.diaryCard}
              onPress={() => onCheckCase(item)}
              activeOpacity={0.82}
            >
              <View style={styles.dateBox}>
                <Text style={styles.dateMain}>
                  {formatDisplayDate(item.nextHearingDate).split(' ')[0]}
                </Text>
                <Text style={styles.dateSub}>
                  {formatDisplayDate(item.nextHearingDate).split(' ')[1] || ''}
                </Text>
              </View>
              <View style={styles.diaryBody}>
                <Text style={styles.caseRef}>
                  {formatCaseLabel(item.caseType, item.caseNo, item.year)}
                </Text>
                <Text style={styles.caseTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <View style={styles.diaryMeta}>
                  <View
                    style={[
                      styles.miniStatus,
                      { backgroundColor: pal.bg, borderColor: pal.border },
                    ]}
                  >
                    <Text style={[styles.miniStatusText, { color: pal.text }]}>
                      {item.status}
                    </Text>
                  </View>
                  {badge ? <Text style={styles.badgeText}>{badge}</Text> : null}
                  {item.courtRoom ? (
                    <Text style={styles.badgeText}>• {item.courtRoom}</Text>
                  ) : null}
                </View>
              </View>
              <Ionicons
                name="chevron-forward"
                size={18}
                color={colors.textMuted}
              />
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      {/* Segmented Control */}
      <View style={styles.segmentWrap}>
        <TouchableOpacity
          style={[
            styles.segmentBtn,
            segment === 'hearings' && styles.segmentBtnActive,
          ]}
          onPress={() => setSegment('hearings')}
        >
          <Ionicons
            name="calendar-outline"
            size={16}
            color={segment === 'hearings' ? colors.white : colors.textSecondary}
          />
          <Text
            style={[
              styles.segmentText,
              segment === 'hearings' && styles.segmentTextActive,
            ]}
          >
            Hearings ({totalScheduled})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.segmentBtn,
            segment === 'history' && styles.segmentBtnActive,
          ]}
          onPress={() => setSegment('history')}
        >
          <Ionicons
            name="time-outline"
            size={16}
            color={segment === 'history' ? colors.white : colors.textSecondary}
          />
          <Text
            style={[
              styles.segmentText,
              segment === 'history' && styles.segmentTextActive,
            ]}
          >
            History ({history.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {segment === 'hearings' ? (
          totalScheduled === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="calendar-clear-outline"
                size={36}
                color={colors.blue}
              />
              <Text style={styles.emptyTitle}>No hearing dates logged</Text>
              <Text style={styles.emptyBody}>
                When you save or edit a case in My Cases, add its Next Hearing
                Date (YYYY-MM-DD) to see it organized here automatically.
              </Text>
            </View>
          ) : (
            <>
              {renderGroup('Today', colors.danger, grouped.today)}
              {renderGroup('Next 7 Days', colors.warning, grouped.week)}
              {renderGroup('Upcoming Later', colors.blue, grouped.later)}
              {renderGroup('Past Dates', colors.textMuted, grouped.past)}
            </>
          )
        ) : history.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="time-outline" size={36} color={colors.blue} />
            <Text style={styles.emptyTitle}>No recent searches</Text>
            <Text style={styles.emptyBody}>
              Cases you check on the official PHHC portal will appear here for
              quick repeat access.
            </Text>
          </View>
        ) : (
          <View>
            <View style={styles.historyHeader}>
              <Text style={styles.groupTitle}>Recent Portal Lookups</Text>
              <TouchableOpacity onPress={onClearHistory}>
                <Text style={styles.clearText}>Clear All</Text>
              </TouchableOpacity>
            </View>
            {history.map((item) => {
              const tabName =
                PHHC_SEARCH_TABS.find((t) => t.id === item.searchTab)?.label ||
                item.searchTab;
              const title =
                item.searchTab === 'case-no' && item.caseNo
                  ? formatCaseLabel(item.caseType, item.caseNo, item.year)
                  : `${tabName} Lookup`;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.historyRow}
                  onPress={() => onReplaySearch(item)}
                >
                  <View style={styles.historyIcon}>
                    <Ionicons
                      name="search-outline"
                      size={17}
                      color={colors.blue}
                    />
                  </View>
                  <View style={styles.diaryBody}>
                    <Text style={styles.caseRef}>{title}</Text>
                    <Text style={styles.historySub}>
                      {tabName} • {formatRelativeDateTime(item.searchedAt)}
                    </Text>
                  </View>
                  <Ionicons
                    name="open-outline"
                    size={17}
                    color={colors.textMuted}
                  />
                </TouchableOpacity>
              );
            })}
          </View>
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
  segmentWrap: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    padding: 4,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: radius.sm,
  },
  segmentBtnActive: {
    backgroundColor: colors.navy,
  },
  segmentText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  segmentTextActive: {
    color: colors.white,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  group: {
    marginBottom: spacing.lg,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  groupTitle: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: colors.textSecondary,
  },
  groupCount: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textMuted,
    backgroundColor: colors.surface,
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: radius.pill,
  },
  diaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dateBox: {
    width: 48,
    height: 52,
    borderRadius: radius.sm,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.blueBorder,
  },
  dateMain: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.navy,
    lineHeight: 20,
  },
  dateSub: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.blue,
    textTransform: 'uppercase',
  },
  diaryBody: {
    flex: 1,
  },
  caseRef: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  caseTitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  diaryMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 5,
  },
  miniStatus: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  miniStatusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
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
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptyBody: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  clearText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.danger,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyIcon: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historySub: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
});
