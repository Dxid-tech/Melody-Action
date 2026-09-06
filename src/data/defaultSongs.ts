import { Song } from '../types/music';

export interface DefaultSongTemplate {
  id: string;
  title: string;
  artist: string;
  album: string;
  duration: number;
  genre: string;
  year: number;
  coverGradient: string;
  style: 'chill' | 'synthwave' | 'piano' | 'ambient' | 'funk';
  url?: string;
}

export const DEFAULT_SONG_TEMPLATES: DefaultSongTemplate[] = [
  {
    id: 'song-1',
    title: 'Midnight Reverie',
    artist: 'Aura Nova',
    album: 'Cosmic Lofi Vol. 1',
    duration: 32,
    genre: 'Lo-Fi / Chillhop',
    year: 2024,
    coverGradient: 'from-violet-600 via-indigo-600 to-purple-800',
    style: 'chill',
  },
  {
    id: 'song-2',
    title: 'Neon Horizon',
    artist: 'Cyberpulse',
    album: 'Retrograde Dreams',
    duration: 32,
    genre: 'Synthwave',
    year: 2024,
    coverGradient: 'from-pink-500 via-rose-600 to-amber-500',
    style: 'synthwave',
  },
  {
    id: 'song-3',
    title: 'Solitude in Rain',
    artist: 'Elena Rostova',
    album: 'Nocturnes for Autumn',
    duration: 32,
    genre: 'Contemporary Classical',
    year: 2023,
    coverGradient: 'from-cyan-600 via-teal-600 to-blue-800',
    style: 'piano',
  },
  {
    id: 'song-4',
    title: 'Sunset Boulevard',
    artist: 'The Velvet Groove',
    album: 'Dusk Sessions',
    duration: 32,
    genre: 'Nu-Disco / Funk',
    year: 2024,
    coverGradient: 'from-amber-500 via-orange-600 to-red-600',
    style: 'funk',
  },
  {
    id: 'song-5',
    title: 'Submerged Echoes',
    artist: 'Kroma',
    album: 'Deep Atmosphere',
    duration: 32,
    genre: 'Ambient / Drone',
    year: 2024,
    coverGradient: 'from-emerald-600 via-teal-700 to-slate-900',
    style: 'ambient',
  },
  {
    id: 'song-6',
    title: 'Starfall Velocity',
    artist: 'Hyperion Drive',
    album: 'Outer Rim Express',
    duration: 32,
    genre: 'Electronic',
    year: 2025,
    coverGradient: 'from-fuchsia-600 via-purple-700 to-indigo-900',
    style: 'synthwave',
  },
];
