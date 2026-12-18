import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeId =
  | 'lavender'
  | 'sunset'
  | 'mint'
  | 'berry'
  | 'ocean'
  | 'matcha';

export type MascotId = 'cloud_cat' | 'moon_rabbit' | 'lantern_snail';
export type MascotSize = 'S' | 'M' | 'L' | 'hidden';
export type PageScale = 'compact' | 'normal' | 'large';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  labelTh: string;
  swatch: string;
  accentGradient: string;
  ringColor: string;
  primaryHex: string;
  secondaryHex: string;
}

export const STUDIO_THEMES: ThemeMeta[] = [
  {
    id: 'lavender',
    name: 'Lavender Dream',
    labelTh: 'ลาเวนเดอร์',
    swatch: 'from-violet-500 to-fuchsia-400',
    accentGradient: 'from-violet-600 via-fuchsia-500 to-pink-500',
    ringColor: '#A855F7',
    primaryHex: '#7C3AED',
    secondaryHex: '#EC4899',
  },
  {
    id: 'sunset',
    name: 'Sunset Coral',
    labelTh: 'ซันเซ็ตคอรัล',
    swatch: 'from-orange-500 to-rose-400',
    accentGradient: 'from-orange-500 via-rose-500 to-amber-500',
    ringColor: '#F97316',
    primaryHex: '#EA580C',
    secondaryHex: '#F43F5E',
  },
  {
    id: 'mint',
    name: 'Mint Splash',
    labelTh: 'มิ้นต์สแปลช',
    swatch: 'from-emerald-400 to-teal-500',
    accentGradient: 'from-teal-500 via-emerald-500 to-cyan-500',
    ringColor: '#10B981',
    primaryHex: '#0D9488',
    secondaryHex: '#10B981',
  },
  {
    id: 'berry',
    name: 'Berry Pop',
    labelTh: 'เบอร์รีป๊อป',
    swatch: 'from-pink-500 to-rose-500',
    accentGradient: 'from-pink-600 via-rose-500 to-fuchsia-500',
    ringColor: '#EC4899',
    primaryHex: '#DB2777',
    secondaryHex: '#F43F5E',
  },
  {
    id: 'ocean',
    name: 'Cyber Ocean',
    labelTh: 'ไซเบอร์โอเชียน',
    swatch: 'from-sky-500 to-indigo-500',
    accentGradient: 'from-sky-500 via-blue-600 to-indigo-600',
    ringColor: '#0EA5E9',
    primaryHex: '#0284C7',
    secondaryHex: '#4F46E5',
  },
  {
    id: 'matcha',
    name: 'Matcha Cream',
    labelTh: 'มัทฉะครีม',
    swatch: 'from-lime-500 to-emerald-500',
    accentGradient: 'from-lime-600 via-emerald-500 to-amber-500',
    ringColor: '#65A30D',
    primaryHex: '#4D7C0F',
    secondaryHex: '#10B981',
  },
];

interface ThemeSettings {
  themeId: ThemeId;
  darkMode: boolean;
  mascotId: MascotId;
  mascotSize: MascotSize;
  pageScale: PageScale;
  zoomPercent: number;
  customHeroTitle: string;
}

const DEFAULT_SETTINGS: ThemeSettings = {
  themeId: 'lavender',
  darkMode: false,
  mascotId: 'moon_rabbit',
  mascotSize: 'M',
  pageScale: 'normal',
  zoomPercent: 100,
  customHeroTitle: 'รับทำเพลงและวิดีโอเพลง ด้วยพลัง AI + ทีมครีเอทีฟ',
};

const THEME_STORAGE_KEY = 'daily_studio_funtheme_v1';

interface ThemeContextValue {
  settings: ThemeSettings;
  activeTheme: ThemeMeta;
  updateThemeSettings: (patch: Partial<ThemeSettings>) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<ThemeSettings>(() => {
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      return { ...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<ThemeSettings>) };
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
    const root = document.documentElement;
    root.dataset.theme = settings.themeId;
    root.dataset.mode = settings.darkMode ? 'dark' : 'light';
    root.dataset.scale = settings.pageScale;
    const basePx =
      settings.pageScale === 'compact' ? 15.5 : settings.pageScale === 'large' ? 18.5 : 17;
    const clampedZoom = Math.min(130, Math.max(80, settings.zoomPercent || 100));
    root.style.fontSize = `${(basePx * clampedZoom) / 100}px`;
  }, [settings]);

  const activeTheme =
    STUDIO_THEMES.find((t) => t.id === settings.themeId) || STUDIO_THEMES[0];

  const updateThemeSettings = (patch: Partial<ThemeSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  return (
    <ThemeContext.Provider value={{ settings, activeTheme, updateThemeSettings }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
