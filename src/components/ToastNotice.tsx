import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastItem {
  id: number;
  message: string;
  tone: 'success' | 'info';
}

interface ToastNoticeProps {
  toast: ToastItem | null;
  onDismiss: () => void;
}

export function ToastNotice({ toast, onDismiss }: ToastNoticeProps) {
  if (!toast) {
    return null;
  }

  const Icon = toast.tone === 'success' ? CheckCircle2 : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-sm animate-toast-in rounded-xl border border-[#38BDF8]/35 bg-[#0A1124]/95 px-4 py-3.5 shadow-2xl backdrop-blur-md"
    >
      <div className="flex items-start gap-3">
        <Icon
          className={`mt-0.5 h-5 w-5 shrink-0 ${
            toast.tone === 'success' ? 'text-[#38BDF8]' : 'text-[#A78BFA]'
          }`}
          aria-hidden="true"
        />
        <p className="flex-1 text-sm leading-snug text-slate-100">{toast.message}</p>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="შეტყობინების დახურვა"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/10 hover:text-white shrink-0"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
