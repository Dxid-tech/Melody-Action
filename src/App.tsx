import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Music2,
  ListMusic,
  Sliders,
  Settings,
  Disc3,
} from 'lucide-react';
import {
  Song,
  Playlist,
  RepeatMode,
  EqualizerSettings,
  ActiveTab,
  ThemeType,
} from './types/music';
import { DEFAULT_SONG_TEMPLATES } from './data/defaultSongs';
import { generateMusicalTrack } from './utils/audioSynth';
import { audioEngine } from './services/audioEngine';
import {
  loadAllLocalSongs,
  clearAllLocalSongs,
  deleteLocalSong,
} from './services/db';
import {
  getSavedPlaylists,
  savePlaylists,
  getSavedFavorites,
  saveFavorites,
  getSavedRecentSongIds,
  saveRecentSongIds,
  getSavedEqualizerSettings,
  saveEqualizerSettings,
  getSavedTheme,
  saveTheme,
} from './services/storage';
import { scanAudioFiles } from './services/localScanner';

import { HomeScreen } from './screens/HomeScreen';
import { PlaylistsScreen } from './screens/PlaylistsScreen';
import { EqualizerScreen } from './screens/EqualizerScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { NowPlayingBar } from './components/NowPlayingBar';
import { NowPlayingScreen } from './components/NowPlayingScreen';
import { SleepTimerModal } from './components/SleepTimerModal';
import { AddToPlaylistModal } from './components/AddToPlaylistModal';
import { AndroidApkModal } from './components/AndroidApkModal';
import { PWAInstallButton } from './components/PWAInstallButton';

export default function App() {
  // App state
  const [songs, setSongs] = useState<Song[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recentSongIds, setRecentSongIds] = useState<string[]>([]);

  // Playback state
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [queue, setQueue] = useState<Song[]>([]);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<RepeatMode>('all');
  const [volume, setVolume] = useState(0.85);

  // Equalizer & Theme
  const [equalizerSettings, setEqualizerSettings] = useState<EqualizerSettings>(getSavedEqualizerSettings);
  const [theme, setTheme] = useState<ThemeType>(getSavedTheme);
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');

  // Modals
  const [isNowPlayingOpen, setIsNowPlayingOpen] = useState(false);
  const [isSleepTimerOpen, setIsSleepTimerOpen] = useState(false);
  const [isApkModalOpen, setIsApkModalOpen] = useState(false);
  const [addToPlaylistSong, setAddToPlaylistSong] = useState<Song | null>(null);

  // Sleep Timer
  const [sleepRemainingSeconds, setSleepRemainingSeconds] = useState<number | null>(null);
  const [stopAtTrackEnd, setStopAtTrackEnd] = useState(false);

  // Scanner status
  const [isScanning, setIsScanning] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 1. Initial Load & Synthetic Audio initialization
  useEffect(() => {
    let isMounted = true;

    async function initLibrary() {
      const savedFavs = getSavedFavorites();
      const savedPlaylists = getSavedPlaylists();
      const savedRecents = getSavedRecentSongIds();

      setFavorites(savedFavs);
      setPlaylists(savedPlaylists);
      setRecentSongIds(savedRecents);

      // Load user uploaded songs from IndexedDB
      const localSongs = await loadAllLocalSongs();

      // Synthesize audio data URLs for default tracks so they play instantly
      const synthPromises = DEFAULT_SONG_TEMPLATES.map(async (tmpl) => {
        try {
          const soundUrl = await generateMusicalTrack(tmpl.style, 32);
          const song: Song = {
            id: tmpl.id,
            title: tmpl.title,
            artist: tmpl.artist,
            album: tmpl.album,
            duration: tmpl.duration,
            url: soundUrl,
            coverGradient: tmpl.coverGradient,
            genre: tmpl.genre,
            year: tmpl.year,
            dateAdded: Date.now() - 100000,
            isFavorite: savedFavs.includes(tmpl.id),
            isLocal: false,
          };
          return song;
        } catch {
          return null;
        }
      });

      const synthSongs = (await Promise.all(synthPromises)).filter((s): s is Song => Boolean(s));

      if (!isMounted) return;

      const combined = [
        ...synthSongs,
        ...localSongs.map((s) => ({
          ...s,
          isFavorite: savedFavs.includes(s.id),
        })),
      ];

      setSongs(combined);
      setQueue(combined);
      if (combined.length > 0 && !currentSong) {
        setCurrentSong(combined[0]);
      }
    }

    initLibrary();

    return () => {
      isMounted = false;
    };
  }, []);

  // 2. Audio Engine Event Listeners
  useEffect(() => {
    const unsubTime = audioEngine.onTimeUpdate((t) => setCurrentTime(t));
    const unsubDur = audioEngine.onDurationChange((d) => setDuration(d));
    const unsubPlay = audioEngine.onPlayState((playing) => setIsPlaying(playing));

    return () => {
      unsubTime();
      unsubDur();
      unsubPlay();
    };
  }, []);

  // 3. Audio Engine Equalizer Sync
  useEffect(() => {
    audioEngine.applyEqualizer(
      equalizerSettings.bands,
      equalizerSettings.bassBoost,
      equalizerSettings.virtualizer,
      equalizerSettings.enabled
    );
  }, [equalizerSettings]);

  // 4. Volume Sync
  useEffect(() => {
    audioEngine.setVolume(volume);
  }, [volume]);

  // 5. Next & Previous Navigation
  const handleNext = useCallback(() => {
    if (!currentSong || queue.length === 0) return;

    if (stopAtTrackEnd) {
      audioEngine.pause();
      setIsPlaying(false);
      setStopAtTrackEnd(false);
      return;
    }

    if (repeatMode === 'one') {
      audioEngine.seek(0);
      audioEngine.play();
      return;
    }

    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);
    let nextIndex = currentIndex + 1;

    if (nextIndex >= queue.length) {
      if (repeatMode === 'all') {
        nextIndex = 0;
      } else {
        audioEngine.pause();
        setIsPlaying(false);
        return;
      }
    }

    const nextSong = queue[nextIndex];
    if (nextSong) {
      setCurrentSong(nextSong);
      audioEngine.loadAndPlay(nextSong.url);
      recordRecentPlay(nextSong.id);
    }
  }, [currentSong, queue, repeatMode, stopAtTrackEnd]);

  const handlePrevious = useCallback(() => {
    if (!currentSong || queue.length === 0) return;

    // If past 3 seconds, replay current song from beginning
    if (currentTime > 3) {
      audioEngine.seek(0);
      return;
    }

    const currentIndex = queue.findIndex((s) => s.id === currentSong.id);
    let prevIndex = currentIndex - 1;
    if (prevIndex < 0) {
      prevIndex = queue.length - 1;
    }

    const prevSong = queue[prevIndex];
    if (prevSong) {
      setCurrentSong(prevSong);
      audioEngine.loadAndPlay(prevSong.url);
      recordRecentPlay(prevSong.id);
    }
  }, [currentSong, queue, currentTime]);

  // 6. Handle Track Ended
  useEffect(() => {
    const unsubEnded = audioEngine.onEnded(() => {
      handleNext();
    });
    return () => unsubEnded();
  }, [handleNext]);

  // 7. Sleep Timer countdown effect
  useEffect(() => {
    if (sleepRemainingSeconds === null) return;

    if (sleepRemainingSeconds <= 0) {
      audioEngine.pause();
      setIsPlaying(false);
      setSleepRemainingSeconds(null);
      return;
    }

    const interval = setInterval(() => {
      setSleepRemainingSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : null));
    }, 1000);

    return () => clearInterval(interval);
  }, [sleepRemainingSeconds]);

  // Record recently played song
  const recordRecentPlay = (songId: string) => {
    const nextRecents = [songId, ...recentSongIds.filter((id) => id !== songId)].slice(0, 30);
    setRecentSongIds(nextRecents);
    saveRecentSongIds(nextRecents);
  };

  // Play a specific song
  const handlePlaySong = (song: Song, queueList?: Song[]) => {
    setCurrentSong(song);
    if (queueList && queueList.length > 0) {
      setQueue(queueList);
    }
    audioEngine.loadAndPlay(song.url);
    recordRecentPlay(song.id);
  };

  // Play / Pause toggle
  const handleTogglePlay = () => {
    if (isPlaying) {
      audioEngine.pause();
    } else {
      if (currentSong) {
        if (audioEngine.getCurrentTime() > 0) {
          audioEngine.play();
        } else {
          audioEngine.loadAndPlay(currentSong.url);
        }
      } else if (songs.length > 0) {
        handlePlaySong(songs[0], songs);
      }
    }
  };

  // Seek
  const handleSeek = (secs: number) => {
    setCurrentTime(secs);
    audioEngine.seek(secs);
  };

  // Favorites Toggle
  const handleToggleFavorite = (songId: string) => {
    let nextFavs: string[];
    if (favorites.includes(songId)) {
      nextFavs = favorites.filter((id) => id !== songId);
    } else {
      nextFavs = [...favorites, songId];
    }
    setFavorites(nextFavs);
    saveFavorites(nextFavs);

    setSongs((prev) =>
      prev.map((s) => (s.id === songId ? { ...s, isFavorite: nextFavs.includes(songId) } : s))
    );
    if (currentSong && currentSong.id === songId) {
      setCurrentSong((prev) => (prev ? { ...prev, isFavorite: nextFavs.includes(songId) } : null));
    }
  };

  // Shuffle Toggle
  const handleToggleShuffle = () => {
    const nextShuffle = !isShuffle;
    setIsShuffle(nextShuffle);

    if (nextShuffle) {
      // Shuffle queue while keeping current song first
      const otherSongs = queue.filter((s) => s.id !== currentSong?.id);
      const shuffled = [...otherSongs].sort(() => Math.random() - 0.5);
      setQueue(currentSong ? [currentSong, ...shuffled] : shuffled);
    } else {
      // Restore default order
      setQueue([...songs]);
    }
  };

  // Repeat Toggle: off -> all -> one -> off
  const handleToggleRepeat = () => {
    if (repeatMode === 'off') setRepeatMode('all');
    else if (repeatMode === 'all') setRepeatMode('one');
    else setRepeatMode('off');
  };

  // Playlists management
  const handleCreatePlaylist = (name: string, description: string): Playlist => {
    const newPl: Playlist = {
      id: `pl-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name,
      description,
      songIds: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      coverGradient: 'from-violet-600 via-purple-600 to-indigo-800',
    };
    const updated = [newPl, ...playlists];
    setPlaylists(updated);
    savePlaylists(updated);
    return newPl;
  };

  const handleDeletePlaylist = (playlistId: string) => {
    const updated = playlists.filter((p) => p.id !== playlistId);
    setPlaylists(updated);
    savePlaylists(updated);
  };

  const handleToggleSongInPlaylist = (playlistId: string, songId: string) => {
    const updated = playlists.map((pl) => {
      if (pl.id === playlistId) {
        const hasSong = pl.songIds.includes(songId);
        const nextSongIds = hasSong
          ? pl.songIds.filter((id) => id !== songId)
          : [...pl.songIds, songId];
        return { ...pl, songIds: nextSongIds, updatedAt: Date.now() };
      }
      return pl;
    });
    setPlaylists(updated);
    savePlaylists(updated);
  };

  const handleRemoveSongFromPlaylist = (playlistId: string, songId: string) => {
    handleToggleSongInPlaylist(playlistId, songId);
  };

  // Equalizer settings update
  const handleUpdateEqualizerSettings = (newSettings: EqualizerSettings) => {
    setEqualizerSettings(newSettings);
    saveEqualizerSettings(newSettings);
  };

  // Theme update
  const handleThemeChange = (newTheme: ThemeType) => {
    setTheme(newTheme);
    saveTheme(newTheme);
  };

  // Local files scanning
  const handleScanLocalFiles = async (files: FileList) => {
    setIsScanning(true);
    try {
      const scanned = await scanAudioFiles(files);
      if (scanned.length > 0) {
        setSongs((prev) => [...prev, ...scanned]);
        setQueue((prev) => [...prev, ...scanned]);
      }
    } catch (e) {
      console.warn('Scan error:', e);
    } finally {
      setIsScanning(false);
    }
  };

  // Clear local imported library
  const handleClearLocalLibrary = async () => {
    await clearAllLocalSongs();
    setSongs((prev) => prev.filter((s) => !s.isLocal));
    setQueue((prev) => prev.filter((s) => !s.isLocal));
  };

  // Restore backup
  const handleRestoreBackup = (data: { playlists: Playlist[]; favorites: string[] }) => {
    if (data.playlists) {
      setPlaylists(data.playlists);
      savePlaylists(data.playlists);
    }
    if (data.favorites) {
      setFavorites(data.favorites);
      saveFavorites(data.favorites);
      setSongs((prev) =>
        prev.map((s) => ({ ...s, isFavorite: data.favorites.includes(s.id) }))
      );
    }
  };

  // Sleep timer triggers
  const handleSetSleepTimer = (minutes: number) => {
    setSleepRemainingSeconds(minutes * 60);
  };

  const handleCancelSleepTimer = () => {
    setSleepRemainingSeconds(null);
  };

  // Theme style class
  const themeBgClass =
    theme === 'amoled'
      ? 'bg-black text-neutral-100'
      : theme === 'midnight'
      ? 'bg-slate-950 text-slate-100'
      : theme === 'emerald'
      ? 'bg-zinc-950 text-emerald-100'
      : 'bg-neutral-950 text-neutral-100';

  return (
    <div
      id="melody-app-root"
      className={`min-h-screen ${themeBgClass} flex flex-col font-sans transition-colors duration-300 relative selection:bg-violet-500 selection:text-white`}
    >
      {/* Hidden file input for header quick scan */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          if (e.target.files) handleScanLocalFiles(e.target.files);
        }}
      />

      {/* Top Header Navigation Bar */}
      <header
        id="app-header"
        className="sticky top-0 z-30 bg-neutral-950/80 backdrop-blur-xl border-b border-neutral-800/80 px-4 sm:px-8 py-3.5 flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-fuchsia-600 flex items-center justify-center text-white shadow-md shadow-violet-600/20">
            <Disc3 className={`w-5 h-5 ${isPlaying ? 'animate-spin [animation-duration:6s]' : ''}`} />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white block leading-none">
              Melody
            </span>
            <span className="text-[10px] text-neutral-400 font-medium block mt-0.5">
              Audio Player &bull; Jetpack Web
            </span>
          </div>
        </div>

        {/* Desktop Tab Navigation */}
        <nav className="hidden md:flex items-center gap-1 bg-neutral-900/90 border border-neutral-800 p-1 rounded-2xl">
          <button
            id="tab-btn-home"
            onClick={() => setActiveTab('home')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'home'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Music2 className="w-4 h-4" />
            Library
          </button>

          <button
            id="tab-btn-playlists"
            onClick={() => setActiveTab('playlists')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'playlists'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <ListMusic className="w-4 h-4" />
            Playlists
          </button>

          <button
            id="tab-btn-equalizer"
            onClick={() => setActiveTab('equalizer')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'equalizer'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Sliders className="w-4 h-4" />
            Equalizer
          </button>

          <button
            id="tab-btn-settings"
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
              activeTab === 'settings'
                ? 'bg-violet-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
        </nav>

        {/* Header Right */}
        <div className="flex items-center gap-2">
          <PWAInstallButton onOpenApkModal={() => setIsApkModalOpen(true)} />

          {sleepRemainingSeconds !== null && (
            <button
              onClick={() => setIsSleepTimerOpen(true)}
              className="px-2.5 py-1 rounded-full bg-violet-950/60 border border-violet-800/40 text-[11px] font-mono text-violet-300 animate-pulse"
              title="Sleep Timer Active"
            >
              {Math.floor(sleepRemainingSeconds / 60)}m left
            </button>
          )}

          <button
            id="header-scan-button"
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs text-neutral-300 hover:text-white font-medium flex items-center gap-1.5 transition-colors"
          >
            <span>+ Add Songs</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'home' && (
          <HomeScreen
            songs={songs}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onPlaySong={handlePlaySong}
            onTogglePlay={handleTogglePlay}
            onToggleFavorite={handleToggleFavorite}
            onOpenAddToPlaylist={(song) => setAddToPlaylistSong(song)}
            onScanLocalFiles={handleScanLocalFiles}
            isScanning={isScanning}
          />
        )}

        {activeTab === 'playlists' && (
          <PlaylistsScreen
            playlists={playlists}
            allSongs={songs}
            currentSong={currentSong}
            isPlaying={isPlaying}
            onCreatePlaylist={handleCreatePlaylist}
            onDeletePlaylist={handleDeletePlaylist}
            onRemoveSongFromPlaylist={handleRemoveSongFromPlaylist}
            onPlaySong={handlePlaySong}
          />
        )}

        {activeTab === 'equalizer' && (
          <EqualizerScreen
            settings={equalizerSettings}
            isPlaying={isPlaying}
            onUpdateSettings={handleUpdateEqualizerSettings}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsScreen
            theme={theme}
            onChangeTheme={handleThemeChange}
            onOpenSleepTimer={() => setIsSleepTimerOpen(true)}
            sleepTimerActive={sleepRemainingSeconds !== null || stopAtTrackEnd}
            totalSongs={songs.length}
            localSongsCount={songs.filter((s) => s.isLocal).length}
            playlists={playlists}
            favoritesCount={favorites.length}
            onScanClick={() => fileInputRef.current?.click()}
            onClearLocalLibrary={handleClearLocalLibrary}
            onRestoreBackup={handleRestoreBackup}
            favorites={favorites}
            onOpenApkModal={() => setIsApkModalOpen(true)}
          />
        )}
      </main>

      {/* Persistent Mini Player Bar */}
      <NowPlayingBar
        currentSong={currentSong}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        onTogglePlay={handleTogglePlay}
        onNext={handleNext}
        onToggleFavorite={handleToggleFavorite}
        onOpenFullPlayer={() => setIsNowPlayingOpen(true)}
      />

      {/* Mobile Bottom Navigation Bar */}
      <nav
        id="mobile-bottom-nav"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-neutral-950/90 backdrop-blur-xl border-t border-neutral-800 px-6 py-2 flex items-center justify-around"
      >
        <button
          id="mobile-tab-home"
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'home' ? 'text-violet-400 font-semibold' : 'text-neutral-400'
          }`}
        >
          <Music2 className="w-5 h-5" />
          <span className="text-[10px]">Library</span>
        </button>

        <button
          id="mobile-tab-playlists"
          onClick={() => setActiveTab('playlists')}
          className={`flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'playlists' ? 'text-violet-400 font-semibold' : 'text-neutral-400'
          }`}
        >
          <ListMusic className="w-5 h-5" />
          <span className="text-[10px]">Playlists</span>
        </button>

        <button
          id="mobile-tab-equalizer"
          onClick={() => setActiveTab('equalizer')}
          className={`flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'equalizer' ? 'text-violet-400 font-semibold' : 'text-neutral-400'
          }`}
        >
          <Sliders className="w-5 h-5" />
          <span className="text-[10px]">Equalizer</span>
        </button>

        <button
          id="mobile-tab-settings"
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'settings' ? 'text-violet-400 font-semibold' : 'text-neutral-400'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px]">Settings</span>
        </button>
      </nav>

      {/* Fullscreen Now Playing Screen Sheet */}
      <NowPlayingScreen
        isOpen={isNowPlayingOpen}
        onClose={() => setIsNowPlayingOpen(false)}
        currentSong={currentSong}
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        isShuffle={isShuffle}
        repeatMode={repeatMode}
        volume={volume}
        queue={queue}
        sleepTimerActive={sleepRemainingSeconds !== null || stopAtTrackEnd}
        onTogglePlay={handleTogglePlay}
        onSeek={handleSeek}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onToggleShuffle={handleToggleShuffle}
        onToggleRepeat={handleToggleRepeat}
        onToggleFavorite={handleToggleFavorite}
        onSetVolume={(vol) => setVolume(vol)}
        onPlaySongFromQueue={(song) => handlePlaySong(song)}
        onOpenSleepTimer={() => setIsSleepTimerOpen(true)}
        onOpenAddToPlaylist={(song) => setAddToPlaylistSong(song)}
        onOpenEqualizer={() => {
          setIsNowPlayingOpen(false);
          setActiveTab('equalizer');
        }}
      />

      {/* Sleep Timer Modal */}
      <SleepTimerModal
        isOpen={isSleepTimerOpen}
        onClose={() => setIsSleepTimerOpen(false)}
        timerRemainingSeconds={sleepRemainingSeconds}
        stopAtTrackEnd={stopAtTrackEnd}
        onSetTimer={handleSetSleepTimer}
        onSetStopAtTrackEnd={(enabled) => setStopAtTrackEnd(enabled)}
        onCancelTimer={handleCancelSleepTimer}
      />

      {/* Add To Playlist Modal */}
      <AddToPlaylistModal
        isOpen={Boolean(addToPlaylistSong)}
        onClose={() => setAddToPlaylistSong(null)}
        song={addToPlaylistSong}
        playlists={playlists}
        onCreatePlaylist={handleCreatePlaylist}
        onToggleSongInPlaylist={handleToggleSongInPlaylist}
      />

      {/* Android APK & PWA Install Modal */}
      <AndroidApkModal
        isOpen={isApkModalOpen}
        onClose={() => setIsApkModalOpen(false)}
      />
    </div>
  );
}
