import { useState } from 'react';
import { ArrowLeftRight, Check, ShieldCheck } from 'lucide-react';
import type { FormMode } from '../../data/profileData';
import { updateFormMode } from '../../lib/catalog';

interface FormModeToggleProps {
  mode: FormMode;
  onChange: (mode: FormMode) => void;
}

export function FormModeToggle({ mode, onChange }: FormModeToggleProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const next: FormMode = mode === 'classification' ? 'projects' : 'classification';
  const nextLabel = next === 'projects' ? 'نموذج المشاريع' : 'الاستبيان التقني';
  const currentLabel = mode === 'projects' ? 'نموذج المشاريع' : 'الاستبيان التقني';

  const reset = () => {
    setOpen(false);
    setText('');
    setError(null);
  };

  const confirm = async () => {
    if (text.trim().toLowerCase() !== 'yes') {
      setError('لازم تكتب yes بالظبط عشان تكمل.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await updateFormMode(next);
      onChange(next);
      reset();
    } catch {
      setError('تعذر تبديل النموذج. حاول مرة ثانية.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-primary">
            <ShieldCheck className="h-4 w-4" />
            <span>النموذج الظاهر في الموقع</span>
          </div>
          <p className="mt-2 text-xs text-gray-400">
            الحالي: <span className="text-[#E1E0CC]">{currentLabel}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => (open ? reset() : setOpen(true))}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-medium text-black transition hover:opacity-90"
        >
          <ArrowLeftRight className="h-4 w-4" />
          <span>{open ? 'إلغاء' : `التبديل إلى ${nextLabel}`}</span>
        </button>
      </div>

      {open && (
        <div className="mt-5 space-y-3 rounded-xl border border-primary/25 bg-[#212121] p-4">
          <p className="text-xs leading-relaxed text-primary">
            عشان تبدّل النموذج، اكتب <strong>yes</strong> عشان تؤكد، وبعدها اضغط «تأكيد التبديل».
          </p>
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void confirm();
              }}
              placeholder="اكتب yes للمتابعة"
              dir="ltr"
              className="min-w-[180px] flex-1 rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-left text-sm text-[#E1E0CC] placeholder-gray-500 focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={() => void confirm()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary px-4 py-2 text-xs text-primary transition hover:bg-primary/10 disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              {saving ? 'جارٍ التبديل...' : 'تأكيد التبديل'}
            </button>
          </div>
          {error && <p className="text-xs text-rose-400">{error}</p>}
        </div>
      )}
    </div>
  );
}
