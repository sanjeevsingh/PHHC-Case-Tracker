import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedCase, SearchHistoryItem } from './types';

const CASES_KEY = '@phhc_tracker_saved_cases_v1';
const HISTORY_KEY = '@phhc_tracker_search_history_v1';

export async function loadSavedCases(): Promise<SavedCase[]> {
  try {
    const raw = await AsyncStorage.getItem(CASES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveCasesToStorage(cases: SavedCase[]): Promise<void> {
  try {
    await AsyncStorage.setItem(CASES_KEY, JSON.stringify(cases));
  } catch {
    // Ignore storage write errors gracefully
  }
}

export async function loadSearchHistory(): Promise<SearchHistoryItem[]> {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveHistoryToStorage(
  history: SearchHistoryItem[]
): Promise<void> {
  try {
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 25)));
  } catch {
    // Ignore storage write errors gracefully
  }
}
