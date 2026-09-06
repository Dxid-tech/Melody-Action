import { Song } from '../types/music';
import { saveLocalSong } from './db';

const GRADIENT_PALETTES = [
  'from-cyan-500 via-blue-600 to-indigo-800',
  'from-rose-500 via-purple-600 to-violet-800',
  'from-amber-500 via-orange-600 to-red-700',
  'from-emerald-500 via-teal-600 to-cyan-800',
  'from-fuchsia-500 via-pink-600 to-rose-800',
  'from-violet-600 via-indigo-700 to-slate-900',
  'from-sky-500 via-blue-700 to-neutral-900',
];

function getGradientForString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const index = Math.abs(hash) % GRADIENT_PALETTES.length;
  return GRADIENT_PALETTES[index];
}

function parseFilename(fileName: string): { title: string; artist: string } {
  // Strip extension
  const baseName = fileName.replace(/\.[^/.]+$/, '').trim();

  // Try splitting by " - "
  if (baseName.includes(' - ')) {
    const parts = baseName.split(' - ');
    const artist = parts[0].trim();
    const title = parts.slice(1).join(' - ').trim();
    return {
      artist: artist || 'Unknown Artist',
      title: title || baseName,
    };
  }

  // Try splitting by "_" or other separators
  const title = baseName.replace(/_/g, ' ');
  return {
    artist: 'Local Track',
    title: title,
  };
}

function getAudioDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const tempUrl = URL.createObjectURL(file);
    const audio = new Audio();
    audio.src = tempUrl;

    const cleanup = () => {
      URL.revokeObjectURL(tempUrl);
    };

    audio.addEventListener('loadedmetadata', () => {
      const dur = Math.round(audio.duration || 0);
      cleanup();
      resolve(dur > 0 ? dur : 180);
    });

    audio.addEventListener('error', () => {
      cleanup();
      resolve(180); // sensible default
    });

    // Timeout fallback
    setTimeout(() => {
      cleanup();
      resolve(180);
    }, 2000);
  });
}

export async function scanAudioFiles(files: FileList | File[]): Promise<Song[]> {
  const newSongs: Song[] = [];
  const fileArray = Array.from(files).filter((file) =>
    file.type.startsWith('audio/') ||
    file.name.match(/\.(mp3|wav|ogg|flac|m4a|aac|opus)$/i)
  );

  for (let i = 0; i < fileArray.length; i++) {
    const file = fileArray[i];
    const { title, artist } = parseFilename(file.name);
    const duration = await getAudioDuration(file);
    const id = `local-${Date.now()}-${i}-${Math.random().toString(36).substring(2, 6)}`;
    const blobUrl = URL.createObjectURL(file);

    const song: Song = {
      id,
      title,
      artist,
      album: 'Local Device Music',
      duration,
      url: blobUrl,
      coverGradient: getGradientForString(title + artist),
      genre: 'Local Audio',
      dateAdded: Date.now(),
      isFavorite: false,
      isLocal: true,
    };

    // Save to IndexedDB
    await saveLocalSong(song, file);
    newSongs.push(song);
  }

  return newSongs;
}
