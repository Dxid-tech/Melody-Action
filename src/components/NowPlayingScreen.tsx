import React, { useState } from 'react';
import {
  ChevronDown,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Repeat1,
  Heart,
  Volume2,
  VolumeX,
  Sliders,
  ListMusic,
  Activity,
  Disc3,
  Moon,
  PlusCircle,
} from 'lucide-react';
import { RepeatMode, Song } from '../types/music';
import { AudioVisualizer } from './AudioVisualizer';

interface NowPlayingScreenProps {
  isOpen: boolean;
  onClose: () => void;
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  isShuffle: boolean;
  repeatMode: RepeatMode;
  volume: number;
  queue: Song[];
  sleepTimerActive: boolean;
  onTogglePlay: () => void;
  onSeek: (seconds: number) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToggleShuffle: () => void;
  onToggleRepeat: () => void;
  onToggleFavorite: (id: string) => void;
  onSetVolume: (volume: number) => void;
  onPlaySongFromQueue: (song: Song) => void;
  onOpenSleepTimer: () => void;
  onOpenAddToPlaylist: (song: Song) => void;
  onOpenEqualizer: () => void;
}

export const NowPlayingScreen: React.FC<NowPlayingScreenProps> = ({
  isOpen,
  onClose,
  currentSong,
  isPlaying,
  currentTime,
  duration,
  isShuffle,
  repeatMode,
  volume,
  queue,
  sleepTimerActive,
  onTogglePlay,
  onSeek,
  onPrevious,
  onNext,
  onToggleShuffle,
  onToggleRepeat,
  onToggleFavorite,
  onSetVolume,
  onPlaySongFromQueue,
  onOpenSleepTimer,
  onOpenAddToPlaylist,
  onOpenEqualizer,
}) => {
  const [showQueue, setShowQueue] = useState(false);
  const [viewMode, setViewMode] = useState<'art' | 'visualizer'>('art');
  const [isMuted, setIsMuted] = useState(false);
  const [lastVolume, setLastVolume] = useState(volume);

  if (!isOpen || !currentSong) return null;

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleToggleMute = () => {
    if (isMuted) {
      onSetVolume(lastVolume > 0 ? lastVolume : 0.8);
      setIsMuted(false);
    } else {
      setLastVolume(volume);
      onSetVolume(0);
      setIsMuted(true);
    }
  };

  return (
    <div
      id="now-playing-screen-overlay"
      className="fixed inset-0 z-50 bg-neutral-950 flex flex-col justify-between overflow-y-auto animate-in slide-in-from-bottom duration-300 select-none"
    >
      {/* Background atmospheric glow */}
      <div
        className={`absolute -top-32 left-1/2 -translate-x-1/2 w-[550px] h-[550px] rounded-full bg-gradient-to-b ${currentSong.coverGradient} opacity-20 blur-[120px] pointer-events-none`}
      />

      {/* Top Bar Header */}
      <div className="relative z-10 px-6 py-4 flex items-center justify-between border-b border-neutral-900/60">
        <button
          id="collapse-player-btn"
          onClick={onClose}
          className="p-2 -ml-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
          title="Minimize player"
        >
          <ChevronDown className="w-6 h-6" />
        </button>

        <div className="text-center">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-violet-400 block">
            Playing from Library
          </span>
          <span className="text-xs text-neutral-400 truncate max-w-[200px] block">
            {currentSong.album}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            id="nowplaying-sleep-timer-btn"
            onClick={onOpenSleepTimer}
            className={`p-2 rounded-xl transition-colors ${
              sleepTimerActive
                ? 'text-violet-400 bg-violet-950/60'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
            title="Sleep Timer"
          >
            <Moon className="w-5 h-5" />
          </button>
          <button
            id="nowplaying-toggle-view-btn"
            onClick={() => setViewMode(viewMode === 'art' ? 'visualizer' : 'art')}
            className={`p-2 rounded-xl transition-colors ${
              viewMode === 'visualizer'
                ? 'text-violet-400 bg-violet-950/60'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
            title={viewMode === 'art' ? 'Switch to Audio Visualizer' : 'Switch to Vinyl Art'}
          >
            <Activity className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content Body */}
      <div className="relative z-10 flex-1 flex flex-col justify-center items-center px-6 py-4 max-w-lg mx-auto w-full space-y-6">
        {/* Visual / Vinyl Art area */}
        <div className="w-full aspect-square max-w-[320px] sm:max-w-[340px] relative flex items-center justify-center">
          {viewMode === 'art' ? (
            <div
              className={`w-full h-full rounded-3xl bg-gradient-to-tr ${currentSong.coverGradient} shadow-2xl shadow-violet-900/20 p-6 flex flex-col items-center justify-center relative overflow-hidden transition-transform duration-500 ${
                isPlaying ? 'scale-[1.02]' : 'scale-100'
              }`}
            >
              {/* Vinyl record disc overlay effect */}
              <div className="absolute inset-0 bg-radial from-transparent via-black/20 to-black/60 pointer-events-none" />
              <div
                className={`w-44 h-44 rounded-full border-4 border-white/20 bg-neutral-900/60 backdrop-blur-md flex items-center justify-center shadow-inner ${
                  isPlaying ? 'animate-spin [animation-duration:14s]' : ''
                }`}
              >
                <Disc3 className="w-24 h-24 text-white/80" />
              </div>

              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-medium text-white/80">
                <span className="bg-black/40 px-2.5 py-1 rounded-full backdrop-blur-md">
                  {currentSong.genre || 'Audio'}
                </span>
                <span className="bg-black/40 px-2.5 py-1 rounded-full backdrop-blur-md">
                  {currentSong.year || '2024'}
                </span>
              </div>
            </div>
          ) : (
            <div className="w-full h-full rounded-3xl bg-neutral-900/80 border border-neutral-800/80 p-6 flex flex-col items-center justify-center space-y-6">
              <span className="text-xs font-semibold text-violet-400 uppercase tracking-wider">
                Live Frequency Spectrum
              </span>
              <AudioVisualizer
                isPlaying={isPlaying}
                height={140}
                barCount={36}
                variant="mirror"
              />
              <span className="text-xs text-neutral-500">
                Real-time Web Audio API Analyser
              </span>
            </div>
          )}
        </div>

        {/* Song Info & Favorite */}
        <div className="w-full flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-xl sm:text-2xl font-bold text-white truncate">
              {currentSong.title}
            </h2>
            <p className="text-sm font-medium text-neutral-400 truncate">
              {currentSong.artist}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              id="nowplaying-add-to-playlist-btn"
              onClick={() => onOpenAddToPlaylist(currentSong)}
              className="p-2.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-900 transition-colors"
              title="Add to playlist"
            >
              <PlusCircle className="w-5 h-5" />
            </button>
            <button
              id="nowplaying-favorite-btn"
              onClick={() => onToggleFavorite(currentSong.id)}
              className={`p-2.5 rounded-xl transition-colors ${
                currentSong.isFavorite
                  ? 'text-rose-500 hover:text-rose-400'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
              }`}
              title={currentSong.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart className={`w-6 h-6 ${currentSong.isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Seekbar and Timestamps */}
        <div className="w-full space-y-2">
          <input
            id="nowplaying-seekbar"
            type="range"
            min={0}
            max={duration || 100}
            step={0.5}
            value={currentTime}
            onChange={(e) => onSeek(parseFloat(e.target.value))}
            className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-violet-500 focus:outline-none"
          />
          <div className="flex items-center justify-between text-xs font-mono text-neutral-400 px-0.5">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Core Controls */}
        <div className="w-full flex items-center justify-between px-2">
          <button
            id="nowplaying-shuffle-btn"
            onClick={onToggleShuffle}
            className={`p-3 rounded-xl transition-colors ${
              isShuffle ? 'text-violet-400 bg-violet-950/40' : 'text-neutral-400 hover:text-white'
            }`}
            title={isShuffle ? 'Shuffle enabled' : 'Shuffle disabled'}
          >
            <Shuffle className="w-5 h-5" />
          </button>

          <button
            id="nowplaying-prev-btn"
            onClick={onPrevious}
            className="p-3 rounded-2xl text-neutral-200 hover:text-white hover:bg-neutral-900 transition-colors active:scale-95"
            title="Previous track"
          >
            <SkipBack className="w-7 h-7 fill-current" />
          </button>

          <button
            id="nowplaying-play-pause-btn"
            onClick={onTogglePlay}
            className="w-18 h-18 rounded-full bg-white text-neutral-950 hover:bg-violet-100 flex items-center justify-center shadow-xl shadow-white/10 transition-transform active:scale-95"
            title={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause className="w-8 h-8 fill-current" />
            ) : (
              <Play className="w-8 h-8 fill-current ml-1" />
            )}
          </button>

          <button
            id="nowplaying-next-btn"
            onClick={onNext}
            className="p-3 rounded-2xl text-neutral-200 hover:text-white hover:bg-neutral-900 transition-colors active:scale-95"
            title="Next track"
          >
            <SkipForward className="w-7 h-7 fill-current" />
          </button>

          <button
            id="nowplaying-repeat-btn"
            onClick={onToggleRepeat}
            className={`p-3 rounded-xl transition-colors ${
              repeatMode !== 'off'
                ? 'text-violet-400 bg-violet-950/40'
                : 'text-neutral-400 hover:text-white'
            }`}
            title={`Repeat: ${repeatMode}`}
          >
            {repeatMode === 'one' ? (
              <Repeat1 className="w-5 h-5" />
            ) : (
              <Repeat className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Volume & Equalizer Quick Bar */}
        <div className="w-full flex items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2.5 flex-1">
            <button
              id="nowplaying-volume-mute-btn"
              onClick={handleToggleMute}
              className="text-neutral-400 hover:text-white transition-colors"
            >
              {isMuted || volume === 0 ? (
                <VolumeX className="w-4 h-4" />
              ) : (
                <Volume2 className="w-4 h-4" />
              )}
            </button>
            <input
              id="nowplaying-volume-slider"
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={isMuted ? 0 : volume}
              onChange={(e) => {
                setIsMuted(false);
                onSetVolume(parseFloat(e.target.value));
              }}
              className="w-full max-w-[140px] h-1.5 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-violet-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              id="nowplaying-goto-eq-btn"
              onClick={() => {
                onClose();
                onOpenEqualizer();
              }}
              className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-medium text-neutral-300 hover:text-white flex items-center gap-1.5 transition-colors"
            >
              <Sliders className="w-3.5 h-3.5 text-violet-400" />
              Equalizer
            </button>

            <button
              id="nowplaying-toggle-queue-btn"
              onClick={() => setShowQueue(!showQueue)}
              className={`p-2 rounded-xl border transition-colors ${
                showQueue
                  ? 'bg-violet-900/30 border-violet-500/40 text-violet-300'
                  : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
              }`}
              title="Queue"
            >
              <ListMusic className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Slide-up Queue Drawer */}
      {showQueue && (
        <div
          id="now-playing-queue-drawer"
          className="relative z-20 bg-neutral-900 border-t border-neutral-800 rounded-t-3xl max-h-72 overflow-y-auto p-4 space-y-2 animate-in slide-in-from-bottom-5 duration-200"
        >
          <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
            <span className="text-xs font-semibold text-neutral-300 uppercase tracking-wider">
              Up Next ({queue.length} tracks)
            </span>
            <button
              onClick={() => setShowQueue(false)}
              className="text-xs text-neutral-400 hover:text-white"
            >
              Hide
            </button>
          </div>

          <div className="space-y-1">
            {queue.map((song, idx) => {
              const isCurrent = song.id === currentSong.id;
              return (
                <div
                  key={`${song.id}-${idx}`}
                  onClick={() => onPlaySongFromQueue(song)}
                  className={`p-2.5 rounded-xl flex items-center justify-between cursor-pointer transition-colors ${
                    isCurrent
                      ? 'bg-violet-950/50 text-white font-medium border border-violet-800/40'
                      : 'hover:bg-neutral-800/60 text-neutral-400'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-lg bg-gradient-to-tr ${song.coverGradient} flex items-center justify-center text-white shrink-0 text-xs`}
                    >
                      {idx + 1}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-xs truncate ${isCurrent ? 'text-violet-300' : 'text-neutral-200'}`}>
                        {song.title}
                      </p>
                      <p className="text-[11px] text-neutral-500 truncate">{song.artist}</p>
                    </div>
                  </div>
                  <span className="text-[11px] font-mono text-neutral-500 shrink-0">
                    {formatTime(song.duration)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
