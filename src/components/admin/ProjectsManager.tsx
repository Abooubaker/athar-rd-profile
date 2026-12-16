import { Fragment, useEffect, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { parseRequirementLabels, type Project, type ProjectSubmission, type Requirement } from '../../data/profileData';
import {
  deleteProject,
  deleteProjectSignup,
  deleteRequirement,
  saveProject,
  saveRequirement,
} from '../../lib/catalog';
import { ConfirmButton } from './ConfirmButton';

type View = 'projects' | 'requirements' | 'signups';

interface ProjectsManagerProps {
  projects: Project[];
  requirements: Requirement[];
  signups: ProjectSubmission[];
  onProjectsChange: (items: Project[]) => void;
  onRequirementsChange: (items: Requirement[]) => void;
  onSignupsChange: (items: ProjectSubmission[]) => void;
}

export function ProjectsManager({
  projects,
  requirements,
  signups,
  onProjectsChange,
  onRequirementsChange,
  onSignupsChange,
}: ProjectsManagerProps) {
  const [view, setView] = useState<View>('projects');
  const [projectRows, setProjectRows] = useState<Project[]>(projects);
  const [requirementRows, setRequirementRows] = useState<Requirement[]>(requirements);
  const [message, setMessage] = useState<string | null>(null);
  const [newRequirements, setNewRequirements] = useState('');
  const [openSignup, setOpenSignup] = useState<string | null>(null);
  const [projectFilter, setProjectFilter] = useState('all');

  useEffect(() => setProjectRows(projects), [projects]);
  useEffect(() => setRequirementRows(requirements), [requirements]);

  const visibleSignups =
    projectFilter === 'all'
      ? signups
      : signups.filter((signup) => signup.projectId === projectFilter);

  const patchProject = (id: string, values: Partial<Project>) =>
    setProjectRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...values } : row)));

  const toggleProjectRequirement = (id: string, requirementId: string) => {
    const row = projectRows.find((item) => item.id === id);
    if (!row) return;
    const selected = row.requirementIds.includes(requirementId);
    patchProject(id, {
      requirementIds: selected
        ? row.requirementIds.filter((item) => item !== requirementId)
        : [...row.requirementIds, requirementId],
    });
  };

  const saveOneProject = async (row: Project) => {
    if (!row.name.trim()) {
      setMessage('اكتب اسم المشروع قبل الحفظ.');
      return;
    }
    setMessage(null);
    try {
      const clean = { ...row, name: row.name.trim() };
      await saveProject(clean);
      const next = projectRows.map((item) => (item.id === clean.id ? clean : item));
      setProjectRows(next);
      onProjectsChange(next);
      setMessage('تم حفظ المشروع.');
    } catch {
      setMessage('تعذر حفظ المشروع.');
    }
  };

  const removeOneProject = async (id: string) => {
    try {
      await deleteProject(id);
      const next = projectRows.filter((row) => row.id !== id);
      setProjectRows(next);
      onProjectsChange(next);
      setMessage('تم حذف المشروع.');
    } catch {
      setMessage('تعذر حذف المشروع.');
    }
  };

  const addProject = () => {
    setProjectRows([
      ...projectRows,
      {
        id: `prj_${Date.now()}`,
        name: '',
        description: '',
        sortOrder: projectRows.length + 1,
        active: true,
        requirementIds: [],
      },
    ]);
    setMessage('مشروع جديد — اكتب بياناته واختار متطلباته وبعدين احفظه.');
  };

  const patchRequirement = (id: string, label: string) =>
    setRequirementRows((prev) => prev.map((row) => (row.id === id ? { ...row, label } : row)));

  const saveOneRequirement = async (row: Requirement) => {
    if (!row.label.trim()) {
      setMessage('اكتب اسم المتطلب قبل الحفظ.');
      return;
    }
    setMessage(null);
    try {
      const clean = { ...row, label: row.label.trim() };
      await saveRequirement(clean);
      const next = requirementRows.map((item) => (item.id === clean.id ? clean : item));
      setRequirementRows(next);
      onRequirementsChange(next);
      setMessage('تم حفظ المتطلب.');
    } catch {
      setMessage('تعذر حفظ المتطلب.');
    }
  };

  const removeOneRequirement = async (id: string) => {
    try {
      await deleteRequirement(id);
      const nextRequirements = requirementRows.filter((row) => row.id !== id);
      setRequirementRows(nextRequirements);
      onRequirementsChange(nextRequirements);
      const nextProjects = projectRows.map((row) => ({
        ...row,
        requirementIds: row.requirementIds.filter((item) => item !== id),
      }));
      setProjectRows(nextProjects);
      onProjectsChange(nextProjects);
      setMessage('تم حذف المتطلب من كل المشاريع.');
    } catch {
      setMessage('تعذر حذف المتطلب.');
    }
  };

  // One line per requirement; a "+" keeps two skills as a single requirement.
  const addRequirements = () => {
    const labels = parseRequirementLabels(newRequirements);
    if (!labels.length) return;
    setRequirementRows([
      ...requirementRows,
      ...labels.map((label, index) => ({
        id: `req_${Date.now()}_${index}`,
        label,
        sortOrder: requirementRows.length + index + 1,
      })),
    ]);
    setNewRequirements('');
    setMessage('متطلبات جديدة — راجعها وبعدين احفظ كل واحد منها.');
  };

  const removeSignup = async (id: string) => {
    try {
      await deleteProjectSignup(id);
      onSignupsChange(signups.filter((item) => item.id !== id));
      setMessage('تم حذف التسجيل.');
    } catch {
      setMessage('تعذر حذف التسجيل.');
    }
  };

  const tabs: [View, string][] = [
    ['projects', 'المشاريع'],
    ['requirements', 'المتطلبات'],
    ['signups', 'التسجيلات'],
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#101010] p-5">
        <div>
          <h2 className="text-lg">إدارة المشاريع</h2>
          <p className="mt-1 text-xs text-gray-400">
            {projects.length} مشروع · {requirements.length} متطلب · {signups.length} تسجيل
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setView(key)}
              className={`rounded-full border px-4 py-1.5 text-xs transition ${
                view === key
                  ? 'border-primary bg-primary font-medium text-black'
                  : 'border-white/15 text-gray-300 hover:border-primary'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {message && <p className="text-xs text-primary/80">{message}</p>}

      {view === 'projects' && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-black"
          >
            <Plus className="h-3.5 w-3.5" />
            إضافة مشروع
          </button>

          {projectRows.map((row) => (
            <div key={row.id} className="space-y-3 rounded-2xl border border-white/10 bg-[#101010] p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-gray-400">اسم المشروع</label>
                  <input
                    type="text"
                    dir="ltr"
                    value={row.name}
                    onChange={(e) => patchProject(row.id, { name: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-left text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="flex items-end">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-gray-300">
                    <input
                      type="checkbox"
                      checked={row.active}
                      onChange={(e) => patchProject(row.id, { active: e.target.checked })}
                      className="h-4 w-4 accent-primary"
                    />
                    ظاهر في النموذج
                  </label>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs text-gray-400">شرح المشروع كامل</label>
                <textarea
                  rows={3}
                  value={row.description}
                  onChange={(e) => patchProject(row.id, { description: e.target.value })}
                  placeholder="الشرح اللي بيظهر لما العضو يضغط على «التفاصيل»"
                  className="w-full rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-sm leading-relaxed text-[#E1E0CC] focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <p className="text-xs text-primary">
                  المتطلبات ({row.requirementIds.length}) — اضغط عشان تضيف أو تشيل
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {requirementRows.map((req) => {
                    const active = row.requirementIds.includes(req.id);
                    return (
                      <button
                        key={req.id}
                        type="button"
                        onClick={() => toggleProjectRequirement(row.id, req.id)}
                        className={`rounded-full border px-3 py-1 text-[11px] transition ${
                          active
                            ? 'border-primary bg-primary font-medium text-black'
                            : 'border-white/10 bg-[#212121] text-gray-400 hover:border-primary/50'
                        }`}
                      >
                        {req.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <span className="text-[11px] text-gray-600" dir="ltr">{row.id}</span>
                <div className="flex items-center gap-2">
                  <ConfirmButton onConfirm={() => removeOneProject(row.id)} />
                  <button
                    type="button"
                    onClick={() => void saveOneProject(row)}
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
      )}

      {view === 'requirements' && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-white/10 bg-[#101010] p-5 text-xs leading-relaxed text-gray-400">
            المتطلبات مشتركة بين كل المشاريع. أي تعديل على متطلب بيظهر في كل مكان مستخدم فيه.
            افصل المتطلبات بفاصلة، وإذا كان المتطلب مكوّن من جزئين (زي <span dir="ltr">advanced c++ + arduino</span>) اكتبه كواحد بدون فاصلة بينهم.
          </div>
          <div className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-[#101010] p-4">
            <input
              type="text"
              dir="ltr"
              value={newRequirements}
              onChange={(e) => setNewRequirements(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addRequirements();
              }}
              placeholder="arduino, analog electronics, advanced c++ + arduino"
              className="min-w-[220px] flex-1 rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-left text-sm text-[#E1E0CC] placeholder-gray-500 focus:border-primary focus:outline-none"
            />
            <button
              type="button"
              onClick={addRequirements}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-medium text-black"
            >
              <Plus className="h-3.5 w-3.5" />
              إضافة متطلبات
            </button>
          </div>

          {requirementRows.map((row) => (
            <div
              key={row.id}
              className="flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-[#101010] p-4"
            >
              <input
                type="text"
                dir="ltr"
                value={row.label}
                onChange={(e) => patchRequirement(row.id, e.target.value)}
                className="min-w-[220px] flex-1 rounded-xl border border-white/10 bg-[#212121] px-3 py-2 text-left text-sm text-[#E1E0CC] focus:border-primary focus:outline-none"
              />
              <span className="text-[11px] text-gray-600" dir="ltr">{row.id}</span>
              <ConfirmButton onConfirm={() => removeOneRequirement(row.id)} />
              <button
                type="button"
                onClick={() => void saveOneRequirement(row)}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-medium text-black"
              >
                <Save className="h-3.5 w-3.5" />
                حفظ
              </button>
            </div>
          ))}
        </div>
      )}

      {view === 'signups' && (
        <div className="space-y-4 rounded-2xl border border-white/10 bg-[#101010] p-4">
          <div>
            <p className="mb-2 text-xs text-primary">فلترة التسجيلات حسب المشروع:</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setProjectFilter('all')}
                className={`rounded-full border px-3.5 py-1.5 text-xs transition ${
                  projectFilter === 'all'
                    ? 'border-primary bg-primary font-medium text-black'
                    : 'border-white/15 text-gray-300 hover:border-primary'
                }`}
              >
                الكل ({signups.length})
              </button>
              {projects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setProjectFilter(project.id)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs transition ${
                    projectFilter === project.id
                      ? 'border-primary bg-primary font-medium text-black'
                      : 'border-white/15 text-gray-300 hover:border-primary'
                  }`}
                >
                  {project.name} ({signups.filter((signup) => signup.projectId === project.id).length})
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
          {visibleSignups.length === 0 ? (
            <p className="py-6 text-center text-xs text-gray-500">
              {projectFilter === 'all' ? 'ما في تسجيلات لسه.' : 'ما في تسجيلات لهذا المشروع.'}
            </p>
          ) : (
            <table className="w-full text-right text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-gray-400">
                  <th className="p-3">الاسم</th>
                  <th className="p-3">الهاتف</th>
                  <th className="p-3">المشروع</th>
                  <th className="p-3">التاريخ</th>
                  <th className="p-3">التفاصيل</th>
                </tr>
              </thead>
              <tbody>
                {visibleSignups.map((signup) => (
                  <Fragment key={signup.id}>
                    <tr className="border-b border-white/5">
                      <td className="p-3">{signup.name}</td>
                      <td className="p-3 text-gray-300" dir="ltr">{signup.phone}</td>
                      <td className="p-3 text-gray-300">{signup.projectName || '—'}</td>
                      <td className="p-3 text-gray-400" dir="ltr">
                        {signup.createdAt.slice(0, 10)}
                      </td>
                      <td className="p-3">
                        <button
                          type="button"
                          onClick={() => setOpenSignup(openSignup === signup.id ? null : signup.id)}
                          className="rounded-full border border-white/15 px-3 py-1 text-xs text-primary hover:border-primary"
                        >
                          {openSignup === signup.id ? 'إخفاء' : 'عرض'}
                        </button>
                      </td>
                    </tr>
                    {openSignup === signup.id && (
                      <tr className="border-b border-white/5 bg-[#212121]/50">
                        <td colSpan={5} className="p-4">
                          <div className="space-y-2 text-xs leading-relaxed text-gray-300">
                            <p className="text-primary">المتطلبات اللي اختارها:</p>
                            <div className="flex flex-wrap gap-1.5">
                              {signup.requirementLabels.length ? (
                                signup.requirementLabels.map((label, index) => (
                                  <span
                                    key={`${label}-${index}`}
                                    className="rounded-full border border-white/10 bg-[#101010] px-3 py-1"
                                  >
                                    {label}
                                  </span>
                                ))
                              ) : (
                                <span className="text-gray-500">—</span>
                              )}
                            </div>
                            {signup.suggestionName && (
                              <p className="pt-2">
                                <span className="text-primary">اقتراح:</span> {signup.suggestionName} — {signup.suggestionDescription}
                              </p>
                            )}
                            <div className="pt-2">
                              <ConfirmButton onConfirm={() => removeSignup(signup.id)} />
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          )}
          </div>
        </div>
      )}
    </div>
  );
}
