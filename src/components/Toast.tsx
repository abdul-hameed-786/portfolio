import { Check, X } from 'lucide-react';

interface ToastProps {
  message: string | null;
  onDismiss: () => void;
}

export function Toast({ message, onDismiss }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 right-4 z-50 flex items-center gap-2.5 rounded-xl border border-[#38BDF8]/40 bg-[#0E1320] px-3.5 py-3 text-xs text-[#F1F5F9] shadow-2xl sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-md sm:gap-3 sm:px-4 sm:text-sm"
    >
      <Check className="h-4 w-4 text-[#38BDF8] shrink-0" aria-hidden="true" />
      <span className="min-w-0 flex-1 break-words">{message}</span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded text-[#94A3B8] transition-colors hover:text-[#F1F5F9] cursor-pointer shrink-0"
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
