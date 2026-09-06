import React, { useState } from 'react';
import {
  FolderPlus,
  Play,
  Shuffle,
  Trash2,
  Music,
  Clock,
  ArrowLeft,
  X,
  ListMusic,
} from 'lucide-react';
import { Playlist, Song } from '../types/music';

interface PlaylistsScreenProps {
  playlists: Playlist[];
  allSongs: Song[];
  currentSong: Song | null;
  isPlaying: boolean;
  onCreatePlaylist: (name: string, description: string) => Playlist;
  onDeletePlaylist: (playlistId: string) => void;
  onRemoveSongFromPlaylist: (playlistId: string, songId: string) => void;
  onPlaySong: (song: Song, queueList?: Song[]) => void;
}

export const PlaylistsScreen: React.FC<PlaylistsScreenProps> = ({
  playlists,
  allSongs,
  currentSong,
  isPlaying,
  onCreatePlaylist,
  onDeletePlaylist,
  onRemoveSongFromPlaylist,
  onPlaySong,
}) => {
  const [selectedPlaylistId, setSelectedPlaylistId] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const selectedPlaylist = playlists.find((p) => p.id === selectedPlaylistId);

  // Songs resolved for the selected playlist
  const playlistSongs = selectedPlaylist
    ? selectedPlaylist.songIds
        .map((id) => allSongs.find((s) => s.id === id))
        .filter((s): s is Song => Boolean(s))
    : [];

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const pl = onCreatePlaylist(newName.trim(), newDesc.trim());
    setNewName('');
    setNewDesc('');
    setShowCreateModal(false);
    setSelectedPlaylistId(pl.id);
  };

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  // If a playlist is selected, show detail view
  if (selectedPlaylist) {
    const totalDuration = playlistSongs.reduce((acc, s) => acc + s.duration, 0);

    return (
      <div id="playlist-detail-view" className="space-y-6 pb-32 animate-in fade-in duration-200">
        <button
          id="back-to-playlists-btn"
          onClick={() => setSelectedPlaylistId(null)}
          className="flex items-center gap-2 text-xs font-medium text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all playlists</span>
        </button>

        {/* Playlist Hero Banner */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 p-6 rounded-3xl bg-neutral-900/60 border border-neutral-800">
          <div
            className={`w-28 h-28 sm:w-36 sm:h-36 rounded-2xl bg-gradient-to-tr ${selectedPlaylist.coverGradient} flex items-center justify-center text-white shrink-0 shadow-xl`}
          >
            <ListMusic className="w-14 h-14" />
          </div>

          <div className="space-y-2 flex-1">
            <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider">
              Playlist
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {selectedPlaylist.name}
            </h1>
            {selectedPlaylist.description && (
              <p className="text-sm text-neutral-400 max-w-xl">
                {selectedPlaylist.description}
              </p>
            )}
            <div className="flex items-center gap-3 text-xs text-neutral-500 pt-1">
              <span>{playlistSongs.length} tracks</span>
              <span>&bull;</span>
              <span>{Math.round(totalDuration / 60)} min total</span>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-3 flex-wrap">
              <button
                id="play-all-playlist-btn"
                disabled={playlistSongs.length === 0}
                onClick={() => onPlaySong(playlistSongs[0], playlistSongs)}
                className="px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-lg shadow-violet-600/20 transition-all active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Play All
              </button>

              <button
                id="shuffle-playlist-btn"
                disabled={playlistSongs.length === 0}
                onClick={() => {
                  const shuffled = [...playlistSongs].sort(() => Math.random() - 0.5);
                  onPlaySong(shuffled[0], shuffled);
                }}
                className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 text-neutral-200 text-xs font-semibold rounded-xl flex items-center gap-2 transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                Shuffle
              </button>

              <button
                id="delete-playlist-btn"
                onClick={() => {
                  if (confirm(`Are you sure you want to delete "${selectedPlaylist.name}"?`)) {
                    onDeletePlaylist(selectedPlaylist.id);
                    setSelectedPlaylistId(null);
                  }
                }}
                className="p-2 text-neutral-500 hover:text-rose-400 hover:bg-neutral-800/80 rounded-xl transition-colors ml-auto"
                title="Delete Playlist"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Songs inside this playlist */}
        <div className="space-y-2">
          <h3 className="text-sm font-semibold text-neutral-300">Tracks</h3>

          {playlistSongs.length === 0 ? (
            <div className="py-12 text-center rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/30 p-6 space-y-2">
              <Music className="w-8 h-8 text-neutral-600 mx-auto" />
              <p className="text-xs text-neutral-400">
                This playlist is currently empty.
              </p>
              <p className="text-[11px] text-neutral-500">
                Go to the library and use the &ldquo;+&rdquo; menu on any song to add it here.
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {playlistSongs.map((song, idx) => {
                const isThisCurrent = currentSong?.id === song.id;

                return (
                  <div
                    key={song.id}
                    id={`playlist-track-${song.id}`}
                    className={`group px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 transition-all ${
                      isThisCurrent
                        ? 'bg-violet-950/30 border-violet-800/40 text-white'
                        : 'bg-neutral-900/40 hover:bg-neutral-900 border-neutral-800/60'
                    }`}
                  >
                    <div
                      className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                      onClick={() => onPlaySong(song, playlistSongs)}
                    >
                      <span className="w-6 text-xs font-mono text-neutral-500 text-center">
                        {idx + 1}
                      </span>
                      <div
                        className={`w-9 h-9 rounded-lg bg-gradient-to-tr ${song.coverGradient} flex items-center justify-center text-white shrink-0`}
                      >
                        <Music className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-semibold truncate ${isThisCurrent ? 'text-violet-300' : 'text-white'}`}>
                          {song.title}
                        </p>
                        <p className="text-xs text-neutral-400 truncate">
                          {song.artist}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-mono text-neutral-500">
                        {formatDuration(song.duration)}
                      </span>
                      <button
                        id={`remove-song-from-pl-${song.id}`}
                        onClick={() => onRemoveSongFromPlaylist(selectedPlaylist.id, song.id)}
                        className="p-1.5 text-neutral-500 hover:text-rose-400 hover:bg-neutral-800 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                        title="Remove from playlist"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Playlists Index view
  return (
    <div id="playlists-screen" className="space-y-6 pb-32">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Playlists
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Organize and curate your personal audio collections
          </p>
        </div>

        <button
          id="create-playlist-btn"
          onClick={() => setShowCreateModal(true)}
          className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold flex items-center gap-2 shadow-lg shadow-violet-600/20 transition-all active:scale-95"
        >
          <FolderPlus className="w-4 h-4" />
          <span>New Playlist</span>
        </button>
      </div>

      {/* Playlists Grid */}
      {playlists.length === 0 ? (
        <div className="py-20 text-center rounded-3xl border border-dashed border-neutral-800 bg-neutral-900/20 p-8 space-y-4">
          <ListMusic className="w-12 h-12 text-neutral-600 mx-auto" />
          <h3 className="text-base font-semibold text-neutral-200">No Playlists Yet</h3>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Create customized playlists to group your favorite tracks, workout jams, or study sessions.
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-2 shadow-lg shadow-violet-600/20"
          >
            <FolderPlus className="w-4 h-4" />
            Create Your First Playlist
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {playlists.map((pl) => {
            const count = pl.songIds.length;
            return (
              <div
                key={pl.id}
                id={`playlist-card-${pl.id}`}
                onClick={() => setSelectedPlaylistId(pl.id)}
                className="group p-5 rounded-2xl bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-800 hover:border-neutral-700 cursor-pointer transition-all space-y-4 shadow-sm hover:shadow-md"
              >
                <div
                  className={`w-full aspect-video rounded-xl bg-gradient-to-tr ${pl.coverGradient} flex items-center justify-center text-white shadow-md relative overflow-hidden`}
                >
                  <ListMusic className="w-10 h-10 transition-transform group-hover:scale-110" />
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/50 backdrop-blur-md text-[10px] font-mono text-white/90">
                    {count} {count === 1 ? 'track' : 'tracks'}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white group-hover:text-violet-400 transition-colors truncate">
                    {pl.name}
                  </h3>
                  <p className="text-xs text-neutral-400 line-clamp-2 mt-1 min-h-[32px]">
                    {pl.description || 'Custom playlist'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal for creating a playlist */}
      {showCreateModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">Create New Playlist</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-neutral-400 block mb-1">
                  Playlist Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Chill Vibes, Workout Energy"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2.5 bg-neutral-800 border border-neutral-700 rounded-xl text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-xs font-medium text-neutral-400 block mb-1">
                  Description (optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe your playlist..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-xl text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newName.trim()}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
