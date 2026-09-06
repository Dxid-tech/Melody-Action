export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number; // in seconds
  url: string; // URL, blob URL, or data URI
  albumArt?: string;
  coverGradient: string;
  genre?: string;
  year?: number;
  dateAdded: number;
  isFavorite: boolean;
  isLocal?: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  songIds: string[];
  createdAt: number;
  updatedAt: number;
  coverGradient: string;
}

export type RepeatMode = 'off' | 'all' | 'one';

export interface EqualizerBand {
  frequency: number;
  label: string;
  gain: number; // -12dB to +12dB
}

export interface EqualizerSettings {
  enabled: boolean;
  preset: string;
  bands: number[]; // [60Hz, 230Hz, 910Hz, 3600Hz, 14000Hz] in dB (-12 to +12)
  bassBoost: number; // 0 to 100
  virtualizer: number; // 0 to 100
}

export interface EqualizerPreset {
  name: string;
  bands: number[];
  bassBoost: number;
  virtualizer: number;
}

export type ActiveTab = 'home' | 'playlists' | 'equalizer' | 'settings';

export type ThemeType = 'obsidian' | 'amoled' | 'midnight' | 'emerald';
