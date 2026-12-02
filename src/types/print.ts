export type CategoryId =
  | 'digital'
  | 'profile'
  | 'folder'
  | 'brochure'
  | 'envelope'
  | 'note'
  | 'sticker'
  | 'banner'
  | 'box'
  | 'acrylic'
  | 'forex'
  | 'dtf'
  | 'uv'
  | 'sub';

export type CategoryGroup = 'commercial' | 'large' | 'specialty';

export interface CategoryDef {
  id: CategoryId;
  ar: string;
  en: string;
  group: CategoryGroup;
}

export type CategoryData = Record<string, string | number | boolean | undefined>;
export type AllCategoryData = Partial<Record<CategoryId, CategoryData>>;

export interface GlobalSettings {
  company: string;
  phone: string;
  addr: string;
  cur: string;
  dtype: 'pct' | 'fix';
  disc: number;
  vat: 'yes' | 'no';
  tax: number;
  round: number;
  valid: number;
  terms: string;
  cname: string;
  cphone: string;
  ref: string;
  notes: string;
  seq: number;
}

export interface SavedSize {
  n: string;
  a: number;
  b: number;
}

export interface SavedSheetSize {
  n: string;
  w: number;
  h: number;
}

export interface OrderRecord {
  id: number;
  d: string;
  cat: CategoryId;
  qn: string;
  cname: string;
  q: number;
  total: number;
  data: CategoryData;
}

export interface FitResult {
  x: number;
  y: number;
  c: number;
  r: number;
  count: number;
}

export interface SheetLayoutBlock {
  kind: 'sheet';
  label: string;
  sheetW: number;
  sheetH: number;
  gap: number;
  bleed?: number;
  folds?: number;
  actualMarginW?: number;
  actualMarginH?: number;
  rotated?: boolean;
  margin?: number;
  portraitLayout?: boolean;
  originBottomLeft?: boolean;
  isNotebookCover?: boolean;
  hasSpine?: boolean;
  qty: number;
  piecesPerSheet: number;
  sheetsNeeded: number;
  fit: FitResult;
  maoun?: {
    valid: boolean;
    sheetsPerBig: number;
    bigW: number;
    bigH: number;
    bigNeeded: number;
    maounCount: number;
    remainingInLast: number;
  };
}

export interface RollOption {
  w: number;
  c: number;
  r: number;
  rolls: number;
  meters: number;
  area: number;
  x: number;
  y: number;
  p: number;
  last: number;
}

export interface RollLayoutBlock {
  kind: 'roll';
  bestRollWidth: number;
  selected: RollOption;
  allOptions: RollOption[];
  netArea: number;
  isLarge: boolean;
  isTile: boolean;
  overlap: number;
  designW: number;
  designH: number;
  qty: number;
  gap: number;
  marginSide?: number;
  wasteArea?: number;
  overlapArea?: number;
  weldMeters?: number;
  isRotated?: boolean;
  pricePerUnit: number;
  pricingUnit?: 'linear' | 'sqm';
  billedArea?: number;
}

export interface BoxLayoutBlock {
  kind: 'box';
  sheetsNeeded: number;
  maounCount: number;
}

export interface BookletLayoutBlock {
  kind: 'booklet';
  sheetW: number;
  sheetH: number;
  pageW: number;
  pageH: number;
  spreadW: number;
  spreadH: number;
  margin: number;
  gutter: number;
  fit: FitResult;
  orientationLabel: 'عرضي' | 'طولي';
  spreadsPerFace: number;
  pagesPerSheet: number;
  hasCover: boolean;
  coverPages: number;
  innerPages: number;
  coverSheets: number;
  innerSheets: number;
  totalSheets: number;
  sheetsPer70x100: number;
  cover70x100: number;
  inner70x100: number;
  total70x100: number;
  innerMaounPackSize: number;
  coverMaoun: number;
  innerMaoun: number;
  totalMaoun: number;
}

export interface BoardPieceItem {
  w: number;
  h: number;
  qty: number;
  price: number;
}

export interface BoardPlacement {
  x: number;
  y: number;
  w: number;
  h: number;
  itemIdx: number;
  rotated: boolean;
}

export interface BoardSheetPlan {
  boardNumber: number;
  placements: BoardPlacement[];
  usedArea: number;
  utilizationPct: number;
}

export interface BoardLayoutBlock {
  kind: 'board';
  label: string;
  sheetW: number;
  sheetH: number;
  margin: number;
  gap: number;
  portraitLayout?: boolean;
  originBottomLeft?: boolean;
  items: BoardPieceItem[];
  boards: BoardSheetPlan[];
  totalPieces: number;
  boardsNeeded: number;
  overallUtilizationPct: number;
  unfitItemIndex: number | null;
}

export interface DtfRollItem {
  w: number;
  h: number;
  qty: number;
}

export interface DtfPlacement {
  x: number;
  y: number;
  w: number;
  h: number;
  itemIdx: number;
  rotated: boolean;
}

export interface DtfGangLayoutBlock {
  kind: 'dtfGang';
  rollW: number;
  rollLenMeters: number;
  sideMargin: number;
  gap: number;
  items: DtfRollItem[];
  totalPieces: number;
  rolls: number;
  meters: number;
  area: number;
  netArea: number;
  wasteArea: number;
  utilizationPct: number;
  previewPlacements: DtfPlacement[];
  previewHeightCm: number;
  unfitItemIndex: number | null;
  pricePerMeter: number;
}

export type LayoutBlock =
  | SheetLayoutBlock
  | RollLayoutBlock
  | BoxLayoutBlock
  | BookletLayoutBlock
  | BoardLayoutBlock
  | DtfGangLayoutBlock;

export interface CalcOutput {
  valid: boolean;
  q: number;
  qn: string;
  rows: [string, number][];
  maounList: [string, number][];
  blocks: LayoutBlock[];
  cost: number;
  preTaxBeforeDisc: number;
  discAmount: number;
  net: number;
  taxAmount: number;
  rawTotal: number;
  total: number;
  roundingAdj: number;
  reportText: string;
}
