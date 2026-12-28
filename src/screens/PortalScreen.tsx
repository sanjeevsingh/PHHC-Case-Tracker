import React, { useState, useEffect } from 'react';
import {
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import {
  ECOURTS_HC_URL,
  OFFICIAL_PORTAL_MIRRORS,
  PHHC_CASE_NO_URL,
  PHHC_SEARCH_TABS,
} from '../data/phhc';
import { ActiveLookup } from '../types';
import { colors, radius, spacing } from '../theme';
import { formatCaseLabel } from '../utils/caseHelpers';
import { NativePortalView } from '../components/NativePortalView';
import { ExtractedPortalCase } from '../utils/portalExtract';

interface PortalScreenProps {
  activeLookup: ActiveLookup;
  onSaveResult: () => void;
  onNotify: (msg: string, tone?: 'info' | 'success' | 'error') => void;
  onExtractResult?: (data: ExtractedPortalCase) => void;
  extractTrigger: number;
}

export function PortalScreen({
  activeLookup,
  onSaveResult,
  onNotify,
  onExtractResult,
  extractTrigger,
}: PortalScreenProps) {
  const [selectedPortalUrl, setSelectedPortalUrl] = useState(
    activeLookup.url || PHHC_CASE_NO_URL
  );
  const [currentUrl, setCurrentUrl] = useState(
    activeLookup.url || PHHC_CASE_NO_URL
  );
  const [autofillTrigger, setAutofillTrigger] = useState(0);
  const [internalExtractTrigger, setInternalExtractTrigger] = useState(0);

  useEffect(() => {
    if (extractTrigger > 0) {
      setInternalExtractTrigger(extractTrigger);
    }
  }, [extractTrigger]);

  // Expose setExtractTrigger to the App component or simply use the existing one if possible
  // Since setExtractTrigger is in local state, we should pass it or accept it
  // Wait, I can pass a prop for that.

  const switchPortal = (url: string, label: string) => {
    setSelectedPortalUrl(url);
    setCurrentUrl(url);
    onNotify(`Switched to ${label}`);
  };

  const handleAutofillResult = (filled: string[], missed: string[]) => {
    if (filled.length > 0 && missed.length === 0) {
      onNotify(`Filled ${filled.join(', ')} — tap Search on portal`, 'success');
    } else if (filled.length > 0) {
      onNotify(
        `Filled ${filled.join(', ')}. Complete ${missed.join(', ')}, then tap Search.`,
        'info'
      );
    } else {
      onNotify('Portal form not ready yet — tap Fill after page loads.', 'info');
    }
  };

  const tabMeta =
    PHHC_SEARCH_TABS.find((t) => t.id === activeLookup.searchTab) ||
    PHHC_SEARCH_TABS[0];

  const hasCase = Boolean(activeLookup.caseNo);
  const fullLabel = hasCase
    ? formatCaseLabel(
        activeLookup.caseType || '',
        activeLookup.caseNo || '',
        activeLookup.year || ''
      )
    : '';

  const copyValue = async (val: string, label: string) => {
    try {
      const ok = await Clipboard.setStringAsync(val);
      if (ok) {
        onNotify(`Copied ${label}: ${val}`, 'success');
      } else {
        onNotify(`Copy blocked — select "${val}" manually.`, 'info');
      }
    } catch {
      onNotify(`Copy unavailable here — value is "${val}".`, 'info');
    }
  };

  const openExternally = () => {
    const url = currentUrl || PHHC_CASE_NO_URL;
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const opened = window.open(url, '_blank', 'noopener,noreferrer');
      if (opened) return;
    }
    Linking.openURL(url).catch(() => {
      onNotify('Unable to open external browser link.', 'error');
    });
  };

  const renderHelperBar = () => {
    if (!hasCase && activeLookup.searchTab === 'case-no') return null;
    return (
      <View style={styles.helperBar}>
        <View style={styles.helperTextWrap}>
          <Text style={styles.helperKicker}>ACTIVE LOOKUP</Text>
          <Text style={styles.helperValue} numberOfLines={1}>
            {hasCase ? fullLabel : `${tabMeta.label} Tab`}
          </Text>
        </View>
        {hasCase ? (
          <View style={styles.helperActions}>
            <TouchableOpacity
              style={styles.saveChip}
              onPress={onSaveResult}
            >
              <Ionicons name="bookmark-outline" size={13} color={colors.white} />
              <Text style={styles.saveChipText}>Log</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    );
  };

  const renderMirrorBar = () => (
    <View style={styles.mirrorBar}>
      {OFFICIAL_PORTAL_MIRRORS.map((m) => {
        const active = selectedPortalUrl === m.url;
        return (
          <TouchableOpacity
            key={m.id}
            style={[styles.mirrorChip, active && styles.mirrorChipActive]}
            onPress={() => switchPortal(m.url, m.label)}
          >
            <Text
              style={[
                styles.mirrorChipText,
                active && styles.mirrorChipTextActive,
              ]}
            >
              {m.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  // Web browsers block embedding government portals inside iframes via X-Frame-Options/CSP.
  if (Platform.OS === 'web') {
    const isEcourts = selectedPortalUrl === ECOURTS_HC_URL;
    return (
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.webFallbackContent}
      >
        {renderHelperBar()}
        {renderMirrorBar()}

        <View style={styles.webCard}>
          <View style={styles.webIconCircle}>
            <Ionicons name="globe-outline" size={34} color={colors.blue} />
          </View>
          <Text style={styles.webTitle}>
            {isEcourts ? 'eCourts Official Mirror' : 'Official PHHC Portal'}
          </Text>
          <Text style={styles.webUrl}>{selectedPortalUrl}</Text>
          <Text style={styles.webBody}>
            On <Text style={styles.bold}>Android & iOS</Text>, this tab loads
            the official High Court portal right inside the app using a native
            WebView. In web browsers, government websites block embedded frames
            for security — open it directly in a new tab below.
          </Text>

          {hasCase ? (
            <View style={styles.detailsGrid}>
              <View style={styles.detailCell}>
                <Text style={styles.detailLabel}>Case Type</Text>
                <Text style={styles.detailValue}>
                  {activeLookup.caseType || '—'}
                </Text>
              </View>
              <View style={styles.detailCell}>
                <Text style={styles.detailLabel}>Case No</Text>
                <Text style={styles.detailValue}>
                  {activeLookup.caseNo || '—'}
                </Text>
              </View>
              <View style={styles.detailCell}>
                <Text style={styles.detailLabel}>Year</Text>
                <Text style={styles.detailValue}>
                  {activeLookup.year || '—'}
                </Text>
              </View>
            </View>
          ) : null}

          <TouchableOpacity
            style={styles.openBtn}
            onPress={openExternally}
            activeOpacity={0.85}
          >
            <Ionicons name="open-outline" size={18} color={colors.white} />
            <Text style={styles.openBtnText}>Open Official PHHC Portal</Text>
          </TouchableOpacity>

          {hasCase ? (
            <TouchableOpacity
              style={styles.copyFullBtn}
              onPress={() => copyValue(activeLookup.caseNo || '', 'Case No')}
            >
              <Ionicons name="copy-outline" size={16} color={colors.blue} />
              <Text style={styles.copyFullBtnText}>
                Copy Case No ({activeLookup.caseNo})
              </Text>
            </TouchableOpacity>
          ) : null}

          <View style={styles.stepsBox}>
            <Text style={styles.stepsTitle}>Quick Lookup Steps</Text>
            <Text style={styles.stepLine}>
              1. Open <Text style={styles.bold}>new.phhc.gov.in</Text> using the
              button above.
            </Text>
            <Text style={styles.stepLine}>
              2. Select <Text style={styles.bold}>{tabMeta.label}</Text> and
              choose Case Type, Case No & Year.
            </Text>
            <Text style={styles.stepLine}>
              3. Complete any portal verification and tap{' '}
              <Text style={styles.bold}>Search</Text>.
            </Text>
            <Text style={styles.stepLine}>
              4. Record the next hearing date back in{' '}
              <Text style={styles.bold}>My Cases</Text>.
            </Text>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.screen}>
      {renderHelperBar()}
      {renderMirrorBar()}
      <NativePortalView
        initialUrl={selectedPortalUrl}
        currentUrl={currentUrl}
        autofillData={
          hasCase
            ? {
                caseType: activeLookup.caseType,
                caseNo: activeLookup.caseNo,
                year: activeLookup.year,
              }
            : null
        }
        autofillTrigger={autofillTrigger}
        onUrlChange={setCurrentUrl}
        onOpenExternal={openExternally}
        onAutofillResult={handleAutofillResult}
        extractTrigger={internalExtractTrigger}
        onExtractResult={onExtractResult}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  helperBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.blueSoft,
    paddingHorizontal: spacing.lg,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: colors.blueBorder,
  },
  helperTextWrap: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  helperKicker: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: colors.blue,
  },
  helperValue: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
  },
  helperActions: {
    flexDirection: 'row',
    gap: 6,
  },
  copyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.blueBorder,
  },
  copyChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.blue,
  },
  saveChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.blue,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  saveChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.white,
  },
  mirrorBar: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: 8,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  mirrorChip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  mirrorChipActive: {
    backgroundColor: colors.navy,
    borderColor: colors.navy,
  },
  mirrorChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  mirrorChipTextActive: {
    color: colors.white,
  },
  webFallbackContent: {
    paddingBottom: 100,
  },
  webCard: {
    margin: spacing.lg,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  webIconCircle: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  webTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.navy,
  },
  webUrl: {
    fontSize: 12,
    color: colors.blue,
    fontWeight: '600',
    marginTop: 2,
    marginBottom: spacing.md,
  },
  webBody: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  bold: {
    fontWeight: '700',
    color: colors.text,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.lg,
    width: '100%',
  },
  detailCell: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.navy,
    marginTop: 2,
  },
  openBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    paddingVertical: 13,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.lg,
    width: '100%',
  },
  openBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  copyFullBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.blueSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.blueBorder,
    paddingVertical: 11,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.sm,
    width: '100%',
  },
  copyFullBtnText: {
    color: colors.blue,
    fontSize: 14,
    fontWeight: '700',
  },
  stepsBox: {
    width: '100%',
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 6,
  },
  stepsTitle: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: colors.navy,
    marginBottom: 2,
  },
  stepLine: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
});
