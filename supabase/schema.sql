-- ATHAR R&D database schema.
-- Run this once in Supabase -> SQL Editor.

-- Submissions from the classification questionnaire.
create table if not exists public.submissions (
  id text primary key,
  created_at timestamptz not null default now(),
  submitted_at date,
  name text,
  phone text,
  major text,
  year text,
  primary_direction text,
  secondary_direction text,
  basis int,
  commitment int,
  hours_per_week int,
  competitions int,
  learn_complementary int,
  single_direction int,
  interest_summary text,
  skills text,
  experience_types text,
  experience text,
  admin_status int not null default 0,
  admin_notes jsonb not null default '[]'::jsonb,
  admin_assign text not null default '',
  data jsonb not null
);

create index if not exists submissions_created_at_idx
  on public.submissions (created_at desc);
create index if not exists submissions_phone_idx
  on public.submissions (phone);

alter table public.submissions enable row level security;

drop policy if exists "public can submit" on public.submissions;
create policy "public can submit"
  on public.submissions for insert
  to anon, authenticated
  with check (
    id <> ''
    and admin_status = 0
    and admin_notes = '[]'::jsonb
    and admin_assign = ''
  );

drop policy if exists "admins can read" on public.submissions;
create policy "admins can read"
  on public.submissions for select
  to authenticated
  using (true);

drop policy if exists "admins can update" on public.submissions;
create policy "admins can update"
  on public.submissions for update
  to authenticated
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant insert on public.submissions to anon;
grant select, insert, update on public.submissions to authenticated;

-- Admins can also remove member entries.
drop policy if exists "admins can delete submissions" on public.submissions;
create policy "admins can delete submissions"
  on public.submissions for delete
  to authenticated
  using (true);
grant delete on public.submissions to authenticated;

-- Classification directions used by the questionnaire. Admins can edit/delete them.
create table if not exists public.classifications (
  id text primary key,
  label text not null,
  description text not null default '',
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Global requirement catalog. A "+" inside a label keeps two skills as one requirement.
create table if not exists public.requirements (
  id text primary key,
  label text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key,
  name text not null,
  description text not null default '',
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.project_requirements (
  project_id text not null references public.projects (id) on delete cascade,
  requirement_id text not null references public.requirements (id) on delete cascade,
  primary key (project_id, requirement_id)
);

-- Signups from the projects form.
create table if not exists public.project_submissions (
  id text primary key,
  created_at timestamptz not null default now(),
  name text,
  phone text,
  project_id text,
  project_name text,
  requirement_ids text[] not null default '{}',
  requirement_labels text[] not null default '{}',
  suggestion_name text not null default '',
  suggestion_description text not null default '',
  data jsonb not null
);

create index if not exists project_submissions_created_at_idx
  on public.project_submissions (created_at desc);
create index if not exists project_submissions_phone_idx
  on public.project_submissions (phone);

create index if not exists projects_sort_order_idx
  on public.projects (sort_order);
create index if not exists classifications_sort_order_idx
  on public.classifications (sort_order);
create index if not exists requirements_sort_order_idx
  on public.requirements (sort_order);

-- Which public form is live: 'classification' or 'projects'.
create table if not exists public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- Public visitors can read the catalog and the active form mode, but only
-- admins can change them. Project signups are insert-only for the public.
alter table public.classifications enable row level security;
alter table public.requirements enable row level security;
alter table public.projects enable row level security;
alter table public.project_requirements enable row level security;
alter table public.project_submissions enable row level security;
alter table public.app_settings enable row level security;

drop policy if exists "public can read classifications" on public.classifications;
create policy "public can read classifications"
  on public.classifications for select to anon, authenticated using (true);
drop policy if exists "admins can manage classifications" on public.classifications;
create policy "admins can manage classifications"
  on public.classifications for all to authenticated using (true) with check (true);

drop policy if exists "public can read requirements" on public.requirements;
create policy "public can read requirements"
  on public.requirements for select to anon, authenticated using (true);
drop policy if exists "admins can manage requirements" on public.requirements;
create policy "admins can manage requirements"
  on public.requirements for all to authenticated using (true) with check (true);

drop policy if exists "public can read projects" on public.projects;
create policy "public can read projects"
  on public.projects for select to anon, authenticated using (true);
drop policy if exists "admins can manage projects" on public.projects;
create policy "admins can manage projects"
  on public.projects for all to authenticated using (true) with check (true);

drop policy if exists "public can read project requirements" on public.project_requirements;
create policy "public can read project requirements"
  on public.project_requirements for select to anon, authenticated using (true);
drop policy if exists "admins can manage project requirements" on public.project_requirements;
create policy "admins can manage project requirements"
  on public.project_requirements for all to authenticated using (true) with check (true);

drop policy if exists "public can submit projects" on public.project_submissions;
create policy "public can submit projects"
  on public.project_submissions for insert
  to anon, authenticated
  with check (id <> '');
drop policy if exists "admins can read project submissions" on public.project_submissions;
create policy "admins can read project submissions"
  on public.project_submissions for select to authenticated using (true);
drop policy if exists "admins can delete project submissions" on public.project_submissions;
create policy "admins can delete project submissions"
  on public.project_submissions for delete to authenticated using (true);

drop policy if exists "public can read app settings" on public.app_settings;
create policy "public can read app settings"
  on public.app_settings for select to anon, authenticated using (true);
drop policy if exists "admins can manage app settings" on public.app_settings;
create policy "admins can manage app settings"
  on public.app_settings for all to authenticated using (true) with check (true);

grant select on public.classifications, public.requirements, public.projects,
  public.project_requirements, public.app_settings to anon, authenticated;
grant all on public.classifications, public.requirements, public.projects,
  public.project_requirements, public.app_settings to authenticated;
grant insert on public.project_submissions to anon;
grant select, insert, delete on public.project_submissions to authenticated;

-- Seed data (only when the tables are empty, so admin deletes are not undone).
insert into public.app_settings (key, value)
select 'form_mode', '"classification"'::jsonb
where not exists (select 1 from public.app_settings);

insert into public.classifications (id, label, description, sort_order, active)
select v.id, v.label, v.description, v.sort_order, v.active
from (values
  ('cls_emb', 'Embedded Systems', 'برمجة المتحكمات والأنظمة اللي تتعامل مع الدنيا من خلال حساسات ومحركات.', 1, true),
  ('cls_rob', 'Robotics and Autonomous Systems', 'روبوتات تتحرك وتقرر لحالها بناءً على اللي تشوفه وتحسه حوالينها.', 2, true),
  ('cls_aut', 'Automation and Control', 'أنظمة تضبط وتتحكم في العمليات تلقائياً بدون تدخل مستمر من الإنسان.', 3, true),
  ('cls_hw', 'Hardware Technologies', 'تصميم الدوائر واللوحات الإلكترونية وتجربتها على أرض الواقع.', 4, true),
  ('cls_mech', 'Mechanical and Product Engineering', 'تصميم القطع والآليات والمنتجات من الفكرة لحد النموذج اللي تقدر تمسكه.', 5, true),
  ('cls_sw', 'Software and Intelligent Systems', 'برمجيات وخوارزميات وحلول ذكية، من الأنظمة المدمجة لحد الذكاء الحاسوبي.', 6, true)
) as v(id, label, description, sort_order, active)
where not exists (select 1 from public.classifications);

insert into public.requirements (id, label, sort_order)
select v.id, v.label, v.sort_order
from (values
  ('req_arduino', 'arduino', 1),
  ('req_analog', 'analog electronics', 2),
  ('req_cad', 'cad basics', 3),
  ('req_advanced_asm', 'advanced assemblies and reverse engineering', 4),
  ('req_electrical_design', 'electrical design', 5),
  ('req_python', 'python', 6),
  ('req_adv_cpp_arduino', 'advanced c++ + arduino', 7),
  ('req_kinematics', 'Kinematics', 8),
  ('req_torque_stress', 'Torque & Structural Stress Analysis', 9),
  ('req_oop_esp', 'oop + esp', 10),
  ('req_digital', 'digital electronics', 11),
  ('req_embedded_c', 'embedded c', 12)
) as v(id, label, sort_order)
where not exists (select 1 from public.requirements);

insert into public.projects (id, name, description, sort_order, active)
select v.id, v.name, v.description, v.sort_order, v.active
from (values
  ('prj_line_follower', 'Line follower', 'روبوت صغير يشي على خط أسود مرسوم على أرضية بيضا ويتبعه من غير ما يطلع عنه. هنا نتعلم كيف نقرأ حساسات الخط، ونترجم قراءاتها إلى قرار، ونضبط حركة المحركات لحد ما المشي يصير سلس. المشروع ممتاز إذا تحب تبدأ بالتحكم العملي وتشوف نتيجتك بعينك في دقائق.', 1, true),
  ('prj_hydrolic_lift', 'Hydrolic lift', 'منصة رفع تشتغل بالضغط الهيدروليكي، ونصمم لها الهيكل ودائرة التحكم اللي تطلعها وتنزلها بأمان. هتشتغل على حساسات الموضع والتحكم في الصمامات، وهتشوف كيف يترجم التصميم الميكانيكي إلى حركة فعلية. المشروع يجمع بين الميكانيكا والإلكترونيات في جهاز واحد واضح.', 2, true),
  ('prj_furuta', 'Furuta pendulum', 'نظام تحكم كلاسيكي: ذراع تدور حول محور وفي طرفها بندول لازم يفضل واقف. الفكرة تبدو بسيطة بس موازنة البندول تحتاج نمذجة دقيقة وخوارزمية تحكم وسلاسة في التجميع والتركيب. هنا هتشتغل بـ Python عشان تقرأ الحساسات وتحسب القرار وتطبقه على المحرك في الزمن الحقيقي.', 3, true),
  ('prj_sumo_gearbox', '2 gear transmission for sumo', 'ناقل حركة من ترسين لروبوت سومو، لازم يوصل عزم كافي يدفع الروبوت وسط الصدامات من غير ما ينكسر. هتحسب النسب والتورق والقوى على التروس، وتصمم الهيكل اللي يثبتها، وبعدين تبرمج المتحكم اللي يشغّل المحرك بـ C++ متقدم على Arduino. مشروع يدمج الحسابات الهندسية مع التنفيذ العملي.', 4, true),
  ('prj_micromouse', 'micromouse', 'فأرة روبوتية صغيرة لازم تكتشف متاهة مجهولة وتحلها وتوصل لأسرع طريق للنهاية. المشروع يجمع بين تجميع دقيق وحساسات مسافة وخوارزميات بحث، مع برمجة كائنية (OOP) على ESP للتحكم والاتصال. إذا تحب الذكاء والهاردوير مع بعض، هذا مشروعك.', 5, true),
  ('prj_8bit', '8 bit computer', 'بناء كمبيوتر 8 بت من الصفر: ساعة توقيت، سجلات، ذاكرة، وحدة حساب ومنطق، وخطوات تنفيذ الأوامر. هتعرف من الداخل كيف الجهاز يقرأ تعليماتك وينفذها فعلياً على مستوى البتات. المشروع يركّز على الإلكترونيات الرقمية وبرمجة Embedded C.', 6, true),
  ('prj_remote', 'remote (for Hydrolic lift project)', 'ريموت خاص بمشروع الرفع الهيدروليكي، يسمح لك بالتحكم بالمنصة من بعيد بأمان. هتصمم الغلاف والشكل، وهتشتغل على الدائرة اللي ترسل وتستقبل الأوامر وتترجمها إلى حركة للمضخة والصمامات. مشروع صغير بس يكمّل مشروع أكبر ويوضح لك كيف تتواصل الأجهزة مع بعضها.', 7, true),
  ('prj_ir_amplifier', 'sound amplifier via wireless infrared waves', 'مكبر صوت يوصل الإشارة بالأشعة تحت الحمراء بدل الكابل. هنا هتشتغل على الدوائر التناظرية: تضخيم الإشارة، تصفية التشويش، وتحريك السماعة بكفاءة. المشروع يغطي جزء مهم من الإلكترونيات اللي غالباً ما نشوفه في المشاريع الرقمية.', 8, true),
  ('prj_relay_tictactoe', 'relay moe plays tic-tac-toe', 'لعبة tic-tac-toe بلاعبين آليين مبنيين على الريلايات، يعني المنطق نفسه بيتنفذ بقطع إلكترونية حقيقية بدل كود. هتصمم دوائر الريلاي اللي تحفظ الحالة وتقرر الحركة، وده تمرين ممتاز على التفكير المنطقي والإلكترونيات التناظرية.', 9, true),
  ('prj_arm_robot', 'arm robot', 'ذراع روبوتية بعدد مفاصل تتحرك لالتقاط أشياء أو رسم مسار معين. هنا هتصمم القطع الميكانيكية، توصل المحركات والحساسات، وتكتب كود الحركة على Arduino. المشروع يلمّ كل اللي تعلّمته في مكان واحد: ميكانيكا، إلكترونيات، وبرمجة.', 10, true)
) as v(id, name, description, sort_order, active)
where not exists (select 1 from public.projects);

insert into public.project_requirements (project_id, requirement_id)
select v.project_id, v.requirement_id
from (values
  ('prj_line_follower', 'req_arduino'),
  ('prj_line_follower', 'req_analog'),
  ('prj_line_follower', 'req_cad'),
  ('prj_hydrolic_lift', 'req_arduino'),
  ('prj_hydrolic_lift', 'req_analog'),
  ('prj_hydrolic_lift', 'req_cad'),
  ('prj_furuta', 'req_advanced_asm'),
  ('prj_furuta', 'req_electrical_design'),
  ('prj_furuta', 'req_python'),
  ('prj_sumo_gearbox', 'req_adv_cpp_arduino'),
  ('prj_sumo_gearbox', 'req_kinematics'),
  ('prj_sumo_gearbox', 'req_torque_stress'),
  ('prj_sumo_gearbox', 'req_electrical_design'),
  ('prj_micromouse', 'req_oop_esp'),
  ('prj_micromouse', 'req_advanced_asm'),
  ('prj_micromouse', 'req_electrical_design'),
  ('prj_8bit', 'req_digital'),
  ('prj_8bit', 'req_embedded_c'),
  ('prj_remote', 'req_cad'),
  ('prj_remote', 'req_electrical_design'),
  ('prj_ir_amplifier', 'req_analog'),
  ('prj_relay_tictactoe', 'req_analog'),
  ('prj_arm_robot', 'req_cad'),
  ('prj_arm_robot', 'req_arduino'),
  ('prj_arm_robot', 'req_analog')
) as v(project_id, requirement_id)
where not exists (select 1 from public.project_requirements);
