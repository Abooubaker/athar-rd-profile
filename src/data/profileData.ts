export const MAJORS = [
  'هندسة ميكاترونكس',
  'هندسة حاسوب',
  'هندسة امن شبكات',
  'هندسة اتصالات',
  'هندسة ميكانيك',
  'هندسة اوتورتونكس',
  'هندسة الالات هيدروليكية',
  'غير ذلك',
] as const;

export const YEARS = ['أولى', 'ثانية', 'ثالثة', 'رابعة', 'خامسة'] as const;

export const ML = [
  'نعم، عندي اهتمام كبير.',
  'عندي اهتمام، بس لسه مش فاهم المجال بشكل كافي.',
  'ممكن، حاب أتعرف عليه أكثر.',
  'مش كثير مهتم.',
];

export const GL = [
  'مهتم جداً.',
  'مهتم، لكن معرفتي فيه محدودة.',
  'حاب أتعرف عليه أكثر.',
  'مش مهتم حالياً.',
];

export interface InterestQuestion {
  id: string;
  q: string;
  e: string;
  o: string[];
}

export const INT: InterestQuestion[] = [
  [
    'mech',
    'هل عندك اهتمام بالتصميم الميكانيكي؟',
    'التصميم الميكانيكي هو تصميم الأجزاء والهياكل والآليات باستخدام أدوات مثل SolidWorks وFusion 360، وتحويل الأفكار إلى تصاميم قابلة للتصنيع.',
    ML,
  ],
  [
    'prod',
    'هل عندك اهتمام بتصميم المنتجات (Product Design)؟',
    'تصميم المنتجات ممكن يجمع بين التصميم الميكانيكي، الإلكترونيات، تصميم PCB، البرمجة المدمجة، صناعة النماذج الأولية والتصنيع. يعني المنتج كامل من الفكرة للنموذج.',
  ],
  [
    'circ',
    'هل عندك اهتمام بتصميم الدوائر الإلكترونية؟',
    'تصميم دوائر تشغّل حساسات ومحركات وأجهزة، وتحسب قيم القطع وتجرّبها بالمحاكاة قبل التنفيذ.',
  ],
  [
    'pcb',
    'هل عندك اهتمام بتصميم لوحات PCB؟',
    'تحويل الدائرة إلى لوحة إلكترونية مطبوعة جاهزة للتصنيع، باستخدام برامج مثل KiCad وAltium.',
  ],
  [
    'mcu',
    'هل عندك اهتمام ببرمجة المتحكمات والأجهزة الإلكترونية؟',
    'كتابة برامج تعمل داخل شرائح مثل Arduino وESP32 وSTM32 وتتحكم بالحساسات والمحركات.',
  ],
  [
    'smart',
    'هل عندك اهتمام بتطوير أجهزة ومنتجات ذكية؟',
    'أجهزة فيها إلكترونيات وبرمجة واتصال (WiFi/Bluetooth) مثل أجهزة المنزل الذكي أو أجهزة القياس.',
  ],
  [
    'robot',
    'هل عندك اهتمام بتصميم وبرمجة الروبوتات؟',
    'بناء روبوت ميكانيكياً وإلكترونياً وبرمجته ليتحرك ويؤدي مهام.',
  ],
  [
    'ctrl',
    'هل عندك اهتمام بأنظمة التحكم والأتمتة؟',
    'أنظمة تضبط عمليات تلقائياً مثل التحكم بسرعة محرك أو خط إنتاج، باستخدام PID وPLC.',
  ],
  [
    'auto',
    'هل عندك اهتمام بتطوير أنظمة تعمل بشكل مستقل وتتخذ قرارات بناءً على البيئة المحيطة؟',
    'مثل سيارة أو روبوت يشوف محيطه بالكاميرا والحساسات، ويقرر لحاله وين يروح وشو يعمل.',
  ],
  [
    'soft',
    'هل عندك اهتمام بالبرمجة وتطوير الحلول البرمجية؟',
    'كتابة برامج وأدوات وخوارزميات تحل مشاكل، سواء لأنظمة مدمجة أو تطبيقات أو ذكاء حاسوبي.',
  ],
].map(([id, q, e, o]) => ({
  id: id as string,
  q: q as string,
  e: e as string,
  o: (o as string[] | undefined) || GL,
}));

export const LV = [
  'بعرف عنها بشكل عام',
  'درستها نظرياً',
  'طبقتها في تمارين وتجارب',
  'استخدمتها في مشروع عملي',
  'عندي خبرة متقدمة فيها',
];

export interface KnowledgeGroup {
  id: string;
  t: string;
  m: '*' | string[];
  i: [string, string][];
}

export const KN: KnowledgeGroup[] = [
  {
    id: 'prog',
    t: 'البرمجة',
    m: '*',
    i: [
      ['c', 'C'],
      ['cpp', 'C++'],
      ['py', 'Python'],
      ['java', 'Java'],
      ['js', 'JavaScript'],
      ['matlab', 'MATLAB'],
      ['ros', 'ROS / ROS2'],
    ],
  },
  {
    id: 'emb',
    t: 'الأنظمة المدمجة والمتحكمات',
    m: ['mcu', 'smart', 'prod', 'auto', 'robot'],
    i: [
      ['ard', 'Arduino'],
      ['esp', 'ESP32'],
      ['stm', 'STM32'],
      ['rpi', 'Raspberry Pi'],
      ['embc', 'Embedded C/C++'],
      ['rtos', 'FreeRTOS'],
      ['uart', 'UART'],
      ['spi', 'SPI'],
      ['i2c', 'I2C'],
      ['sens', 'Sensors and actuators'],
    ],
  },
  {
    id: 'el',
    t: 'الإلكترونيات والهاردوير',
    m: ['circ', 'pcb', 'smart', 'prod', 'mcu'],
    i: [
      ['circd', 'Circuit design'],
      ['pcbd', 'PCB design'],
      ['kicad', 'KiCad'],
      ['altium', 'Altium Designer'],
      ['proteus', 'Proteus'],
      ['sim', 'Circuit simulation'],
      ['power', 'Power electronics'],
      ['sens', 'Sensors and actuators'],
      ['mdrv', 'Motor drivers'],
      ['sold', 'Soldering / hardware prototyping'],
    ],
  },
  {
    id: 'me',
    t: 'التصميم الميكانيكي والمنتجات',
    m: ['mech', 'prod', 'robot'],
    i: [
      ['sw', 'SolidWorks'],
      ['f360', 'Fusion 360'],
      ['acad', 'AutoCAD'],
      ['3dm', '3D modeling'],
      ['asm', 'Mechanical assemblies'],
      ['mech', 'Mechanism design'],
      ['3dp', '3D printing'],
      ['manu', 'Manufacturing'],
      ['proto', 'Product prototyping'],
    ],
  },
  {
    id: 'rb',
    t: 'الروبوتات والأنظمة المستقلة',
    m: ['robot', 'auto'],
    i: [
      ['rasm', 'Robot assembly'],
      ['rprog', 'Robot programming'],
      ['ros', 'ROS / ROS2'],
      ['cv', 'Computer vision'],
      ['opencv', 'OpenCV'],
      ['nav', 'Navigation'],
      ['mp', 'Motion planning'],
      ['sens', 'Sensors and actuators'],
      ['actl', 'Autonomous control'],
    ],
  },
  {
    id: 'au',
    t: 'الأتمتة والتحكم',
    m: ['ctrl', 'auto'],
    i: [
      ['plc', 'PLC'],
      ['scada', 'SCADA'],
      ['pid', 'PID controllers'],
      ['cs', 'Control systems'],
      ['ia', 'Industrial automation'],
      ['mc', 'Motor control'],
      ['si', 'System integration'],
    ],
  },
];

export const LAB: Record<string, string> = {};
KN.forEach((g) => g.i.forEach(([id, label]) => (LAB[id] = label)));
LAB.other = 'تقنية أخرى';

export const ET: [string, string][] = [
  ['uni', 'مشروع جامعي'],
  ['pers', 'مشروع شخصي'],
  ['comp', 'مسابقة هندسية'],
  ['rob', 'مسابقة روبوتات'],
  ['intern', 'تدريب'],
  ['team', 'فريق تقني'],
  ['res', 'مشروع بحثي'],
  ['oth', 'أخرى'],
  ['none', 'ما عندي خبرة عملية بعد'],
];

export const AREAS: [string, string][] = [
  ['emb', 'Embedded Systems'],
  ['rob', 'Robotics and Autonomous Systems'],
  ['aut', 'Automation and Control'],
  ['hw', 'Hardware Technologies'],
  ['mech', 'Mechanical and Product Engineering'],
  ['sw', 'Software and Intelligent Systems'],
];

export const AL: Record<string, string> = Object.fromEntries(AREAS);

export const HRS = ['أقل من 3 ساعات', '3–5 ساعات', '6–10 ساعات', 'أكثر من 10 ساعات'];
export const COMM = ['نعم.', 'نعم، إذا احتجت أطور مهاراتي أولاً.', 'أفضل أركز على الكورسات حالياً.'];
export const BASIS = [
  'عندي خبرة سابقة وبدي أتطور أكثر.',
  'عندي معرفة بسيطة وبدي أتخصص فيه.',
  'ما عندي خبرة كبيرة، لكن عندي اهتمام حقيقي فيه.',
];
export const YN = ['نعم', 'لا', 'ممكن'];
export const STS = ['طلب جديد', 'قيد المراجعة', 'يحتاج تقييم فني', 'معيّن لكورس', 'معيّن لمشروع', 'عضو فعّال'];
export const STEPS = ['تعارف', 'اهتماماتك', 'معرفتك', 'خبرتك', 'التخصص', 'الالتزام', 'المراجعة'];

export interface SkillEntry {
  l: number;
  n?: string;
  w?: string;
  d?: string;
}

export interface ExperienceEntry {
  n?: string;
  y?: string;
  a?: string;
  r?: string;
  t?: string;
  d?: string;
  res?: string;
  aw?: string;
}

export interface DraftProfile {
  step: number;
  info: {
    name?: string;
    phone?: string;
    major?: string;
    year?: string;
    email?: string;
  };
  int: Record<string, number>;
  sk: Record<string, SkillEntry>;
  more: Record<string, boolean>;
  types: string[];
  exps: ExperienceEntry[];
  dir: {
    p?: string;
    s?: string;
    why?: string;
    b?: number;
  };
  com: {
    c?: number;
    h?: number;
    m?: number;
    l?: number;
    o?: number;
  };
}

export interface Submission extends Omit<DraftProfile, 'step' | 'more'> {
  id: string;
  date: string;
  admin: {
    status: number;
    notes: string[];
    assign: string;
  };
}

export const freshDraft = (): DraftProfile => ({
  step: 0,
  info: {},
  int: {},
  sk: {},
  more: {},
  types: [],
  exps: [],
  dir: {},
  com: {},
});

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  },
  set<T>(key: string, value: T) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // ignore storage quota errors
    }
  },
};

export const getSubmissions = (): Submission[] => {
  const existing = storage.get<Submission[] | null>('athar_subs', null);
  if (existing) return existing;
  storage.set('athar_subs', []);
  return [];
};

export const getMemberLevel = (d: Pick<Submission, 'sk'>) => {
  const m = Math.max(-1, ...Object.values(d.sk).map((k) => k.l));
  return m >= 4 ? 'متقدم' : m >= 3 ? 'عملي' : m >= 0 ? 'مبتدئ' : 'بدون';
};

export const getSkillTags = (sk: Record<string, SkillEntry>) =>
  Object.entries(sk)
    .filter(([, k]) => k.l >= 0)
    .map(([i, k]) => `${i.startsWith('other_') ? k.n || 'أخرى' : LAB[i] || i} (${LV[k.l]})`);

/* -------------------------------------------------------------------------- */
/* Classifications, projects and the public form mode                         */
/* -------------------------------------------------------------------------- */

export interface Classification {
  id: string;
  label: string;
  description: string;
  sortOrder: number;
  active: boolean;
}

// The ids match the old AREAS keys so existing submissions keep their labels.
export const DEFAULT_CLASSIFICATIONS: Classification[] = [
  {
    id: 'cls_emb',
    label: 'Embedded Systems',
    description: 'برمجة المتحكمات والأنظمة اللي تتعامل مع الدنيا من خلال حساسات ومحركات.',
    sortOrder: 1,
    active: true,
  },
  {
    id: 'cls_rob',
    label: 'Robotics and Autonomous Systems',
    description: 'روبوتات تتحرك وتقرر لحالها بناءً على اللي تشوفه وتحسه حوالينها.',
    sortOrder: 2,
    active: true,
  },
  {
    id: 'cls_aut',
    label: 'Automation and Control',
    description: 'أنظمة تضبط وتتحكم في العمليات تلقائياً بدون تدخل مستمر من الإنسان.',
    sortOrder: 3,
    active: true,
  },
  {
    id: 'cls_hw',
    label: 'Hardware Technologies',
    description: 'تصميم الدوائر واللوحات الإلكترونية وتجربتها على أرض الواقع.',
    sortOrder: 4,
    active: true,
  },
  {
    id: 'cls_mech',
    label: 'Mechanical and Product Engineering',
    description: 'تصميم القطع والآليات والمنتجات من الفكرة لحد النموذج اللي تقدر تمسكه.',
    sortOrder: 5,
    active: true,
  },
  {
    id: 'cls_sw',
    label: 'Software and Intelligent Systems',
    description: 'برمجيات وخوارزميات وحلول ذكية، من الأنظمة المدمجة لحد الذكاء الحاسوبي.',
    sortOrder: 6,
    active: true,
  },
];

export interface Requirement {
  id: string;
  label: string;
  sortOrder: number;
}

export const DEFAULT_REQUIREMENTS: Requirement[] = [
  { id: 'req_arduino', label: 'arduino', sortOrder: 1 },
  { id: 'req_analog', label: 'analog electronics', sortOrder: 2 },
  { id: 'req_cad', label: 'cad basics', sortOrder: 3 },
  { id: 'req_advanced_asm', label: 'advanced assemblies and reverse engineering', sortOrder: 4 },
  { id: 'req_electrical_design', label: 'electrical design', sortOrder: 5 },
  { id: 'req_python', label: 'python', sortOrder: 6 },
  { id: 'req_adv_cpp_arduino', label: 'advanced c++ + arduino', sortOrder: 7 },
  { id: 'req_kinematics', label: 'Kinematics', sortOrder: 8 },
  { id: 'req_torque_stress', label: 'Torque & Structural Stress Analysis', sortOrder: 9 },
  { id: 'req_oop_esp', label: 'oop + esp', sortOrder: 10 },
  { id: 'req_digital', label: 'digital electronics', sortOrder: 11 },
  { id: 'req_embedded_c', label: 'embedded c', sortOrder: 12 },
];

export interface Project {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  active: boolean;
  requirementIds: string[];
}

// Requirements are separated by commas. A "+" between two skills means they
// count as ONE requirement (for example: "advanced c++ + arduino").
export const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'prj_line_follower',
    name: 'Line follower',
    description:
      'روبوت صغير يشي على خط أسود مرسوم على أرضية بيضا ويتبعه من غير ما يطلع عنه. هنا نتعلم كيف نقرأ حساسات الخط، ونترجم قراءاتها إلى قرار، ونضبط حركة المحركات لحد ما المشي يصير سلس. المشروع ممتاز إذا تحب تبدأ بالتحكم العملي وتشوف نتيجتك بعينك في دقائق.',
    sortOrder: 1,
    active: true,
    requirementIds: ['req_arduino', 'req_analog', 'req_cad'],
  },
  {
    id: 'prj_hydrolic_lift',
    name: 'Hydrolic lift',
    description:
      'منصة رفع تشتغل بالضغط الهيدروليكي، ونصمم لها الهيكل ودائرة التحكم اللي تطلعها وتنزلها بأمان. هتشتغل على حساسات الموضع والتحكم في الصمامات، وهتشوف كيف يترجم التصميم الميكانيكي إلى حركة فعلية. المشروع يجمع بين الميكانيكا والإلكترونيات في جهاز واحد واضح.',
    sortOrder: 2,
    active: true,
    requirementIds: ['req_arduino', 'req_analog', 'req_cad'],
  },
  {
    id: 'prj_furuta',
    name: 'Furuta pendulum',
    description:
      'نظام تحكم كلاسيكي: ذراع تدور حول محور وفي طرفها بندول لازم يفضل واقف. الفكرة تبدو بسيطة بس موازنة البندول تحتاج نمذجة دقيقة وخوارزمية تحكم وسلاسة في التجميع والتركيب. هنا هتشتغل بـ Python عشان تقرأ الحساسات وتحسب القرار وتطبقه على المحرك في الزمن الحقيقي.',
    sortOrder: 3,
    active: true,
    requirementIds: ['req_advanced_asm', 'req_electrical_design', 'req_python'],
  },
  {
    id: 'prj_sumo_gearbox',
    name: '2 gear transmission for sumo',
    description:
      'ناقل حركة من ترسين لروبوت سومو، لازم يوصل عزم كافي يدفع الروبوت وسط الصدامات من غير ما ينكسر. هتحسب النسب والتورق والقوى على التروس، وتصمم الهيكل اللي يثبتها، وبعدين تبرمج المتحكم اللي يشغّل المحرك بـ C++ متقدم على Arduino. مشروع يدمج الحسابات الهندسية مع التنفيذ العملي.',
    sortOrder: 4,
    active: true,
    requirementIds: [
      'req_adv_cpp_arduino',
      'req_kinematics',
      'req_torque_stress',
      'req_electrical_design',
    ],
  },
  {
    id: 'prj_micromouse',
    name: 'micromouse',
    description:
      'فأرة روبوتية صغيرة لازم تكتشف متاهة مجهولة وتحلها وتوصل لأسرع طريق للنهاية. المشروع يجمع بين تجميع دقيق وحساسات مسافة وخوارزميات بحث، مع برمجة كائنية (OOP) على ESP للتحكم والاتصال. إذا تحب الذكاء والهاردوير مع بعض، هذا مشروعك.',
    sortOrder: 5,
    active: true,
    requirementIds: ['req_oop_esp', 'req_advanced_asm', 'req_electrical_design'],
  },
  {
    id: 'prj_8bit',
    name: '8 bit computer',
    description:
      'بناء كمبيوتر 8 بت من الصفر: ساعة توقيت، سجلات، ذاكرة، وحدة حساب ومنطق، وخطوات تنفيذ الأوامر. هتعرف من الداخل كيف الجهاز يقرأ تعليماتك وينفذها فعلياً على مستوى البتات. المشروع يركّز على الإلكترونيات الرقمية وبرمجة Embedded C.',
    sortOrder: 6,
    active: true,
    requirementIds: ['req_digital', 'req_embedded_c'],
  },
  {
    id: 'prj_remote',
    name: 'remote (for Hydrolic lift project)',
    description:
      'ريموت خاص بمشروع الرفع الهيدروليكي، يسمح لك بالتحكم بالمنصة من بعيد بأمان. هتصمم الغلاف والشكل، وهتشتغل على الدائرة اللي ترسل وتستقبل الأوامر وتترجمها إلى حركة للمضخة والصمامات. مشروع صغير بس يكمّل مشروع أكبر ويوضح لك كيف تتواصل الأجهزة مع بعضها.',
    sortOrder: 7,
    active: true,
    requirementIds: ['req_cad', 'req_electrical_design'],
  },
  {
    id: 'prj_ir_amplifier',
    name: 'sound amplifier via wireless infrared waves',
    description:
      'مكبر صوت يوصل الإشارة بالأشعة تحت الحمراء بدل الكابل. هنا هتشتغل على الدوائر التناظرية: تضخيم الإشارة، تصفية التشويش، وتحريك السماعة بكفاءة. المشروع يغطي جزء مهم من الإلكترونيات اللي غالباً ما نشوفه في المشاريع الرقمية.',
    sortOrder: 8,
    active: true,
    requirementIds: ['req_analog'],
  },
  {
    id: 'prj_relay_tictactoe',
    name: 'relay moe plays tic-tac-toe',
    description:
      'لعبة tic-tac-toe بلاعبين آليين مبنيين على الريلايات، يعني المنطق نفسه بيتنفذ بقطع إلكترونية حقيقية بدل كود. هتصمم دوائر الريلاي اللي تحفظ الحالة وتقرر الحركة، وده تمرين ممتاز على التفكير المنطقي والإلكترونيات التناظرية.',
    sortOrder: 9,
    active: true,
    requirementIds: ['req_analog'],
  },
  {
    id: 'prj_arm_robot',
    name: 'arm robot',
    description:
      'ذراع روبوتية بعدد مفاصل تتحرك لالتقاط أشياء أو رسم مسار معين. هنا هتصمم القطع الميكانيكية، توصل المحركات والحساسات، وتكتب كود الحركة على Arduino. المشروع يلمّ كل اللي تعلّمته في مكان واحد: ميكانيكا، إلكترونيات، وبرمجة.',
    sortOrder: 10,
    active: true,
    requirementIds: ['req_cad', 'req_arduino', 'req_analog'],
  },
];

export type FormMode = 'classification' | 'projects';

export interface ProjectSubmission {
  id: string;
  createdAt: string;
  name: string;
  phone: string;
  projectId: string;
  projectName: string;
  requirementIds: string[];
  requirementLabels: string[];
  suggestionName: string;
  suggestionDescription: string;
}

export interface Catalog {
  classifications: Classification[];
  requirements: Requirement[];
  projects: Project[];
}

export const defaultCatalog = (): Catalog => ({
  classifications: DEFAULT_CLASSIFICATIONS,
  requirements: DEFAULT_REQUIREMENTS,
  projects: DEFAULT_PROJECTS,
});

export const classificationLabel = (id: string | undefined, items: Classification[]) =>
  (id && items.find((item) => item.id === id)?.label) || AL[id || ''] || id || '—';

// Accepts a comma separated list typed by an admin. Backticks around "+" are
// removed, but the "+" itself stays part of the same requirement.
export const parseRequirementLabels = (raw: string): string[] =>
  raw
    .replace(/`/g, '')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
