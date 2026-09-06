import { Playlist, EqualizerSettings, ThemeType } from '../types/music';

const STORAGE_KEYS = {
  PLAYLISTS: 'melody_playlists',
  FAVORITES: 'melody_favorites',
  RECENTLY_PLAYED: 'melody_recent_ids',
  EQUALIZER: 'melody_equalizer_settings',
  THEME: 'melody_theme',
  SETTINGS: 'melody_app_settings',
};

export const DEFAULT_EQUALIZER_SETTINGS: EqualizerSettings = {
  enabled: true,
  preset: 'Flat',
  bands: [0, 0, 0, 0, 0],
  bassBoost: 0,
  virtualizer: 0,
};

export const DEFAULT_APP_SETTINGS = {
  crossfade: true,
  gaplessPlayback: true,
  highResIndicator: true,
  normalizeVolume: false,
};

export function getSavedPlaylists(): Playlist[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PLAYLISTS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function savePlaylists(playlists: Playlist[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PLAYLISTS, JSON.stringify(playlists));
  } catch (e) {
    console.warn('Error saving playlists to localStorage:', e);
  }
}

export function getSavedFavorites(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveFavorites(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(ids));
  } catch (e) {
    console.warn('Error saving favorites:', e);
  }
}

export function getSavedRecentSongIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.RECENTLY_PLAYED);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveRecentSongIds(ids: string[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.RECENTLY_PLAYED, JSON.stringify(ids.slice(0, 30)));
  } catch (e) {
    console.warn('Error saving recents:', e);
  }
}

export function getSavedEqualizerSettings(): EqualizerSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EQUALIZER);
    if (!raw) return DEFAULT_EQUALIZER_SETTINGS;
    return JSON.parse(raw);
  } catch {
    return DEFAULT_EQUALIZER_SETTINGS;
  }
}

export function saveEqualizerSettings(settings: EqualizerSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.EQUALIZER, JSON.stringify(settings));
  } catch (e) {
    console.warn('Error saving EQ settings:', e);
  }
}

export function getSavedTheme(): ThemeType {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.THEME);
    if (raw && ['obsidian', 'amoled', 'midnight', 'emerald'].includes(raw)) {
      return raw as ThemeType;
    }
    return 'obsidian';
  } catch {
    return 'obsidian';
  }
}

export function saveTheme(theme: ThemeType): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (e) {
    console.warn('Error saving theme:', e);
  }
}
