import React, { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { buildSampleCases, PHHC_CASE_NO_URL } from './data/phhc';
import { ExtractedPortalCase } from './utils/portalExtract';
import {
  loadSavedCases,
  loadSearchHistory,
  saveCasesToStorage,
  saveHistoryToStorage,
} from './storage';
import {
  ActiveLookup,
  AppTab,
  CaseStatus,
  SavedCase,
  SearchHistoryItem,
  SearchTabId,
} from './types';
import { colors, spacing } from './theme';
import { formatCaseLabel, generateId } from './utils/caseHelpers';
import { Header } from './components/Header';
import { Toast } from './components/Toast';
import { CaseFormModal } from './components/CaseFormModal';
import { SearchScreen } from './screens/SearchScreen';
import { MyCasesScreen } from './screens/MyCasesScreen';
import { DiaryScreen } from './screens/DiaryScreen';
import { PortalScreen } from './screens/PortalScreen';
import { NativePortalView } from './components/NativePortalView';


const HEADER_META: Record<AppTab, { title: string; subtitle: string }> = {
  search: {
    title: 'Case Status Search',
    subtitle: 'Chandigarh â€¢ Official Portal Companion',
  },
  cases: {
    title: 'My Saved Cases',
    subtitle: 'Track hearings, status & notes',
  },
  diary: {
    title: 'Hearing Diary',
    subtitle: 'Upcoming dates & lookup history',
  },
  portal: {
    title: 'Official PHHC Portal',
    subtitle: 'new.phhc.gov.in/case-status/case-no',
  },
};

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}> = [
  { id: 'search', label: 'Search', icon: 'search-outline', activeIcon: 'search' },
  { id: 'cases', label: 'My Cases', icon: 'briefcase-outline', activeIcon: 'briefcase' },
  { id: 'diary', label: 'Diary', icon: 'calendar-outline', activeIcon: 'calendar' },
  { id: 'portal', label: 'Portal', icon: 'globe-outline', activeIcon: 'globe' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('search');
  const [cases, setCases] = useState<SavedCase[]>([]);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [isBackgroundUpdating, setIsBackgroundUpdating] = useState(false);

  const [activeLookup, setActiveLookup] = useState<ActiveLookup>({
    searchTab: 'case-no',
    url: PHHC_CASE_NO_URL,
  });

  const [formVisible, setFormVisible] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [formInitial, setFormInitial] = useState<Partial<SavedCase> | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    tone: 'info' | 'success' | 'error';
  } | null>(null);

  const [extractTrigger, setExtractTrigger] = useState(0);

  const notify = useCallback(
    (message: string, tone: 'info' | 'success' | 'error' = 'info') => {
      setToast({ message, tone });
    },
    []
  );

  useEffect(() => {
    (async () => {
      const [loadedCases, loadedHistory] = await Promise.all([
        loadSavedCases(),
        loadSearchHistory(),
      ]);
      setCases(loadedCases);
      setHistory(loadedHistory);
      console.log(`[Init] Loaded ${loadedCases.length} cases.`);
      setHydrated(true);
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveCasesToStorage(cases);
  }, [cases, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveHistoryToStorage(history);
  }, [history, hydrated]);
  // Automatically update saved cases in background on app load
  useEffect(() => {
    console.log(`[AutoUpdate] Effect trigger: hydrated=${hydrated}, cases.length=${cases.length}`);
    if (!hydrated || cases.length === 0) return;

    console.log(`[AutoUpdate] Starting background update for ${cases.length} cases.`);
    let isCancelled = false;

    const processQueue = async () => {
      setIsBackgroundUpdating(true);
      for (const [index, c] of cases.entries()) {
        if (isCancelled) break;
        console.log(`[AutoUpdate] (${index + 1}/${cases.length}) Processing case: ${c.caseNo}`);
        
        handleCheckSavedCase(c, true);
        
        // Wait between processing cases to allow for extraction
        await new Promise(resolve => setTimeout(resolve, 10000));
      }
      setIsBackgroundUpdating(false);
      console.log(`[AutoUpdate] Background update queue completed.`);
    };

    processQueue();
    return () => { 
        console.log(`[AutoUpdate] Background update cancelled.`);
        isCancelled = true; 
    };
  }, [hydrated]); // Only run on app load (when hydrated becomes true)



  const recordHistory = useCallback(
    (entry: {
      searchTab: SearchTabId;
      caseType: string;
      caseNo: string;
      year: string;
    }) => {
      const newItem: SearchHistoryItem = {
        id: generateId('hist'),
        ...entry,
        searchedAt: new Date().toISOString(),
      };
      setHistory((prev) => {
        const deduped = prev.filter(
          (p) =>
            !(
              p.searchTab === entry.searchTab &&
              p.caseType === entry.caseType &&
              p.caseNo === entry.caseNo &&
              p.year === entry.year
            )
        );
        return [newItem, ...deduped].slice(0, 25);
      });
    },
    []
  );

  const handleCheckOnPortal = useCallback(
    (params: {
      searchTab: SearchTabId;
      caseType: string;
      caseNo: string;
      year: string;
    }, isAuto = false) => {
      recordHistory(params);
      setActiveLookup({
        searchTab: params.searchTab,
        caseType: params.caseType,
        caseNo: params.caseNo,
        year: params.year,
        url: PHHC_CASE_NO_URL,
      });

      // Switch immediately so clipboard permissions/latency never block navigation.
      console.log(`[AutoUpdate] handleCheckOnPortal called with isAuto=${isAuto}, params=${JSON.stringify(params)}`);
      if (!isAuto) {
        setActiveTab('portal');
      }

      if (isAuto) {
        setExtractTrigger((n) => n + 1);
      }

      if (!isAuto && params.searchTab === 'case-no' && params.caseNo) {
        notify(`Opening official portal (${params.caseType} ${params.caseNo}/${params.year})`);
        Clipboard.setStringAsync(params.caseNo)
          .then((ok) => {
            if (ok) {
              notify(
                `Copied Case No ${params.caseNo} — paste on official portal`,
                'success'
              );
            }
          })
          .catch(() => {});
      } else if (!isAuto) {
        notify('Opening official PHHC portal');
      }
    },
    [notify, recordHistory]
  );

  const handleCheckSavedCase = useCallback(
    (item: SavedCase, isAuto = false) => {
      const nowIso = new Date().toISOString();
      setCases((prev) =>
        prev.map((c) =>
          c.id === item.id ? { ...c, lastCheckedAt: nowIso, updatedAt: nowIso } : c
        )
      );
      console.log(`[AutoUpdate] Checking saved case on portal: ${item.caseType} ${item.caseNo}/${item.year}, isAuto=${isAuto}`);
      handleCheckOnPortal({
        searchTab: 'case-no',
        caseType: item.caseType,
        caseNo: item.caseNo,
        year: item.year,
      }, isAuto);
    },
    [handleCheckOnPortal]
  );
  const openCreateModal = (prefill?: Partial<SavedCase>) => {
    setFormMode('create');
    setEditingId(null);
    setFormInitial(prefill || { caseType: 'CWP', year: '2026', status: 'PENDING' });
    setFormVisible(true);
  };

  const openEditModal = (item: SavedCase) => {
    setFormMode('edit');
    setEditingId(item.id);
    setFormInitial({ ...item, notes: item.notes || [] });
    setFormVisible(true);
  };

    const handleExtractResult = useCallback(
    (extracted: ExtractedPortalCase, isAuto = false) => {
      console.log(`[AutoUpdate] HandleExtractResult isAuto=${isAuto}, caseType=${extracted.caseType}, caseNo=${extracted.caseNo}`);
      const nowIso = new Date().toISOString();

      // Check if we have enough data to identify the case
      const hasIdentity = extracted.caseType && extracted.caseNo && extracted.year;

      if (hasIdentity) {
        // Look for an existing case matching the extracted data
        const existing = cases.find(
          (c) =>
            c.caseType.toUpperCase() === (extracted.caseType || '').toUpperCase() &&
            c.caseNo === extracted.caseNo &&
            c.year === extracted.year
        );
        if (existing) {
          const updatedExisting = {
            ...existing,
            ...extracted,
            title: existing.title,
            notes: existing.notes || [],
            status: (extracted.status?.split(' ')[0] as CaseStatus) || existing.status,
            statusRaw: extracted.status || existing.statusRaw,
            lastCheckedAt: nowIso,
            updatedAt: nowIso,
          };

          if (isAuto) {
            // Background update: update automatically without showing modal
            setCases((prev) =>
              prev.map((c) => (c.id === existing.id ? (updatedExisting as SavedCase) : c))
            );
            notify('Case updated automatically');
          } else {
            openEditModal(updatedExisting as SavedCase);
            notify('Case details updated from portal');
          }
          return;
        }
      }

      // If no existing case or minimal data, open create modal with whatever we have
      if (!isAuto) {
        const newCaseData = {
          caseType: extracted.caseType || activeLookup.caseType || 'CWP',
          caseNo: extracted.caseNo || activeLookup.caseNo || '',
          year: extracted.year || activeLookup.year || '2026',
          title: extracted.title || '',
          respondent: extracted.respondent || '',
          advocate: extracted.advocate || '',
          status: (extracted.status?.split(' ')[0] as CaseStatus) || 'PENDING',
          statusRaw: extracted.status || undefined,
          diaryNo: extracted.diaryNo || '',
          registrationDate: extracted.registrationDate || '',
          category: extracted.category || '',
          respondentAdvocate: extracted.respondentAdvocate || '',
          district: extracted.district || '',
          listType: extracted.listType || '',
          finalOrderUploadedOn: extracted.finalOrderUploadedOn || '',
          cnrNo: extracted.cnrNo || '',
          nextHearingDate: extracted.nextHearingDate || '',
          courtRoom: extracted.courtRoom || '',
          notes: [] as any,
          lastCheckedAt: nowIso,
          updatedAt: nowIso,
        };
        openCreateModal(newCaseData);
      }
    },
    [cases, openEditModal, openCreateModal, notify, activeLookup, setCases]
  );

  const handleSaveCase = (
    data: Omit<SavedCase, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const nowIso = new Date().toISOString();
    
    // Check if we have an existing case with same info to avoid duplicates
    const existing = cases.find(
      (c) =>
        c.caseType.toUpperCase() === data.caseType.toUpperCase() &&
        c.caseNo === data.caseNo &&
        c.year === data.year
    );


    if (formMode === 'edit' && editingId) {
      setCases((prev) =>
        prev.map((c) =>
          c.id === editingId ? { ...c, ...data, updatedAt: nowIso } : c
        )
      );
      notify(
        `Updated ${formatCaseLabel(data.caseType, data.caseNo, data.year)}`,
        'success'
      );
      return;
    }

    if (existing) {
       setCases((prev) =>
         prev.map((c) =>
           c.id === existing.id ? { ...c, ...data, updatedAt: nowIso } : c
         )
       );
       notify(
        `Updated existing case: ${formatCaseLabel(data.caseType, data.caseNo, data.year)}`,
        'success'
       );
       return;
    }

    const newCase: SavedCase = {
      id: generateId('case'),
      ...data,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    setCases((prev) => [newCase, ...prev]);
    notify(
      `Saved ${formatCaseLabel(data.caseType, data.caseNo, data.year)}`,
      'success'
    );
    setActiveTab('cases');
  };

  const handleDeleteCase = (id: string) => {
    setCases((prev) => prev.filter((c) => c.id !== id));
    notify('Case removed from tracker');
  };

  const handleLoadSamples = () => {
    setCases(buildSampleCases());
    notify('Loaded 3 sample cases (demo)', 'success');
  };

  const handleClearHistory = () => {
    setHistory([]);
    notify('Search history cleared');
  };

  const headerInfo = HEADER_META[activeTab];

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={styles.outerFrame}>
        <SafeAreaView style={styles.appContainer} edges={['top', 'left', 'right']}>
          <Header
            title={headerInfo.title}
            subtitle={headerInfo.subtitle}
            savedCount={activeTab === 'search' || activeTab === 'cases' ? cases.length : undefined}
          />

          <View style={styles.body}>
            {activeTab === 'search' ? (
              <SearchScreen
                recentSearches={history}
                onCheckOnPortal={handleCheckOnPortal}
                onSaveDraft={(draft) =>
                  openCreateModal({
                    caseType: draft.caseType,
                    caseNo: draft.caseNo,
                    year: draft.year,
                    status: 'PENDING',
                  })
                }
                onNotify={notify}
              />
            ) : null}

            {activeTab === 'cases' ? (
              <MyCasesScreen
                cases={cases}
                onAddNew={() => openCreateModal()}
                onEdit={openEditModal}
                onDelete={handleDeleteCase}
                onCheckPortal={handleCheckSavedCase}
                onLoadSamples={handleLoadSamples}
                onNotify={notify}
              />
            ) : null}

            {activeTab === 'diary' ? (
              <DiaryScreen
                cases={cases}
                history={history}
                onCheckCase={handleCheckSavedCase}
                onReplaySearch={handleCheckOnPortal}
                onClearHistory={handleClearHistory}
              />
            ) : null}

            {activeTab === 'portal' ? (
              <PortalScreen
                activeLookup={activeLookup}
                onSaveResult={() => {
                  const existing = cases.find(
                    (c) =>
                      c.caseType.toUpperCase() ===
                        (activeLookup.caseType || '').toUpperCase() &&
                      c.caseNo === (activeLookup.caseNo || '') &&
                      c.year === (activeLookup.year || '')
                  );

                  // Trigger automatic extraction for enrichment, but don't block the modal
                  notify('Extracting case details...');
                  setExtractTrigger((n) => n + 1);

                  // ALSO open the modal immediately so the user can proceed
                  if (existing) {
                    openEditModal(existing as SavedCase);
                  } else {
                    openCreateModal({
                      caseType: activeLookup.caseType,
                      caseNo: activeLookup.caseNo,
                      year: activeLookup.year,
                      status: 'PENDING',
                    });
                  }
                }}
                onNotify={notify}
                onExtractResult={(data) => handleExtractResult(data, false)}
                extractTrigger={extractTrigger}
              />
            ) : null}
          </View>

          <Toast
            message={toast?.message || null}
            tone={toast?.tone}
            onHide={() => setToast(null)}
          />

          {/* Bottom Tab Navigation */}
          <SafeAreaView style={styles.navSafe} edges={['bottom']}>
            <View style={styles.navBar}>
              {NAV_ITEMS.map((nav) => {
                const active = nav.id === activeTab;
                return (
                  <TouchableOpacity
                    key={nav.id}
                    style={styles.navItem}
                    onPress={() => {
                      if (nav.id === 'portal') {
                         // Reset activeLookup when navigating to portal tab so it doesn't autofill
                         setActiveLookup({ searchTab: 'case-no', url: PHHC_CASE_NO_URL });
                      }
                      setActiveTab(nav.id);
                    }}
                    activeOpacity={0.75}
                  >
                    <View
                      style={[
                        styles.navIconWrap,
                        active && styles.navIconWrapActive,
                      ]}
                    >
                      <Ionicons
                        name={active ? nav.activeIcon : nav.icon}
                        size={21}
                        color={active ? colors.blue : colors.textMuted}
                      />
                    </View>
                    <Text
                      style={[
                        styles.navLabel,
                        active && styles.navLabelActive,
                      ]}
                    >
                      {nav.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </SafeAreaView>
          {isBackgroundUpdating ? (
            <View style={{ position: 'absolute', width: 0, height: 0, opacity: 0 }}>
              <NativePortalView
                initialUrl={activeLookup.url || PHHC_CASE_NO_URL}
                currentUrl={activeLookup.url || PHHC_CASE_NO_URL}
                onUrlChange={() => {}}
                onOpenExternal={() => {}}
                onExtractResult={(data) => handleExtractResult(data, true)}
                extractTrigger={extractTrigger}
              />
            </View>
          ) : null}




          <CaseFormModal
            visible={formVisible}
            initialCase={formInitial}
            mode={formMode}
            onSave={handleSaveCase}
            onClose={() => setFormVisible(false)}
          />
        </SafeAreaView>
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  outerFrame: {
    flex: 1,
    backgroundColor: Platform.OS === 'web' ? '#E4EBF4' : colors.navy,
    alignItems: Platform.OS === 'web' ? 'center' : 'stretch',
  },
  appContainer: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 460 : undefined,
    backgroundColor: colors.navy,
    paddingTop: Platform.OS === 'android' ? RNStatusBar.currentHeight || 0 : 0,
    ...(Platform.OS === 'web'
      ? {
          shadowColor: '#0B2545',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.14,
          shadowRadius: 28,
        }
      : {}),
  },
  body: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  navSafe: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  navBar: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 3,
  },
  navIconWrap: {
    paddingHorizontal: 14,
    paddingVertical: 3,
    borderRadius: 14,
  },
  navIconWrapActive: {
    backgroundColor: colors.blueSoft,
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textMuted,
    marginTop: 2,
  },
  navLabelActive: {
    color: colors.blue,
    fontWeight: '700',
  },
});







