import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  WebView,
  WebViewMessageEvent,
  WebViewNavigation,
} from 'react-native-webview';
import { PHHC_CASE_NO_URL, PHHC_STATUS_CHECK_SCRIPT } from '../data/phhc';
import { colors, radius, spacing } from '../theme';
import {
  AutofillCaseData,
  buildPhhcAutofillScript,
} from '../utils/portalAutofill';
import {
  ExtractedPortalCase,
  buildPhhcExtractionScript,
} from '../utils/portalExtract';


interface NativePortalViewProps {
  initialUrl: string;
  currentUrl: string;
  autofillData?: AutofillCaseData | null;
  autofillTrigger?: number;
  extractTrigger?: number;
  onUrlChange: (url: string) => void;
  statusCheckTrigger?: number;
  onStatusResult?: (statusText: string) => void;
  onOpenExternal: () => void;
  onAutofillResult?: (filled: string[], missed: string[]) => void;
  isAuto?: boolean;
  onExtractResult?: (data: ExtractedPortalCase, isAuto?: boolean) => void;
}

export function NativePortalView({
  initialUrl,
  currentUrl,
  autofillData,
  statusCheckTrigger = 0,
  autofillTrigger = 0,
  extractTrigger = 0,
  onStatusResult,
  onUrlChange,
  onOpenExternal,
  onAutofillResult,
  onExtractResult,
}: NativePortalViewProps) {
  const webViewRef = useRef<WebView<Record<string, unknown>> | null>(null);
  const autoFilledOnceRef = useRef(false);
  const [loading, setLoading] = useState(true);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const injectStatusCheck = useCallback(() => {
    webViewRef.current?.injectJavaScript(PHHC_STATUS_CHECK_SCRIPT);
  }, []);

  const isPhhcCaseNoPage = (url: string) =>
    url.toLowerCase().includes('new.phhc.gov.in/case-status');

  const injectAutofill = useCallback(() => {
    if (!autofillData || !autofillData.caseNo) return;
    if (!isPhhcCaseNoPage(currentUrl || initialUrl)) return;
    const script = buildPhhcAutofillScript(autofillData);
    webViewRef.current?.injectJavaScript(script);
  }, [autofillData, currentUrl, initialUrl]);

  const injectExtract = useCallback(() => {
    console.log('Injecting extract, URL:', currentUrl || initialUrl);
    console.log('Injecting script into WebView. Current ref:', !!webViewRef.current);

    if (webViewRef.current) {
      webViewRef.current?.injectJavaScript(buildPhhcExtractionScript());
    }
  }, [currentUrl, initialUrl]);

  useEffect(() => {
    autoFilledOnceRef.current = false;
  }, [initialUrl, autofillData?.caseType, autofillData?.caseNo, autofillData?.year]);
  useEffect(() => {
    if (statusCheckTrigger > 0) {
      injectStatusCheck();
    }
  }, [statusCheckTrigger, injectStatusCheck]);


  useEffect(() => {
    if (autofillTrigger > 0) {
      injectAutofill();
    }
  }, [autofillTrigger, injectAutofill]);

  useEffect(() => {
    console.log('Extract trigger changed:', extractTrigger);
    if (extractTrigger > 0) {
      injectExtract();
    }
  }, [extractTrigger, injectExtract]);

  const handleMessage = (event: WebViewMessageEvent) => {
    console.log('Received message from WebView:', event.nativeEvent.data);
    try {
      const payload = JSON.parse(event.nativeEvent.data);
      if (payload && payload.type === 'phhc-autofill-result') {
        const filled = Array.isArray(payload.filled) ? payload.filled : [];
        const missed = Array.isArray(payload.missed) ? payload.missed : [];
        onAutofillResult?.(filled, missed);
      } else if (payload && payload.type === 'phhc-status-result') {
        onStatusResult?.(payload.statusText || '');
      } else if (payload && payload.type === 'phhc-extract-result') {
        // Pass 'true' for the second argument to indicate auto-extraction
        onExtractResult?.(payload.data || {}, true);
      }
    } catch {
      // Ignore unrelated postMessage payloads from the webpage.
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <TouchableOpacity
          disabled={!canGoBack}
          onPress={() => webViewRef.current?.goBack()}
          style={[styles.toolBtn, !canGoBack && styles.toolBtnDisabled]}
        >
          <Ionicons
            name="chevron-back"
            size={20}
            color={canGoBack ? colors.text : colors.textMuted}
          />
        </TouchableOpacity>
        <TouchableOpacity
          disabled={!canGoForward}
          onPress={() => webViewRef.current?.goForward()}
          style={[styles.toolBtn, !canGoForward && styles.toolBtnDisabled]}
        >
          <Ionicons
            name="chevron-forward"
            size={20}
            color={canGoForward ? colors.text : colors.textMuted}
          />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            setLoadError(null);
            autoFilledOnceRef.current = false;
            webViewRef.current?.reload();
          }}
          style={styles.toolBtn}
        >
          <Ionicons name="reload" size={18} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.urlPill}>
          <Ionicons name="lock-closed" size={12} color={colors.success} />
          <Text style={styles.urlText} numberOfLines={1}>
            {(currentUrl || PHHC_CASE_NO_URL).replace(/^https?:\/\//, '')}
          </Text>
        </View>
        <TouchableOpacity onPress={onOpenExternal} style={styles.toolBtn}>
          <Ionicons name="open-outline" size={18} color={colors.blue} />
        </TouchableOpacity>
      </View>

      {loadError ? (
        <View style={styles.errorState}>
          <Ionicons
            name="cloud-offline-outline"
            size={38}
            color={colors.danger}
          />
          <Text style={styles.errorTitle}>Could not load portal</Text>
          <Text style={styles.errorBody}>{loadError}</Text>
          <TouchableOpacity
            style={styles.openBtn}
            onPress={() => {
              setLoadError(null);
              webViewRef.current?.reload();
            }}
          >
            <Text style={styles.openBtnText}>Retry</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.altBtn} onPress={onOpenExternal}>
            <Text style={styles.altBtnText}>Open in Phone Browser</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.webViewWrap}>
          <WebView<Record<string, unknown>>
            key={initialUrl}
            ref={webViewRef}
            source={{ uri: initialUrl }}
            originWhitelist={['*']}
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => {
              setLoading(false);
              // Auto-trigger extraction if we are on the status page
              if (isPhhcCaseNoPage(currentUrl || initialUrl)) {
                injectExtract();
              }
              if (
                !autoFilledOnceRef.current &&
                autofillData?.caseNo &&
                isPhhcCaseNoPage(currentUrl || initialUrl)
              ) {
                autoFilledOnceRef.current = true;
                // Wait briefly for the portal's client-side form inputs to mount.
                setTimeout(() => {
                  injectAutofill();
                }, 900);
              }
            }}
            onMessage={handleMessage}
            onNavigationStateChange={(navState: WebViewNavigation) => {
              setCanGoBack(navState.canGoBack);
              setCanGoForward(navState.canGoForward);
              onUrlChange(navState.url);
            }}
            onFileDownload={({ nativeEvent }) => {
              if (nativeEvent.downloadUrl) {
                Linking.openURL(nativeEvent.downloadUrl).catch(() => {});
              }
            }}
            onShouldStartLoadWithRequest={(request) => {
              const url = request.url || '';
              if (
                url.startsWith('http://') ||
                url.startsWith('https://') ||
                url === 'about:blank'
              ) {
                return true;
              }
              Linking.openURL(url).catch(() => {});
              return false;
            }}
            onError={(event) => {
              setLoading(false);
              setLoadError(
                event.nativeEvent.description ||
                  'Please check your internet connection or open in your device browser.'
              );
            }}
            startInLoadingState
            javaScriptEnabled
            javaScriptCanOpenWindowsAutomatically
            setSupportMultipleWindows={false}
            allowsBackForwardNavigationGestures
            mixedContentMode="compatibility"
            domStorageEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            style={styles.webView}
          />
          {loading ? (
            <View style={styles.loaderOverlay} pointerEvents="none">
              <ActivityIndicator size="small" color={colors.blue} />
              <Text style={styles.loaderText}>Loading official portal...</Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  toolBtn: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolBtnDisabled: {
    opacity: 0.4,
  },
  urlPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.bg,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginHorizontal: 4,
  },
  urlText: {
    flex: 1,
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  webViewWrap: {
    flex: 1,
  },
  webView: {
    flex: 1,
    backgroundColor: colors.white,
  },
  loaderOverlay: {
    position: 'absolute',
    top: spacing.md,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  loaderText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  errorState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
  },
  errorTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
    marginTop: spacing.md,
  },
  errorBody: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  openBtn: {
    backgroundColor: colors.blue,
    borderRadius: radius.md,
    paddingVertical: 13,
    paddingHorizontal: spacing.xl,
    width: '100%',
    alignItems: 'center',
  },
  openBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  altBtn: {
    backgroundColor: colors.blueSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.blueBorder,
    paddingVertical: 11,
    paddingHorizontal: spacing.xl,
    marginTop: spacing.sm,
    width: '100%',
    alignItems: 'center',
  },
  altBtnText: {
    color: colors.blue,
    fontSize: 14,
    fontWeight: '700',
  },
});

