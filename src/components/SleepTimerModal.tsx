import React, { useState } from 'react';
import { X, Moon, Clock, Check, BellOff } from 'lucide-react';

interface SleepTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  timerRemainingSeconds: number | null; // null if inactive
  stopAtTrackEnd: boolean;
  onSetTimer: (minutes: number) => void;
  onSetStopAtTrackEnd: (enabled: boolean) => void;
  onCancelTimer: () => void;
}

export const SleepTimerModal: React.FC<SleepTimerModalProps> = ({
  isOpen,
  onClose,
  timerRemainingSeconds,
  stopAtTrackEnd,
  onSetTimer,
  onSetStopAtTrackEnd,
  onCancelTimer,
}) => {
  const [customMinutes, setCustomMinutes] = useState<number>(20);

  if (!isOpen) return null;

  const presets = [15, 30, 45, 60];

  const formatRemaining = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div
      id="sleep-timer-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="sleep-timer-modal-card"
        className="w-full max-w-md bg-neutral-900 border border-neutral-800 text-neutral-100 rounded-2xl p-6 shadow-2xl space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-violet-600/20 text-violet-400 border border-violet-500/30">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Sleep Timer</h2>
              <p className="text-xs text-neutral-400">Audio will gently fade and stop</p>
            </div>
          </div>
          <button
            id="close-sleep-timer-btn"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Active Timer Indicator */}
        {timerRemainingSeconds !== null && (
          <div className="p-4 rounded-xl bg-violet-950/40 border border-violet-800/40 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-violet-400 animate-pulse" />
              <div>
                <span className="text-xs font-medium text-violet-300 block">Active Timer</span>
                <span className="text-xl font-bold font-mono text-white">
                  {formatRemaining(timerRemainingSeconds)}
                </span>
              </div>
            </div>
            <button
              id="cancel-active-timer-btn"
              onClick={onCancelTimer}
              className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-xs font-medium text-rose-300 flex items-center gap-1.5 transition-colors"
            >
              <BellOff className="w-3.5 h-3.5" />
              Turn Off
            </button>
          </div>
        )}

        {/* Presets Grid */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-neutral-400">Quick Durations</label>
          <div className="grid grid-cols-2 gap-2.5">
            {presets.map((mins) => (
              <button
                key={mins}
                id={`sleep-timer-preset-${mins}`}
                onClick={() => {
                  onSetTimer(mins);
                  onClose();
                }}
                className="py-3 px-4 rounded-xl bg-neutral-800/80 hover:bg-violet-600/20 hover:border-violet-500/40 border border-neutral-700/60 text-sm font-medium text-neutral-200 hover:text-white flex items-center justify-between transition-all"
              >
                <span>{mins} Minutes</span>
                <Clock className="w-4 h-4 text-neutral-500" />
              </button>
            ))}
          </div>
        </div>

        {/* Custom Input */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-neutral-400">Custom Duration</label>
          <div className="flex items-center gap-3">
            <input
              id="custom-sleep-timer-input"
              type="number"
              min="1"
              max="240"
              value={customMinutes}
              onChange={(e) => setCustomMinutes(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-24 px-3 py-2.5 bg-neutral-800 border border-neutral-700 rounded-xl text-center text-sm font-semibold text-white focus:outline-none focus:border-violet-500"
            />
            <span className="text-xs text-neutral-400">minutes</span>
            <button
              id="apply-custom-timer-btn"
              onClick={() => {
                onSetTimer(customMinutes);
                onClose();
              }}
              className="ml-auto px-4 py-2.5 bg-violet-600 hover:bg-violet-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-violet-600/20 transition-all"
            >
              Set Timer
            </button>
          </div>
        </div>

        {/* Stop at End of Current Track option */}
        <div className="pt-2 border-t border-neutral-800">
          <button
            id="toggle-stop-track-end-btn"
            onClick={() => {
              onSetStopAtTrackEnd(!stopAtTrackEnd);
              if (!stopAtTrackEnd) {
                onClose();
              }
            }}
            className={`w-full p-3.5 rounded-xl border flex items-center justify-between transition-all ${
              stopAtTrackEnd
                ? 'bg-violet-900/30 border-violet-500/50 text-white'
                : 'bg-neutral-800/50 border-neutral-700/60 text-neutral-300 hover:bg-neutral-800'
            }`}
          >
            <div className="text-left">
              <span className="text-sm font-medium block">End of Current Track</span>
              <span className="text-xs text-neutral-400">Stop playback when current song finishes</span>
            </div>
            {stopAtTrackEnd && <Check className="w-5 h-5 text-violet-400" />}
          </button>
        </div>
      </div>
    </div>
  );
};
