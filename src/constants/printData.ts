import type { CategoryDef, CategoryGroup, CategoryId, GlobalSettings } from '../types/print';

export const CATEGORY_GROUPS: Record<CategoryGroup, string> = {
  commercial: 'المطبوعات الورقية والتجارية',
  large: 'الرولات واللوحات الإعلانية',
  specialty: 'التغليف والطباعة الخاصة',
};

export const CATEGORIES: CategoryDef[] = [
  { id: 'digital', ar: 'الديجيتال', en: 'Digital', group: 'commercial' },
  { id: 'profile', ar: 'البروفايلات', en: 'Profiles', group: 'commercial' },
  { id: 'folder', ar: 'الفولدرات', en: 'Folders', group: 'commercial' },
  { id: 'brochure', ar: 'البروشورات', en: 'Brochures', group: 'commercial' },
  { id: 'envelope', ar: 'الأظرف', en: 'Envelopes', group: 'commercial' },
  { id: 'note', ar: 'النوت بوك', en: 'Notebooks', group: 'commercial' },
  { id: 'sticker', ar: 'الاستيكرات', en: 'Stickers', group: 'large' },
  { id: 'banner', ar: 'البنرات', en: 'Banners', group: 'large' },
  { id: 'acrylic', ar: 'الأكريليك', en: 'Acrylic', group: 'large' },
  { id: 'forex', ar: 'الفوركس', en: 'Forex', group: 'large' },
  { id: 'box', ar: 'البوكسات', en: 'Boxes', group: 'specialty' },
  { id: 'dtf', ar: 'طباعة DTF', en: 'DTF', group: 'specialty' },
  { id: 'uv', ar: 'طباعة UV', en: 'UV', group: 'specialty' },
  { id: 'sub', ar: 'طباعة القماش', en: 'Sublimation', group: 'specialty' },
];

export const DEFAULT_SIZES: Array<{ n: string; a: number; b: number }> = [
  { n: 'كارت شخصي', a: 9, b: 5.5 },
  { n: 'A3', a: 29.7, b: 42 },
  { n: 'A4', a: 21, b: 29.7 },
  { n: 'A5', a: 14.85, b: 21 },
  { n: 'A6', a: 10.5, b: 14.85 },
  { n: 'فلاير DL', a: 10, b: 21 },
  { n: 'مربع 10', a: 10, b: 10 },
];

export const DEFAULT_SHEET_SIZES: Array<{ n: string; w: number; h: number }> = [
  { n: 'ديجيتال SRA3+', w: 33, h: 48.7 },
  { n: 'ديجيتال SRA3', w: 32, h: 45 },
  { n: 'ربع فرخ', w: 35, h: 50 },
  { n: 'نصف فرخ', w: 50, h: 70 },
  { n: 'فرخ كامل', w: 70, h: 100 },
  { n: 'A3', w: 29.7, h: 42 },
  { n: 'A4', w: 21, h: 29.7 },
];

export const DEFAULT_BOARD_SIZES: Array<{ n: string; w: number; h: number }> = [
  { n: 'لوح قياسي 122×240', w: 122, h: 240 },
  { n: 'لوح قياسي 122×244', w: 122, h: 244 },
  { n: 'ماكينة UV 90×140', w: 90, h: 140 },
  { n: 'ماكينة UV 100×150', w: 100, h: 150 },
  { n: 'لوح كبير 200×300', w: 200, h: 300 },
];

export const PAPER_TYPES = ['كوشيه', 'أوفست', 'استيكر', 'كرافت', 'NCR', 'مخصوص'] as const;

export const MAOUN_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'none', label: 'بدون حساب معون' },
  { value: '100', label: 'معون 300-350 جم (100 ورقة 100×70)' },
  { value: '250', label: 'معون 150-170 جم (250 ورقة 100×70)' },
  { value: 'custom', label: 'معون مخصوص' },
];

export interface BoxServiceDef {
  key: string;
  label: string;
  priceLabel: string;
  defaultPrice: number;
  defaultOn: boolean;
  extraKey?: string;
  extraLabel?: string;
  extraDefault?: number;
}

export const BOX_SERVICES: BoxServiceDef[] = [
  { key: 'paper', label: 'الورق', priceLabel: 'سعر الشيت', defaultPrice: 2, defaultOn: true },
  { key: 'print', label: 'الطباعة', priceLabel: 'سعر ثابت', defaultPrice: 300, defaultOn: true },
  { key: 'plate', label: 'الزنكات', priceLabel: 'سعر الزنكة', defaultPrice: 100, defaultOn: true, extraKey: 'plates', extraLabel: 'عدد الزنكات', extraDefault: 4 },
  { key: 'lam', label: 'السلوفان', priceLabel: 'سعر الشيت', defaultPrice: 0.8, defaultOn: true },
  { key: 'die', label: 'الداي كات', priceLabel: 'سعر القالب', defaultPrice: 300, defaultOn: true },
  { key: 'crease', label: 'التكسير', priceLabel: 'سعر التكسير', defaultPrice: 100, defaultOn: true },
  { key: 'glue', label: 'تغرية اللسان', priceLabel: 'سعر اللسان لكل ألف', defaultPrice: 30, defaultOn: true, extraKey: 'tongues', extraLabel: 'عدد الألسنة', extraDefault: 2 },
  { key: 'assembly', label: 'التقفيل', priceLabel: 'سعر الألف', defaultPrice: 150, defaultOn: true },
  { key: 'foil', label: 'البصمة', priceLabel: 'سعر الألف', defaultPrice: 250, defaultOn: false, extraKey: 'foilplate', extraLabel: 'الكليشة', extraDefault: 400 },
  { key: 'emboss', label: 'الكفراج', priceLabel: 'سعر الألف', defaultPrice: 25, defaultOn: false, extraKey: 'embossplate', extraLabel: 'الكليشة', extraDefault: 250 },
  { key: 'window', label: 'شباك سلوفان', priceLabel: 'سعر الشباك', defaultPrice: 300, defaultOn: false, extraKey: 'windows', extraLabel: 'عدد الشبابيك', extraDefault: 1 },
  { key: 'bags', label: 'تغرية الأكياس', priceLabel: 'سعر القطعة', defaultPrice: 1, defaultOn: false, extraKey: 'bagsQty', extraLabel: 'كمية الأكياس', extraDefault: 500 },
];

export const FINISHES: Partial<Record<CategoryId, string[]>> = {
  digital: ['شرشرة', 'سلوفان', 'قص', 'تكسير', 'طي', 'داي كات', 'بصمة', 'Spot UV', 'ترقيم', 'تخريم'],
  profile: ['دبوس', 'سلوفان', 'تكسير', 'سلك', 'غراء'],
  folder: ['سلوفان', 'داي كات', 'لصق'],
  brochure: ['قص', 'طي', 'تكسير', 'سلوفان'],
  envelope: ['داي كات', 'تكسير', 'غراء', 'تقفيل'],
  note: ['سلك', 'غراء', 'سلوفان', 'قص', 'تخريم', 'تقفيل'],
  sticker: ['قص'],
  banner: ['حلقات', 'لحام'],
  acrylic: ['طباعة', 'قص ليزر', 'مسامير', 'تركيب'],
  forex: ['دبل تيب', 'CNC', 'استيكر', 'قص يدوي'],
  dtf: ['قص وتفريغ', 'كبس حراري', 'تغليف'],
  uv: ['أبيض / فارنيش', 'قص وتفريغ', 'تغليف'],
  sub: ['كبس حراري', 'قص ليزر', 'خياطة وتقفيل'],
};

export const DEFAULT_GLOBAL_SETTINGS: GlobalSettings = {
  company: 'مطبعة برو',
  phone: '',
  addr: '',
  cur: 'ر.س',
  dtype: 'pct',
  disc: 0,
  vat: 'yes',
  tax: 15,
  round: 0,
  valid: 7,
  terms: 'يبدأ التنفيذ بعد اعتماد التصميم.\nالأسعار سارية خلال مدة صلاحية العرض فقط.',
  cname: '',
  cphone: '',
  ref: '',
  notes: '',
  seq: 1,
};

export const STORAGE_KEYS = {
  categoryData: 'printpro19',
  globalSettings: 'printpro20',
  history: 'printpro20h',
  savedSizes: 'printpro20s',
  savedSheetSizes: 'printpro20sh',
} as const;
