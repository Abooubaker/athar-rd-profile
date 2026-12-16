import { useEffect, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import type { Classification } from '../../data/profileData';
import { deleteClassification, saveClassification } from '../../lib/catalog';
import { ConfirmButton } from './ConfirmButton';

interface ClassificationEditorProps {
  items: Classification[];
  onItemsChange: (items: Classification[]) => void;
}

export function ClassificationEditor({ items, onItemsChange }: ClassificationEditorProps) {
  const [rows, setRows] = useState<Classification[]>(items);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => setRows(items), [items]);

  const patch = (id: string, values: Partial<Classification>) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...values } : row)));

  const save = async (row: Classification) => {
    if (!row.label.trim()) {
      setMessage('اكتب اسم التصنيف قبل الحفظ.');
      return;
    }
    setMessage(null);
    try {
      await saveClassification({ ...row, label: row.label.trim() });
      onItemsChange(rows.map((item) => (item.id === row.id ? { ...row, label: row.label.trim() } : item)));
      setMessage('تم حفظ التصنيف.');
    } catch {
      setMessage('تعذر حفظ التصنيف.');
    }
  };

  const remove = async (id: string) => {
    try {
      await deleteClassification(id);
      const next = rows.filter((row) => row.id !== id);
      setRows(next);
      onItemsChange(next);
      setMessage('تم حذف التصنيف.');
    } catch {
      setMessage('تعذر حذف التصنيف.');
    }
  };

  const add = () => {
    setRows([
      ...rows,
      {
        id: `cls_${Date.now()}`,
        label: '',
        description: '',
        sortOrder: rows.length + 1,
        active: true,
      },
    ]);
    setMessage('تصنيف جديد — اكتب بياناته وبعدين احفظه.');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div>
          <h2 className="text-lg">تصنيفات الاستبيان ({rows.length})</h2>
          <p className="mt-1 text-xs text-gray-400">
            التصنيفات هي اللي بيختار منها العضو اتجاهه الأول والتاني.
          </p>
        </div>
        <button
          type="button"
          onClick={add}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-black"
        >
          <Plus className="h-3.5 w-3.5" />
          إضافة تصنيف
        </button>
      </div>

      {message && <p className="text-xs text-primary/80">{message}</p>}

      {rows.map((row) => (
        <div key={row.id} className="space-y-3 rounded-2xl border border-white/10 bg-[#101010] p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-gray-400">اسم التصنيف</label>
              <input
                type="text"
                dir="ltr"
                value={row.label}
                onChange={(e) => patch(row.id, { label: e.target.value })}
                placeholder="Embedded Systems"
                className="w-full rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-left text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-gray-300">
                <input
                  type="checkbox"
                  checked={row.active}
                  onChange={(e) => patch(row.id, { active: e.target.checked })}
                  className="h-4 w-4 accent-primary"
                />
                ظاهر في النموذج
              </label>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-400">شرح مختصر</label>
            <input
              type="text"
              value={row.description}
              onChange={(e) => patch(row.id, { description: e.target.value })}
              placeholder="وصف التصنيف"
              className="w-full rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-gray-600" dir="ltr">{row.id}</span>
            <div className="flex items-center gap-2">
              <ConfirmButton onConfirm={() => remove(row.id)} />
              <button
                type="button"
                onClick={() => void save(row)}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-black"
              >
                <Save className="h-3.5 w-3.5" />
                حفظ
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
