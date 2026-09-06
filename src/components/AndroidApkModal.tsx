import React, { useState } from 'react';
import {
  Smartphone,
  X,
  Download,
  ExternalLink,
  Copy,
  Check,
  Package,
  Layers,
  Sparkles,
  Info,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AndroidApkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AndroidApkModal: React.FC<AndroidApkModalProps> = ({ isOpen, onClose }) => {
  const { isInstallable, isInstalled, install, isAndroid } = usePWAInstall();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeMethod, setActiveMethod] = useState<'webapk' | 'pwabuilder' | 'capacitor'>('webapk');

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const pwabuilderUrl = `https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(currentUrl)}`;

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const bubblewrapSnippet = `# 1. Install Google's official Bubblewrap CLI
npx @bubblewrap/cli init --manifest="${currentUrl}/manifest.webmanifest"

# 2. Compile APK & AAB
npx @bubblewrap/cli build`;

  const capacitorSnippet = `# 1. Install Capacitor
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2. Initialize project & build web assets
npx cap init Melody com.melody.musicplayer --web-dir=dist
npm run build

# 3. Add Android platform & build APK in Android Studio
npx cap add android
npx cap open android
# In Android Studio: Build > Build APK(s)`;

  return (
    <div
      id="apk-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="apk-modal-card"
        className="relative w-full max-w-xl bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-7 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                Android APK & Installation
              </h3>
              <p className="text-xs text-neutral-400">
                Install directly on Android or package as a standalone .apk
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-neutral-950 rounded-2xl my-4 border border-neutral-800/70">
          <button
            onClick={() => setActiveMethod('webapk')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeMethod === 'webapk'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>WebAPK (Direct)</span>
          </button>
          <button
            onClick={() => setActiveMethod('pwabuilder')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeMethod === 'pwabuilder'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>1-Click APK</span>
          </button>
          <button
            onClick={() => setActiveMethod('capacitor')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
              activeMethod === 'capacitor'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Capacitor / CLI</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="overflow-y-auto pr-1 space-y-4 text-xs text-neutral-300">
          {activeMethod === 'webapk' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800 space-y-2.5">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold text-sm">
                  <Sparkles className="w-4 h-4" />
                  <span>Native Android WebAPK Generation</span>
                </div>
                <p className="leading-relaxed text-neutral-300">
                  Google Chrome on Android automatically compiles and signs an official <strong>native APK</strong> (WebAPK) directly on your device when you install this app. It runs in standalone full-screen mode, supports offline playback, and integrates into Android's app drawer.
                </p>
              </div>

              {isInstalled ? (
                <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-800/40 flex items-center gap-3">
                  <Check className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <div>
                    <div className="font-semibold text-emerald-200">Already Installed!</div>
                    <div className="text-[11px] text-emerald-400/80">Melody is running as an installed standalone application.</div>
                  </div>
                </div>
              ) : isInstallable ? (
                <button
                  onClick={() => install()}
                  className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-sm shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Install WebAPK on this Device</span>
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800 space-y-2">
                  <div className="font-semibold text-white flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-violet-400" />
                    <span>How to Install on Android Phone:</span>
                  </div>
                  <ol className="list-decimal list-inside space-y-1 text-neutral-400 leading-relaxed">
                    <li>Open this URL on your Android device in <strong>Chrome</strong> or <strong>Edge</strong>.</li>
                    <li>Tap the browser menu <strong>(&vellip; 3 dots)</strong> at the top right.</li>
                    <li>Tap <strong>&ldquo;Install App&rdquo;</strong> or <strong>&ldquo;Add to Home screen&rdquo;</strong>.</li>
                    <li>Android builds and places the native APK icon on your Home screen &amp; App Drawer!</li>
                  </ol>
                </div>
              )}
            </div>
          )}

          {activeMethod === 'pwabuilder' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white text-sm">PWABuilder (Google &amp; Microsoft)</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-mono">Recommended</span>
                </div>
                <p className="leading-relaxed text-neutral-400">
                  PWABuilder packages your PWA into a downloadable <strong>.apk</strong> (for sideloading / testing) and <strong>.aab</strong> (for Google Play Store) with splash screens, icons, and signing keys pre-configured.
                </p>
                <div className="pt-2">
                  <a
                    href={pwabuilderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold text-xs transition-colors shadow-md shadow-violet-600/20"
                  >
                    <span>Generate APK on PWABuilder</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-neutral-200">Google Bubblewrap CLI</span>
                  <button
                    onClick={() => handleCopy('bubblewrap', bubblewrapSnippet)}
                    className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white transition-colors"
                  >
                    {copiedKey === 'bubblewrap' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'bubblewrap' ? 'Copied' : 'Copy commands'}</span>
                  </button>
                </div>
                <pre className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 font-mono text-[11px] text-neutral-300 overflow-x-auto whitespace-pre">
                  {bubblewrapSnippet}
                </pre>
              </div>
            </div>
          )}

          {activeMethod === 'capacitor' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-neutral-950/80 border border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-neutral-200">Capacitor Android Studio Export</span>
                  <button
                    onClick={() => handleCopy('cap', capacitorSnippet)}
                    className="flex items-center gap-1 text-[11px] text-neutral-400 hover:text-white transition-colors"
                  >
                    {copiedKey === 'cap' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'cap' ? 'Copied' : 'Copy commands'}</span>
                  </button>
                </div>
                <p className="text-neutral-400 leading-relaxed">
                  Export this repository (Settings &gt; Export to ZIP/GitHub) and compile with Android Studio using Capacitor:
                </p>
                <pre className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 font-mono text-[11px] text-neutral-300 overflow-x-auto whitespace-pre">
                  {capacitorSnippet}
                </pre>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 mt-2 border-t border-neutral-800/80 flex items-center justify-between">
          <div className="text-[11px] text-neutral-500 font-medium">
            Manifest: <code className="text-neutral-400">/manifest.webmanifest</code>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-medium text-xs transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
