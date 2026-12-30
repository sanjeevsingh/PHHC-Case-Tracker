import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PHHC_CASE_TYPES, PHHC_SEARCH_TABS, PHHC_YEARS } from '../data/phhc';
import { SearchHistoryItem, SearchTabId } from '../types';
import { colors, radius, spacing } from '../theme';
import { formatCaseLabel, formatRelativeDateTime } from '../utils/caseHelpers';
import { PickerModal } from '../components/PickerModal';

interface SearchScreenProps {
  recentSearches: SearchHistoryItem[];
  onCheckOnPortal: (params: {
    searchTab: SearchTabId;
    caseType: string;
    caseNo: string;
    year: string;
  }) => void;
  onSaveDraft: (params: {
    caseType: string;
    caseNo: string;
    year: string;
  }) => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
}

export function SearchScreen({
  recentSearches,
  onCheckOnPortal,
  onSaveDraft,
  onNotify,
}: SearchScreenProps) {
  const [selectedTab, setSelectedTab] = useState<SearchTabId>('case-no');
  const [caseType, setCaseType] = useState('CWP');
  const [caseNo, setCaseNo] = useState('');
  const [year, setYear] = useState('2026');
  const [typePickerOpen, setTypePickerOpen] = useState(false);
  const [yearPickerOpen, setYearPickerOpen] = useState(false);
  const [inlineError, setInlineError] = useState<string | null>(null);

  const activeTabMeta =
    PHHC_SEARCH_TABS.find((t) => t.id === selectedTab) || PHHC_SEARCH_TABS[0];

  const selectedTypeObj = PHHC_CASE_TYPES.find((t) => t.code === caseType);

  const handleSearchPress = () => {
    if (selectedTab === 'case-no') {
      if (!caseType.trim()) {
        setInlineError('Please select a Case Type first.');
        onNotify('Please select a Case Type first.', 'error');
        return;
      }
      if (!caseNo.trim()) {
        setInlineError('Please enter a Case Number before searching.');
        onNotify('Please enter a Case Number.', 'error');
        return;
      }
      if (!year.trim()) {
        setInlineError('Please select a Year.');
        onNotify('Please select a Year.', 'error');
        return;
      }
    }
    setInlineError(null);
    onCheckOnPortal({
      searchTab: selectedTab,
      caseType: caseType.trim().toUpperCase(),
      caseNo: caseNo.trim(),
      year: year.trim(),
    });
  };

  const handleSavePress = () => {
    if (!caseNo.trim()) {
      setInlineError('Enter a Case Number to save it to My Cases.');
      onNotify('Enter a Case Number to save it to My Cases.', 'error');
      return;
    }
    setInlineError(null);
    onSaveDraft({
      caseType: caseType.trim().toUpperCase(),
      caseNo: caseNo.trim(),
      year: year.trim(),
    });
  };

  const handleApplyRecent = (item: SearchHistoryItem) => {
    setSelectedTab(item.searchTab);
    if (item.caseType) setCaseType(item.caseType);
    if (item.caseNo) setCaseNo(item.caseNo);
    if (item.year) setYear(item.year);
    onNotify(`Loaded ${formatCaseLabel(item.caseType, item.caseNo, item.year)}`);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Search mode pill tabs matching official PHHC portal */}
      <Text style={styles.sectionLabel}>Search Mode</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.pillsRow}
      >
        {PHHC_SEARCH_TABS.map((tab) => {
          const active = tab.id === selectedTab;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setSelectedTab(tab.id)}
              style={[styles.pill, active && styles.pillActive]}
              activeOpacity={0.8}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Main Search Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Ionicons name="search" size={18} color={colors.blue} />
          </View>
          <View style={styles.cardHeaderText}>
            <Text style={styles.cardTitle}>Case Status Search</Text>
            <Text style={styles.cardSubtitle}>{activeTabMeta.description}</Text>
          </View>
        </View>

        {selectedTab === 'case-no' ? (
          <>
            <Text style={styles.label}>
              Case Type <Text style={styles.req}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.selectBox}
              onPress={() => setTypePickerOpen(true)}
              activeOpacity={0.8}
            >
              <View style={styles.selectInner}>
                <Text style={styles.selectCode}>{caseType || '--Select--'}</Text>
                <Text style={styles.selectDesc} numberOfLines={1}>
                  {selectedTypeObj
                    ? selectedTypeObj.name
                    : 'Custom case type code'}
                </Text>
              </View>
              <Ionicons
                name="chevron-down"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            <View style={styles.row}>
              <View style={styles.caseNoCol}>
                <Text style={styles.label}>
                  Case No <Text style={styles.req}>*</Text>
                </Text>
                <TextInput
                  value={caseNo}
                  onChangeText={(txt) => {
                    setCaseNo(txt.toUpperCase());
                    if (inlineError) setInlineError(null);
                  }}
                  placeholder="Case No."
                  placeholderTextColor={colors.textMuted}
                  keyboardType="default"
                  style={styles.input}
                  returnKeyType="search"
                  onSubmitEditing={handleSearchPress}
                />
              </View>
              <View style={styles.yearCol}>
                <Text style={styles.label}>
                  Year <Text style={styles.req}>*</Text>
                </Text>
                <TouchableOpacity
                  style={styles.selectBox}
                  onPress={() => setYearPickerOpen(true)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.selectCode}>{year}</Text>
                  <Ionicons
                    name="chevron-down"
                    size={18}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            {inlineError ? (
              <View style={styles.inlineErrorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <Text style={styles.inlineErrorText}>{inlineError}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleSearchPress}
              activeOpacity={0.85}
            >
              <Ionicons name="globe-outline" size={19} color={colors.white} />
              <Text style={styles.primaryBtnText}>Check on Official Portal</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={handleSavePress}
              activeOpacity={0.85}
            >
              <Ionicons name="bookmark-outline" size={18} color={colors.blue} />
              <Text style={styles.secondaryBtnText}>Save to My Cases</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.altTabBox}>
            <View style={styles.altTabIconWrap}>
              <Ionicons name="open-outline" size={24} color={colors.blue} />
            </View>
            <Text style={styles.altTabTitle}>
              {activeTabMeta.label} Lookup
            </Text>
            <Text style={styles.altTabBody}>
              Open the official Punjab & Haryana High Court Case Status page and
              tap the <Text style={styles.bold}>{activeTabMeta.label}</Text> tab
              to complete this search directly.
            </Text>
            {inlineError ? (
              <View style={styles.inlineErrorBox}>
                <Ionicons name="alert-circle" size={16} color={colors.danger} />
                <Text style={styles.inlineErrorText}>{inlineError}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleSearchPress}
              activeOpacity={0.85}
            >
              <Ionicons name="globe-outline" size={19} color={colors.white} />
              <Text style={styles.primaryBtnText}>
                Open Official Portal
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Honest Portal Notice */}
      <View style={styles.noticeCard}>
        <Ionicons
          name="shield-checkmark-outline"
          size={19}
          color={colors.navyLight}
        />
        <Text style={styles.noticeText}>
          PHHC has no open public API and uses automated-access verification, so
          tapping <Text style={styles.bold}>Check on Official Portal</Text> opens{' '}
          <Text style={styles.bold}>new.phhc.gov.in</Text> directly with your
          Case No copied. Paste it on the portal, tap{' '}
          <Text style={styles.bold}>Search</Text>, then tap{' '}
          <Text style={styles.bold}>Log</Text> to save the status in My Cases.
        </Text>
      </View>

      {/* Recent Searches */}
      {recentSearches.length > 0 ? (
        <View style={styles.recentSection}>
          <Text style={styles.sectionLabel}>Recent Lookups</Text>
          {recentSearches.slice(0, 5).map((item) => {
            const label =
              item.searchTab === 'case-no' && item.caseNo
                ? formatCaseLabel(item.caseType, item.caseNo, item.year)
                : PHHC_SEARCH_TABS.find((t) => t.id === item.searchTab)?.label ||
                  'Portal Search';
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.recentRow}
                onPress={() => handleApplyRecent(item)}
              >
                <View style={styles.recentLeft}>
                  <Ionicons
                    name="time-outline"
                    size={17}
                    color={colors.textMuted}
                  />
                  <Text style={styles.recentLabel}>{label}</Text>
                </View>
                <Text style={styles.recentTime}>
                  {formatRelativeDateTime(item.searchedAt)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      {/* Quick Case Type Reference */}
      <View style={styles.quickCodesSection}>
        <Text style={styles.sectionLabel}>Common PHHC Codes</Text>
        <View style={styles.quickCodesWrap}>
          {PHHC_CASE_TYPES.slice(0, 10).map((ct) => {
            const active = ct.code === caseType;
            return (
              <TouchableOpacity
                key={ct.code}
                onPress={() => {
                  setSelectedTab('case-no');
                  setCaseType(ct.code);
                }}
                style={[styles.codeChip, active && styles.codeChipActive]}
              >
                <Text
                  style={[
                    styles.codeChipText,
                    active && styles.codeChipTextActive,
                  ]}
                >
                  {ct.code}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <PickerModal
        visible={typePickerOpen}
        title="Select Case Type"
        placeholder="Search CWP, CRM-M, RSA, FAO..."
        selectedValue={caseType}
        allowCustom
        items={PHHC_CASE_TYPES.map((t) => ({
          value: t.code,
          label: t.code,
          subtitle: t.name,
          badge: t.category,
        }))}
        onSelect={setCaseType}
        onClose={() => setTypePickerOpen(false)}
      />

      <PickerModal
        visible={yearPickerOpen}
        title="Select Case Year"
        placeholder="Search year (e.g. 2024)"
        selectedValue={year}
        items={PHHC_YEARS.map((y) => ({ value: y, label: y }))}
        onSelect={setYear}
        onClose={() => setYearPickerOpen(false)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: 100,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  pillsRow: {
    gap: spacing.sm,
    paddingBottom: spacing.lg,
    paddingRight: spacing.lg,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillActive: {
    backgroundColor: colors.blue,
    borderColor: colors.blue,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  pillTextActive: {
    color: colors.white,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#0B2545',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.bg,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  cardSubtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: 6,
  },
  req: {
    color: colors.danger,
  },
  selectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    minHeight: 48,
  },
  selectInner: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  selectCode: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  selectDesc: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 1,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  caseNoCol: {
    flex: 1.35,
  },
  yearCol: {
    flex: 0.85,
  },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    minHeight: 48,
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    paddingVertical: 14,
    marginTop: spacing.xl,
  },
  inlineErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
    marginTop: spacing.md,
    borderWidth: 1,
    borderColor: '#F5C2C2',
  },
  inlineErrorText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  primaryBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.blueSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.blueBorder,
    paddingVertical: 12,
    marginTop: spacing.md,
  },
  secondaryBtnText: {
    color: colors.blue,
    fontSize: 14,
    fontWeight: '700',
  },
  altTabBox: {
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  altTabIconWrap: {
    width: 52,
    height: 52,
    borderRadius: radius.pill,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  altTabTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  altTabBody: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: spacing.sm,
  },
  bold: {
    fontWeight: '700',
    color: colors.text,
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: '#EDF3FA',
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: '#D6E2F0',
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: colors.textSecondary,
  },
  recentSection: {
    marginTop: spacing.xl,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  recentLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  recentTime: {
    fontSize: 12,
    color: colors.textMuted,
  },
  quickCodesSection: {
    marginTop: spacing.xl,
  },
  quickCodesWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  codeChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  codeChipActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  codeChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  codeChipTextActive: {
    color: colors.white,
  },
});























