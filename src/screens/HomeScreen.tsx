import React, { useState, useMemo, useRef } from 'react';
import {
  Search,
  Play,
  Pause,
  Shuffle,
  FolderOpen,
  Heart,
  MoreVertical,
  PlusCircle,
  Music,
  Clock,
  Sparkles,
  Upload,
} from 'lucide-react';
import { Song } from '../types/music';

interface HomeScreenProps {
  songs: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  onPlaySong: (song: Song, queueList?: Song[]) => void;
  onTogglePlay: () => void;
  onToggleFavorite: (songId: string) => void;
  onOpenAddToPlaylist: (song: Song) => void;
  onScanLocalFiles: (files: FileList) => void;
  isScanning: boolean;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  songs,
  currentSong,
  isPlaying,
  onPlaySong,
  onTogglePlay,
  onToggleFavorite,
  onOpenAddToPlaylist,
  onScanLocalFiles,
  isScanning,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'favorites' | 'recent' | 'local'>('all');
  const [activeMenuSongId, setActiveMenuSongId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);

  // Filtered and searched songs
  const filteredSongs = useMemo(() => {
    let list = [...songs];

    if (activeFilter === 'favorites') {
      list = list.filter((s) => s.isFavorite);
    } else if (activeFilter === 'recent') {
      list = [...list].sort((a, b) => b.dateAdded - a.dateAdded);
    } else if (activeFilter === 'local') {
      list = list.filter((s) => s.isLocal);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (s) =>
          s.title.toLowerCase().includes(q) ||
          s.artist.toLowerCase().includes(q) ||
          s.album.toLowerCase().includes(q) ||
          (s.genre && s.genre.toLowerCase().includes(q))
      );
    }

    return list;
  }, [songs, activeFilter, searchQuery]);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleShuffleAll = () => {
    if (filteredSongs.length === 0) return;
    const shuffled = [...filteredSongs].sort(() => Math.random() - 0.5);
    onPlaySong(shuffled[0], shuffled);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onScanLocalFiles(e.target.files);
    }
  };

  return (
    <div id="home-screen" className="space-y-6 pb-32">
      {/* Hidden file inputs for scanning local audio */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="audio/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={folderInputRef}
        type="file"
        multiple
        {...({ webkitdirectory: 'true' } as React.InputHTMLAttributes<HTMLInputElement>)}
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <span>Music Library</span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-violet-600/20 text-violet-400 border border-violet-500/30 font-medium">
              {songs.length} Tracks
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Play synthesized ambient classics or scan music files from your device
          </p>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            id="scan-music-files-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={isScanning}
            className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-violet-600/20 transition-all active:scale-95"
          >
            <Upload className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'Scanning...' : 'Scan Music'}</span>
          </button>

          <button
            id="scan-folder-btn"
            onClick={() => folderInputRef.current?.click()}
            disabled={isScanning}
            className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Scan whole folder"
          >
            <FolderOpen className="w-3.5 h-3.5 text-neutral-400" />
            <span>Scan Folder</span>
          </button>

          <button
            id="shuffle-all-btn"
            onClick={handleShuffleAll}
            disabled={filteredSongs.length === 0}
            className="px-3 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5 text-violet-400" />
            <span>Shuffle All</span>
          </button>
        </div>
      </div>

      {/* Search Bar & Filter Chips */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            id="search-songs-input"
            type="text"
            placeholder="Search by title, artist, album, genre..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-neutral-900/80 border border-neutral-800 rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500/80 focus:ring-1 focus:ring-violet-500/80 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-400 hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            id="filter-chip-all"
            onClick={() => setActiveFilter('all')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              activeFilter === 'all'
                ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800'
            }`}
          >
            All Tracks ({songs.length})
          </button>

          <button
            id="filter-chip-favorites"
            onClick={() => setActiveFilter('favorites')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeFilter === 'favorites'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20'
                : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800'
            }`}
          >
            <Heart className="w-3 h-3 fill-current" />
            Favorites ({songs.filter((s) => s.isFavorite).length})
          </button>

          <button
            id="filter-chip-recent"
            onClick={() => setActiveFilter('recent')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeFilter === 'recent'
                ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800'
            }`}
          >
            <Clock className="w-3 h-3" />
            Recently Added
          </button>

          <button
            id="filter-chip-local"
            onClick={() => setActiveFilter('local')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 ${
              activeFilter === 'local'
                ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200 border border-neutral-800'
            }`}
          >
            <FolderOpen className="w-3 h-3" />
            Device Files ({songs.filter((s) => s.isLocal).length})
          </button>
        </div>
      </div>

      {/* Song List */}
      {filteredSongs.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/30 p-8 space-y-3">
          <Music className="w-12 h-12 text-neutral-600 mx-auto" />
          <h3 className="text-base font-semibold text-neutral-300">No tracks found</h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            {searchQuery
              ? `No tracks match "${searchQuery}". Try a different search term.`
              : 'Scan audio files from your computer or choose another category.'}
          </p>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold"
          >
            <Upload className="w-3.5 h-3.5" />
            Scan Music Files
          </button>
        </div>
      ) : (
        <div className="space-y-1.5">
          {filteredSongs.map((song, index) => {
            const isThisPlaying = currentSong?.id === song.id && isPlaying;
            const isThisCurrent = currentSong?.id === song.id;

            return (
              <div
                key={song.id}
                id={`song-row-${song.id}`}
                className={`group px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                  isThisCurrent
                    ? 'bg-violet-950/30 border-violet-800/40 shadow-sm'
                    : 'bg-neutral-900/40 hover:bg-neutral-900 border-neutral-800/60 hover:border-neutral-700/80'
                }`}
              >
                {/* Left: Track index / Play button & Cover Art */}
                <div
                  className="flex items-center gap-3.5 min-w-0 flex-1 cursor-pointer"
                  onClick={() => {
                    if (isThisCurrent) {
                      onTogglePlay();
                    } else {
                      onPlaySong(song, filteredSongs);
                    }
                  }}
                >
                  <div className="relative w-11 h-11 shrink-0">
                    <div
                      className={`w-full h-full rounded-xl bg-gradient-to-tr ${song.coverGradient} flex items-center justify-center text-white shadow-sm overflow-hidden`}
                    >
                      <Music className="w-5 h-5 opacity-90" />
                    </div>

                    {/* Play/Pause overlay */}
                    <div
                      className={`absolute inset-0 rounded-xl bg-black/40 flex items-center justify-center transition-opacity ${
                        isThisPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {isThisPlaying ? (
                        <Pause className="w-5 h-5 text-white fill-current" />
                      ) : (
                        <Play className="w-5 h-5 text-white fill-current ml-0.5" />
                      )}
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h4
                        className={`text-sm font-semibold truncate ${
                          isThisCurrent ? 'text-violet-300' : 'text-white group-hover:text-violet-300'
                        }`}
                      >
                        {song.title}
                      </h4>
                      {song.isLocal && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-800 text-neutral-400 font-mono shrink-0">
                          Local
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 truncate mt-0.5">
                      {song.artist} &bull; {song.album}
                    </p>
                  </div>
                </div>

                {/* Right: Duration & Actions */}
                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <span className="text-xs font-mono text-neutral-500 hidden sm:inline-block">
                    {formatDuration(song.duration)}
                  </span>

                  <button
                    id={`fav-btn-${song.id}`}
                    onClick={() => onToggleFavorite(song.id)}
                    className={`p-2 rounded-lg transition-colors ${
                      song.isFavorite
                        ? 'text-rose-500 hover:text-rose-400'
                        : 'text-neutral-500 hover:text-neutral-300'
                    }`}
                    title={song.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                  >
                    <Heart className={`w-4 h-4 ${song.isFavorite ? 'fill-current' : ''}`} />
                  </button>

                  <div className="relative">
                    <button
                      id={`more-menu-btn-${song.id}`}
                      onClick={() =>
                        setActiveMenuSongId(activeMenuSongId === song.id ? null : song.id)
                      }
                      className="p-2 rounded-lg text-neutral-500 hover:text-white hover:bg-neutral-800 transition-colors"
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>

                    {activeMenuSongId === song.id && (
                      <div
                        className="absolute right-0 top-full mt-1 w-44 rounded-xl bg-neutral-900 border border-neutral-800 shadow-xl py-1 z-30 animate-in fade-in-50 duration-150"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => {
                            onOpenAddToPlaylist(song);
                            setActiveMenuSongId(null);
                          }}
                          className="w-full px-3 py-2 text-left text-xs text-neutral-300 hover:text-white hover:bg-neutral-800 flex items-center gap-2"
                        >
                          <PlusCircle className="w-3.5 h-3.5 text-violet-400" />
                          Add to Playlist
                        </button>
                        <button
                          onClick={() => {
                            onPlaySong(song, [song, ...filteredSongs]);
                            setActiveMenuSongId(null);
                          }}
                          className="w-full px-3 py-2 text-left text-xs text-neutral-300 hover:text-white hover:bg-neutral-800 flex items-center gap-2"
                        >
                          <Play className="w-3.5 h-3.5 text-emerald-400" />
                          Play Next
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
