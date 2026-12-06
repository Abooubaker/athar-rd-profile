import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Plus, Shield, Sparkles, Trash2 } from 'lucide-react';
import {
  AL,
  AREAS,
  BASIS,
  COMM,
  DraftProfile,
  ET,
  HRS,
  INT,
  KN,
  LAB,
  LV,
  MAJORS,
  STEPS,
  Submission,
  YEARS,
  YN,
  freshDraft,
  getSkillTags,
  getSubmissions,
  storage,
} from '../data/profileData';
import { WordsPullUpMultiStyle } from './WordsPullUpMultiStyle';

const SUBMIT_URL = (import.meta.env.VITE_SUBMIT_URL as string | undefined)?.trim();

function buildPayload(submission: Submission) {
  return {
    ...submission,
    interestSummary: INT.filter((q) => submission.int[q.id] !== undefined && submission.int[q.id] < 2).map(
      (q) => q.q.replace('هل عندك اهتمام ب', '').replace('؟', '')
    ),
    skillTags: getSkillTags(submission.sk),
    experienceSummary: submission.exps.map((x) => `${x.n || '—'} (${x.y || '—'}) - ${x.r || '—'}`),
  };
}

async function submitToSheet(submission: Submission) {
  if (!SUBMIT_URL) return { ok: false as const, skipped: true as const };
  const payload = buildPayload(submission);
  // text/plain avoids CORS preflight for Google Apps Script web apps.
  await fetch(SUBMIT_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
  });
  return { ok: true as const, skipped: false as const };
}

function downloadSubmission(submission: Submission) {
  const payload = buildPayload(submission);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const safeName = (submission.info.name || 'submission').replace(/[^\w\u0600-\u06FF-]+/g, '_');
  a.download = `athar-profile-${safeName}-${submission.id}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

function submissionSummary(submission: Submission) {
  const lines = [
    `الاسم: ${submission.info.name || '—'}`,
    `الهاتف: ${submission.info.phone || '—'}`,
    `التخصص: ${submission.info.major || '—'}`,
    `السنة: ${submission.info.year || '—'}`,
    `التخصص الأول: ${AL[submission.dir.p || ''] || '—'}`,
    `التخصص الثاني: ${AL[submission.dir.s || ''] || '—'}`,
    `التقنيات: ${getSkillTags(submission.sk).join(' | ') || '—'}`,
  ];
  return lines.join('\n');
}

interface QuestionnaireProps {
  onOpenAdmin: () => void;
}

export function Questionnaire({ onOpenAdmin }: QuestionnaireProps) {
  const [draft, setDraft] = useState<DraftProfile>(() =>
    storage.get<DraftProfile>('ta_draft', freshDraft())
  );
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitNote, setSubmitNote] = useState<string | null>(null);
  const [lastSubmission, setLastSubmission] = useState<Submission | null>(null);

  const saveDraft = (next: DraftProfile) => {
    setDraft(next);
    storage.set('ta_draft', next);
  };

  const updateInfo = (field: keyof DraftProfile['info'], value: string) => {
    saveDraft({ ...draft, info: { ...draft.info, [field]: value } });
  };

  const setInterest = (id: string, val: number) => {
    saveDraft({ ...draft, int: { ...draft.int, [id]: val } });
  };

  const toggleSkill = (id: string) => {
    const nextSk = { ...draft.sk };
    if (nextSk[id]) {
      delete nextSk[id];
    } else {
      nextSk[id] = { l: -1 };
    }
    saveDraft({ ...draft, sk: nextSk });
  };

  const updateSkill = (id: string, patch: Partial<DraftProfile['sk'][string]>) => {
    saveDraft({
      ...draft,
      sk: { ...draft.sk, [id]: { ...draft.sk[id], ...patch } },
    });
  };

  const toggleExpType = (val: string) => {
    const exists = draft.types.includes(val);
    let nextTypes = exists
      ? draft.types.filter((x) => x !== val)
      : [...draft.types, val];

    if (val === 'none' && nextTypes.includes('none')) {
      nextTypes = ['none'];
    } else {
      nextTypes = nextTypes.filter((x) => x !== 'none');
    }

    let nextExps = [...draft.exps];
    if (!nextTypes.length || nextTypes[0] === 'none') {
      nextExps = [];
    } else if (!nextExps.length) {
      nextExps = [{}];
    }

    saveDraft({ ...draft, types: nextTypes, exps: nextExps });
  };

  const updateExp = (idx: number, field: string, value: string) => {
    const nextExps = draft.exps.map((item, i) =>
      i === idx ? { ...item, [field]: value } : item
    );
    saveDraft({ ...draft, exps: nextExps });
  };

  const visibleKnowledgeGroups = KN.filter(
    (g) =>
      g.m === '*' ||
      g.m.some((m) => draft.int[m] !== undefined && draft.int[m] < 3) ||
      draft.more[g.id]
  );
  const hiddenKnowledgeGroups = KN.filter(
    (g) => !visibleKnowledgeGroups.includes(g)
  );

  const validateStep = (): boolean => {
    const errs: string[] = [];
    if (draft.step === 0) {
      if (!draft.info.name?.trim()) errs.push('الاسم الكامل مطلوب');
      if (!/^[0-9+\-\s()]{7,15}$/.test((draft.info.phone || '').trim()))
        errs.push('رقم الهاتف غير صحيح');
      if (!draft.info.major) errs.push('اختار التخصص الجامعي');
      if (!draft.info.year) errs.push('اختار السنة الدراسية');
    } else if (draft.step === 1) {
      if (INT.some((q) => draft.int[q.id] === undefined)) {
        errs.push('جاوب على كل الأسئلة (خيار "مش مهتم" مقبول)');
      }
    } else if (draft.step === 2) {
      if (Object.values(draft.sk).some((k) => k.l < 0)) {
        errs.push('حدد مستواك لكل تقنية اخترتها');
      }
    } else if (draft.step === 3) {
      if (!draft.types.length) errs.push('اختار خيار واحد على الأقل');
    } else if (draft.step === 4) {
      if (!draft.dir.p) errs.push('اختار اتجاهك الأول');
    } else if (draft.step === 5) {
      if (
        draft.com.c === undefined ||
        draft.com.h === undefined ||
        draft.com.m === undefined ||
        draft.com.l === undefined ||
        draft.com.o === undefined
      ) {
        errs.push('جاوب على كل الأسئلة');
      }
    }
    setErrors(errs);
    return errs.length === 0;
  };

  const navigate = (delta: number) => {
    if (delta > 0 && !validateStep()) return;
    setErrors([]);
    const nextStep = Math.max(0, Math.min(6, draft.step + delta));
    saveDraft({ ...draft, step: nextStep });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitNote(null);
    const current = getSubmissions();
    const cleanedSkills = Object.fromEntries(
      Object.entries(draft.sk).filter(([, k]) => k.l >= 0)
    );
    const submission: Submission = {
      id: `m${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      info: draft.info,
      int: draft.int,
      sk: cleanedSkills,
      types: draft.types,
      exps: draft.exps,
      dir: draft.dir,
      com: draft.com,
      admin: { status: 0, notes: [], assign: '' },
    };
    storage.set('athar_subs', [...current, submission]);
    try {
      const res = await submitToSheet(submission);
      downloadSubmission(submission);
      if (res.skipped) {
        setSubmitNote('تم حفظ الملف وتنزيل نسخة JSON. أرسل ملف JSON للمنسق ليتم إضافته للوحة الإدارة.');
      } else {
        setSubmitNote('تم إرسال الملف وحفظه في Google Sheet، وتم تنزيل نسخة JSON أيضاً.');
      }
    } catch {
      downloadSubmission(submission);
      setSubmitNote('تعذر الإرسال، لكن تم تنزيل نسخة JSON من الملف. أرسلها للمنسق.');
    } finally {
      setLastSubmission(submission);
      saveDraft(freshDraft());
      setSubmitting(false);
      setDone(true);
    }
  };

  const seenSkillIds = new Set<string>();

  return (
    <section
      id="questionnaire"
      dir="rtl"
      className="relative bg-black px-4 py-14 md:px-6 md:py-20"
    >
      <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.15]" />

      <div className="relative z-10 mx-auto max-w-4xl">
        {/* Section Heading */}
        <div className="mb-10 flex flex-col items-center text-center">
          <div className="mb-3 flex items-center gap-3">
            <span className="text-[10px] uppercase tracking-[0.2em] text-primary sm:text-xs">
              ATHAR · R&amp;D
            </span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#212121] px-3 py-1 text-xs text-primary/80 transition hover:border-primary/40 hover:text-[#E1E0CC]"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>لوحة الإدارة</span>
            </button>
          </div>

          <WordsPullUpMultiStyle
            className="text-2xl font-normal sm:text-3xl md:text-4xl"
            segments={[
              {
                text: 'الملف التقني',
                style: { color: '#E1E0CC' },
              },
              {
                text: 'للأعضاء.',
                className: 'font-serif italic text-primary',
              },
            ]}
          />
        </div>

        {/* Main Card (#101010) */}
        <div className="rounded-2xl border border-white/10 bg-[#101010] p-6 sm:p-8 md:rounded-[2rem] md:p-10">
          {done ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-10 text-center"
            >
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-black">
                <Check className="h-7 w-7" />
              </div>
              <h3 className="text-2xl font-normal" style={{ color: '#E1E0CC' }}>
                تم إرسال ملفك التقني بنجاح.
              </h3>
              <p className="mt-2 text-sm text-gray-400">
                شكراً لمشاركتنا خبراتك واهتماماتك.
              </p>
              {submitNote && <p className="mt-3 text-xs text-primary/80">{submitNote}</p>}
              <p className="mt-3 text-xs text-gray-500">مهم: تم تنزيل ملف (JSON) بملفك. أرسله للمنسق (واتساب/تيليجرام) ليضيفه عبر زر «استيراد JSON» في لوحة الإدارة.</p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                {lastSubmission && (
                  <button
                    type="button"
                    onClick={() => downloadSubmission(lastSubmission)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-[#E1E0CC] transition hover:border-primary"
                  >
                    تنزيل الملف مرة أخرى
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDone(false);
                    setSubmitNote(null);
                    setLastSubmission(null);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-black transition hover:opacity-90"
                >
                  ملف جديد
                </button>
              </div>
            </motion.div>
          ) : (
            <>
              {/* Progress Bar */}
              <div className="mb-6">
                <div className="mb-2 flex items-center justify-between text-xs text-gray-400">
                  <span>{STEPS[draft.step]}</span>
                  <span>
                    {draft.step + 1} / {STEPS.length}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#212121]">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${((draft.step + 1) / STEPS.length) * 100}%` }}
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={draft.step}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                >
                  {/* STEP 0: ONLY Name, Phone, Major, Study Year */}
                  {draft.step === 0 && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-2xl font-normal" style={{ color: '#E1E0CC' }}>
                          خلّينا نتعرف عليك
                        </h3>
                        <p className="mt-1 text-sm text-gray-400">
                          هدفنا نفهم خبراتك، الأشياء اللي اشتغلت عليها، والمهارات اللي حاب تطورها.
                        </p>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs text-primary/80">
                          الاسم الكامل
                        </label>
                        <input
                          type="text"
                          value={draft.info.name || ''}
                          onChange={(e) => updateInfo('name', e.target.value)}
                          placeholder="أدخل اسمك الكامل"
                          className="w-full rounded-xl border border-white/10 bg-[#212121] px-4 py-3 text-sm text-[#E1E0CC] placeholder-gray-500 focus:border-primary focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs text-primary/80">
                          رقم الهاتف
                        </label>
                        <input
                          type="tel"
                          dir="ltr"
                          value={draft.info.phone || ''}
                          onChange={(e) => updateInfo('phone', e.target.value)}
                          placeholder="07XXXXXXXX"
                          className="w-full rounded-xl border border-white/10 bg-[#212121] px-4 py-3 text-right text-sm text-[#E1E0CC] placeholder-gray-500 focus:border-primary focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs text-primary/80">
                            التخصص الجامعي
                          </label>
                          <select
                            value={draft.info.major || ''}
                            onChange={(e) => updateInfo('major', e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-[#212121] px-4 py-3 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                          >
                            <option value="">اختار التخصص</option>
                            {MAJORS.map((m) => (
                              <option key={m} value={m}>
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs text-primary/80">
                            السنة الدراسية
                          </label>
                          <select
                            value={draft.info.year || ''}
                            onChange={(e) => updateInfo('year', e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-[#212121] px-4 py-3 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                          >
                            <option value="">اختار السنة</option>
                            {YEARS.map((y) => (
                              <option key={y} value={y}>
                                {y}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 1: Horizontal Circles for Interests */}
                  {draft.step === 1 && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-normal sm:text-2xl" style={{ color: '#E1E0CC' }}>
                          خلّينا نحكي عن الأشياء اللي بتشدّك هندسياً.
                        </h3>
                        <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                          اختار الدائرة المناسبة لكل مجال (المجالات ممكن تتداخل مع بعض).
                        </p>
                      </div>

                      <div className="space-y-4">
                        {INT.map((q) => {
                          const selected = draft.int[q.id];
                          return (
                            <div
                              key={q.id}
                              className="rounded-2xl border border-white/10 bg-[#212121] p-4 sm:p-5"
                            >
                              <p
                                className="mb-4 text-sm font-medium sm:text-base"
                                style={{ color: '#E1E0CC' }}
                              >
                                {q.q}
                              </p>

                              {/* Horizontal 4-Circle Scale */}
                              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                                {q.o.map((label, idx) => {
                                  const isSelected = selected === idx;
                                  return (
                                    <button
                                      key={label}
                                      type="button"
                                      onClick={() => setInterest(q.id, idx)}
                                      className="group flex flex-col items-center gap-2 rounded-xl p-1.5 text-center transition hover:bg-white/[0.03]"
                                    >
                                      <span
                                        className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-200 sm:h-11 sm:w-11 ${
                                          isSelected
                                            ? 'border-primary bg-primary text-black shadow-[0_0_0_4px_rgba(222,219,200,0.18)]'
                                            : 'border-white/20 bg-[#101010] text-transparent group-hover:border-primary/60'
                                        }`}
                                      >
                                        <span
                                          className={`h-3 w-3 rounded-full transition-transform ${
                                            isSelected ? 'scale-100 bg-black' : 'scale-0'
                                          }`}
                                        />
                                      </span>
                                      <span
                                        className={`text-[11px] leading-snug sm:text-xs ${
                                          isSelected
                                            ? 'font-semibold text-[#E1E0CC]'
                                            : 'text-gray-400'
                                        }`}
                                      >
                                        {label}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>

                              {(selected === 1 || selected === 2) && (
                                <div className="mt-4 flex items-start gap-2 rounded-xl border-r-2 border-primary bg-[#101010] p-3 text-xs leading-relaxed text-primary/90">
                                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                                  <span>{q.e}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* STEP 2: Skills & Proficiency */}
                  {draft.step === 2 && (
                    <div className="space-y-5">
                      <div>
                        <h3 className="text-xl font-normal sm:text-2xl" style={{ color: '#E1E0CC' }}>
                          خلّينا نكتشف شو الأشياء اللي عندك معرفة فيها.
                        </h3>
                        <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                          اختار اللي تعاملت معه، وبعدها حدد مستواك. الأسئلة ظهرت حسب اهتماماتك.
                        </p>
                      </div>

                      {visibleKnowledgeGroups.map((group) => {
                        const items = group.i.filter(([id]) => {
                          if (seenSkillIds.has(id)) return false;
                          seenSkillIds.add(id);
                          return true;
                        });
                        return (
                          <div key={group.id} className="space-y-2.5">
                            <h4 className="text-sm font-medium text-primary">{group.t}</h4>
                            <div className="flex flex-wrap gap-2">
                              {items.map(([id, label]) => {
                                const active = Boolean(draft.sk[id]);
                                return (
                                  <button
                                    key={id}
                                    type="button"
                                    onClick={() => toggleSkill(id)}
                                    className={`rounded-full border px-4 py-1.5 text-xs transition sm:text-sm ${
                                      active
                                        ? 'border-primary bg-primary font-medium text-black'
                                        : 'border-white/10 bg-[#212121] text-gray-300 hover:border-primary/50'
                                    }`}
                                  >
                                    {label}
                                  </button>
                                );
                              })}
                              <button
                                type="button"
                                onClick={() => toggleSkill(`other_${group.id}`)}
                                className={`rounded-full border px-4 py-1.5 text-xs transition sm:text-sm ${
                                  draft.sk[`other_${group.id}`]
                                    ? 'border-primary bg-primary font-medium text-black'
                                    : 'border-white/10 bg-[#212121] text-gray-300 hover:border-primary/50'
                                }`}
                              >
                                تقنية أخرى
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {Object.keys(draft.sk).length > 0 && (
                        <div className="space-y-3 pt-2">
                          {Object.entries(draft.sk).map(([id, entry]) => {
                            const isOther = id.startsWith('other_');
                            return (
                              <div
                                key={id}
                                className="space-y-2.5 rounded-2xl border border-white/10 bg-[#212121] p-4"
                              >
                                <div className="text-sm font-medium" style={{ color: '#E1E0CC' }}>
                                  {isOther ? 'تقنية أخرى' : LAB[id]}
                                </div>
                                {isOther && (
                                  <input
                                    type="text"
                                    value={entry.n || ''}
                                    onChange={(e) => updateSkill(id, { n: e.target.value })}
                                    placeholder="اسم التقنية"
                                    className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                                  />
                                )}
                                <div>
                                  <label className="mb-1 block text-xs text-gray-400">
                                    كيف تعاملت مع هاي التقنية؟
                                  </label>
                                  <select
                                    value={entry.l}
                                    onChange={(e) =>
                                      updateSkill(id, { l: Number(e.target.value) })
                                    }
                                    className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                                  >
                                    <option value={-1}>اختار</option>
                                    {LV.map((lvlLabel, idx) => (
                                      <option key={lvlLabel} value={idx}>
                                        {lvlLabel}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                {entry.l >= 3 && (
                                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                    <input
                                      type="text"
                                      value={entry.w || ''}
                                      onChange={(e) => updateSkill(id, { w: e.target.value })}
                                      placeholder="وين استخدمتها؟"
                                      className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                                    />
                                    <input
                                      type="text"
                                      value={entry.d || ''}
                                      onChange={(e) => updateSkill(id, { d: e.target.value })}
                                      placeholder="شو عملت فيها تحديداً؟"
                                      className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                                    />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {hiddenKnowledgeGroups.length > 0 && (
                        <div className="pt-2">
                          <p className="mb-2 text-xs text-gray-400">
                            نسيت شي؟ ضيف مجالات ثانية عندك فيها معرفة:
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {hiddenKnowledgeGroups.map((g) => (
                              <button
                                key={g.id}
                                type="button"
                                onClick={() =>
                                  saveDraft({
                                    ...draft,
                                    more: { ...draft.more, [g.id]: true },
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-full border border-dashed border-white/20 px-3 py-1 text-xs text-primary hover:border-primary"
                              >
                                <Plus className="h-3.5 w-3.5" />
                                {g.t}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* STEP 3: Practical Experience */}
                  {draft.step === 3 && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-normal sm:text-2xl" style={{ color: '#E1E0CC' }}>
                          شو اشتغلت بإيدك؟
                        </h3>
                        <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                          هل سبق وشاركت في أي مشروع أو مسابقة أو تجربة تقنية؟
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {ET.map(([id, label]) => {
                          const active = draft.types.includes(id);
                          return (
                            <button
                              key={id}
                              type="button"
                              onClick={() => toggleExpType(id)}
                              className={`rounded-full border px-4 py-1.5 text-xs transition sm:text-sm ${
                                active
                                  ? 'border-primary bg-primary font-medium text-black'
                                  : 'border-white/10 bg-[#212121] text-gray-300 hover:border-primary/50'
                              }`}
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>

                      {draft.exps.map((exp, idx) => {
                        const hasComp = draft.types.some((t) => t === 'comp' || t === 'rob');
                        return (
                          <div
                            key={idx}
                            className="space-y-3 rounded-2xl border border-white/10 bg-[#212121] p-4"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-primary">
                                تجربة {idx + 1}
                              </span>
                              {draft.exps.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    saveDraft({
                                      ...draft,
                                      exps: draft.exps.filter((_, i) => i !== idx),
                                    })
                                  }
                                  className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-rose-400"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  حذف
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <input
                                type="text"
                                value={exp.n || ''}
                                onChange={(e) => updateExp(idx, 'n', e.target.value)}
                                placeholder="اسم المشروع أو المسابقة"
                                className="rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                              />
                              <input
                                type="text"
                                value={exp.y || ''}
                                onChange={(e) => updateExp(idx, 'y', e.target.value)}
                                placeholder="السنة"
                                className="rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                              />
                            </div>

                            <select
                              value={exp.a || ''}
                              onChange={(e) => updateExp(idx, 'a', e.target.value)}
                              className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                            >
                              <option value="">المجال التقني</option>
                              {AREAS.map(([k, l]) => (
                                <option key={k} value={k}>
                                  {l}
                                </option>
                              ))}
                            </select>

                            <input
                              type="text"
                              value={exp.r || ''}
                              onChange={(e) => updateExp(idx, 'r', e.target.value)}
                              placeholder="شو كان دورك في المشروع؟"
                              className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                            />
                            <input
                              type="text"
                              value={exp.t || ''}
                              onChange={(e) => updateExp(idx, 't', e.target.value)}
                              placeholder="التقنيات المستخدمة"
                              className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                            />
                            <input
                              type="text"
                              value={exp.d || ''}
                              onChange={(e) => updateExp(idx, 'd', e.target.value)}
                              placeholder="شو الأشياء اللي نفذتها بنفسك؟"
                              className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                            />
                            <input
                              type="text"
                              value={exp.res || ''}
                              onChange={(e) => updateExp(idx, 'res', e.target.value)}
                              placeholder="هل كان في إنجاز أو نتيجة وصلتولها؟"
                              className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                            />
                            {hasComp && (
                              <input
                                type="text"
                                value={exp.aw || ''}
                                onChange={(e) => updateExp(idx, 'aw', e.target.value)}
                                placeholder="المسابقة: دور الفريق / الجائزة أو الترتيب"
                                className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                              />
                            )}
                            <p className="text-xs text-gray-500">
                              اكتب مساهمتك الشخصية، مش إنجاز الفريق كامل.
                            </p>
                          </div>
                        );
                      })}

                      {draft.exps.length > 0 && draft.exps.length < 3 && (
                        <button
                          type="button"
                          onClick={() =>
                            saveDraft({ ...draft, exps: [...draft.exps, {}] })
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs text-primary hover:border-primary"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          تجربة ثانية
                        </button>
                      )}
                    </div>
                  )}

                  {/* STEP 4: Specialization Direction */}
                  {draft.step === 4 && (
                    <div className="space-y-5">
                      <h3 className="text-xl font-normal sm:text-2xl" style={{ color: '#E1E0CC' }}>
                        بعد ما تعرفت على طبيعة الأعمال والتقنيات المختلفة، وين بتحب تتعمق أكثر؟
                      </h3>

                      <div className="space-y-2">
                        <p className="text-xs text-primary">الاختيار الأول</p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {AREAS.map(([k, label]) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() =>
                                saveDraft({ ...draft, dir: { ...draft.dir, p: k } })
                              }
                              className={`rounded-xl border px-4 py-3 text-right text-sm transition ${
                                draft.dir.p === k
                                  ? 'border-primary bg-primary font-medium text-black'
                                  : 'border-white/10 bg-[#212121] text-gray-300 hover:border-primary/50'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs text-primary">الاختيار الثاني (اختياري)</p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          {AREAS.filter(([k]) => k !== draft.dir.p).map(([k, label]) => (
                            <button
                              key={k}
                              type="button"
                              onClick={() =>
                                saveDraft({ ...draft, dir: { ...draft.dir, s: k } })
                              }
                              className={`rounded-xl border px-4 py-3 text-right text-sm transition ${
                                draft.dir.s === k
                                  ? 'border-primary bg-primary font-medium text-black'
                                  : 'border-white/10 bg-[#212121] text-gray-300 hover:border-primary/50'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <p className="mb-1.5 text-xs text-primary">
                          ليش اخترت هذا الاتجاه؟ (اختياري)
                        </p>
                        <textarea
                          rows={2}
                          maxLength={200}
                          value={draft.dir.why || ''}
                          onChange={(e) =>
                            saveDraft({ ...draft, dir: { ...draft.dir, why: e.target.value } })
                          }
                          className="w-full rounded-xl border border-white/10 bg-[#212121] px-4 py-3 text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                        />
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs text-primary">
                          هل اختيارك مبني على خبرة سابقة، ولا لأنه مجال حاب تتعلمه؟
                        </p>
                        <div className="space-y-2">
                          {BASIS.map((label, idx) => (
                            <button
                              key={label}
                              type="button"
                              onClick={() =>
                                saveDraft({ ...draft, dir: { ...draft.dir, b: idx } })
                              }
                              className={`block w-full rounded-xl border px-4 py-3 text-right text-sm transition ${
                                draft.dir.b === idx
                                  ? 'border-primary bg-primary font-medium text-black'
                                  : 'border-white/10 bg-[#212121] text-gray-300 hover:border-primary/50'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* STEP 5: Commitment */}
                  {draft.step === 5 && (
                    <div className="space-y-5">
                      <div>
                        <h3 className="text-xl font-normal sm:text-2xl" style={{ color: '#E1E0CC' }}>
                          المشاريع والالتزام
                        </h3>
                        <p className="mt-1 text-xs text-gray-400">
                          ما في إجابة غلط. بنسجلها بس عشان نرتب الأمور.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs text-primary">
                          هل عندك استعداد تلتزم بمشروع طويل المدى؟
                        </p>
                        {COMM.map((label, idx) => (
                          <button
                            key={label}
                            type="button"
                            onClick={() =>
                              saveDraft({ ...draft, com: { ...draft.com, c: idx } })
                            }
                            className={`block w-full rounded-xl border px-4 py-3 text-right text-sm transition ${
                              draft.com.c === idx
                                ? 'border-primary bg-primary font-medium text-black'
                                : 'border-white/10 bg-[#212121] text-gray-300 hover:border-primary/50'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      <div className="space-y-2">
                        <p className="text-xs text-primary">
                          كم ساعة بالأسبوع فيك تساهم فعلياً؟
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {HRS.map((label, idx) => (
                            <button
                              key={label}
                              type="button"
                              onClick={() =>
                                saveDraft({ ...draft, com: { ...draft.com, h: idx } })
                              }
                              className={`rounded-full border px-4 py-2 text-xs transition sm:text-sm ${
                                draft.com.h === idx
                                  ? 'border-primary bg-primary font-medium text-black'
                                  : 'border-white/10 bg-[#212121] text-gray-300 hover:border-primary/50'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {(
                        [
                          ['m', 'هل أنت مهتم بالمسابقات؟'],
                          ['l', 'هل عندك استعداد تتعلم تقنيات مكمّلة؟'],
                          ['o', 'هل مرتاح تلتزم باتجاه تقني رئيسي واحد؟'],
                        ] as const
                      ).map(([field, question]) => (
                        <div key={field} className="space-y-2">
                          <p className="text-xs text-primary">{question}</p>
                          <div className="flex flex-wrap gap-2">
                            {YN.map((label, idx) => (
                              <button
                                key={label}
                                type="button"
                                onClick={() =>
                                  saveDraft({
                                    ...draft,
                                    com: { ...draft.com, [field]: idx },
                                  })
                                }
                                className={`rounded-full border px-5 py-2 text-xs transition sm:text-sm ${
                                  draft.com[field] === idx
                                    ? 'border-primary bg-primary font-medium text-black'
                                    : 'border-white/10 bg-[#212121] text-gray-300 hover:border-primary/50'
                                }`}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* STEP 6: Review */}
                  {draft.step === 6 && (
                    <div className="space-y-4">
                      <div>
                        <h3 className="text-xl font-normal sm:text-2xl" style={{ color: '#E1E0CC' }}>
                          مراجعة أخيرة
                        </h3>
                        <p className="mt-1 text-xs text-gray-400">
                          راجع إجاباتك، وتقدر ترجع تعدّل أي قسم.
                        </p>
                      </div>

                      {[
                        {
                          title: 'المعلومات',
                          step: 0,
                          content: `${draft.info.name || '—'} · ${draft.info.phone || '—'} · ${
                            draft.info.major || '—'
                          } · ${draft.info.year || '—'}`,
                        },
                        {
                          title: 'الاهتمامات',
                          step: 1,
                          content:
                            INT.filter((q) => draft.int[q.id] < 2)
                              .map((q) => q.q.replace('هل عندك اهتمام ب', '').replace('؟', ''))
                              .join(' · ') || '—',
                        },
                        {
                          title: 'المعرفة',
                          step: 2,
                          content: getSkillTags(draft.sk).join(' · ') || '—',
                        },
                        {
                          title: 'الخبرة العملية',
                          step: 3,
                          content: draft.exps.length
                            ? draft.exps
                                .map((x) => `${x.n || '—'} (${x.r || '—'})`)
                                .join(' · ')
                            : 'لا يوجد',
                        },
                        {
                          title: 'التخصص',
                          step: 4,
                          content: `${AL[draft.dir.p || ''] || '—'} / ${
                            AL[draft.dir.s || ''] || '—'
                          }`,
                        },
                        {
                          title: 'الالتزام',
                          step: 5,
                          content: `${COMM[draft.com.c ?? -1] || '—'} · ${
                            HRS[draft.com.h ?? -1] || '—'
                          }`,
                        },
                      ].map((row) => (
                        <div
                          key={row.title}
                          className="rounded-2xl border border-white/10 bg-[#212121] p-4"
                        >
                          <div className="mb-1 flex items-center justify-between">
                            <span className="text-sm font-medium text-primary">
                              {row.title}
                            </span>
                            <button
                              type="button"
                              onClick={() => saveDraft({ ...draft, step: row.step })}
                              className="text-xs text-gray-400 underline hover:text-[#E1E0CC]"
                            >
                              تعديل
                            </button>
                          </div>
                          <p className="text-xs leading-relaxed text-[#E1E0CC] sm:text-sm">
                            {row.content}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {/* Validation Errors */}
              {errors.length > 0 && (
                <div className="mt-4 space-y-1 rounded-xl border border-rose-500/30 bg-rose-950/20 p-3 text-xs text-rose-300">
                  {errors.map((e) => (
                    <div key={e}>• {e}</div>
                  ))}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="mt-8 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className={`inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-[#E1E0CC] transition hover:border-primary ${
                    draft.step === 0 ? 'pointer-events-none opacity-0' : ''
                  }`}
                >
                  <ArrowRight className="h-4 w-4" />
                  <span>رجوع</span>
                </button>

                {draft.step === 6 ? (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="group inline-flex items-center gap-2 rounded-full bg-primary py-1.5 pl-2 pr-5 text-sm font-medium text-black transition-all duration-300 hover:gap-3 disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                  >
                    <span>{submitting ? 'جارٍ الإرسال...' : 'إرسال الملف التقني'}</span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-[#E1E0CC] transition-transform duration-300 group-hover:scale-110">
                      <Check className="h-4 w-4" />
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigate(1)}
                    className="group inline-flex items-center gap-2 rounded-full bg-primary py-1.5 pl-2 pr-5 text-sm font-medium text-black transition-all duration-300 hover:gap-3 sm:text-base"
                  >
                    <span>{draft.step === 0 ? 'ابدأ' : 'التالي'}</span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-[#E1E0CC] transition-transform duration-300 group-hover:scale-110">
                      <ArrowLeft className="h-4 w-4" />
                    </span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
