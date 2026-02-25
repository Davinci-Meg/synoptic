import { create } from 'zustand';

const STORAGE_KEY = 'synoptic-api-key';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function readApiKeyFromStorage(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeApiKeyToStorage(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, key);
  } catch {
    // Silently ignore storage errors (e.g. quota exceeded, private mode)
  }
}

function removeApiKeyFromStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Silently ignore
  }
}

// ---------------------------------------------------------------------------
// Store
// ---------------------------------------------------------------------------

interface SettingsState {
  apiKey: string | null;
  setApiKey: (key: string) => void;
  clearApiKey: () => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  apiKey: readApiKeyFromStorage(),

  setApiKey: (key) => {
    writeApiKeyToStorage(key);
    set({ apiKey: key });
  },

  clearApiKey: () => {
    removeApiKeyFromStorage();
    set({ apiKey: null });
  },
}));
