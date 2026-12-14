import React from 'react';
import { X } from 'lucide-react';
import { useEsports } from '../../context/EsportsContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useEsports();

  if (toasts.length === 0) return null;

  const toneStyles = {
    info: 'border-slate-700/80 text-slate-100',
    success: 'border-emerald-500/40 text-slate-100',
    warning: 'border-amber-500/40 text-slate-100',
    error: 'border-red-500/40 text-slate-100',
  };

  const labelTone = {
    info: 'text-blue-400',
    success: 'text-emerald-400',
    warning: 'text-amber-400',
    error: 'text-red-400',
  };

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`flex items-start justify-between gap-3 bg-[#111726] border ${toneStyles[toast.tone]} rounded-lg px-4 py-3 shadow-xl`}
        >
          <div className="min-w-0">
            <p className={`text-sm font-semibold ${labelTone[toast.tone]}`}>{toast.title}</p>
            {toast.description && <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">{toast.description}</p>}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            className="text-slate-400 hover:text-slate-100 p-1 rounded transition-colors shrink-0"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
