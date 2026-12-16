import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Info, Lock, Sparkles, X } from 'lucide-react';
import {
  DEFAULT_PROJECTS,
  DEFAULT_REQUIREMENTS,
  storage,
  type Project,
  type ProjectSubmission,
  type Requirement,
} from '../data/profileData';
import { submitProjectSignup } from '../lib/catalog';
import { WordsPullUpMultiStyle } from './WordsPullUpMultiStyle';

interface ProjectsFormProps {
  onOpenAdmin: () => void;
  projects?: Project[];
  requirements?: Requirement[];
}

interface ProjectDraft {
  name: string;
  phone: string;
  projectId: string;
  requirementIds: string[];
  suggestionName: string;
  suggestionDescription: string;
}

const freshProjectDraft = (): ProjectDraft => ({
  name: '',
  phone: '',
  projectId: '',
  requirementIds: [],
  suggestionName: '',
  suggestionDescription: '',
});

export function ProjectsForm({
  onOpenAdmin,
  projects = DEFAULT_PROJECTS,
  requirements = DEFAULT_REQUIREMENTS,
}: ProjectsFormProps) {
  const [draft, setDraft] = useState<ProjectDraft>(() =>
    storage.get<ProjectDraft>('ta_project_draft', freshProjectDraft())
  );
  const [details, setDetails] = useState<Project | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const saveDraft = (next: ProjectDraft) => {
    setDraft(next);
    storage.set('ta_project_draft', next);
  };

  const update = (patch: Partial<ProjectDraft>) => saveDraft({ ...draft, ...patch });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDetails(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const selectedProject = projects.find((item) => item.id === draft.projectId);
  const projectRequirements = selectedProject
    ? selectedProject.requirementIds.map(
        (id) => requirements.find((item) => item.id === id)?.label || id
      )
    : [];

  const toggleRequirement = (label: string) => {
    const exists = draft.requirementIds.includes(label);
    update({
      requirementIds: exists
        ? draft.requirementIds.filter((item) => item !== label)
        : [...draft.requirementIds, label],
    });
  };

  const validate = (): boolean => {
    const errs: string[] = [];
    if (!draft.name.trim()) errs.push('الاسم الكامل مطلوب');
    if (!/^[0-9+\-\s()]{7,15}$/.test(draft.phone.trim())) errs.push('رقم الهاتف غير صحيح');
    if (!draft.projectId) errs.push('اختار المشروع اللي تحب تشتغل عليه');
    if (draft.suggestionName.trim() && !draft.suggestionDescription.trim())
      errs.push('اكتب وصف كامل لاقتراحك');
    if (!draft.suggestionName.trim() && draft.suggestionDescription.trim())
      errs.push('اكتب اسم المشروع اللي اقترحته');
    setErrors(errs);
    return errs.length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    setSubmitError(null);
    const payload: Omit<ProjectSubmission, 'id' | 'createdAt'> = {
      name: draft.name.trim(),
      phone: draft.phone.trim(),
      projectId: selectedProject?.id || draft.projectId,
      projectName: selectedProject?.name || '',
      requirementIds: draft.requirementIds,
      requirementLabels: projectRequirements.filter((label) => draft.requirementIds.includes(label)),
      suggestionName: draft.suggestionName.trim(),
      suggestionDescription: draft.suggestionDescription.trim(),
    };
    try {
      await submitProjectSignup(payload);
      saveDraft(freshProjectDraft());
      setDone(true);
    } catch (err) {
      console.error(err);
      setSubmitError('تعذر إرسال التسجيل. تحقق من الاتصال وحاول مرة أخرى.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="projects" dir="rtl" className="relative bg-black px-4 py-14 md:px-6 md:py-20">
      <div className="bg-noise pointer-events-none absolute inset-0 opacity-[0.15]" />

      <div className="relative z-10 mx-auto max-w-4xl">
        <div className="mb-4 flex justify-end">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#101010] px-3.5 py-1.5 text-xs text-gray-300 transition hover:border-primary hover:text-primary"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>لوحة الإدارة</span>
          </button>
        </div>

        <div className="mb-10 flex flex-col items-center text-center">
          <div className="mb-3">
            <span className="text-[10px] uppercase tracking-[0.2em] text-primary sm:text-xs">
              ATHAR · R&amp;D
            </span>
          </div>
          <WordsPullUpMultiStyle
            className="text-2xl font-normal sm:text-3xl md:text-4xl"
            segments={[
              { text: 'سجّل في ', style: { color: '#E1E0CC' } },
              { text: 'المشاريع.', className: 'font-serif italic text-primary' },
            ]}
          />
        </div>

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
              <h3 className="text-2xl font-normal text-[#E1E0CC]">تم تسجيلك بنجاح.</h3>
              <p className="mt-2 text-sm text-gray-400">شكراً، بنراجع اختيارك ونتواصل معاك قريباً.</p>
              <button
                type="button"
                onClick={() => setDone(false)}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-black transition hover:opacity-90"
              >
                تسجيل جديد
              </button>
            </motion.div>
          ) : (
            <div className="space-y-8">
              <div className="space-y-4">
                <div>
                  <h3 className="text-2xl font-normal text-[#E1E0CC]">خلّينا نتعرف عليك</h3>
                  <p className="mt-1 text-sm text-gray-400">
                    اكتب اسمك ورقمك، وبعدين اختار المشروع اللي بتحب تشتغل فيه.
                  </p>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-primary/80">الاسم الكامل</label>
                  <input
                    type="text"
                    value={draft.name}
                    onChange={(e) => update({ name: e.target.value })}
                    placeholder="أدخل اسمك الكامل"
                    className="w-full rounded-xl border border-white/10 bg-[#212121] px-4 py-3 text-sm text-[#E1E0CC] placeholder-gray-500 focus:border-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-primary/80">رقم الهاتف</label>
                  <input
                    type="tel"
                    dir="ltr"
                    value={draft.phone}
                    onChange={(e) => update({ phone: e.target.value })}
                    placeholder="07XXXXXXXX"
                    className="w-full rounded-xl border border-white/10 bg-[#212121] px-4 py-3 text-right text-sm text-[#E1E0CC] placeholder-gray-500 focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="text-xl font-normal text-[#E1E0CC]">اختار المشروع</h3>
                  <p className="mt-1 text-xs text-gray-400 sm:text-sm">
                    اضغط على المشروع عشان تختاره، أو اضغط على «التفاصيل» عشان تعرف شو فيه بالضبط.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {projects
                    .filter((project) => project.active)
                    .map((project) => {
                      const active = draft.projectId === project.id;
                      return (
                        <div
                          key={project.id}
                          className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 transition ${
                            active
                              ? 'border-primary bg-primary/10'
                              : 'border-white/10 bg-[#212121] hover:border-primary/50'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() =>
                              update({ projectId: project.id, requirementIds: [] })
                            }
                            className={`flex-1 text-right text-sm ${
                              active ? 'font-medium text-primary' : 'text-gray-300'
                            }`}
                          >
                            {project.name}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDetails(project)}
                            aria-label={`تفاصيل ${project.name}`}
                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-gray-400 transition hover:border-primary hover:text-primary"
                          >
                            <Info className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}
                </div>
              </div>

              {selectedProject && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3 rounded-2xl border border-white/10 bg-[#212121] p-4 sm:p-5"
                >
                  <div>
                    <h3 className="text-sm font-medium text-primary">
                      شو المتطلبات اللي عندك في {selectedProject.name}؟
                    </h3>
                    <p className="mt-1 text-xs text-gray-400">
                      اضغط على كل متطلب عندك. المتطلب اللي فيه + بيُحسب كمتطلب واحد.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {projectRequirements.map((label) => {
                      const active = draft.requirementIds.includes(label);
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => toggleRequirement(label)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition sm:text-sm ${
                            active
                              ? 'border-primary bg-primary font-medium text-black'
                              : 'border-white/10 bg-[#101010] text-gray-300 hover:border-primary/50'
                          }`}
                        >
                          {active && <Check className="h-3.5 w-3.5" />}
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              <div className="space-y-3 rounded-2xl border border-dashed border-white/15 bg-[#212121]/40 p-4 sm:p-5">
                <div className="flex items-start gap-2">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <div>
                    <h3 className="text-sm font-medium text-primary">عندك فكرة لمشروع؟ (اختياري)</h3>
                    <p className="mt-1 text-xs text-gray-400">
                      اكتب اسم المشروع ووصف كامل بـ وصف يوضح الفكرة واللي بيقدر يعمله.
                    </p>
                  </div>
                </div>
                <input
                  type="text"
                  value={draft.suggestionName}
                  onChange={(e) => update({ suggestionName: e.target.value })}
                  placeholder="اسم المشروع المقترح"
                  className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2.5 text-sm text-[#E1E0CC] placeholder-gray-500 focus:border-primary focus:outline-none"
                />
                <textarea
                  rows={4}
                  value={draft.suggestionDescription}
                  onChange={(e) => update({ suggestionDescription: e.target.value })}
                  placeholder="الوصف الكامل للمشروع..."
                  className="w-full rounded-xl border border-white/10 bg-[#101010] px-3 py-2.5 text-sm leading-relaxed text-[#E1E0CC] placeholder-gray-500 focus:border-primary focus:outline-none"
                />
              </div>

              {errors.length > 0 && (
                <div className="space-y-1 rounded-xl border border-rose-500/30 bg-rose-950/20 p-3 text-xs text-rose-300">
                  {errors.map((error) => (
                    <div key={error}>• {error}</div>
                  ))}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleSubmit()}
                  disabled={submitting}
                  className="group inline-flex items-center gap-2 rounded-full bg-primary py-1.5 pl-2 pr-5 text-sm font-medium text-black transition-all duration-300 hover:gap-3 disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                >
                  <span>{submitting ? 'جارٍ الإرسال...' : 'إرسال التسجيل'}</span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-[#E1E0CC] transition-transform duration-300 group-hover:scale-110">
                    <Check className="h-4 w-4" />
                  </span>
                </button>
              </div>
              {submitError && <p className="text-center text-xs text-red-400">{submitError}</p>}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {details && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDetails(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`تفاصيل ${details.name}`}
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-white/15 bg-[#101010] p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-xl font-normal text-primary">{details.name}</h3>
                <button
                  type="button"
                  onClick={() => setDetails(null)}
                  aria-label="إغلاق"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-gray-400 transition hover:border-primary hover:text-primary"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-4 text-sm leading-loose text-[#E1E0CC]">{details.description}</p>
              <div className="mt-5 border-t border-white/10 pt-4">
                <p className="mb-2 text-xs text-primary">المتطلبات:</p>
                <div className="flex flex-wrap gap-1.5">
                  {details.requirementIds.map((id) => {
                    const label = requirements.find((item) => item.id === id)?.label || id;
                    return (
                      <span
                        key={id}
                        className="rounded-full border border-white/10 bg-[#212121] px-3 py-1 text-xs text-gray-300"
                      >
                        {label}
                      </span>
                    );
                  })}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  update({ projectId: details.id, requirementIds: [] });
                  setDetails(null);
                }}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-medium text-black"
              >
                <span>اختار هذا المشروع</span>
                <ArrowLeft className="h-4 w-4" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
