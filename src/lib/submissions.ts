import { INT, getSkillTags, type Submission } from '../data/profileData';
import { supabase } from './supabase';

type SubmissionRow = {
  data: Submission | null;
  id: string;
  admin_status: number | null;
  admin_notes: unknown;
  admin_assign: string | null;
};

function buildRow(submission: Submission) {
  const { info, dir, com } = submission;

  return {
    id: submission.id,
    submitted_at: submission.date,
    name: info.name || null,
    phone: info.phone || null,
    major: info.major || null,
    year: info.year || null,
    primary_direction: dir.p || null,
    secondary_direction: dir.s || null,
    basis: dir.b ?? null,
    commitment: com.c ?? null,
    hours_per_week: com.h ?? null,
    competitions: com.m ?? null,
    learn_complementary: com.l ?? null,
    single_direction: com.o ?? null,
    interest_summary: INT.filter((q) => submission.int[q.id] !== undefined && submission.int[q.id] < 2)
      .map((q) => q.q.replace('هل عندك اهتمام ب', '').replace('؟', ''))
      .join(' | '),
    skills: getSkillTags(submission.sk).join(' | '),
    experience_types: submission.types.join(' | '),
    experience: submission.exps
      .map((x) => `${x.n || '—'} (${x.y || '—'}) - ${x.r || '—'}`)
      .join(' | '),
    admin_status: submission.admin.status,
    admin_notes: submission.admin.notes,
    admin_assign: submission.admin.assign,
    data: submission,
  };
}

export async function submitSubmission(submission: Submission) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase.from('submissions').insert(buildRow(submission));
  if (error) throw error;
}

export async function listSubmissions(): Promise<Submission[]> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { data, error } = await supabase
    .from('submissions')
    .select('id, data, admin_status, admin_notes, admin_assign')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return ((data || []) as SubmissionRow[])
    .map((row) => {
      const source = row.data;
      if (!source || !source.info) return null;
      return {
        ...source,
        id: row.id,
        admin: {
          status: row.admin_status ?? 0,
          notes: Array.isArray(row.admin_notes) ? (row.admin_notes as string[]) : [],
          assign: row.admin_assign || '',
        },
      } satisfies Submission;
    })
    .filter((item): item is Submission => item !== null);
}

/** Saves member details together with the admin decision fields. */
export async function saveSubmission(submission: Submission) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase
    .from('submissions')
    .update(buildRow(submission))
    .eq('id', submission.id);
  if (error) throw error;
}

export const saveAdminFields = saveSubmission;

export async function deleteSubmission(id: string) {
  if (!supabase) throw new Error('Supabase is not configured');
  const { error } = await supabase.from('submissions').delete().eq('id', id);
  if (error) throw error;
}
