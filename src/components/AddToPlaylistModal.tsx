import React, { useState } from 'react';
import { X, Plus, Music, Check, FolderPlus } from 'lucide-react';
import { Playlist, Song } from '../types/music';

interface AddToPlaylistModalProps {
  isOpen: boolean;
  onClose: () => void;
  song: Song | null;
  playlists: Playlist[];
  onCreatePlaylist: (name: string, description: string) => Playlist;
  onToggleSongInPlaylist: (playlistId: string, songId: string) => void;
}

export const AddToPlaylistModal: React.FC<AddToPlaylistModalProps> = ({
  isOpen,
  onClose,
  song,
  playlists,
  onCreatePlaylist,
  onToggleSongInPlaylist,
}) => {
  const [showCreateNew, setShowCreateNew] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistDesc, setNewPlaylistDesc] = useState('');

  if (!isOpen || !song) return null;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    const created = onCreatePlaylist(newPlaylistName.trim(), newPlaylistDesc.trim());
    onToggleSongInPlaylist(created.id, song.id);
    setNewPlaylistName('');
    setNewPlaylistDesc('');
    setShowCreateNew(false);
  };

  return (
    <div
      id="add-to-playlist-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="add-to-playlist-modal-card"
        className="w-full max-w-md bg-neutral-900 border border-neutral-800 text-neutral-100 rounded-2xl p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Add to Playlist</h2>
            <p className="text-xs text-neutral-400 truncate max-w-[280px]">
              &ldquo;{song.title}&rdquo; &bull; {song.artist}
            </p>
          </div>
          <button
            id="close-playlist-modal-btn"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Create new playlist toggle */}
        {!showCreateNew ? (
          <button
            id="show-create-playlist-btn"
            onClick={() => setShowCreateNew(true)}
            className="w-full py-3 px-4 rounded-xl bg-violet-600/10 hover:bg-violet-600/20 border border-violet-500/30 text-sm font-semibold text-violet-300 flex items-center justify-center gap-2 transition-all"
          >
            <FolderPlus className="w-4 h-4" />
            Create New Playlist
          </button>
        ) : (
          <form onSubmit={handleCreate} className="p-3.5 bg-neutral-800/80 rounded-xl border border-neutral-700/80 space-y-3">
            <input
              type="text"
              placeholder="Playlist name..."
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
              className="w-full px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-lg text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500"
              autoFocus
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newPlaylistDesc}
              onChange={(e) => setNewPlaylistDesc(e.target.value)}
              className="w-full px-3 py-1.5 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-violet-500"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateNew(false)}
                className="px-3 py-1.5 text-xs text-neutral-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newPlaylistName.trim()}
                className="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium transition-colors"
              >
                Save & Add
              </button>
            </div>
          </form>
        )}

        {/* List of playlists */}
        <div className="max-h-64 overflow-y-auto space-y-1.5 pr-1">
          {playlists.length === 0 ? (
            <div className="py-8 text-center text-neutral-500 text-sm">
              No playlists created yet.
            </div>
          ) : (
            playlists.map((pl) => {
              const containsSong = pl.songIds.includes(song.id);
              return (
                <button
                  key={pl.id}
                  id={`playlist-item-${pl.id}`}
                  onClick={() => onToggleSongInPlaylist(pl.id, song.id)}
                  className={`w-full p-3 rounded-xl flex items-center justify-between transition-all ${
                    containsSong
                      ? 'bg-violet-950/40 border border-violet-800/60 text-white'
                      : 'bg-neutral-800/50 hover:bg-neutral-800 border border-neutral-700/50 text-neutral-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${pl.coverGradient} flex items-center justify-center text-white shrink-0`}>
                      <Music className="w-4 h-4" />
                    </div>
                    <div className="text-left">
                      <span className="text-sm font-medium block truncate max-w-[200px]">
                        {pl.name}
                      </span>
                      <span className="text-xs text-neutral-400">
                        {pl.songIds.length} {pl.songIds.length === 1 ? 'song' : 'songs'}
                      </span>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                      containsSong
                        ? 'bg-violet-600 border-violet-500 text-white'
                        : 'border-neutral-600 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
