import { useEffect, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { ArrowRight, Download, Lock, LogOut, RefreshCw, RotateCcw, Upload } from 'lucide-react';
import {
  BASIS,
  COMM,
  GL,
  HRS,
  INT,
  LAB,
  MAJORS,
  STS,
  Submission,
  YEARS,
  YN,
  classificationLabel,
  defaultCatalog,
  getMemberLevel,
  getSkillTags,
  type Classification,
  type FormMode,
  type Project,
  type ProjectSubmission,
  type Requirement,
} from '../data/profileData';
import { fetchCatalog, fetchProjectSignups } from '../lib/catalog';
import { deleteSubmission, listSubmissions, saveSubmission } from '../lib/submissions';
import { supabase, supabaseReady } from '../lib/supabase';
import { ClassificationEditor } from './admin/ClassificationEditor';
import { ConfirmButton } from './admin/ConfirmButton';
import { FormModeToggle } from './admin/FormModeToggle';
import { ProjectsManager } from './admin/ProjectsManager';

interface AdminProps {
  onBack: () => void;
  mode: FormMode;
  onModeChange: (mode: FormMode) => void;
}

export function Admin({ onBack, mode, onModeChange }: AdminProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setChecking(false);
      return;
    }

    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const signIn = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase) return;
    setAuthLoading(true);
    setAuthError(null);
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) setAuthError('بيانات الدخول غير صحيحة.');
    setAuthLoading(false);
  };

  const signOut = () => {
    void supabase?.auth.signOut();
  };

  if (!supabaseReady) {
    return (
      <section dir="rtl" className="flex min-h-screen items-center justify-center bg-black px-4 text-[#E1E0CC]">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#101010] p-6 text-center">
          <Lock className="mx-auto mb-3 h-6 w-6 text-primary" />
          <h1 className="text-xl">Supabase غير مضبوط</h1>
          <p className="mt-2 text-sm text-gray-400">
            أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY ثم أعد النشر.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs text-primary"
          >
            <ArrowRight className="h-4 w-4" />
            العودة
          </button>
        </div>
      </section>
    );
  }

  if (checking) {
    return (
      <section dir="rtl" className="flex min-h-screen items-center justify-center bg-black text-sm text-gray-400">
        جارٍ التحقق...
      </section>
    );
  }

  if (!session) {
    return (
      <section dir="rtl" className="relative flex min-h-screen items-center justify-center bg-black px-4 py-12 text-[#E1E0CC]">
        <div className="bg-noise pointer-events-none fixed inset-0 opacity-[0.12]" />
        <div className="relative z-10 w-full max-w-md">
          <button
            type="button"
            onClick={onBack}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101010] px-4 py-2 text-xs text-primary"
          >
            <ArrowRight className="h-4 w-4" />
            العودة للاستبيان
          </button>

          <form onSubmit={signIn} className="rounded-2xl border border-white/10 bg-[#101010] p-6 sm:p-8">
            <h1 className="text-2xl font-normal">لوحة الإدارة</h1>
            <p className="mt-2 text-sm text-gray-400">سجّل الدخول لعرض الاستجابات.</p>

            <div className="mt-6 space-y-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="البريد الإلكتروني"
                autoComplete="username"
                required
                dir="ltr"
                className="w-full rounded-xl border border-white/10 bg-[#212121] px-4 py-3 text-left text-sm text-[#E1E0CC] outline-none focus:border-primary"
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="كلمة المرور"
                autoComplete="current-password"
                required
                dir="ltr"
                className="w-full rounded-xl border border-white/10 bg-[#212121] px-4 py-3 text-left text-sm text-[#E1E0CC] outline-none focus:border-primary"
              />
            </div>

            {authError && <p className="mt-3 text-xs text-red-400">{authError}</p>}

            <button
              type="submit"
              disabled={authLoading}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-black disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {authLoading ? 'جارٍ الدخول...' : 'دخول'}
            </button>

            <p className="mt-4 text-center text-[11px] leading-relaxed text-gray-500">
              يتم إنشاء حساب الإدارة من Supabase → Authentication → Users.
            </p>
          </form>
        </div>
      </section>
    );
  }

  return (
    <AdminPanel
      onBack={onBack}
      onSignOut={signOut}
      email={session.user.email || ''}
      mode={mode}
      onModeChange={onModeChange}
    />
  );
}

function AdminPanel({
  onBack,
  onSignOut,
  email,
  mode,
  onModeChange,
}: AdminProps & { onSignOut: () => void; email: string }) {
  const [subs, setSubs] = useState<Submission[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [importNote, setImportNote] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [remoteStatus, setRemoteStatus] = useState<string | null>(null);
  const [tab, setTab] = useState<'classification' | 'projects'>('classification');
  const [classificationView, setClassificationView] = useState<'members' | 'categories'>('members');
  const [catalog, setCatalog] = useState(defaultCatalog);
  const [signups, setSignups] = useState<ProjectSubmission[]>([]);
  const [filters, setFilters] = useState({
    q: '',
    mj: '',
    it: '',
    tc: '',
    lv: '',
    cp: '',
    sp: '',
    hr: '',
    st: '',
  });

  const isComp = (d: Submission) => d.types.some((t) => t === 'comp' || t === 'rob');

  const filtered = subs.filter(
    (d) =>
      (!filters.q || (d.info.name || '').includes(filters.q)) &&
      (!filters.mj || d.info.major === filters.mj) &&
      (!filters.it || d.int[filters.it] < 2) &&
      (!filters.tc || Boolean(d.sk[filters.tc])) &&
      (!filters.lv || getMemberLevel(d) === filters.lv) &&
      (!filters.cp || (filters.cp === '1') === isComp(d)) &&
      (!filters.sp || d.dir.p === filters.sp) &&
      (!filters.hr || String(d.com.h) === filters.hr) &&
      (!filters.st || String(d.admin.status) === filters.st)
  );

  const loadRemote = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const remote = await listSubmissions();
      setSubs(remote);
      setRemoteStatus(`تم التحديث من Supabase (${remote.length}).`);
    } catch {
      if (!silent) setRemoteStatus('تعذر تحميل البيانات من Supabase.');
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    void loadRemote();
    void fetchCatalog().then(setCatalog).catch(() => undefined);
    void fetchProjectSignups().then(setSignups).catch(() => undefined);
    const t = window.setInterval(() => {
      void loadRemote(true);
    }, 20000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateMember = (id: string, updater: (item: Submission) => Submission) => {
    const current = subs.find((item) => item.id === id);
    if (!current) return;
    const next = updater(current);
    setSubs((prev) => prev.map((item) => (item.id === id ? next : item)));
    void saveSubmission(next).catch(() => setRemoteStatus('تعذر حفظ تعديلات الإدارة.'));
  };

  const removeMember = async (id: string) => {
    try {
      await deleteSubmission(id);
      setSubs((prev) => prev.filter((item) => item.id !== id));
      setOpenId(null);
      setRemoteStatus('تم حذف العضو.');
    } catch {
      setRemoteStatus('تعذر حذف العضو.');
    }
  };

  const mergeImported = (incoming: Submission[]) => {
    const byId = new Map<string, Submission>();
    for (const s of subs) if (s && s.id) byId.set(s.id, s);
    let added = 0;
    for (const s of incoming) {
      if (!s || !s.id) continue;
      if (!byId.has(s.id)) {
        byId.set(s.id, s);
        added++;
      }
    }
    setSubs(Array.from(byId.values()).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.id || '').localeCompare(a.id || '')));
    return added;
  };

  const importJson = async (files: FileList | null) => {
    if (!files || !files.length) return;
    try {
      const parsed: Submission[] = [];
      for (const file of Array.from(files)) {
        const text = await file.text();
        const data = JSON.parse(text);
        if (Array.isArray(data)) parsed.push(...(data as Submission[]));
        else if (data && Array.isArray(data.submissions)) parsed.push(...(data.submissions as Submission[]));
        else if (data && data.id) parsed.push(data as Submission);
      }
      const added = mergeImported(parsed);
      setImportNote(`تم استيراد ${parsed.length} ملف/سجل (جديد: ${added}).`);
    } catch {
      setImportNote('فشل استيراد الملف. تأكد أنه ملف JSON صحيح.');
    }
  };

  const exportCsv = () => {
    const rows = [
      [
        'الاسم',
        'رقم الهاتف',
        'التخصص',
        'السنة',
        'الاهتمامات',
        'التقنيات',
        'مستوى الخبرة',
        'مسابقات',
        'التخصص الأول',
        'التخصص الثاني',
        'ساعات',
        'الحالة',
        'التعيين',
        'ملاحظات',
      ],
    ];
    filtered.forEach((d) =>
      rows.push([
        d.info.name || '',
        d.info.phone || d.info.email || '',
        d.info.major || '',
        d.info.year || '',
        INT.filter((q) => d.int[q.id] < 2)
          .map((q) => q.id)
          .join('|'),
        getSkillTags(d.sk).join('|'),
        getMemberLevel(d),
        isComp(d) ? 'نعم' : 'لا',
        classificationLabel(d.dir.p, catalog.classifications),
        classificationLabel(d.dir.s, catalog.classifications),
        HRS[d.com.h ?? -1] || '',
        STS[d.admin.status] || '',
        d.admin.assign || '',
        d.admin.notes.join(' | '),
      ])
    );

    const csvText =
      '\ufeff' +
      rows
        .map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(','))
        .join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csvText], { type: 'text/csv' }));
    a.download = 'members.csv';
    a.click();
  };

  const opened = openId ? subs.find((x) => x.id === openId) : null;
  const uniqueMajors = [...new Set(subs.map((x) => x.info.major).filter(Boolean))] as string[];

  return (
    <section
      dir="rtl"
      className="relative min-h-screen bg-black px-4 py-12 text-[#E1E0CC] md:px-6 md:py-16"
    >
      <div className="bg-noise pointer-events-none fixed inset-0 opacity-[0.12]" />

      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-6 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#101010] px-4 py-2 text-xs text-primary transition hover:border-primary"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة للاستبيان</span>
          </button>
          <div className="flex items-center gap-2">
            <span className="hidden text-xs tracking-widest text-gray-500 sm:inline">
              {email || 'ATHAR · R&D ADMIN'}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#101010] px-3 py-2 text-xs text-gray-300 transition hover:border-primary"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>خروج</span>
            </button>
          </div>
        </div>

        <div className="mb-5">
          <FormModeToggle mode={mode} onChange={onModeChange} />
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTab('classification');
              setOpenId(null);
            }}
            className={`rounded-full border px-5 py-2 text-xs transition ${
              tab === 'classification'
                ? 'border-primary bg-primary font-medium text-black'
                : 'border-white/15 text-gray-300 hover:border-primary'
            }`}
          >
            التصنيف
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('projects');
              setOpenId(null);
            }}
            className={`rounded-full border px-5 py-2 text-xs transition ${
              tab === 'projects'
                ? 'border-primary bg-primary font-medium text-black'
                : 'border-white/15 text-gray-300 hover:border-primary'
            }`}
          >
            المشاريع
          </button>
        </div>

        {tab === 'projects' ? (
          <ProjectsManager
            projects={catalog.projects}
            requirements={catalog.requirements}
            signups={signups}
            onProjectsChange={(projects: Project[]) =>
              setCatalog((prev) => ({ ...prev, projects }))
            }
            onRequirementsChange={(requirements: Requirement[]) =>
              setCatalog((prev) => ({ ...prev, requirements }))
            }
            onSignupsChange={setSignups}
          />
        ) : (
          <>
            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setClassificationView('members');
                  setOpenId(null);
                }}
                className={`rounded-full border px-4 py-1.5 text-xs transition ${
                  classificationView === 'members'
                    ? 'border-primary bg-primary font-medium text-black'
                    : 'border-white/15 text-gray-300 hover:border-primary'
                }`}
              >
                الأعضاء
              </button>
              <button
                type="button"
                onClick={() => {
                  setClassificationView('categories');
                  setOpenId(null);
                }}
                className={`rounded-full border px-4 py-1.5 text-xs transition ${
                  classificationView === 'categories'
                    ? 'border-primary bg-primary font-medium text-black'
                    : 'border-white/15 text-gray-300 hover:border-primary'
                }`}
              >
                التصنيفات
              </button>
            </div>

            {classificationView === 'categories' ? (
              <ClassificationEditor
                items={catalog.classifications}
                onItemsChange={(classifications: Classification[]) =>
                  setCatalog((prev) => ({ ...prev, classifications }))
                }
              />
            ) : (
              <>
        {opened ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setOpenId(null)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#212121] px-4 py-1.5 text-xs text-primary hover:border-primary"
            >
              ← القائمة
            </button>

            <div className="space-y-5 rounded-2xl border border-white/10 bg-[#101010] p-6 sm:p-8">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-2xl font-normal">تعديل عضو</h2>
                  <ConfirmButton onConfirm={() => removeMember(opened.id)} confirmLabel="تأكيد حذف العضو" />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={opened.info.name || ''}
                    onChange={(e) =>
                      updateMember(opened.id, (item) => ({
                        ...item,
                        info: { ...item.info, name: e.target.value },
                      }))
                    }
                    placeholder="الاسم الكامل"
                    className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-sm text-[#E1E0CC]"
                  />
                  <input
                    type="tel"
                    dir="ltr"
                    value={opened.info.phone || ''}
                    onChange={(e) =>
                      updateMember(opened.id, (item) => ({
                        ...item,
                        info: { ...item.info, phone: e.target.value },
                      }))
                    }
                    placeholder="phone"
                    className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-left text-sm text-[#E1E0CC]"
                  />
                  <select
                    value={opened.info.major || ''}
                    onChange={(e) =>
                      updateMember(opened.id, (item) => ({
                        ...item,
                        info: { ...item.info, major: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-sm text-[#E1E0CC]"
                  >
                    <option value="">التخصص</option>
                    {MAJORS.map((major) => (
                      <option key={major} value={major}>
                        {major}
                      </option>
                    ))}
                  </select>
                  <select
                    value={opened.info.year || ''}
                    onChange={(e) =>
                      updateMember(opened.id, (item) => ({
                        ...item,
                        info: { ...item.info, year: e.target.value },
                      }))
                    }
                    className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-sm text-[#E1E0CC]"
                  >
                    <option value="">السنة</option>
                    {YEARS.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-sm text-primary">الاهتمامات</h3>
                <div className="flex flex-wrap gap-1.5">
                  {INT.filter((q) => opened.int[q.id] !== undefined).map((q) => (
                    <span
                      key={q.id}
                      className="rounded-full border border-white/10 bg-[#212121] px-3 py-1 text-xs"
                    >
                      {q.id}: {GL[opened.int[q.id]]}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-sm text-primary">المعرفة</h3>
                <div className="flex flex-wrap gap-1.5">
                  {getSkillTags(opened.sk).map((t) => (
                    <span
                      key={t}
                      className="rounded-full border border-white/10 bg-[#212121] px-3 py-1 text-xs"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-sm text-primary">الخبرة العملية</h3>
                {opened.exps.length ? (
                  <div className="space-y-2">
                    {opened.exps.map((x, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-white/10 bg-[#212121] p-3 text-xs leading-relaxed text-gray-300"
                      >
                        <strong className="text-[#E1E0CC]">{x.n}</strong> ({x.y || '—'}) ·{' '}
                        {classificationLabel(x.a, catalog.classifications)}
                        <br />
                        الدور: {x.r || '—'}
                        <br />
                        نفّذ بنفسه: {x.d || '—'}
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-xs text-gray-500">—</span>
                )}
              </div>

              <div className="text-xs text-gray-300">
                <h3 className="mb-1 text-sm text-primary">التخصص والالتزام</h3>
                {classificationLabel(opened.dir.p, catalog.classifications)} /{' '}
                {classificationLabel(opened.dir.s, catalog.classifications)} ·{' '}
                {BASIS[opened.dir.b ?? -1] || ''}
                <br />
                {COMM[opened.com.c ?? -1]} · {HRS[opened.com.h ?? -1]} · مسابقات:{' '}
                {YN[opened.com.m ?? -1]}
              </div>

              <div className="space-y-3 border-t border-white/10 pt-4">
                <h3 className="text-sm text-primary">قرار الإدارة</h3>
                <select
                  value={opened.admin.status}
                  onChange={(e) =>
                    updateMember(opened.id, (item) => ({
                      ...item,
                      admin: { ...item.admin, status: Number(e.target.value) },
                    }))
                  }
                  className="w-full rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-sm text-[#E1E0CC]"
                >
                  {STS.map((s, idx) => (
                    <option key={s} value={idx}>
                      {s}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  value={opened.admin.assign}
                  onChange={(e) =>
                    updateMember(opened.id, (item) => ({
                      ...item,
                      admin: { ...item.admin, assign: e.target.value },
                    }))
                  }
                  placeholder="الكورس / المشروع المعيّن"
                  className="w-full rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-sm text-[#E1E0CC]"
                />

                <div className="space-y-1.5">
                  {opened.admin.notes.map((n, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-white/10 bg-[#212121] p-2.5 text-xs"
                    >
                      {n}
                    </div>
                  ))}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder="اكتب ملاحظة داخلية"
                    className="flex-1 rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-sm text-[#E1E0CC]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = noteInput.trim();
                      if (!trimmed) return;
                      updateMember(opened.id, (item) => ({
                        ...item,
                        admin: {
                          ...item.admin,
                          notes: [...item.admin.notes, trimmed],
                        },
                      }));
                      setNoteInput('');
                    }}
                    className="rounded-full bg-primary px-5 py-2 text-xs font-medium text-black"
                  >
                    إضافة
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-[#101010] p-6">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-normal">
                  الأعضاء ({filtered.length} / {subs.length})
                </h2>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => void loadRemote()}
                    disabled={loading}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-gray-300 hover:border-primary disabled:opacity-60"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
                    <span>{loading ? 'جارٍ التحميل...' : 'تحديث'}</span>
                  </button>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-gray-300 hover:border-primary">
                    <Upload className="h-3.5 w-3.5" />
                    <span>استيراد JSON</span>
                    <input
                      type="file"
                      accept="application/json,.json"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        void importJson(e.target.files);
                        e.currentTarget.value = '';
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFilters({
                        q: '',
                        mj: '',
                        it: '',
                        tc: '',
                        lv: '',
                        cp: '',
                        sp: '',
                        hr: '',
                        st: '',
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-gray-300 hover:border-primary"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    مسح الفلاتر
                  </button>
                  <button
                    type="button"
                    onClick={exportCsv}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-black"
                  >
                    <Download className="h-3.5 w-3.5" />
                    تصدير CSV
                  </button>
                </div>
              </div>
              {remoteStatus && <p className="mb-2 text-xs text-primary/80">{remoteStatus}</p>}
              {importNote && <p className="mb-3 text-xs text-primary/80">{importNote}</p>}

              <input
                type="text"
                value={filters.q}
                onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                placeholder="بحث بالاسم"
                className="mb-3 w-full rounded-xl border border-white/10 bg-[#212121] px-4 py-2.5 text-sm text-[#E1E0CC]"
              />

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
                <select
                  value={filters.mj}
                  onChange={(e) => setFilters({ ...filters, mj: e.target.value })}
                  className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-xs text-[#E1E0CC]"
                >
                  <option value="">التخصص</option>
                  {uniqueMajors.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.it}
                  onChange={(e) => setFilters({ ...filters, it: e.target.value })}
                  className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-xs text-[#E1E0CC]"
                >
                  <option value="">الاهتمام</option>
                  {INT.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.id}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.tc}
                  onChange={(e) => setFilters({ ...filters, tc: e.target.value })}
                  className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-xs text-[#E1E0CC]"
                >
                  <option value="">التقنية</option>
                  {Object.entries(LAB).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.lv}
                  onChange={(e) => setFilters({ ...filters, lv: e.target.value })}
                  className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-xs text-[#E1E0CC]"
                >
                  <option value="">المستوى</option>
                  {['بدون', 'مبتدئ', 'عملي', 'متقدم'].map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.cp}
                  onChange={(e) => setFilters({ ...filters, cp: e.target.value })}
                  className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-xs text-[#E1E0CC]"
                >
                  <option value="">المسابقات</option>
                  <option value="1">شارك</option>
                  <option value="0">لم يشارك</option>
                </select>

                <select
                  value={filters.sp}
                  onChange={(e) => setFilters({ ...filters, sp: e.target.value })}
                  className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-xs text-[#E1E0CC]"
                >
                  <option value="">التخصص المفضل</option>
                  {catalog.classifications.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.hr}
                  onChange={(e) => setFilters({ ...filters, hr: e.target.value })}
                  className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-xs text-[#E1E0CC]"
                >
                  <option value="">التفرغ</option>
                  {HRS.map((h, i) => (
                    <option key={h} value={String(i)}>
                      {h}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.st}
                  onChange={(e) => setFilters({ ...filters, st: e.target.value })}
                  className="rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-xs text-[#E1E0CC]"
                >
                  <option value="">الحالة</option>
                  {[
                    { value: '3', label: 'معيّن لكورس' },
                    { value: '4', label: 'معيّن لمشروع' },
                  ].map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#101010] p-4">
              <table className="w-full text-right text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400">
                    <th className="p-3">الاسم</th>
                    <th className="p-3">التخصص</th>
                    <th className="p-3">المستوى</th>
                    <th className="p-3">الاتجاه</th>
                    <th className="p-3">الساعات</th>
                    <th className="p-3">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((d) => (
                    <tr
                      key={d.id}
                      onClick={() => setOpenId(d.id)}
                      className="cursor-pointer border-b border-white/5 transition hover:bg-[#212121]"
                    >
                      <td className="p-3">{d.info.name}</td>
                      <td className="p-3 text-gray-300">{d.info.major}</td>
                      <td className="p-3 text-primary">{getMemberLevel(d)}</td>
                      <td className="p-3 text-gray-300">
                        {classificationLabel(d.dir.p, catalog.classifications)}
                      </td>
                      <td className="p-3 text-gray-300">{HRS[d.com.h ?? -1] || ''}</td>
                      <td className="p-3 text-primary">{STS[d.admin.status]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}
