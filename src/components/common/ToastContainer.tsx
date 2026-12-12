import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  const styles = {
    success: 'bg-[#10264A] text-white border-emerald-400/40',
    error: 'bg-red-600 text-white border-red-400/40',
    warning: 'bg-amber-600 text-white border-amber-400/40',
    info: 'bg-[#0866E8] text-white border-blue-300/40',
  };

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />,
    error: <AlertCircle className="w-4 h-4 text-white shrink-0" />,
    warning: <AlertTriangle className="w-4 h-4 text-white shrink-0" />,
    info: <Info className="w-4 h-4 text-blue-200 shrink-0" />,
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border text-sm font-medium transition-all ${styles[t.type]}`}
        >
          {icons[t.type]}
          <span className="flex-1 leading-snug">{t.message}</span>
          <button
            onClick={() => dismissToast(t.id)}
            className="p-1 rounded-lg hover:bg-white/15 transition-colors"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
