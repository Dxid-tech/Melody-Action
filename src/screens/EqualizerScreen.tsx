import React from 'react';
import { Sliders, RotateCcw, Volume2, Sparkles, Disc } from 'lucide-react';
import { EqualizerSettings } from '../types/music';
import { EQUALIZER_LABELS, EQUALIZER_PRESETS } from '../data/equalizerPresets';
import { AudioVisualizer } from '../components/AudioVisualizer';

interface EqualizerScreenProps {
  settings: EqualizerSettings;
  isPlaying: boolean;
  onUpdateSettings: (newSettings: EqualizerSettings) => void;
}

export const EqualizerScreen: React.FC<EqualizerScreenProps> = ({
  settings,
  isPlaying,
  onUpdateSettings,
}) => {
  const handleToggle = () => {
    onUpdateSettings({
      ...settings,
      enabled: !settings.enabled,
    });
  };

  const handleSelectPreset = (presetName: string) => {
    const found = EQUALIZER_PRESETS.find((p) => p.name === presetName);
    if (found) {
      onUpdateSettings({
        ...settings,
        preset: found.name,
        bands: [...found.bands],
        bassBoost: found.bassBoost,
        virtualizer: found.virtualizer,
      });
    }
  };

  const handleBandChange = (index: number, val: number) => {
    const nextBands = [...settings.bands];
    nextBands[index] = val;
    onUpdateSettings({
      ...settings,
      preset: 'Custom',
      bands: nextBands,
    });
  };

  const handleBassBoostChange = (val: number) => {
    onUpdateSettings({
      ...settings,
      preset: 'Custom',
      bassBoost: val,
    });
  };

  const handleVirtualizerChange = (val: number) => {
    onUpdateSettings({
      ...settings,
      preset: 'Custom',
      virtualizer: val,
    });
  };

  const handleReset = () => {
    handleSelectPreset('Flat');
  };

  return (
    <div id="equalizer-screen" className="space-y-6 pb-32 max-w-4xl mx-auto">
      {/* Header with Master Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-neutral-900/80 border border-neutral-800">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Sliders className="w-6 h-6 text-violet-400" />
              Equalizer
            </h1>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                settings.enabled
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-neutral-800 text-neutral-500 border border-neutral-700'
              }`}
            >
              {settings.enabled ? 'Active' : 'Bypassed'}
            </span>
          </div>
          <p className="text-xs text-neutral-400 mt-1">
            Fine-tune frequencies, enhance low-end sub bass, and expand soundstage
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            id="reset-eq-btn"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs text-neutral-300 hover:text-white flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Flat
          </button>

          {/* Master Switch */}
          <button
            id="master-eq-toggle-btn"
            onClick={handleToggle}
            className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
              settings.enabled ? 'bg-violet-600' : 'bg-neutral-800'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform ${
                settings.enabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Live Audio Spectrum Visualizer */}
      <div className="p-5 rounded-3xl bg-neutral-900/50 border border-neutral-800 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">
            Real-time Audio Spectrum
          </span>
          <span className="text-[11px] text-neutral-500 font-mono">
            {isPlaying ? 'Live FFT Stream' : 'Playback Paused'}
          </span>
        </div>
        <AudioVisualizer isPlaying={isPlaying} height={90} barCount={48} variant="bars" />
      </div>

      {/* Presets Chips */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-neutral-400 block uppercase tracking-wider">
          Presets
        </label>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {EQUALIZER_PRESETS.map((preset) => {
            const isSelected = settings.preset === preset.name;
            return (
              <button
                key={preset.name}
                id={`preset-${preset.name.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => handleSelectPreset(preset.name)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                    : 'bg-neutral-900 text-neutral-400 hover:text-white border border-neutral-800'
                }`}
              >
                {preset.name}
              </button>
            );
          })}
          {settings.preset === 'Custom' && (
            <span className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-amber-600/20 text-amber-400 border border-amber-500/30 whitespace-nowrap">
              Custom (Modified)
            </span>
          )}
        </div>
      </div>

      {/* 5-Band Slider Board */}
      <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
          <span className="text-xs font-semibold text-white uppercase tracking-wider">
            5-Band Frequency Response
          </span>
          <span className="text-xs text-neutral-500 font-mono">-12dB to +12dB</span>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-5 gap-3 sm:gap-6 py-4">
          {EQUALIZER_LABELS.map((label, idx) => {
            const gain = settings.bands[idx] ?? 0;
            return (
              <div key={label} className="flex flex-col items-center space-y-4">
                <span className="text-xs font-mono font-bold text-violet-400">
                  {gain > 0 ? `+${gain}` : gain} dB
                </span>

                {/* Vertical Slider Simulation / styled range */}
                <div className="h-44 flex items-center justify-center">
                  <input
                    id={`eq-band-${idx}`}
                    type="range"
                    min={-12}
                    max={12}
                    step={1}
                    value={gain}
                    disabled={!settings.enabled}
                    onChange={(e) => handleBandChange(idx, parseInt(e.target.value))}
                    className="w-40 h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-violet-500 -rotate-90 origin-center disabled:opacity-40"
                  />
                </div>

                <div className="text-center pt-2">
                  <span className="text-xs font-bold text-neutral-200 block">{label}</span>
                  <span className="text-[10px] text-neutral-500 block">
                    {idx === 0
                      ? 'Sub'
                      : idx === 1
                      ? 'Bass'
                      : idx === 2
                      ? 'Mid'
                      : idx === 3
                      ? 'High'
                      : 'Air'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bass Boost and Virtualizer Dual Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Bass Boost */}
        <div className="p-5 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-violet-600/20 text-violet-400">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Bass Boost</h3>
                <p className="text-[11px] text-neutral-400">Low-end punch & warmth</p>
              </div>
            </div>
            <span className="text-sm font-mono font-bold text-violet-400">
              {settings.bassBoost}%
            </span>
          </div>

          <input
            id="bass-boost-slider"
            type="range"
            min={0}
            max={100}
            value={settings.bassBoost}
            disabled={!settings.enabled}
            onChange={(e) => handleBassBoostChange(parseInt(e.target.value))}
            className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-violet-500 disabled:opacity-40"
          />
        </div>

        {/* 3D Virtualizer */}
        <div className="p-5 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-fuchsia-600/20 text-fuchsia-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">3D Virtualizer</h3>
                <p className="text-[11px] text-neutral-400">Spatial stereophonic widening</p>
              </div>
            </div>
            <span className="text-sm font-mono font-bold text-fuchsia-400">
              {settings.virtualizer}%
            </span>
          </div>

          <input
            id="virtualizer-slider"
            type="range"
            min={0}
            max={100}
            value={settings.virtualizer}
            disabled={!settings.enabled}
            onChange={(e) => handleVirtualizerChange(parseInt(e.target.value))}
            className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-fuchsia-500 disabled:opacity-40"
          />
        </div>
      </div>
    </div>
  );
};
