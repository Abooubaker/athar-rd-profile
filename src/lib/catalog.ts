import {
  defaultCatalog,
  type Catalog,
  type Classification,
  type FormMode,
  type Project,
  type ProjectSubmission,
  type Requirement,
} from '../data/profileData';
import { supabase } from './supabase';

type ClassificationRow = {
  id: string;
  label: string;
  description: string | null;
  sort_order: number | null;
  active: boolean | null;
};

type RequirementRow = {
  id: string;
  label: string;
  sort_order: number | null;
};

type ProjectRow = {
  id: string;
  name: string;
  description: string | null;
  sort_order: number | null;
  active: boolean | null;
  project_requirements: { requirement_id: string }[] | null;
};

type ProjectSubmissionRow = {
  id: string;
  created_at: string;
  name: string | null;
  phone: string | null;
  project_id: string | null;
  project_name: string | null;
  requirement_ids: string[] | null;
  requirement_labels: string[] | null;
  suggestion_name: string | null;
  suggestion_description: string | null;
};

const mapClassification = (row: ClassificationRow): Classification => ({
  id: row.id,
  label: row.label,
  description: row.description || '',
  sortOrder: row.sort_order ?? 0,
  active: row.active ?? true,
});

const mapRequirement = (row: RequirementRow): Requirement => ({
  id: row.id,
  label: row.label,
  sortOrder: row.sort_order ?? 0,
});

const mapProject = (row: ProjectRow): Project => ({
  id: row.id,
  name: row.name,
  description: row.description || '',
  sortOrder: row.sort_order ?? 0,
  active: row.active ?? true,
  requirementIds: Array.isArray(row.project_requirements)
    ? row.project_requirements.map((item) => item.requirement_id)
    : [],
});

const mapProjectSubmission = (row: ProjectSubmissionRow): ProjectSubmission => ({
  id: row.id,
  createdAt: row.created_at,
  name: row.name || '',
  phone: row.phone || '',
  projectId: row.project_id || '',
  projectName: row.project_name || '',
  requirementIds: Array.isArray(row.requirement_ids) ? row.requirement_ids : [],
  requirementLabels: Array.isArray(row.requirement_labels) ? row.requirement_labels : [],
  suggestionName: row.suggestion_name || '',
  suggestionDescription: row.suggestion_description || '',
});

/** Loads everything the two public forms need. Falls back to built-in data. */
export async function fetchCatalog(): Promise<Catalog> {
  if (!supabase) return defaultCatalog();

  const [{ data: classifications, error: clsError }, { data: requirements, error: reqError }, { data: projects, error: prjError }] =
    await Promise.all([
      supabase.from('classifications').select('id, label, description, sort_order, active'),
      supabase.from('requirements').select('id, label, sort_order'),
      supabase
        .from('projects')
        .select('id, name, description, sort_order, active, project_requirements(requirement_id)'),
    ]);

  if (clsError || reqError || prjError) {
    console.error('catalog load failed', clsError || reqError || prjError);
    return defaultCatalog();
  }

  const clsRows = (classifications || []) as ClassificationRow[];
  const reqRows = (requirements || []) as RequirementRow[];
  const prjRows = (projects || []) as ProjectRow[];

  // An empty database means the SQL seed was not run yet.
  if (!clsRows.length && !reqRows.length && !prjRows.length) return defaultCatalog();

  return {
    classifications: clsRows.map(mapClassification).sort((a, b) => a.sortOrder - b.sortOrder),
    requirements: reqRows.map(mapRequirement).sort((a, b) => a.sortOrder - b.sortOrder),
    projects: prjRows.map(mapProject).sort((a, b) => a.sortOrder - b.sortOrder),
  };
}

export async function fetchFormMode(): Promise<FormMode> {
  if (!supabase) return 'classification';
  const { data, error } = await supabase
    .from('app_settings')
    .select('value')
    .eq('key', 'form_mode')
    .maybeSingle();
  if (error) throw error;
  return data?.value === 'projects' ? 'projects' : 'classification';
}

export async function updateFormMode(mode: FormMode) {
  if (!supabase) return;
  const { error } = await supabase.from('app_settings').upsert({
    key: 'form_mode',
    value: mode,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function saveClassification(item: Classification) {
  if (!supabase) return;
  const { error } = await supabase.from('classifications').upsert({
    id: item.id,
    label: item.label,
    description: item.description,
    sort_order: item.sortOrder,
    active: item.active,
  });
  if (error) throw error;
}

export async function deleteClassification(id: string) {
  if (!supabase) return;
  const { error } = await supabase.from('classifications').delete().eq('id', id);
  if (error) throw error;
}

export async function saveRequirement(item: Requirement) {
  if (!supabase) return;
  const { error } = await supabase.from('requirements').upsert({
    id: item.id,
    label: item.label,
    sort_order: item.sortOrder,
  });
  if (error) throw error;
}

export async function deleteRequirement(id: string) {
  if (!supabase) return;
  const { error } = await supabase.from('requirements').delete().eq('id', id);
  if (error) throw error;
}

export async function saveProject(item: Project) {
  if (!supabase) return;
  const { error } = await supabase.from('projects').upsert({
    id: item.id,
    name: item.name,
    description: item.description,
    sort_order: item.sortOrder,
    active: item.active,
  });
  if (error) throw error;

  const { error: deleteError } = await supabase
    .from('project_requirements')
    .delete()
    .eq('project_id', item.id);
  if (deleteError) throw deleteError;

  if (item.requirementIds.length) {
    const { error: insertError } = await supabase.from('project_requirements').insert(
      item.requirementIds.map((requirementId) => ({
        project_id: item.id,
        requirement_id: requirementId,
      }))
    );
    if (insertError) throw insertError;
  }
}

export async function deleteProject(id: string) {
  if (!supabase) return;
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
}

export async function submitProjectSignup(
  signup: Omit<ProjectSubmission, 'id' | 'createdAt'>
) {
  if (!supabase) throw new Error('Supabase is not configured');
  const payload: ProjectSubmission = {
    ...signup,
    id: `p${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const { error } = await supabase.from('project_submissions').insert({
    id: payload.id,
    name: payload.name,
    phone: payload.phone,
    project_id: payload.projectId,
    project_name: payload.projectName,
    requirement_ids: payload.requirementIds,
    requirement_labels: payload.requirementLabels,
    suggestion_name: payload.suggestionName,
    suggestion_description: payload.suggestionDescription,
    data: payload,
  });
  if (error) throw error;
}

export async function fetchProjectSignups(): Promise<ProjectSubmission[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('project_submissions')
    .select(
      'id, created_at, name, phone, project_id, project_name, requirement_ids, requirement_labels, suggestion_name, suggestion_description'
    )
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data || []) as ProjectSubmissionRow[]).map(mapProjectSubmission);
}

export async function deleteProjectSignup(id: string) {
  if (!supabase) return;
  const { error } = await supabase.from('project_submissions').delete().eq('id', id);
  if (error) throw error;
}
