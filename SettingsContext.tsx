import {
  createContext,
  useContext,
  useEffect,
  useState,
  useMemo,
  ReactNode,
  useCallback,
} from 'react';
import type { AppSettings } from '../types';
import { testConnection, ApiTestResult } from '../services/api';

const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  model: 'GLM-5.2',
  temperature: 0.7,
  maxTokens: 2048,
  defaultMode: 'default',
  themeColor: 'blue',
  mode: 'light',
  stream: true,
  showThinking: true,
};

interface SettingsContextValue {
  settings: AppSettings;
  update: (patch: Partial<AppSettings>) => void;
  reset: () => void;
  testApi: () => Promise<ApiTestResult>;
  testing: boolean;
  lastTestResult: ApiTestResult | null;
  hasApiKey: boolean;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

const STORAGE_KEY = 'ai-chat-settings';

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    } catch {
      /* ignore */
    }
    return DEFAULT_SETTINGS;
  });
  const [testing, setTesting] = useState(false);
  const [lastTestResult, setLastTestResult] = useState<ApiTestResult | null>(null);

  // Persist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      /* ignore quota errors */
    }
  }, [settings]);

  const update = useCallback((patch: Partial<AppSettings>) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  const reset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
  }, []);

  const testApi = useCallback(async (): Promise<ApiTestResult> => {
    setTesting(true);
    setLastTestResult(null);
    const result = await testConnection(settings.apiKey, settings.model);
    setLastTestResult(result);
    setTesting(false);
    return result;
  }, [settings.apiKey, settings.model]);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      update,
      reset,
      testApi,
      testing,
      lastTestResult,
      hasApiKey: !!settings.apiKey.trim(),
    }),
    [settings, update, reset, testApi, testing, lastTestResult]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
