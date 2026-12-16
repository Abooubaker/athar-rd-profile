import { useState } from 'react';

interface ConfirmButtonProps {
  onConfirm: () => void | Promise<void>;
  label?: string;
  confirmLabel?: string;
  className?: string;
}

/** Two-step destructive action: first click arms it, second click runs it. */
export function ConfirmButton({
  onConfirm,
  label = 'حذف',
  confirmLabel = 'تأكيد الحذف',
  className = '',
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);

  const click = async () => {
    if (busy) return;
    if (!armed) {
      setArmed(true);
      return;
    }
    setBusy(true);
    try {
      await onConfirm();
      setArmed(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={() => void click()}
      onBlur={() => setArmed(false)}
      className={`rounded-full border px-3 py-1.5 text-xs transition ${
        armed
          ? 'border-rose-400 bg-rose-500/15 text-rose-300'
          : 'border-white/15 text-gray-400 hover:border-rose-400 hover:text-rose-300'
      } ${className}`}
    >
      {busy ? 'جارٍ الحذف...' : armed ? confirmLabel : label}
    </button>
  );
}
