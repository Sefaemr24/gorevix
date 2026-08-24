import type { ThemeColorPalette } from '../types';

export interface PaletteConfig {
  id: ThemeColorPalette;
  name: string;
  turkishName: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  previewGradient: string;
  classes: {
    text: string;
    textHover: string;
    bg: string;
    bgHover: string;
    bgLight: string;
    bgLightHover: string;
    border: string;
    borderLight: string;
    borderFocus: string;
    gradient: string;
    btnGradient: string;
    glow: string;
    shadow: string;
    ring: string;
    badge: string;
    avatarGradient: string;
    cardHeroGradient: string;
    logoGradient: string;
  };
}

export const THEME_PALETTES: Record<ThemeColorPalette, PaletteConfig> = {
  emerald: {
    id: 'emerald',
    name: 'Emerald Green',
    turkishName: 'Zümrüt Yeşili',
    description: 'Klasik görevKazan yeşili ve canlı turkuaz tonları',
    primaryColor: '#10b981',
    secondaryColor: '#14b8a6',
    accentColor: '#34d399',
    previewGradient: 'from-emerald-500 via-teal-400 to-emerald-600',
    classes: {
      text: 'text-emerald-400',
      textHover: 'hover:text-emerald-300',
      bg: 'bg-emerald-500',
      bgHover: 'hover:bg-emerald-400',
      bgLight: 'bg-emerald-500/10',
      bgLightHover: 'hover:bg-emerald-500/20',
      border: 'border-emerald-500',
      borderLight: 'border-emerald-500/30',
      borderFocus: 'focus:border-emerald-500',
      gradient: 'from-emerald-600 to-teal-400',
      btnGradient: 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-emerald-500/25',
      glow: 'shadow-emerald-500/20',
      shadow: 'shadow-emerald-500/25',
      ring: 'ring-emerald-400/30',
      badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
      avatarGradient: 'from-emerald-600 to-teal-500',
      cardHeroGradient: 'from-slate-900 via-slate-900 to-emerald-950/40',
      logoGradient: 'from-emerald-400 via-teal-300 to-emerald-400',
    },
  },
  blue: {
    id: 'blue',
    name: 'Ocean Blue',
    turkishName: 'Okyanus Mavisi',
    description: 'Derin gökyüzü, saf kobalt ve dinamik deniz mavisi tonları',
    primaryColor: '#3b82f6',
    secondaryColor: '#0ea5e9',
    accentColor: '#60a5fa',
    previewGradient: 'from-blue-500 via-sky-400 to-indigo-600',
    classes: {
      text: 'text-blue-400',
      textHover: 'hover:text-blue-300',
      bg: 'bg-blue-500',
      bgHover: 'hover:bg-blue-400',
      bgLight: 'bg-blue-500/10',
      bgLightHover: 'hover:bg-blue-500/20',
      border: 'border-blue-500',
      borderLight: 'border-blue-500/30',
      borderFocus: 'focus:border-blue-500',
      gradient: 'from-blue-600 to-sky-400',
      btnGradient: 'bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-400 hover:to-sky-400 text-white shadow-blue-500/25',
      glow: 'shadow-blue-500/20',
      shadow: 'shadow-blue-500/25',
      ring: 'ring-blue-400/30',
      badge: 'bg-blue-500/10 text-blue-300 border-blue-500/30',
      avatarGradient: 'from-blue-600 to-sky-500',
      cardHeroGradient: 'from-slate-900 via-slate-900 to-blue-950/40',
      logoGradient: 'from-blue-400 via-sky-300 to-blue-400',
    },
  },
  violet: {
    id: 'violet',
    name: 'Royal Violet',
    turkishName: 'Kraliyet Moru',
    description: 'Lüks ve fütüristik mor, lila ve eflatun ışıltıları',
    primaryColor: '#8b5cf6',
    secondaryColor: '#a855f7',
    accentColor: '#c084fc',
    previewGradient: 'from-violet-500 via-purple-400 to-fuchsia-600',
    classes: {
      text: 'text-violet-400',
      textHover: 'hover:text-violet-300',
      bg: 'bg-violet-500',
      bgHover: 'hover:bg-violet-400',
      bgLight: 'bg-violet-500/10',
      bgLightHover: 'hover:bg-violet-500/20',
      border: 'border-violet-500',
      borderLight: 'border-violet-500/30',
      borderFocus: 'focus:border-violet-500',
      gradient: 'from-violet-600 to-fuchsia-400',
      btnGradient: 'bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-400 hover:to-purple-400 text-white shadow-violet-500/25',
      glow: 'shadow-violet-500/20',
      shadow: 'shadow-violet-500/25',
      ring: 'ring-violet-400/30',
      badge: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
      avatarGradient: 'from-violet-600 to-purple-500',
      cardHeroGradient: 'from-slate-900 via-slate-900 to-violet-950/40',
      logoGradient: 'from-violet-400 via-purple-300 to-violet-400',
    },
  },
  amber: {
    id: 'amber',
    name: 'Amber Gold',
    turkishName: 'Amber & Altın',
    description: 'Sıcak altın sarısı, güneş ışıltısı ve zengin amber tonları',
    primaryColor: '#f59e0b',
    secondaryColor: '#f97316',
    accentColor: '#fbbf24',
    previewGradient: 'from-amber-500 via-orange-400 to-yellow-500',
    classes: {
      text: 'text-amber-400',
      textHover: 'hover:text-amber-300',
      bg: 'bg-amber-500',
      bgHover: 'hover:bg-amber-400',
      bgLight: 'bg-amber-500/10',
      bgLightHover: 'hover:bg-amber-500/20',
      border: 'border-amber-500',
      borderLight: 'border-amber-500/30',
      borderFocus: 'focus:border-amber-500',
      gradient: 'from-amber-500 to-orange-400',
      btnGradient: 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black shadow-amber-500/25',
      glow: 'shadow-amber-500/20',
      shadow: 'shadow-amber-500/25',
      ring: 'ring-amber-400/30',
      badge: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
      avatarGradient: 'from-amber-500 to-orange-500',
      cardHeroGradient: 'from-slate-900 via-slate-900 to-amber-950/40',
      logoGradient: 'from-amber-400 via-yellow-300 to-orange-400',
    },
  },
  rose: {
    id: 'rose',
    name: 'Ruby Rose',
    turkishName: 'Yakut Kırmızısı',
    description: 'Cesur yakut kırmızısı, neon pembe ve tutkulu fuşya vurguları',
    primaryColor: '#f43f5e',
    secondaryColor: '#ec4899',
    accentColor: '#fb7185',
    previewGradient: 'from-rose-500 via-pink-400 to-red-600',
    classes: {
      text: 'text-rose-400',
      textHover: 'hover:text-rose-300',
      bg: 'bg-rose-500',
      bgHover: 'hover:bg-rose-400',
      bgLight: 'bg-rose-500/10',
      bgLightHover: 'hover:bg-rose-500/20',
      border: 'border-rose-500',
      borderLight: 'border-rose-500/30',
      borderFocus: 'focus:border-rose-500',
      gradient: 'from-rose-600 to-pink-400',
      btnGradient: 'bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-400 hover:to-pink-400 text-white shadow-rose-500/25',
      glow: 'shadow-rose-500/20',
      shadow: 'shadow-rose-500/25',
      ring: 'ring-rose-400/30',
      badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
      avatarGradient: 'from-rose-600 to-pink-500',
      cardHeroGradient: 'from-slate-900 via-slate-900 to-rose-950/40',
      logoGradient: 'from-rose-400 via-pink-300 to-rose-400',
    },
  },
  cyan: {
    id: 'cyan',
    name: 'Electric Cyan',
    turkishName: 'Siber Camgöbeği',
    description: 'Ultra parlak neon camgöbeği ve siberpunk mavisi',
    primaryColor: '#06b6d4',
    secondaryColor: '#3b82f6',
    accentColor: '#22d3ee',
    previewGradient: 'from-cyan-400 via-teal-300 to-blue-500',
    classes: {
      text: 'text-cyan-400',
      textHover: 'hover:text-cyan-300',
      bg: 'bg-cyan-500',
      bgHover: 'hover:bg-cyan-400',
      bgLight: 'bg-cyan-500/10',
      bgLightHover: 'hover:bg-cyan-500/20',
      border: 'border-cyan-500',
      borderLight: 'border-cyan-500/30',
      borderFocus: 'focus:border-cyan-500',
      gradient: 'from-cyan-500 to-blue-500',
      btnGradient: 'bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white shadow-cyan-500/25',
      glow: 'shadow-cyan-500/20',
      shadow: 'shadow-cyan-500/25',
      ring: 'ring-cyan-400/30',
      badge: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30',
      avatarGradient: 'from-cyan-600 to-blue-500',
      cardHeroGradient: 'from-slate-900 via-slate-900 to-cyan-950/40',
      logoGradient: 'from-cyan-400 via-teal-300 to-blue-400',
    },
  },
};

const THEME_STORAGE_KEY = 'gorevkazan_user_theme';

export function getStoredTheme(): ThemeColorPalette {
  const stored = localStorage.getItem(THEME_STORAGE_KEY) as ThemeColorPalette | null;
  if (stored && THEME_PALETTES[stored]) {
    return stored;
  }
  return 'emerald';
}

export function setStoredTheme(theme: ThemeColorPalette) {
  if (THEME_PALETTES[theme]) {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }
}

export function applyThemeToDocument(theme: ThemeColorPalette) {
  const palette = THEME_PALETTES[theme] || THEME_PALETTES.emerald;
  const root = document.documentElement;
  root.setAttribute('data-theme', palette.id);
  root.style.setProperty('--theme-primary', palette.primaryColor);
  root.style.setProperty('--theme-secondary', palette.secondaryColor);
  root.style.setProperty('--theme-accent', palette.accentColor);
}
