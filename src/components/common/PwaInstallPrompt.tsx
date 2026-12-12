import React, { useEffect, useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const PwaInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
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
    }
  };

  return (
    <>
      {isOffline && (
        <div className="fixed top-0 inset-x-0 z-[110] bg-amber-600 text-white text-xs font-semibold py-1.5 px-4 flex items-center justify-center gap-2 shadow-md">
          <WifiOff className="w-3.5 h-3.5" />
          <span>You are offline — browsing cached LocalMart PWA data</span>
        </div>
      )}

      {deferredPrompt && !dismissed && (
        <div className="fixed bottom-20 md:bottom-6 left-4 z-[95] bg-[#10264A] text-white rounded-2xl shadow-2xl border border-white/15 p-3.5 flex items-center gap-3 max-w-xs">
          <div className="w-10 h-10 rounded-xl bg-[#0866E8] flex items-center justify-center font-display font-extrabold text-lg shrink-0">
            L
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold">Install LocalMart App</div>
            <div className="text-[11px] text-slate-300 truncate">
              Shop local faster from your home screen
            </div>
          </div>
          <button
            onClick={handleInstall}
            className="px-3 py-1.5 rounded-xl bg-[#FF6B00] hover:bg-[#E85F00] text-white text-xs font-semibold flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Install
          </button>
          <button
            onClick={() => setDismissed(true)}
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
