import React, { useEffect, useState } from 'react';
import { Download, RefreshCw, Share, WifiOff, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const PwaInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('lm_pwa_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [isInstalled, setIsInstalled] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true)
  );
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [updateAvailable, setUpdateAvailable] = useState(false);

  const isIos =
    typeof navigator !== 'undefined' &&
    /iphone|ipad|ipod/i.test(navigator.userAgent) &&
    !isInstalled;

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (!reg) return;
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setUpdateAvailable(true);
            }
          });
        });
      });
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredPrompt(null);
      setIsInstalled(true);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('lm_pwa_dismissed', '1');
    } catch {
      // ignore
    }
  };

  return (
    <>
      {isOffline && (
        <div className="fixed top-0 inset-x-0 z-[110] bg-[#D97706] text-white text-xs font-semibold py-1.5 px-4 flex items-center justify-center gap-2 shadow-md">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>
            Offline mode — browsing cached demo data. Offline actions are local-only and not synced to a server.
          </span>
        </div>
      )}

      {updateAvailable && (
        <div className="fixed top-12 right-4 z-[105] bg-[#172B4D] text-white rounded-2xl shadow-xl border border-white/15 px-4 py-3 flex items-center gap-3 text-xs">
          <span>A new version of LocalMart is ready.</span>
          <button
            onClick={() => window.location.reload()}
            className="px-3 py-1 rounded-lg bg-[#168A55] text-white font-semibold flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" /> Reload
          </button>
        </div>
      )}

      {!isInstalled && !dismissed && (deferredPrompt || isIos) && (
        <div className="fixed bottom-20 md:bottom-6 left-4 z-[95] bg-[#172B4D] text-white rounded-2xl shadow-2xl border border-white/15 p-3.5 flex items-center gap-3 max-w-xs">
          <div className="w-10 h-10 rounded-xl bg-[#168A55] flex items-center justify-center font-display font-extrabold text-lg shrink-0">
            L
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold">Install LocalMart App</div>
            <div className="text-[11px] text-slate-300 leading-snug">
              {isIos && !deferredPrompt ? (
                <span className="inline-flex items-center gap-1">
                  Tap <Share className="w-3 h-3 inline" /> then “Add to Home Screen”
                </span>
              ) : (
                'Install once for all 5 LocalMart roles'
              )}
            </div>
          </div>
          {deferredPrompt && (
            <button
              onClick={handleInstall}
              className="px-3 py-1.5 rounded-xl bg-[#FF9F1C] hover:bg-[#E58C12] text-white text-xs font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Install
            </button>
          )}
          <button
            onClick={handleDismiss}
            className="p-1 text-slate-400 hover:text-white cursor-pointer"
            aria-label="Dismiss install prompt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </>
  );
};
