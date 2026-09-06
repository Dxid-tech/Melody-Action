import React, { useRef } from 'react';
import {
  Sliders,
  Moon,
  FolderOpen,
  Cloud,
  Download,
  Upload,
  RotateCcw,
  Palette,
  Info,
  ShieldCheck,
  Disc,
  Radio,
  Check,
  Volume2,
  Smartphone,
} from 'lucide-react';
import { ThemeType, Song, Playlist } from '../types/music';

interface SettingsScreenProps {
  theme: ThemeType;
  onChangeTheme: (theme: ThemeType) => void;
  onOpenSleepTimer: () => void;
  sleepTimerActive: boolean;
  totalSongs: number;
  localSongsCount: number;
  playlists: Playlist[];
  favoritesCount: number;
  onScanClick: () => void;
  onClearLocalLibrary: () => void;
  onRestoreBackup: (data: { playlists: Playlist[]; favorites: string[] }) => void;
  favorites: string[];
  onOpenApkModal?: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  theme,
  onChangeTheme,
  onOpenSleepTimer,
  sleepTimerActive,
  totalSongs,
  localSongsCount,
  playlists,
  favoritesCount,
  onScanClick,
  onClearLocalLibrary,
  onRestoreBackup,
  favorites,
  onOpenApkModal,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const themeOptions: Array<{ id: ThemeType; label: string; desc: string; colors: string }> = [
    {
      id: 'obsidian',
      label: 'Dark Obsidian',
      desc: 'Deep slate with violet accents',
      colors: 'bg-neutral-900 border-neutral-700 text-violet-400',
    },
    {
      id: 'amoled',
      label: 'AMOLED Pitch',
      desc: 'True black battery saver',
      colors: 'bg-black border-neutral-800 text-fuchsia-400',
    },
    {
      id: 'midnight',
      label: 'Midnight Indigo',
      desc: 'Deep navy oceanic blues',
      colors: 'bg-slate-950 border-blue-900/60 text-blue-400',
    },
    {
      id: 'emerald',
      label: 'Emerald Glow',
      desc: 'Forest night with cyan glow',
      colors: 'bg-zinc-950 border-emerald-900/60 text-emerald-400',
    },
  ];

  const handleExportBackup = () => {
    const backupData = {
      version: '2.4.0',
      exportedAt: new Date().toISOString(),
      playlists,
      favorites,
    };
    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `melody-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.playlists || parsed.favorites) {
          onRestoreBackup({
            playlists: parsed.playlists || [],
            favorites: parsed.favorites || [],
          });
          alert('Library metadata and playlists restored successfully!');
        }
      } catch {
        alert('Invalid backup file format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div id="settings-screen" className="space-y-6 pb-32 max-w-3xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Settings
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400 mt-1">
          Customize audio behavior, playback themes, and backup your music library
        </p>
      </div>

      {/* Hidden file input for restore backup */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImportBackup}
      />

      {/* Library Scanner Section */}
      <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-violet-600/20 text-violet-400">
              <FolderOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Local Audio Library</h3>
              <p className="text-xs text-neutral-400">IndexedDB audio storage & device scanner</p>
            </div>
          </div>
          <span className="text-xs font-mono text-neutral-400 bg-neutral-800 px-2.5 py-1 rounded-lg">
            {localSongsCount} local / {totalSongs} total
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            id="settings-scan-music-btn"
            onClick={onScanClick}
            className="p-3 rounded-2xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Upload className="w-4 h-4 text-violet-400" />
            Scan New Audio Files
          </button>

          <button
            id="settings-clear-library-btn"
            onClick={() => {
              if (confirm('Clear all user-imported songs from local storage?')) {
                onClearLocalLibrary();
              }
            }}
            className="p-3 rounded-2xl bg-neutral-800 hover:bg-rose-950/40 text-neutral-300 hover:text-rose-400 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4 text-rose-400" />
            Clear Scanned Songs
          </button>
        </div>
      </div>

      {/* Sleep Timer & Playback */}
      <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400">
              <Moon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Sleep Timer</h3>
              <p className="text-xs text-neutral-400">
                {sleepTimerActive ? 'Countdown active' : 'Automated audio fadeout'}
              </p>
            </div>
          </div>

          <button
            id="settings-open-sleep-btn"
            onClick={onOpenSleepTimer}
            className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors"
          >
            {sleepTimerActive ? 'Manage Timer' : 'Set Timer'}
          </button>
        </div>
      </div>

      {/* Theme Selection */}
      <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-fuchsia-600/20 text-fuchsia-400">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">Interface Theme</h3>
            <p className="text-xs text-neutral-400">Choose your dark mode color palette</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {themeOptions.map((opt) => {
            const isSelected = theme === opt.id;
            return (
              <button
                key={opt.id}
                id={`theme-opt-${opt.id}`}
                onClick={() => onChangeTheme(opt.id)}
                className={`p-4 rounded-2xl border text-left flex items-start justify-between transition-all ${
                  isSelected
                    ? 'border-violet-500 bg-violet-950/20 ring-1 ring-violet-500/50'
                    : 'border-neutral-800 bg-neutral-800/40 hover:bg-neutral-800'
                }`}
              >
                <div>
                  <span className="text-sm font-semibold text-white block">{opt.label}</span>
                  <span className="text-xs text-neutral-400 block mt-0.5">{opt.desc}</span>
                </div>
                {isSelected && (
                  <div className="w-5 h-5 rounded-full bg-violet-600 flex items-center justify-center text-white shrink-0">
                    <Check className="w-3 h-3" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Android APK & PWA Installation */}
      <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-600/20 text-emerald-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Android APK & Installation</h3>
              <p className="text-xs text-neutral-400">
                Install as a native WebAPK or package into a standalone .apk / .aab file
              </p>
            </div>
          </div>
          <button
            onClick={onOpenApkModal}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-600/20 transition-colors"
          >
            APK Options
          </button>
        </div>
      </div>

      {/* Cloud & Drive Backup Simulation */}
      <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600/20 text-blue-400">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Google Drive / Cloud Backup</h3>
              <p className="text-xs text-neutral-400">
                Export and restore playlists, favorites, and library metadata
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            id="export-backup-btn"
            onClick={handleExportBackup}
            className="p-3 rounded-2xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4 text-blue-400" />
            Export Backup JSON
          </button>

          <button
            id="import-backup-btn"
            onClick={() => fileInputRef.current?.click()}
            className="p-3 rounded-2xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Upload className="w-4 h-4 text-emerald-400" />
            Restore Backup JSON
          </button>
        </div>
      </div>

      {/* About Application */}
      <div className="p-6 rounded-3xl bg-neutral-900/30 border border-neutral-800/80 space-y-3">
        <div className="flex items-center gap-2 text-neutral-400">
          <Info className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-wider">About Melody</span>
        </div>
        <div className="space-y-1 text-xs text-neutral-400">
          <p className="text-white font-medium">Melody Audio Player v2.4.0</p>
          <p>Built with Web Audio API, BiquadFilter Equalizer, and IndexedDB local caching.</p>
          <p>Ported from native Android Jetpack Compose to React + TypeScript.</p>
        </div>
      </div>
    </div>
  );
};
