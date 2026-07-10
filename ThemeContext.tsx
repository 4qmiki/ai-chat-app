import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';

export type ThemeColor = 'blue' | 'purple' | 'green' | 'orange' | 'pink';
export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  color: ThemeColor;
  setMode: (m: ThemeMode) => void;
  setColor: (c: ThemeColor) => void;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const COLOR_CLASSES: Record<ThemeColor, string> = {
  blue: 'theme-blue',
  purple: 'theme-purple',
  green: 'theme-green',
  orange: 'theme-orange',
  pink: 'theme-pink',
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('theme-mode');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  const [color, setColor] = useState<ThemeColor>(() => {
    const saved = localStorage.getItem('theme-color');
    if (saved && ['blue', 'purple', 'green', 'orange', 'pink'].includes(saved)) {
      return saved as ThemeColor;
    }
    return 'blue';
  });

  // Apply to <html> and <body>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-blue', 'theme-purple', 'theme-green', 'theme-orange', 'theme-pink');
    root.classList.add(COLOR_CLASSES[color]);
    localStorage.setItem('theme-color', color);
  }, [color]);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('theme-mode', mode);
  }, [mode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      color,
      setMode,
      setColor,
      toggleMode: () => setMode((m) => (m === 'dark' ? 'light' : 'dark')),
    }),
    [mode, color]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
