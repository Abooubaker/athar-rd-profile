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

export const seedSubmissions = (): Submission[] => [
  {
    id: 's1',
    date: '2026-11-21',
    info: { name: 'سارة أحمد', phone: '0791234561', major: 'هندسة حاسوب', year: 'ثالثة' },
    int: { mcu: 0, robot: 0, soft: 0, auto: 1 },
    sk: {
      cpp: { l: 3, w: 'مشروع جامعي', d: 'كتبت drivers' },
      ros: { l: 2 },
      esp: { l: 3, w: 'مشروع تخرج', d: 'نظام مراقبة' },
    },
    types: ['rob'],
    exps: [{ n: 'Robo Contest', y: '2025', a: 'rob', r: 'برمجة', aw: 'المركز الثالث' }],
    dir: { p: 'rob', s: 'emb', b: 1 },
    com: { c: 0, h: 2, m: 0, l: 0, o: 0 },
    admin: { status: 0, notes: [], assign: '' },
  },
  {
    id: 's2',
    date: '2026-11-22',
    info: { name: 'خالد منصور', phone: '0791234562', major: 'هندسة ميكانيك', year: 'ثانية' },
    int: { mech: 0, prod: 0, pcb: 3, robot: 1 },
    sk: { sw: { l: 3, w: 'فريق جامعي', d: 'تصميم هيكل' }, '3dp': { l: 2 } },
    types: ['uni'],
    exps: [{ n: 'تصميم ذراع', y: '2025', a: 'mech', r: 'مصمم' }],
    dir: { p: 'mech', s: 'rob', b: 1 },
    com: { c: 1, h: 1, m: 1, l: 0, o: 0 },
    admin: { status: 1, notes: [], assign: '' },
  },
  {
    id: 's3',
    date: '2026-11-23',
    info: { name: 'لينا يوسف', phone: '0791234563', major: 'هندسة اتصالات', year: 'رابعة' },
    int: { circ: 0, pcb: 0, mcu: 0, smart: 0 },
    sk: {
      kicad: { l: 4, w: 'تدريب', d: 'لوحة 4 طبقات' },
      altium: { l: 3, w: 'مشروع', d: 'PCB' },
      stm: { l: 2 },
    },
    types: ['intern'],
    exps: [{ n: 'تدريب', y: '2025', a: 'hw', r: 'مصممة PCB' }],
    dir: { p: 'hw', s: 'emb', b: 1 },
    com: { c: 0, h: 3, m: 0, l: 0, o: 0 },
    admin: { status: 2, notes: [], assign: '' },
  },
  {
    id: 's4',
    date: '2026-11-24',
    info: { name: 'عمر الحداد', phone: '0791234564', major: 'هندسة ميكاترونكس', year: 'ثالثة' },
    int: { ctrl: 0, auto: 0, robot: 1 },
    sk: { plc: { l: 3, w: 'مختبر', d: 'برمجة PLC' }, pid: { l: 2 } },
    types: [],
    exps: [],
    dir: { p: 'aut', s: 'rob', b: 1 },
    com: { c: 2, h: 1, m: 2, l: 0, o: 0 },
    admin: { status: 3, notes: [], assign: '' },
  },
  {
    id: 's5',
    date: '2026-11-25',
    info: { name: 'ريم العلي', phone: '0791234565', major: 'هندسة امن شبكات', year: 'أولى' },
    int: { soft: 0, mcu: 2 },
    sk: { py: { l: 1 } },
    types: ['none'],
    exps: [],
    dir: { p: 'sw', s: 'emb', b: 1 },
    com: { c: 3, h: 0, m: 1, l: 0, o: 0 },
    admin: { status: 0, notes: [], assign: '' },
  },
];

export const getSubmissions = (): Submission[] => {
  const existing = storage.get<Submission[] | null>('ta_subs', null);
  if (existing) return existing;
  const seeded = seedSubmissions();
  storage.set('ta_subs', seeded);
  return seeded;
};

export const getMemberLevel = (d: Pick<Submission, 'sk'>) => {
  const m = Math.max(-1, ...Object.values(d.sk).map((k) => k.l));
  return m >= 4 ? 'متقدم' : m >= 3 ? 'عملي' : m >= 0 ? 'مبتدئ' : 'بدون';
};

export const getSkillTags = (sk: Record<string, SkillEntry>) =>
  Object.entries(sk)
    .filter(([, k]) => k.l >= 0)
    .map(([i, k]) => `${i.startsWith('other_') ? k.n || 'أخرى' : LAB[i] || i} (${LV[k.l]})`);
