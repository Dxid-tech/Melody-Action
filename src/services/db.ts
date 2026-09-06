import { Song } from '../types/music';

const DB_NAME = 'MelodyMusicPlayerDB';
const DB_VERSION = 1;
const STORE_SONGS = 'uploaded_songs';

export interface StoredSongRecord {
  song: Song;
  audioBlob: Blob;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_SONGS)) {
        db.createObjectStore(STORE_SONGS, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveLocalSong(song: Song, blob: Blob): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SONGS, 'readwrite');
      const store = tx.objectStore(STORE_SONGS);
      // Remove ephemeral blob url before storing
      const serializableSong = { ...song, url: '' };
      store.put({ id: song.id, song: serializableSong, audioBlob: blob });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('Error saving to IndexedDB:', e);
  }
}

export async function loadAllLocalSongs(): Promise<Song[]> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SONGS, 'readonly');
      const store = tx.objectStore(STORE_SONGS);
      const request = store.getAll();

      request.onsuccess = () => {
        const records: Array<{ id: string; song: Song; audioBlob: Blob }> = request.result || [];
        const reconstructed: Song[] = records.map((rec) => {
          const blobUrl = URL.createObjectURL(rec.audioBlob);
          return {
            ...rec.song,
            url: blobUrl,
            isLocal: true,
          };
        });
        resolve(reconstructed);
      };

      request.onerror = () => reject(request.error);
    });
  } catch (e) {
    console.warn('Error loading from IndexedDB:', e);
    return [];
  }
}

export async function deleteLocalSong(id: string): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SONGS, 'readwrite');
      const store = tx.objectStore(STORE_SONGS);
      store.delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('Error deleting song from IndexedDB:', e);
  }
}

export async function clearAllLocalSongs(): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_SONGS, 'readwrite');
      const store = tx.objectStore(STORE_SONGS);
      store.clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('Error clearing IndexedDB:', e);
  }
}
