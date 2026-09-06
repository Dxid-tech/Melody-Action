import React from 'react';
import { Play, Pause, SkipForward, Heart, Music2 } from 'lucide-react';
import { Song } from '../types/music';

interface NowPlayingBarProps {
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onTogglePlay: () => void;
  onNext: () => void;
  onToggleFavorite: (id: string) => void;
  onOpenFullPlayer: () => void;
}

export const NowPlayingBar: React.FC<NowPlayingBarProps> = ({
  currentSong,
  isPlaying,
  currentTime,
  duration,
  onTogglePlay,
  onNext,
  onToggleFavorite,
  onOpenFullPlayer,
}) => {
  if (!currentSong) return null;

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      id="now-playing-bar"
      className="fixed bottom-16 md:bottom-4 left-2 right-2 md:left-6 md:right-6 lg:left-8 lg:right-8 z-40 bg-neutral-900/95 backdrop-blur-xl border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300"
    >
      {/* Top micro progress bar */}
      <div className="w-full h-1 bg-neutral-800 overflow-hidden cursor-pointer" onClick={onOpenFullPlayer}>
        <div
          className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-200 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="px-3.5 py-2.5 flex items-center justify-between gap-3">
        {/* Song info - clickable to open player */}
        <div
          className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer select-none group"
          onClick={onOpenFullPlayer}
        >
          <div
            className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${currentSong.coverGradient} flex items-center justify-center text-white shrink-0 shadow-md transition-transform group-hover:scale-105`}
          >
            <Music2 className={`w-5 h-5 ${isPlaying ? 'animate-bounce' : ''}`} />
          </div>
          <div className="min-w-0 pr-2">
            <h4 className="text-sm font-semibold text-white truncate group-hover:text-violet-400 transition-colors">
              {currentSong.title}
            </h4>
            <p className="text-xs text-neutral-400 truncate">
              {currentSong.artist}
            </p>
          </div>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            id="bar-fav-btn"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(currentSong.id);
            }}
            className={`p-2 rounded-xl transition-colors ${
              currentSong.isFavorite
                ? 'text-rose-500 hover:text-rose-400'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-800/60'
            }`}
            title={currentSong.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={`w-4 h-4 ${currentSong.isFavorite ? 'fill-current' : ''}`} />
          </button>

          <button
            id="bar-play-toggle-btn"
            onClick={(e) => {
              e.stopPropagation();
              onTogglePlay();
            }}
            className="w-10 h-10 rounded-xl bg-white text-neutral-950 hover:bg-violet-200 flex items-center justify-center shadow-lg transition-transform active:scale-95"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          <button
            id="bar-skip-btn"
            onClick={(e) => {
              e.stopPropagation();
              onNext();
            }}
            className="p-2 rounded-xl text-neutral-300 hover:text-white hover:bg-neutral-800/60 transition-colors"
            title="Next Track"
          >
            <SkipForward className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
