import React from 'react';
import { View } from 'react-native';
import { AutofillCaseData } from '../utils/portalAutofill';

interface NativePortalViewProps {
  initialUrl: string;
  currentUrl: string;
  autofillData?: AutofillCaseData | null;
  autofillTrigger?: number;
  onUrlChange: (url: string) => void;
  onOpenExternal: () => void;
  onAutofillResult?: (filled: string[], missed: string[]) => void;
}

export function NativePortalView(_props: NativePortalViewProps) {
  return <View />;
}
