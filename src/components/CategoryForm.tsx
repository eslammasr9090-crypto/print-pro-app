import React, { useState } from 'react';
import { BookmarkPlus, ChevronDown, Plus, Trash2 } from 'lucide-react';
import {
  BOX_SERVICES,
  DEFAULT_BOARD_SIZES,
  DEFAULT_SHEET_SIZES,
  DEFAULT_SIZES,
  FINISHES,
  MAOUN_OPTIONS,
  PAPER_TYPES,
} from '../constants/printData';
import type {
  BoardLayoutBlock,
  BookletLayoutBlock,
  CalcOutput,
  CategoryData,
  CategoryId,
  DtfGangLayoutBlock,
  GlobalSettings,
  RollLayoutBlock,
  SavedSheetSize,
  SavedSize,
  SheetLayoutBlock,
} from '../types/print';
import {
  formatMoney,
  formatNum,
  getDefaultDimA,
  getDefaultDimB,
  getDefaultQty,
  isBoardCategory,
  isRollCategory,
} from '../utils/calculator';
import { ModalDialog } from './ModalDialog';

interface CategoryFormProps {
  cat: CategoryId;
  data: CategoryData;
  calc: CalcOutput;
  savedSizes: SavedSize[];
  savedSheetSizes: SavedSheetSize[];
  settings: GlobalSettings;
  onFieldChange: (key: string, value: string | number | boolean) => void;
  onApplySize: (a: number, b: number) => void;
  onApplySheetSize: (prefix: string, w: number, h: number) => void;
  onAddSavedSize: (size: SavedSize) => void;
  onDeleteSavedSize: (index: number) => void;
  onAddSavedSheetSize: (size: SavedSheetSize) => void;
  onDeleteSavedSheetSize: (index: number) => void;
  onSettingsChange: <K extends keyof GlobalSettings>(key: K, value: GlobalSettings[K]) => void;
}

const inputCls =
  'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] font-num transition-colors hover:border-slate-300 focus:border-[#0F172A] focus:outline-none focus:ring-3 focus:ring-[#FACC15]/35';

const selectCls =
  'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] transition-colors hover:border-slate-300 focus:border-[#0F172A] focus:outline-none focus:ring-3 focus:ring-[#FACC15]/35';

const labelCls = 'block text-xs font-semibold text-slate-600';

interface ExtraServiceItem {
  name: string;
  price: string;
  unit?: 'fixed' | 'per_sheet' | 'per_unit' | 'per_1000';
}

const FolderDiagramSvg: React.FC<{ pockets: number; width: number; height: number }> = ({
  pockets,
  width,
  height,
}) => (
  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col items-center justify-center">
    <svg
      viewBox="0 0 400 210"
      className="w-full max-w-[440px] h-auto block"
      aria-label={`رسم توضيحي للفولدر ${formatNum(width)} × ${formatNum(height)} سم`}
    >
      {/* Left & Right Open Folder Panels */}
      <polygon
        points="22,16 200,32 200,192 22,176"
        fill="#E0ECFF"
        stroke="#2563EB"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      <polygon
        points="200,32 378,16 378,176 200,192"
        fill="#E0ECFF"
        stroke="#2563EB"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Left Pocket (when 2 pockets) */}
      {pockets >= 2 && (
        <polygon
          points="22,118 164,132 200,192 22,176"
          fill="#FEF08A"
          fillOpacity="0.88"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {/* Right Pocket (when 1 or 2 pockets) */}
      {pockets >= 1 && (
        <polygon
          points="200,192 236,132 378,118 378,176"
          fill="#FEF08A"
          fillOpacity="0.88"
          stroke="#2563EB"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {/* Center Fold Dashed Line */}
      <line
        x1="200"
        y1="32"
        x2="200"
        y2="192"
        stroke="#1E293B"
        strokeWidth="2"
        strokeDasharray="6 6"
      />
    </svg>
    <div className="mt-2 flex items-center gap-3 text-xs text-slate-500 font-num">
      <span>
        المقاس مفتوح: <b className="text-[#0F172A]">{formatNum(width)} × {formatNum(height)} سم</b>
      </span>
      <span aria-hidden="true">·</span>
      <span>
        {pockets === 0 ? 'بدون جيب' : pockets === 1 ? 'جيب واحد' : 'جيبان'}
      </span>
    </div>
  </div>
);

const NotebookCoverDiagramSvg: React.FC<{ spine: number }> = ({ spine }) => (
  <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col items-center justify-center">
    <svg
      viewBox="0 0 320 290"
      className="w-full max-w-[300px] h-auto block"
      aria-label={`رسم توضيحي لغلاف النوت بوك بسمك كعب ${formatNum(spine)} سم`}
    >
      {/* FRONT Panel */}
      <rect
        x="60"
        y="12"
        width="160"
        height="118"
        fill="#93C5FD"
        stroke="#2563EB"
        strokeWidth="2"
      />
      <text
        x="140"
        y="71"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="16"
        fontWeight="700"
        fill="#1E293B"
      >
        FRONT
      </text>

      {/* Spine Strip */}
      <rect
        x="60"
        y="130"
        width="160"
        height="22"
        fill="#FACC15"
        stroke="#CA8A04"
        strokeWidth="1.5"
      />
      <text
        x="234"
        y="141"
        textAnchor="start"
        dominantBaseline="central"
        fontSize="14"
        fontWeight="700"
        fill="#0F172A"
        className="font-num"
      >
        {formatNum(spine)} cm
      </text>

      {/* BACK Panel */}
      <rect
        x="60"
        y="152"
        width="160"
        height="118"
        fill="#DBEAFE"
        stroke="#2563EB"
        strokeWidth="2"
      />
      <text
        x="140"
        y="211"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="16"
        fontWeight="700"
        fill="#1E293B"
      >
        BACK
      </text>
    </svg>
  </div>
);

export const CategoryForm: React.FC<CategoryFormProps> = ({
  cat,
  data,
  calc,
  savedSizes,
  savedSheetSizes,
  settings,
  onFieldChange,
  onApplySize,
  onApplySheetSize,
  onAddSavedSize,
  onDeleteSavedSize,
  onAddSavedSheetSize,
  onDeleteSavedSheetSize,
  onSettingsChange,
}) => {
  // Element size modals
  const [sizeModalOpen, setSizeModalOpen] = useState(false);
  const [newSizeName, setNewSizeName] = useState('');
  const [sizeError, setSizeError] = useState('');
  const [deleteSizeIdx, setDeleteSizeIdx] = useState<number | null>(null);

  // Sheet / Paper size modals & state
  const [forceCustomSheet, setForceCustomSheet] = useState(false);
  const [forceCustomNoteSheets, setForceCustomNoteSheets] = useState<{ c: boolean; i: boolean }>({
    c: false,
    i: false,
  });
  const [sheetModalOpen, setSheetModalOpen] = useState(false);
  const [sheetModalDims, setSheetModalDims] = useState<{ w: number; h: number } | null>(null);
  const [newSheetName, setNewSheetName] = useState('');
  const [sheetError, setSheetError] = useState('');
  const [deleteSheetIdx, setDeleteSheetIdx] = useState<number | null>(null);

  // Collapsible secondary blocks
  const [paperDetailsOpen, setPaperDetailsOpen] = useState(false);
  const [finishesOpen, setFinishesOpen] = useState(false);

  const roll = isRollCategory(cat);
  const board = isBoardCategory(cat);
  const isBoardOrUv = board || cat === 'uv';

  const getVal = <T extends string | number | boolean>(key: string, def: T): T => {
    const val = data[key];
    return (val !== undefined && val !== '' ? val : def) as T;
  };

  const numVal = (key: string, def = 0): number => {
    const raw = data[key];
    if (raw === undefined || raw === '') return Math.max(0, def);
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  };

  const renderNumberInput = (key: string, label: string, def = 0, step = 'any') => (
    <label key={key} className={labelCls}>
      {label}
      <input
        type="number"
        min={0}
        step={step}
        value={getVal<string | number>(key, def)}
        onChange={(e) => onFieldChange(key, e.target.value)}
        className={inputCls}
      />
    </label>
  );

  const renderSelectInput = (
    key: string,
    label: string,
    def: string | number,
    options: Array<{ value: string | number; label: string }>,
    extraClass = ''
  ) => (
    <label key={key} className={`${labelCls} ${extraClass}`}>
      {label}
      <select
        value={String(getVal(key, def))}
        onChange={(e) => onFieldChange(key, e.target.value)}
        className={selectCls}
      >
        {options.map((opt) => (
          <option key={String(opt.value)} value={String(opt.value)}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );

  // Active sheet dimensions
  const activeSheetPrefix = '';
  const defaultSheetW =
    cat === 'box'
      ? 70
      : cat === 'profile' ||
        cat === 'folder' ||
        cat === 'brochure' ||
        cat === 'envelope' ||
        cat === 'note'
      ? 48.7
      : isBoardOrUv
      ? board
        ? 122
        : 90
      : 33;
  const defaultSheetH =
    cat === 'box'
      ? 100
      : cat === 'profile' ||
        cat === 'folder' ||
        cat === 'brochure' ||
        cat === 'envelope' ||
        cat === 'note'
      ? 33
      : isBoardOrUv
      ? board
        ? 240
        : 140
      : 48.7;

  const curSw = numVal('sw', defaultSheetW);
  const curSh = numVal('sh', defaultSheetH);

  const baseSheetPresets = isBoardOrUv ? DEFAULT_BOARD_SIZES : DEFAULT_SHEET_SIZES;
  const allSheetSizes = [
    ...baseSheetPresets.map((s) => ({ ...s, isDefault: true, customIdx: -1 })),
    ...savedSheetSizes.map((s, idx) => ({ ...s, isDefault: false, customIdx: idx })),
  ];

  const matchedSheetIdx = forceCustomSheet
    ? -1
    : allSheetSizes.findIndex((s) => s.w === curSw && s.h === curSh);
  const selectedCustomSheet =
    matchedSheetIdx >= 0 && !allSheetSizes[matchedSheetIdx].isDefault
      ? allSheetSizes[matchedSheetIdx]
      : null;

  const handleSheetPresetChange = (val: string) => {
    if (val === 'custom') {
      setForceCustomSheet(true);
      return;
    }
    setForceCustomSheet(false);
    const chosen = allSheetSizes[Number(val)];
    if (chosen) {
      onApplySheetSize(activeSheetPrefix, chosen.w, chosen.h);
    }
  };

  const handleOpenSaveSheetDims = (wVal: number, hVal: number) => {
    setSheetError('');
    if (!(wVal > 0 && hVal > 0)) {
      setSheetError('أدخل مقاس ورق صحيح أكبر من صفر أولاً.');
      return;
    }
    setSheetModalDims({ w: wVal, h: hVal });
    setNewSheetName('');
    setSheetModalOpen(true);
  };

  const handleOpenSaveSheet = () => {
    handleOpenSaveSheetDims(curSw, curSh);
  };

  const handleConfirmSaveSheet = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSheetName.trim();
    if (!trimmed) {
      setSheetError('اكتب اسماً لمقاس الورق.');
      return;
    }
    const dims = sheetModalDims ?? { w: curSw, h: curSh };
    onAddSavedSheetSize({ n: trimmed, w: dims.w, h: dims.h });
    setForceCustomSheet(false);
    setForceCustomNoteSheets({ c: false, i: false });
    setSheetModalDims(null);
    setSheetModalOpen(false);
  };

  const getPaperSummary = (prefix: string) => {
    const mat = String(getVal(`${prefix}mat`, 'كوشيه'));
    const gsm = numVal(`${prefix}gsm`, 350);
    const sides = String(getVal(`${prefix}sides`, 2));
    const mn = String(getVal(`${prefix}mn`, 'none'));
    const mnText = mn === 'none' ? '' : mn === 'custom' ? ' · معون مخصوص' : ` · معون ${mn}`;
    return `${mat} ${formatNum(gsm)} جم · ${sides === '1' ? 'وجه' : 'وجهان'}${mnText}`;
  };

  const renderPaperAdvancedBlock = (prefix: string) => {
    const mn = String(getVal(`${prefix}mn`, 'none'));
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderNumberInput(`${prefix}m`, 'هامش كل جانب (سم)', 0.5)}
          {renderNumberInput(`${prefix}g`, 'المسافة بين القطع (سم)', 0.5)}
          {renderNumberInput(
            `${prefix}bleed`,
            'Bleed (سم)',
            cat === 'brochure' ? 0.3 : 0
          )}
          {renderSelectInput(
            `${prefix}mat`,
            'نوع الورق',
            'كوشيه',
            PAPER_TYPES.map((t) => ({ value: t, label: t }))
          )}
          {renderNumberInput(`${prefix}gsm`, 'وزن الورق (GSM)', 350)}
          {renderSelectInput(`${prefix}sides`, 'الأوجه', 2, [
            { value: 1, label: 'وجه واحد (1)' },
            { value: 2, label: 'وجهان (2)' },
          ])}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
          {renderSelectInput(
            `${prefix}mn`,
            'نوع المعون',
            'none',
            MAOUN_OPTIONS,
            'sm:col-span-2 lg:col-span-3'
          )}
          {mn === 'custom' && (
            <>
              {renderNumberInput(`${prefix}lw`, 'عرض الورقة الكبيرة (سم)', 100)}
              {renderNumberInput(`${prefix}lh`, 'طول الورقة الكبيرة (سم)', 70)}
              {renderNumberInput(`${prefix}cnt`, 'عدد الورق في المعون', 100, '1')}
            </>
          )}
        </div>
      </div>
    );
  };

  // Element saved sizes logic
  const allElementSizes = [
    ...DEFAULT_SIZES.map((s) => ({ ...s, isDefault: true, customIdx: -1 })),
    ...savedSizes.map((s, idx) => ({ ...s, isDefault: false, customIdx: idx })),
  ];
  const curA = numVal('a', getDefaultDimA(cat));
  const curB = numVal('b', getDefaultDimB(cat));
  const currentSizeIndex = allElementSizes.findIndex((s) => s.a === curA && s.b === curB);
  const selectedCustomSize =
    currentSizeIndex >= 0 && !allElementSizes[currentSizeIndex].isDefault
      ? allElementSizes[currentSizeIndex]
      : null;

  const handleOpenSaveSize = () => {
    setSizeError('');
    if (!(curA > 0 && curB > 0)) {
      setSizeError('أدخل مقاساً صحيحاً أكبر من صفر أولاً.');
      return;
    }
    setNewSizeName('');
    setSizeModalOpen(true);
  };

  const handleConfirmSaveSize = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSizeName.trim();
    if (!trimmed) {
      setSizeError('اكتب اسماً للمقاس.');
      return;
    }
    onAddSavedSize({ n: trimmed, a: curA, b: curB });
    setSizeModalOpen(false);
  };

  const catFinishes = FINISHES[cat] ?? [];
  const activeFinishesCount =
    catFinishes.filter((_, idx) => numVal(`fin${idx}`, 0) > 0).length +
    (numVal('extraCost', 0) > 0 ? 1 : 0) +
    (typeof data.extraServicesJson === 'string' && data.extraServicesJson
      ? (() => {
          try {
            const parsed = JSON.parse(data.extraServicesJson) as Array<{ price?: string | number }>;
            return Array.isArray(parsed)
              ? parsed.filter((s) => (Number(s?.price) || 0) > 0).length
              : 0;
          } catch {
            return 0;
          }
        })()
      : 0);

  interface BoardExtraItemRow {
    a: string;
    b: string;
    q: string;
    price: string;
  }

  let extraBoardItems: BoardExtraItemRow[] = [];
  if (isBoardOrUv && typeof data.boardItemsJson === 'string' && data.boardItemsJson) {
    try {
      const parsed = JSON.parse(data.boardItemsJson) as Array<Partial<BoardExtraItemRow>>;
      if (Array.isArray(parsed)) {
        extraBoardItems = parsed.map((row) => ({
          a: row.a !== undefined ? String(row.a) : '',
          b: row.b !== undefined ? String(row.b) : '',
          q: row.q !== undefined ? String(row.q) : '1',
          price: row.price !== undefined ? String(row.price) : '0',
        }));
      }
    } catch {
      // Ignore malformed JSON
    }
  }

  const updateExtraBoardItems = (items: BoardExtraItemRow[]) => {
    onFieldChange('boardItemsJson', items.length > 0 ? JSON.stringify(items) : '');
  };

  const boardLayoutBlock = isBoardOrUv
    ? calc.blocks.find((b): b is BoardLayoutBlock => b.kind === 'board')
    : undefined;

  interface DtfExtraItemRow {
    a: string;
    b: string;
    q: string;
  }

  let extraDtfItems: DtfExtraItemRow[] = [];
  if (cat === 'dtf' && typeof data.dtfItemsJson === 'string' && data.dtfItemsJson) {
    try {
      const parsed = JSON.parse(data.dtfItemsJson) as Array<Partial<DtfExtraItemRow>>;
      if (Array.isArray(parsed)) {
        extraDtfItems = parsed.map((row) => ({
          a: row.a !== undefined ? String(row.a) : '',
          b: row.b !== undefined ? String(row.b) : '',
          q: row.q !== undefined ? String(row.q) : '1',
        }));
      }
    } catch {
      // Ignore malformed JSON
    }
  }

  const updateExtraDtfItems = (items: DtfExtraItemRow[]) => {
    onFieldChange('dtfItemsJson', items.length > 0 ? JSON.stringify(items) : '');
  };

  const dtfGangBlock =
    cat === 'dtf'
      ? calc.blocks.find((b): b is DtfGangLayoutBlock => b.kind === 'dtfGang')
      : undefined;

  const bookletResult =
    cat === 'profile'
      ? calc.blocks.find((b): b is BookletLayoutBlock => b.kind === 'booklet')
      : undefined;

  const bookletPagePresets = [
    { n: 'A5', a: 14.8, b: 21 },
    { n: 'A4', a: 21, b: 29.7 },
    { n: 'A6', a: 10.5, b: 14.85 },
    { n: 'B5', a: 17.6, b: 25 },
    { n: 'مربع 20', a: 20, b: 20 },
    ...savedSizes,
  ];
  const matchedBookletPresetIdx = bookletPagePresets.findIndex(
    (s) => s.a === curA && s.b === curB
  );

  // Folder, Brochure & Envelope shared helpers
  const activeSheetBlock =
    cat === 'folder' || cat === 'brochure' || cat === 'envelope'
      ? calc.blocks.find((b): b is SheetLayoutBlock => b.kind === 'sheet')
      : undefined;

  const printSheetOptions = [
    { n: '48.7 × 33', w: 48.7, h: 33 },
    { n: '50 × 35', w: 50, h: 35 },
    { n: '70 × 50', w: 70, h: 50 },
    { n: '100 × 70', w: 100, h: 70 },
    { n: '32 × 45', w: 32, h: 45 },
    ...savedSheetSizes,
  ];
  const matchedPrintSheetIdx = forceCustomSheet
    ? -1
    : printSheetOptions.findIndex(
        (s) => (s.w === curSw && s.h === curSh) || (s.w === curSh && s.h === curSw)
      );

  const [forceCustomBrochureSize, setForceCustomBrochureSize] = useState(false);
  const brochureSizeOptions = [
    { n: 'A4 — 21 × 29.7', a: 21, b: 29.7 },
    { n: 'A3 — 29.7 × 42', a: 29.7, b: 42 },
    { n: 'A5 — 14.85 × 21', a: 14.85, b: 21 },
    { n: 'DL — 10 × 21', a: 10, b: 21 },
    ...savedSizes.map((s) => ({ n: `${s.n} — ${formatNum(s.a)} × ${formatNum(s.b)}`, a: s.a, b: s.b })),
  ];
  const matchedBrochureSizeIdx = forceCustomBrochureSize
    ? -1
    : brochureSizeOptions.findIndex((s) => s.a === curA && s.b === curB);

  const [forceCustomEnvelopeSize, setForceCustomEnvelopeSize] = useState(false);
  const envelopeSizeOptions = [
    { n: 'DL (قياسي / A4 ثلاثي) — 11 × 22 سم', a: 11, b: 22 },
    { n: 'C6 (كروت / A6) — 11.4 × 16.2 سم', a: 11.4, b: 16.2 },
    { n: 'C5 (نصف A4 / A5) — 16.2 × 22.9 سم', a: 16.2, b: 22.9 },
    { n: 'C4 (مقاس A4 كامل) — 22.9 × 32.4 سم', a: 22.9, b: 32.4 },
    { n: 'C3 (مقاس A3 كامل) — 32.4 × 45.8 سم', a: 32.4, b: 45.8 },
    { n: 'B6 — 12.5 × 17.6 سم', a: 12.5, b: 17.6 },
    { n: 'B5 — 17.6 × 25 سم', a: 17.6, b: 25 },
    { n: 'B4 — 25 × 35.3 سم', a: 25, b: 35.3 },
    { n: '#10 (أمريكي تجاري) — 10.5 × 24.1 سم', a: 10.5, b: 24.1 },
    ...savedSizes.map((s) => ({
      n: `${s.n} — ${formatNum(s.a)} × ${formatNum(s.b)} سم`,
      a: s.a,
      b: s.b,
    })),
  ];
  const matchedEnvelopeSizeIdx = forceCustomEnvelopeSize
    ? -1
    : envelopeSizeOptions.findIndex((s) => s.a === curA && s.b === curB);
  const envelopeMode = String(getVal('mode', 'custom')) === 'ready' ? 'ready' : 'custom';

  const [forceCustomNoteSize, setForceCustomNoteSize] = useState(false);
  const noteSizeOptions = [
    { n: 'A5 — 14.85 × 21', a: 14.85, b: 21 },
    { n: 'A4 — 21 × 29.7', a: 21, b: 29.7 },
    { n: 'A6 — 10.5 × 14.85', a: 10.5, b: 14.85 },
    { n: 'B5 — 17.6 × 25', a: 17.6, b: 25 },
    ...savedSizes.map((s) => ({ n: `${s.n} — ${formatNum(s.a)} × ${formatNum(s.b)}`, a: s.a, b: s.b })),
  ];
  const matchedNoteSizeIdx = forceCustomNoteSize
    ? -1
    : noteSizeOptions.findIndex((s) => s.a === curA && s.b === curB);

  const noteCoverBlock =
    cat === 'note'
      ? calc.blocks.find((b): b is SheetLayoutBlock => b.kind === 'sheet' && b.label === 'الغلاف')
      : undefined;
  const noteInnerBlock =
    cat === 'note'
      ? calc.blocks.find((b): b is SheetLayoutBlock => b.kind === 'sheet' && b.label === 'الداخلي')
      : undefined;
  const noteBinding = String(getVal('binding', 'glue')) === 'wire' ? 'wire' : 'glue';
  const noteSpine = numVal('spine', 0.5);

  const renderNotePaperSection = (
    prefix: 'c' | 'i',
    title: string,
    defaultMat: string,
    defaultGsm: number,
    block?: SheetLayoutBlock
  ) => {
    const swVal = numVal(`${prefix}sw`, 48.7);
    const shVal = numVal(`${prefix}sh`, 33);
    const matchedIdx = forceCustomNoteSheets[prefix]
      ? -1
      : printSheetOptions.findIndex(
          (s) => (s.w === swVal && s.h === shVal) || (s.w === shVal && s.h === swVal)
        );

    return (
      <div className="pt-5 border-t border-slate-200/70 space-y-4">
        <h4 className="text-sm font-extrabold text-[#0F172A]">{title}</h4>

        <div className="flex flex-wrap items-end gap-2">
          <label className="flex-1 min-w-[210px] block text-xs font-semibold text-slate-600">
            مقاس شيت الطباعة
            <select
              value={matchedIdx >= 0 ? String(matchedIdx) : 'custom'}
              onChange={(e) => {
                const val = e.target.value;
                if (val === 'custom') {
                  setForceCustomNoteSheets((prev) => ({ ...prev, [prefix]: true }));
                  return;
                }
                setForceCustomNoteSheets((prev) => ({ ...prev, [prefix]: false }));
                const chosen = printSheetOptions[Number(val)];
                if (chosen) onApplySheetSize(prefix, chosen.w, chosen.h);
              }}
              className={selectCls}
            >
              {printSheetOptions.map((s, idx) => (
                <option key={`${s.n}-${idx}`} value={String(idx)}>
                  {formatNum(s.w)} × {formatNum(s.h)}
                  {s.n !== `${s.w} × ${s.h}` && s.n !== `${s.w}×${s.h}` ? ` (${s.n})` : ''}
                </option>
              ))}
              <option value="custom">مقاس مخصوص (أدخل الأبعاد يدوياً)</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => handleOpenSaveSheetDims(swVal, shVal)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
            title="حفظ مقاس الشيت"
          >
            <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
            <span>حفظ المقاس</span>
          </button>
        </div>

        {matchedIdx < 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className={labelCls}>
              عرض الشيت (سم)
              <input
                type="number"
                min={0}
                step="any"
                value={getVal<string | number>(`${prefix}sw`, 48.7)}
                onChange={(e) => {
                  setForceCustomNoteSheets((prev) => ({ ...prev, [prefix]: false }));
                  onFieldChange(`${prefix}sw`, e.target.value);
                }}
                className={inputCls}
              />
            </label>
            <label className={labelCls}>
              طول الشيت (سم)
              <input
                type="number"
                min={0}
                step="any"
                value={getVal<string | number>(`${prefix}sh`, 33)}
                onChange={(e) => {
                  setForceCustomNoteSheets((prev) => ({ ...prev, [prefix]: false }));
                  onFieldChange(`${prefix}sh`, e.target.value);
                }}
                className={inputCls}
              />
            </label>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {renderSelectInput(
            `${prefix}mat`,
            'نوع الورق',
            defaultMat,
            PAPER_TYPES.map((t) => ({ value: t, label: t }))
          )}
          {renderSelectInput(`${prefix}gsm`, 'الجرام GSM', defaultGsm, [
            { value: 80, label: '80 جم' },
            { value: 100, label: '100 جم' },
            { value: 120, label: '120 جم' },
            { value: 150, label: '150 جم' },
            { value: 170, label: '170 جم' },
            { value: 200, label: '200 جم' },
            { value: 250, label: '250 جم' },
            { value: 300, label: '300 جم' },
            { value: 350, label: '350 جم' },
            { value: 400, label: '400 جم' },
          ])}
        </div>

        {/* Sides Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold text-slate-600">أوجه الطباعة</span>
          <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
            {[
              { val: '1', label: 'وجه واحد' },
              { val: '2', label: 'وجهين' },
            ].map((opt) => {
              const active = String(getVal(`${prefix}sides`, 2)) === opt.val;
              return (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => onFieldChange(`${prefix}sides`, opt.val)}
                  className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                      : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {renderNumberInput(`${prefix}m`, 'الهامش (سم)', 0.5)}
          {renderNumberInput(`${prefix}g`, 'المسافة (سم)', 0.5)}
          {renderNumberInput(`${prefix}bleed`, 'Bleed (سم)', 0)}
        </div>

        {/* Imposition Stat Boxes */}
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 text-right">
            <span className="block text-xs text-slate-500">عدد القطع بالشيت</span>
            <b
              className={`mt-1 block text-lg font-extrabold font-num ${
                (block?.piecesPerSheet ?? 0) === 0 ? 'text-red-600' : 'text-[#0F172A]'
              }`}
            >
              {formatNum(block?.piecesPerSheet ?? 0)}
            </b>
          </div>
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 text-right">
            <span className="block text-xs text-slate-500">عدد الشيتات</span>
            <b className="mt-1 block text-lg font-extrabold text-[#059669] font-num">
              {formatNum(block?.sheetsNeeded ?? 0)}
            </b>
          </div>
        </div>

        {renderNumberInput(`${prefix}price`, 'سعر الشيت شامل أوجه الطباعة', 0)}

        <div className="pt-2 border-t border-slate-100">
          {renderSelectInput(`${prefix}mn`, 'نوع المعون (اختياري)', 'none', MAOUN_OPTIONS)}
          {String(getVal(`${prefix}mn`, 'none')) === 'custom' && (
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {renderNumberInput(`${prefix}lw`, 'عرض الورقة الكبيرة (سم)', 100)}
              {renderNumberInput(`${prefix}lh`, 'طول الورقة الكبيرة (سم)', 70)}
              {renderNumberInput(`${prefix}cnt`, 'عدد الورق في المعون', 100, '1')}
            </div>
          )}
        </div>
      </div>
    );
  };

  const stickerRollBlock =
    cat === 'sticker' || cat === 'banner'
      ? calc.blocks.find((b): b is RollLayoutBlock => b.kind === 'roll')
      : undefined;
  const subRollBlock =
    cat === 'sub'
      ? calc.blocks.find((b): b is RollLayoutBlock => b.kind === 'roll')
      : undefined;

  const extraServices: ExtraServiceItem[] = (() => {
    const raw = data.extraServicesJson;
    if (typeof raw !== 'string' || !raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  })();

  const updateExtraServices = (items: ExtraServiceItem[]) => {
    onFieldChange('extraServicesJson', JSON.stringify(items));
  };

  return (
    <div className="space-y-6">
      {cat === 'profile' ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="space-y-1.5 pb-4 border-b border-slate-200/70">
            <h3 className="text-base font-extrabold text-[#0F172A]">
              مونتاج بوكليت | Booklet Montage
            </h3>
            <p className="text-xs text-slate-500">
              القاعدة: صفحتان جنب بعض = سبريد واحد · صفحات/شيت ={' '}
              <span className="font-bold text-[#0F172A] font-num">
                4 × عدد السبريد/وجه
              </span>
            </p>
          </div>

          {/* Row 1: Sheet Size + Page Preset */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600">
                  مقاس الشّيت (سم) | Sheet Size
                </span>
                <div className="flex items-center gap-1.5">
                  <select
                    value={matchedSheetIdx >= 0 ? String(matchedSheetIdx) : 'custom'}
                    onChange={(e) => handleSheetPresetChange(e.target.value)}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-[#0F172A] focus:border-[#0F172A] focus:outline-none"
                    aria-label="مقاسات الشيت المحفوظة"
                  >
                    {allSheetSizes.map((s, idx) => (
                      <option key={`${s.n}-${idx}`} value={String(idx)}>
                        {s.n} ({formatNum(s.w)}×{formatNum(s.h)})
                      </option>
                    ))}
                    <option value="custom">مقاس مخصوص</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleOpenSaveSheet}
                    className="rounded-md border border-slate-200 bg-white p-1 text-[#CA8A04] hover:bg-slate-50"
                    title="حفظ مقاس الورق"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className={labelCls}>
                  العرض (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('sw', 48.7)}
                    onChange={(e) => {
                      setForceCustomSheet(false);
                      onFieldChange('sw', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  الطول (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('sh', 33)}
                    onChange={(e) => {
                      setForceCustomSheet(false);
                      onFieldChange('sh', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2.5">
              <label className={labelCls}>
                مقاس الصفحة المسبق | Preset
                <select
                  value={
                    matchedBookletPresetIdx >= 0
                      ? String(matchedBookletPresetIdx)
                      : ''
                  }
                  onChange={(e) => {
                    const idx = e.target.value;
                    if (idx === '') return;
                    const chosen = bookletPagePresets[Number(idx)];
                    if (chosen) onApplySize(chosen.a, chosen.b);
                  }}
                  className={selectCls}
                >
                  <option value="">مقاس مخصص...</option>
                  {bookletPagePresets.map((s, idx) => (
                    <option key={`${s.n}-${idx}`} value={String(idx)}>
                      {s.n} ({formatNum(s.a)} × {formatNum(s.b)})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className={labelCls}>
                  عرض الصفحة (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('a', 14.8)}
                    onChange={(e) => onFieldChange('a', e.target.value)}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  طول الصفحة (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('b', 21)}
                    onChange={(e) => onFieldChange('b', e.target.value)}
                    className={inputCls}
                  />
                </label>
              </div>
              <p className="text-[11px] text-slate-400">
                يمكنك تعديل القيم يدوياً بعد اختيار الـ Preset.
              </p>
            </div>
          </div>

          {/* Row 2: Pages, Quantity, Has Cover, Inner Wt, Margin, Gutter */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
            {renderNumberInput('pages', 'عدد الصفحات (مضاعف 4) | Pages', 12, '4')}
            {renderNumberInput('q', 'عدد النسخ | Total Quantity', 100, '1')}
            {renderSelectInput('hasCover', 'غلاف 300 جم؟ | Has Cover?', 'yes', [
              { value: 'yes', label: 'نعم (غلاف 4 صفحات 300-350 جم)' },
              { value: 'no', label: 'لا (كل الصفحات نفس الورق الداخلي)' },
            ])}
            {renderSelectInput('innerWt', 'وزن الداخلي | Inner Wt.', '250', [
              { value: '250', label: '150-170 جم' },
              { value: '100', label: '300-350 جم' },
            ])}
            {renderNumberInput('m', 'مارجن (سم) | Margin', 0)}
            {renderNumberInput('g', 'الفاصل (سم) | Gutter', 0)}
          </div>

          {/* Sheet Prices for Sidebar Quote */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
            {String(getVal('hasCover', 'yes')) !== 'no' &&
              renderNumberInput('cprice', 'سعر شيت الغلاف', 0)}
            {renderNumberInput('iprice', 'سعر شيت الداخلي', 0)}
          </div>

          {/* Montage Result Card (matching image_bd58bc3b.png) */}
          {bookletResult && (
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
                <h4 className="text-sm font-extrabold text-[#0F172A]">
                  نتيجة المونتاج | Montage Result
                </h4>
                <span className="rounded-md bg-[#0F172A] px-2 py-0.5 text-xs font-bold text-white font-num">
                  السبريد: {formatNum(bookletResult.spreadW)} ×{' '}
                  {formatNum(bookletResult.spreadH)} سم
                </span>
              </div>

              {bookletResult.spreadsPerFace === 0 || !calc.valid ? (
                <p className="text-xs font-semibold text-red-600">
                  تأكد أن عدد الصفحات من مضاعفات 4 وأن مقاس السبريد مناسب لمقاس الشيت.
                </p>
              ) : (
                <div className="divide-y divide-slate-200/80 text-sm">
                  {/* Orientation & Spreads */}
                  <div className="py-2.5 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <span className="text-slate-600">أفضل اتجاه | Orientation: </span>
                        <b className="text-[#0F172A]">{bookletResult.orientationLabel}</b>
                      </div>
                      <div>
                        <span className="text-slate-600">سبريد/وجه | Spreads/Face: </span>
                        <b className="text-[#0F172A] font-num">
                          {formatNum(bookletResult.spreadsPerFace)}
                        </b>
                      </div>
                      <div>
                        <span className="text-slate-600">صفحات/شيت | Pages/Sheet: </span>
                        <b className="text-[#059669] font-num">
                          {formatNum(bookletResult.pagesPerSheet)}
                        </b>
                      </div>
                    </div>
                  </div>

                  {/* Page Split */}
                  <div className="py-2.5">
                    <div className="text-xs font-bold text-slate-500 mb-1">
                      تقسيم الصفحات | Page Split
                    </div>
                    <div className="text-sm text-[#0F172A] font-num">
                      غلاف: <b>{formatNum(bookletResult.coverPages)}</b> صفحات – داخلي:{' '}
                      <b>{formatNum(bookletResult.innerPages)}</b> صفحة
                    </div>
                  </div>

                  {/* Sheets Needed */}
                  <div className="py-2.5">
                    <div className="text-xs font-bold text-slate-500 mb-1.5">
                      الشّيت المطلوبة | Sheets Needed
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4 font-num">
                      <span>
                        غلاف | Cover: <b>{formatNum(bookletResult.coverSheets)}</b>
                      </span>
                      <span>
                        داخلي | Inner: <b>{formatNum(bookletResult.innerSheets)}</b>
                      </span>
                      <span className="text-[#059669] font-bold">
                        الإجمالي | Total: <b>{formatNum(bookletResult.totalSheets)}</b>
                      </span>
                    </div>
                  </div>

                  {/* 70x100 Sheets */}
                  <div className="py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-slate-500">
                        أوراق 70×100 | 100×70 Sheets
                      </span>
                      <span className="text-xs text-slate-500 font-num">
                        كل ورقة 70×100 تحتوي على{' '}
                        <b className="text-[#0F172A]">
                          {formatNum(bookletResult.sheetsPer70x100)}
                        </b>{' '}
                        شيت
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-4 font-num">
                      <span>
                        غلاف | Cover: <b>{formatNum(bookletResult.cover70x100)}</b>
                      </span>
                      <span>
                        داخلي | Inner: <b>{formatNum(bookletResult.inner70x100)}</b>
                      </span>
                      <span className="text-[#059669] font-bold">
                        الإجمالي | Total: <b>{formatNum(bookletResult.total70x100)}</b>
                      </span>
                    </div>
                  </div>

                  {/* Maoun */}
                  <div className="py-2.5 space-y-1">
                    <div className="text-xs font-bold text-slate-500 mb-1">
                      المَعُون | Maoun
                    </div>
                    {bookletResult.hasCover && (
                      <div className="text-sm font-num">
                        غلاف (300-350جم):{' '}
                        <b>{formatNum(bookletResult.coverMaoun)} معون</b>
                      </div>
                    )}
                    <div className="text-sm font-num">
                      داخلي ({bookletResult.innerMaounPackSize === 100 ? '300-350' : '150-170'}
                      جم): <b>{formatNum(bookletResult.innerMaoun)} معون</b>
                    </div>
                    <div className="text-sm font-bold text-[#059669] font-num pt-0.5">
                      الإجمالي | Total: {formatNum(bookletResult.totalMaoun)} معون
                    </div>
                  </div>
                </div>
              )}

              <p className="text-[11px] text-slate-400 pt-1">
                ملحوظة: الهوامش/البليد قد تقلل الاستفادة. يمكنك تعديل القيم يدوياً بعد اختيار الـ Preset.
              </p>
            </div>
          )}
        </div>
      ) : cat === 'folder' ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="pb-3 border-b border-slate-200/70">
            <h3 className="text-base font-extrabold text-[#0F172A]">
              الفولدرات | Folders
            </h3>
          </div>

          {/* Quantity & Open Dimensions */}
          <div className="space-y-4">
            {renderNumberInput('q', 'الكمية | Quantity', 100, '1')}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {renderNumberInput('a', 'العرض مفتوح (سم)', 45)}
              {renderNumberInput('b', 'الطول (سم)', 35)}
            </div>

            {/* Pocket Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-600">نظام الجيوب</span>
              <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                {[
                  { val: 0, label: 'بدون جيب' },
                  { val: 1, label: 'جيب واحد' },
                  { val: 2, label: 'جيبان' },
                ].map((opt) => {
                  const active = numVal('pockets', 0) === opt.val;
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => onFieldChange('pockets', opt.val)}
                      className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                          : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Folder Interactive Illustration */}
            <FolderDiagramSvg
              pockets={numVal('pockets', 0)}
              width={curA}
              height={curB}
            />

            {/* Folder & Pocket Prices */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {renderNumberInput('unit', 'سعر الفولدر', 0)}
              {renderNumberInput('pocketPrice', 'سعر الجيب', 0)}
            </div>
          </div>

          {/* الطباعة | Paper */}
          <div className="pt-5 border-t border-slate-200/70 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0F172A]">
              الطباعة | Paper
            </h4>

            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 min-w-[210px] block text-xs font-semibold text-slate-600">
                مقاس شيت الطباعة
                <select
                  value={matchedPrintSheetIdx >= 0 ? String(matchedPrintSheetIdx) : 'custom'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                      setForceCustomSheet(true);
                      return;
                    }
                    setForceCustomSheet(false);
                    const chosen = printSheetOptions[Number(val)];
                    if (chosen) onApplySheetSize('', chosen.w, chosen.h);
                  }}
                  className={selectCls}
                >
                  {printSheetOptions.map((s, idx) => (
                    <option key={`${s.n}-${idx}`} value={String(idx)}>
                      {formatNum(s.w)} × {formatNum(s.h)}
                      {s.n !== `${s.w} × ${s.h}` && s.n !== `${s.w}×${s.h}` ? ` (${s.n})` : ''}
                    </option>
                  ))}
                  <option value="custom">مقاس مخصوص (أدخل الأبعاد يدوياً)</option>
                </select>
              </label>

              <button
                type="button"
                onClick={handleOpenSaveSheet}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
                title="حفظ مقاس الشيت"
              >
                <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
                <span>حفظ المقاس</span>
              </button>
            </div>

            {matchedPrintSheetIdx < 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={labelCls}>
                  عرض الشيت (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('sw', 48.7)}
                    onChange={(e) => {
                      setForceCustomSheet(false);
                      onFieldChange('sw', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  طول الشيت (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('sh', 33)}
                    onChange={(e) => {
                      setForceCustomSheet(false);
                      onFieldChange('sh', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {renderSelectInput(
                'mat',
                'نوع الورق',
                'كوشيه',
                PAPER_TYPES.map((t) => ({ value: t, label: t }))
              )}
              {renderSelectInput('gsm', 'الجرام GSM', 350, [
                { value: 150, label: '150 جم' },
                { value: 170, label: '170 جم' },
                { value: 200, label: '200 جم' },
                { value: 250, label: '250 جم' },
                { value: 300, label: '300 جم' },
                { value: 350, label: '350 جم' },
                { value: 400, label: '400 جم' },
              ])}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {renderNumberInput('m', 'الهامش (سم)', 0.5)}
              {renderNumberInput('g', 'المسافة (سم)', 0.5)}
              {renderNumberInput('bleed', 'Bleed (سم)', 0)}
            </div>

            {/* Imposition Stat Boxes */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 text-right">
                <span className="block text-xs text-slate-500">عدد القطع بالشيت</span>
                <b
                  className={`mt-1 block text-lg font-extrabold font-num ${
                    (activeSheetBlock?.piecesPerSheet ?? 0) === 0
                      ? 'text-red-600'
                      : 'text-[#0F172A]'
                  }`}
                >
                  {formatNum(activeSheetBlock?.piecesPerSheet ?? 0)}
                </b>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 text-right">
                <span className="block text-xs text-slate-500">عدد الشيتات</span>
                <b className="mt-1 block text-lg font-extrabold text-[#059669] font-num">
                  {formatNum(activeSheetBlock?.sheetsNeeded ?? 0)}
                </b>
              </div>
            </div>
          </div>

          {/* التشطيبات | Finishing */}
          <div className="pt-5 border-t border-slate-200/70 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[#0F172A]">
                التشطيبات | Finishing
              </h4>
              <span className="text-xs text-slate-500">السعر للكمية كاملة</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {catFinishes.map((fin, idx) =>
                renderNumberInput(`fin${idx}`, fin, 0)
              )}
            </div>

            {/* إضافات أخرى */}
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
              <h5 className="text-xs font-bold text-[#0F172A]">إضافات أخرى</h5>

              {extraServices.length > 0 && (
                <div className="space-y-2.5">
                  {extraServices.map((srv, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                    >
                      <label className={`${labelCls} sm:col-span-6`}>
                        اسم الخدمة
                        <input
                          type="text"
                          placeholder="مثال: بصمة أو Spot UV"
                          value={srv.name}
                          onChange={(e) => {
                            const next = [...extraServices];
                            next[idx] = { ...next[idx], name: e.target.value };
                            updateExtraServices(next);
                          }}
                          className={inputCls}
                        />
                      </label>
                      <label className={`${labelCls} sm:col-span-4`}>
                        السعر
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={srv.price}
                          onChange={(e) => {
                            const next = [...extraServices];
                            next[idx] = { ...next[idx], price: e.target.value };
                            updateExtraServices(next);
                          }}
                          className={inputCls}
                        />
                      </label>
                      <div className="sm:col-span-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const next = extraServices.filter((_, i) => i !== idx);
                            updateExtraServices(next);
                          }}
                          className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition-colors h-[38px] w-full sm:w-auto"
                          aria-label="حذف الخدمة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  updateExtraServices([
                    ...extraServices,
                    { name: '', price: '0' },
                  ])
                }
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50 hover:border-[#0F172A] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة خدمة</span>
              </button>
            </div>
          </div>

          {!calc.valid && (
            <p className="text-xs font-bold text-red-600">
              راجع المقاسات والكمية وإمكانية التنفيذ.
            </p>
          )}
        </div>
      ) : cat === 'brochure' ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="pb-3 border-b border-slate-200/70">
            <h3 className="text-base font-extrabold text-[#0F172A]">
              البروشورات | Brochures
            </h3>
          </div>

          {/* Quantity, Size & Folds */}
          <div className="space-y-4">
            {renderNumberInput('q', 'الكمية | Quantity', 1000, '1')}

            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 min-w-[210px] block text-xs font-semibold text-slate-600">
                مقاس المنتج | Size
                <select
                  value={
                    matchedBrochureSizeIdx >= 0
                      ? String(matchedBrochureSizeIdx)
                      : 'custom'
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                      setForceCustomBrochureSize(true);
                      return;
                    }
                    setForceCustomBrochureSize(false);
                    const chosen = brochureSizeOptions[Number(val)];
                    if (chosen) onApplySize(chosen.a, chosen.b);
                  }}
                  className={selectCls}
                >
                  {brochureSizeOptions.map((s, idx) => (
                    <option key={`${s.n}-${idx}`} value={String(idx)}>
                      {s.n}
                    </option>
                  ))}
                  <option value="custom">مقاس مخصص...</option>
                </select>
              </label>

              <button
                type="button"
                onClick={handleOpenSaveSize}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
                title="حفظ مقاس المنتج"
              >
                <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
                <span>حفظ المقاس</span>
              </button>
            </div>

            {matchedBrochureSizeIdx < 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={labelCls}>
                  عرض المنتج (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('a', 21)}
                    onChange={(e) => {
                      setForceCustomBrochureSize(false);
                      onFieldChange('a', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  طول المنتج (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('b', 29.7)}
                    onChange={(e) => {
                      setForceCustomBrochureSize(false);
                      onFieldChange('b', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
              </div>
            )}

            {/* Folds Selector */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-600">عدد الطيات</span>
              <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                {[
                  { val: 1, label: 'طية 1' },
                  { val: 2, label: 'طية 2' },
                  { val: 3, label: 'طية 3' },
                ].map((opt) => {
                  const active = numVal('folds', 2) === opt.val;
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => onFieldChange('folds', opt.val)}
                      className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                          : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* الطباعة | Paper */}
          <div className="pt-5 border-t border-slate-200/70 space-y-4">
            <h4 className="text-sm font-extrabold text-[#0F172A]">
              الطباعة | Paper
            </h4>

            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 min-w-[210px] block text-xs font-semibold text-slate-600">
                مقاس شيت الطباعة
                <select
                  value={matchedPrintSheetIdx >= 0 ? String(matchedPrintSheetIdx) : 'custom'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                      setForceCustomSheet(true);
                      return;
                    }
                    setForceCustomSheet(false);
                    const chosen = printSheetOptions[Number(val)];
                    if (chosen) onApplySheetSize('', chosen.w, chosen.h);
                  }}
                  className={selectCls}
                >
                  {printSheetOptions.map((s, idx) => (
                    <option key={`${s.n}-${idx}`} value={String(idx)}>
                      {formatNum(s.w)} × {formatNum(s.h)}
                      {s.n !== `${s.w} × ${s.h}` && s.n !== `${s.w}×${s.h}` ? ` (${s.n})` : ''}
                    </option>
                  ))}
                  <option value="custom">مقاس مخصوص (أدخل الأبعاد يدوياً)</option>
                </select>
              </label>

              <button
                type="button"
                onClick={handleOpenSaveSheet}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
                title="حفظ مقاس الشيت"
              >
                <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
                <span>حفظ المقاس</span>
              </button>
            </div>

            {matchedPrintSheetIdx < 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={labelCls}>
                  عرض الشيت (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('sw', 48.7)}
                    onChange={(e) => {
                      setForceCustomSheet(false);
                      onFieldChange('sw', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  طول الشيت (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('sh', 33)}
                    onChange={(e) => {
                      setForceCustomSheet(false);
                      onFieldChange('sh', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {renderSelectInput(
                'mat',
                'نوع الورق',
                'كوشيه',
                PAPER_TYPES.map((t) => ({ value: t, label: t }))
              )}
              {renderSelectInput('gsm', 'الجرام GSM', 350, [
                { value: 150, label: '150 جم' },
                { value: 170, label: '170 جم' },
                { value: 200, label: '200 جم' },
                { value: 250, label: '250 جم' },
                { value: 300, label: '300 جم' },
                { value: 350, label: '350 جم' },
                { value: 400, label: '400 جم' },
              ])}
            </div>

            {/* Sides Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-600">أوجه الطباعة</span>
              <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                {[
                  { val: '1', label: 'وجه واحد' },
                  { val: '2', label: 'وجهين' },
                ].map((opt) => {
                  const active = String(getVal('sides', 2)) === opt.val;
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => onFieldChange('sides', opt.val)}
                      className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                          : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {renderNumberInput('m', 'الهامش (سم)', 0.5)}
              {renderNumberInput('g', 'المسافة (سم)', 0.5)}
              {renderNumberInput('bleed', 'Bleed (سم)', 0.3)}
            </div>

            {/* Imposition Stat Boxes */}
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 text-right">
                <span className="block text-xs text-slate-500">عدد القطع بالشيت</span>
                <b
                  className={`mt-1 block text-lg font-extrabold font-num ${
                    (activeSheetBlock?.piecesPerSheet ?? 0) === 0
                      ? 'text-red-600'
                      : 'text-[#0F172A]'
                  }`}
                >
                  {formatNum(activeSheetBlock?.piecesPerSheet ?? 0)}
                </b>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 text-right">
                <span className="block text-xs text-slate-500">عدد الشيتات</span>
                <b className="mt-1 block text-lg font-extrabold text-[#059669] font-num">
                  {formatNum(activeSheetBlock?.sheetsNeeded ?? 0)}
                </b>
              </div>
            </div>

            {renderNumberInput('price', 'سعر الشيت شامل أوجه الطباعة', 0)}

            {/* Imposition actual margins & orientation */}
            {activeSheetBlock && activeSheetBlock.piecesPerSheet > 0 && (
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-num">
                <div>
                  <span className="text-slate-500">الهامش الفعلي: </span>
                  <b className="text-[#0F172A]">
                    {formatNum(Math.round((activeSheetBlock.actualMarginW ?? 0) * 100) / 100)} ×{' '}
                    {formatNum(Math.round((activeSheetBlock.actualMarginH ?? 0) * 100) / 100)} سم
                  </b>
                </div>
                <div>
                  <span className="text-slate-500">الاتجاه: </span>
                  <b className="text-[#0F172A]">
                    {activeSheetBlock.rotated ? 'مدوّر' : 'عادي'}
                  </b>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100">
              {renderSelectInput('mn', 'نوع المعون (اختياري)', 'none', MAOUN_OPTIONS)}
              {String(getVal('mn', 'none')) === 'custom' && (
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {renderNumberInput('lw', 'عرض الورقة الكبيرة (سم)', 100)}
                  {renderNumberInput('lh', 'طول الورقة الكبيرة (سم)', 70)}
                  {renderNumberInput('cnt', 'عدد الورق في المعون', 100, '1')}
                </div>
              )}
            </div>
          </div>

          {/* التشطيبات | Finishing */}
          <div className="pt-5 border-t border-slate-200/70 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[#0F172A]">
                التشطيبات | Finishing
              </h4>
              <span className="text-xs text-slate-500">السعر للكمية كاملة</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {catFinishes.map((fin, idx) =>
                renderNumberInput(`fin${idx}`, fin, 0)
              )}
            </div>

            {/* إضافات أخرى */}
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
              <h5 className="text-xs font-bold text-[#0F172A]">إضافات أخرى</h5>

              {extraServices.length > 0 && (
                <div className="space-y-2.5">
                  {extraServices.map((srv, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                    >
                      <label className={`${labelCls} sm:col-span-6`}>
                        اسم الخدمة
                        <input
                          type="text"
                          placeholder="مثال: بصمة أو Spot UV"
                          value={srv.name}
                          onChange={(e) => {
                            const next = [...extraServices];
                            next[idx] = { ...next[idx], name: e.target.value };
                            updateExtraServices(next);
                          }}
                          className={inputCls}
                        />
                      </label>
                      <label className={`${labelCls} sm:col-span-4`}>
                        السعر
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={srv.price}
                          onChange={(e) => {
                            const next = [...extraServices];
                            next[idx] = { ...next[idx], price: e.target.value };
                            updateExtraServices(next);
                          }}
                          className={inputCls}
                        />
                      </label>
                      <div className="sm:col-span-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const next = extraServices.filter((_, i) => i !== idx);
                            updateExtraServices(next);
                          }}
                          className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition-colors h-[38px] w-full sm:w-auto"
                          aria-label="حذف الخدمة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  updateExtraServices([
                    ...extraServices,
                    { name: '', price: '0' },
                  ])
                }
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50 hover:border-[#0F172A] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة خدمة</span>
              </button>
            </div>
          </div>

          {!calc.valid && (
            <p className="text-xs font-bold text-red-600">
              راجع المقاسات والكمية وإمكانية التنفيذ.
            </p>
          )}
        </div>
      ) : cat === 'envelope' ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="pb-3 border-b border-slate-200/70">
            <h3 className="text-base font-extrabold text-[#0F172A]">
              الأظرف | Envelopes
            </h3>
          </div>

          {/* Quantity, Mode Toggle & Envelope Size */}
          <div className="space-y-4">
            {renderNumberInput('q', 'الكمية | Quantity', 1000, '1')}

            {/* Mode Toggle: تصنيع مخصوص | جاهز */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-600">نوع التصنيع</span>
              <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                {[
                  { val: 'custom', label: 'تصنيع مخصوص' },
                  { val: 'ready', label: 'جاهز' },
                ].map((opt) => {
                  const active = envelopeMode === opt.val;
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => onFieldChange('mode', opt.val)}
                      className={`px-3.5 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                          : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 min-w-[210px] block text-xs font-semibold text-slate-600">
                {envelopeMode === 'ready'
                  ? 'مقاس الظرف الجاهز (المقاسات العالمية)'
                  : 'مقاس الظرف المغلق (المقاسات العالمية)'}
                <select
                  value={
                    matchedEnvelopeSizeIdx >= 0
                      ? String(matchedEnvelopeSizeIdx)
                      : 'custom'
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                      setForceCustomEnvelopeSize(true);
                      return;
                    }
                    setForceCustomEnvelopeSize(false);
                    const chosen = envelopeSizeOptions[Number(val)];
                    if (chosen) onApplySize(chosen.a, chosen.b);
                  }}
                  className={selectCls}
                >
                  {envelopeSizeOptions.map((s, idx) => (
                    <option key={`${s.n}-${idx}`} value={String(idx)}>
                      {s.n}
                    </option>
                  ))}
                  <option value="custom">مقاس مخصوص (أدخل الأبعاد يدوياً)</option>
                </select>
              </label>

              <button
                type="button"
                onClick={handleOpenSaveSize}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
                title="حفظ مقاس الظرف"
              >
                <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
                <span>حفظ المقاس</span>
              </button>
            </div>

            {matchedEnvelopeSizeIdx < 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={labelCls}>
                  عرض الظرف (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('a', 11)}
                    onChange={(e) => {
                      setForceCustomEnvelopeSize(true);
                      onFieldChange('a', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  طول الظرف (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('b', 22)}
                    onChange={(e) => {
                      setForceCustomEnvelopeSize(true);
                      onFieldChange('b', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
              </div>
            )}

            {envelopeMode === 'ready' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {renderNumberInput('readyCost', 'إجمالي تكلفة الأظرف', 0)}
                {renderNumberInput('print', 'إجمالي الطباعة', 0)}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {renderNumberInput('moldW', 'عرض القالب (سم)', 30)}
                  {renderNumberInput('moldH', 'طول القالب (سم)', 25)}
                </div>
                {renderNumberInput('print', 'إجمالي الطباعة', 0)}
              </div>
            )}
          </div>

          {envelopeMode === 'custom' && (
            <>
              {/* الطباعة | Paper */}
              <div className="pt-5 border-t border-slate-200/70 space-y-4">
                <h4 className="text-sm font-extrabold text-[#0F172A]">
                  الطباعة | Paper
                </h4>

                <div className="flex flex-wrap items-end gap-2">
                  <label className="flex-1 min-w-[210px] block text-xs font-semibold text-slate-600">
                    مقاس شيت الطباعة
                    <select
                      value={matchedPrintSheetIdx >= 0 ? String(matchedPrintSheetIdx) : 'custom'}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === 'custom') {
                          setForceCustomSheet(true);
                          return;
                        }
                        setForceCustomSheet(false);
                        const chosen = printSheetOptions[Number(val)];
                        if (chosen) onApplySheetSize('', chosen.w, chosen.h);
                      }}
                      className={selectCls}
                    >
                      {printSheetOptions.map((s, idx) => (
                        <option key={`${s.n}-${idx}`} value={String(idx)}>
                          {formatNum(s.w)} × {formatNum(s.h)}
                          {s.n !== `${s.w} × ${s.h}` && s.n !== `${s.w}×${s.h}` ? ` (${s.n})` : ''}
                        </option>
                      ))}
                      <option value="custom">مقاس مخصوص (أدخل الأبعاد يدوياً)</option>
                    </select>
                  </label>

                  <button
                    type="button"
                    onClick={handleOpenSaveSheet}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
                    title="حفظ مقاس الشيت"
                  >
                    <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
                    <span>حفظ المقاس</span>
                  </button>
                </div>

                {matchedPrintSheetIdx < 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className={labelCls}>
                      عرض الشيت (سم)
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={getVal<string | number>('sw', 48.7)}
                        onChange={(e) => {
                          setForceCustomSheet(false);
                          onFieldChange('sw', e.target.value);
                        }}
                        className={inputCls}
                      />
                    </label>
                    <label className={labelCls}>
                      طول الشيت (سم)
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={getVal<string | number>('sh', 33)}
                        onChange={(e) => {
                          setForceCustomSheet(false);
                          onFieldChange('sh', e.target.value);
                        }}
                        className={inputCls}
                      />
                    </label>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {renderSelectInput(
                    'mat',
                    'نوع الورق',
                    'كوشيه',
                    PAPER_TYPES.map((t) => ({ value: t, label: t }))
                  )}
                  {renderSelectInput('gsm', 'الجرام GSM', 350, [
                    { value: 150, label: '150 جم' },
                    { value: 170, label: '170 جم' },
                    { value: 200, label: '200 جم' },
                    { value: 250, label: '250 جم' },
                    { value: 300, label: '300 جم' },
                    { value: 350, label: '350 جم' },
                    { value: 400, label: '400 جم' },
                  ])}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {renderNumberInput('m', 'الهامش (سم)', 0.5)}
                  {renderNumberInput('g', 'المسافة (سم)', 0.5)}
                  {renderNumberInput('bleed', 'Bleed (سم)', 0)}
                </div>

                {/* Imposition Stat Boxes */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 text-right">
                    <span className="block text-xs text-slate-500">عدد القطع بالشيت</span>
                    <b
                      className={`mt-1 block text-lg font-extrabold font-num ${
                        (activeSheetBlock?.piecesPerSheet ?? 0) === 0
                          ? 'text-red-600'
                          : 'text-[#0F172A]'
                      }`}
                    >
                      {formatNum(activeSheetBlock?.piecesPerSheet ?? 0)}
                    </b>
                  </div>
                  <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 text-right">
                    <span className="block text-xs text-slate-500">عدد الشيتات</span>
                    <b className="mt-1 block text-lg font-extrabold text-[#059669] font-num">
                      {formatNum(activeSheetBlock?.sheetsNeeded ?? 0)}
                    </b>
                  </div>
                </div>

                {/* Imposition actual margins & orientation */}
                {activeSheetBlock && activeSheetBlock.piecesPerSheet > 0 && (
                  <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs font-num">
                    <div>
                      <span className="text-slate-500">الهامش الفعلي: </span>
                      <b className="text-[#0F172A]">
                        {formatNum(Math.round((activeSheetBlock.actualMarginW ?? 0) * 100) / 100)} ×{' '}
                        {formatNum(Math.round((activeSheetBlock.actualMarginH ?? 0) * 100) / 100)} سم
                      </b>
                    </div>
                    <div>
                      <span className="text-slate-500">الاتجاه: </span>
                      <b className="text-[#0F172A]">
                        {activeSheetBlock.rotated ? 'مدوّر' : 'عادي'}
                      </b>
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-100">
                  {renderSelectInput('mn', 'نوع المعون (اختياري)', 'none', MAOUN_OPTIONS)}
                  {String(getVal('mn', 'none')) === 'custom' && (
                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
                      {renderNumberInput('lw', 'عرض الورقة الكبيرة (سم)', 100)}
                      {renderNumberInput('lh', 'طول الورقة الكبيرة (سم)', 70)}
                      {renderNumberInput('cnt', 'عدد الورق في المعون', 100, '1')}
                    </div>
                  )}
                </div>
              </div>

              {/* التشطيبات | Finishing */}
              <div className="pt-5 border-t border-slate-200/70 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-[#0F172A]">
                    التشطيبات | Finishing
                  </h4>
                  <span className="text-xs text-slate-500">السعر للكمية كاملة</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {catFinishes.map((fin, idx) =>
                    renderNumberInput(`fin${idx}`, fin, 0)
                  )}
                </div>
              </div>
            </>
          )}

          {/* إضافات أخرى */}
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
            <h5 className="text-xs font-bold text-[#0F172A]">إضافات أخرى</h5>

            {extraServices.length > 0 && (
              <div className="space-y-2.5">
                {extraServices.map((srv, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                  >
                    <label className={`${labelCls} sm:col-span-6`}>
                      اسم الخدمة
                      <input
                        type="text"
                        placeholder="مثال: بصمة أو Spot UV"
                        value={srv.name}
                        onChange={(e) => {
                          const next = [...extraServices];
                          next[idx] = { ...next[idx], name: e.target.value };
                          updateExtraServices(next);
                        }}
                        className={inputCls}
                      />
                    </label>
                    <label className={`${labelCls} sm:col-span-4`}>
                      السعر
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={srv.price}
                        onChange={(e) => {
                          const next = [...extraServices];
                          next[idx] = { ...next[idx], price: e.target.value };
                          updateExtraServices(next);
                        }}
                        className={inputCls}
                      />
                    </label>
                    <div className="sm:col-span-2 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const next = extraServices.filter((_, i) => i !== idx);
                          updateExtraServices(next);
                        }}
                        className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition-colors h-[38px] w-full sm:w-auto"
                        aria-label="حذف الخدمة"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                updateExtraServices([
                  ...extraServices,
                  { name: '', price: '0' },
                ])
              }
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50 hover:border-[#0F172A] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة خدمة</span>
            </button>
          </div>

          {!calc.valid && (
            <p className="text-xs font-bold text-red-600">
              راجع المقاسات والكمية وإمكانية التنفيذ.
            </p>
          )}
        </div>
      ) : cat === 'note' ? (
        <div className="space-y-6">
          {/* Header */}
          <div className="pb-3 border-b border-slate-200/70">
            <h3 className="text-base font-extrabold text-[#0F172A]">
              النوت بوك | Notebooks
            </h3>
          </div>

          {/* Quantity, Size, Leaves, Binding, Spine & Diagram */}
          <div className="space-y-4">
            {renderNumberInput('q', 'الكمية | Quantity', 100, '1')}

            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 min-w-[210px] block text-xs font-semibold text-slate-600">
                مقاس المنتج | Size
                <select
                  value={matchedNoteSizeIdx >= 0 ? String(matchedNoteSizeIdx) : 'custom'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'custom') {
                      setForceCustomNoteSize(true);
                      return;
                    }
                    setForceCustomNoteSize(false);
                    const chosen = noteSizeOptions[Number(val)];
                    if (chosen) onApplySize(chosen.a, chosen.b);
                  }}
                  className={selectCls}
                >
                  {noteSizeOptions.map((s, idx) => (
                    <option key={`${s.n}-${idx}`} value={String(idx)}>
                      {s.n}
                    </option>
                  ))}
                  <option value="custom">مقاس مخصص...</option>
                </select>
              </label>

              <button
                type="button"
                onClick={handleOpenSaveSize}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
                title="حفظ مقاس المنتج"
              >
                <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
                <span>حفظ المقاس</span>
              </button>
            </div>

            {matchedNoteSizeIdx < 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={labelCls}>
                  عرض المنتج (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('a', 14.85)}
                    onChange={(e) => {
                      setForceCustomNoteSize(false);
                      onFieldChange('a', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
                <label className={labelCls}>
                  طول المنتج (سم)
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={getVal<string | number>('b', 21)}
                    onChange={(e) => {
                      setForceCustomNoteSize(false);
                      onFieldChange('b', e.target.value);
                    }}
                    className={inputCls}
                  />
                </label>
              </div>
            )}

            {renderNumberInput('leaves', 'عدد الأوراق الداخلية', 50, '1')}

            {/* Binding Selector: غراء | سلك */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-600">التقفيل</span>
              <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                {[
                  { val: 'glue', label: 'غراء' },
                  { val: 'wire', label: 'سلك' },
                ].map((opt) => {
                  const active = noteBinding === opt.val;
                  return (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => onFieldChange('binding', opt.val)}
                      className={`px-3.5 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                          : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {noteBinding === 'glue' && (
              <>
                {renderNumberInput('spine', 'سمك الكعب (سم)', 0.5)}
                <NotebookCoverDiagramSvg spine={noteSpine} />
              </>
            )}

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-slate-500 font-semibold">مقاس الغلاف</span>
              <b className="text-[#0F172A] font-num">
                {formatNum(curA)} ×{' '}
                {formatNum(noteBinding === 'glue' ? 2 * curB + noteSpine : curB)} سم
              </b>
            </div>
          </div>

          {/* الغلاف | Paper */}
          {renderNotePaperSection('c', 'الغلاف | Paper', 'كوشيه', 350, noteCoverBlock)}

          {/* الداخلي | Paper */}
          {renderNotePaperSection('i', 'الداخلي | Paper', 'أوفست', 150, noteInnerBlock)}

          {/* التشطيبات | Finishing */}
          <div className="pt-5 border-t border-slate-200/70 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-extrabold text-[#0F172A]">
                التشطيبات | Finishing
              </h4>
              <span className="text-xs text-slate-500">السعر للكمية كاملة</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {catFinishes.map((fin, idx) =>
                renderNumberInput(`fin${idx}`, fin, 0)
              )}
            </div>

            {/* إضافات أخرى */}
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
              <h5 className="text-xs font-bold text-[#0F172A]">إضافات أخرى</h5>

              {extraServices.length > 0 && (
                <div className="space-y-2.5">
                  {extraServices.map((srv, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                    >
                      <label className={`${labelCls} sm:col-span-6`}>
                        اسم الخدمة
                        <input
                          type="text"
                          placeholder="مثال: بصمة أو Spot UV"
                          value={srv.name}
                          onChange={(e) => {
                            const next = [...extraServices];
                            next[idx] = { ...next[idx], name: e.target.value };
                            updateExtraServices(next);
                          }}
                          className={inputCls}
                        />
                      </label>
                      <label className={`${labelCls} sm:col-span-4`}>
                        السعر
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={srv.price}
                          onChange={(e) => {
                            const next = [...extraServices];
                            next[idx] = { ...next[idx], price: e.target.value };
                            updateExtraServices(next);
                          }}
                          className={inputCls}
                        />
                      </label>
                      <div className="sm:col-span-2 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const next = extraServices.filter((_, i) => i !== idx);
                            updateExtraServices(next);
                          }}
                          className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition-colors h-[38px] w-full sm:w-auto"
                          aria-label="حذف الخدمة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  updateExtraServices([
                    ...extraServices,
                    { name: '', price: '0' },
                  ])
                }
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50 hover:border-[#0F172A] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة خدمة</span>
              </button>
            </div>
          </div>

          {!calc.valid && (
            <p className="text-xs font-bold text-red-600">
              راجع المقاسات والكمية وإمكانية التنفيذ.
            </p>
          )}
        </div>
      ) : cat === 'sticker' ? (
        (() => {
          const stickerMode = String(getVal('mode', 'normal')) === 'tile' ? 'tile' : 'normal';
          const stickerBestW = stickerRollBlock?.bestRollWidth ?? 107;
          const stickerSelected = stickerRollBlock?.selected;
          const stickerNetArea = stickerRollBlock?.netArea ?? 0;
          const stickerOverlapArea = stickerRollBlock?.overlapArea ?? 0;
          const stickerAllowRotate =
            data.allowRotate === undefined ? true : Boolean(data.allowRotate);
          const stickerPriceVal = numVal('price', 0);
          const stickerAreaMode = String(getVal('area', 'net'));
          const stickerNetCost = stickerNetArea * stickerPriceVal;
          const stickerGrossCost = (stickerSelected?.area ?? 0) * stickerPriceVal;
          const stickerRw = String(getVal('rw', 'auto'));

          return (
            <div className="space-y-6">
              {/* Header */}
              <div className="pb-3 border-b border-slate-200/70">
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  الاستيكرات | Stickers
                </h3>
              </div>

              {/* Quantity & Mode Toggle */}
              <div className="space-y-4">
                {renderNumberInput('q', 'الكمية | Quantity', 1, '1')}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-600">نظام المونتاج</span>
                  <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                    {[
                      { val: 'normal', label: 'مونتاج عادي' },
                      { val: 'tile', label: 'تقسيم بالعرض' },
                    ].map((opt) => {
                      const active = stickerMode === opt.val;
                      return (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => onFieldChange('mode', opt.val)}
                          className={`px-3.5 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                              : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Width & Length */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {renderNumberInput('a', 'العرض (سم)', 85)}
                  {renderNumberInput('b', 'الطول (سم)', 200)}
                </div>

                {/* Roll Width & Length */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-600">
                        عرض الرول
                      </span>
                      {stickerRw !== 'auto' && (
                        <button
                          type="button"
                          onClick={() => onFieldChange('rw', 'auto')}
                          className="text-[11px] font-bold text-[#059669] hover:underline"
                        >
                          اختيار الأنسب ({formatNum(stickerBestW)} سم)
                        </button>
                      )}
                    </div>
                    <select
                      value={stickerRw}
                      onChange={(e) => onFieldChange('rw', e.target.value)}
                      className={selectCls}
                      aria-label="عرض الرول"
                    >
                      <option value="auto">
                        تلقائي — أنسب رول ({formatNum(stickerBestW)} سم)
                      </option>
                      <option value="107">107 سم</option>
                      <option value="124">124 سم</option>
                      <option value="137">137 سم</option>
                      <option value="150">150 سم</option>
                      <option value="custom">مقاس خاص</option>
                    </select>
                  </div>
                  {renderNumberInput('rl', 'طول الرول (متر)', 50)}
                </div>

                {stickerRw === 'custom' &&
                  renderNumberInput('custom', 'عرض الرول الخاص (سم)', 150)}

                {stickerMode === 'normal' ? (
                  <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs font-bold text-[#0F172A] pt-1">
                    <input
                      type="checkbox"
                      checked={stickerAllowRotate}
                      onChange={(e) => onFieldChange('allowRotate', e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 accent-[#0F172A] focus:ring-[#FACC15]"
                    />
                    <span>السماح بالتدوير</span>
                  </label>
                ) : (
                  renderNumberInput('ov', 'Overlap (سم)', 2)
                )}
              </div>

              {/* Imposition Metrics & Pricing */}
              {stickerSelected && (
                <div className="pt-5 border-t border-slate-200/70 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-extrabold text-[#0F172A]">
                      المساحة والتسعير
                    </h4>
                    {stickerMode === 'normal' && (
                      <span className="text-xs text-slate-500">
                        {stickerRollBlock?.isRotated ? 'اتجاه تدوير 90°' : 'اتجاه عادي'}
                      </span>
                    )}
                  </div>

                  {stickerMode === 'tile' && (
                    <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 space-y-2 text-xs font-num">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">عدد التقسيمات لكل تصميم</span>
                        <b className="text-[#0F172A]">{formatNum(stickerSelected.c)}</b>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">آخر قطعة</span>
                        <b className="text-[#0F172A]">
                          {formatNum(Number(stickerSelected.last.toFixed(2)))} ×{' '}
                          {formatNum(stickerRollBlock?.designH ?? 200)} سم
                        </b>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">مساحة الأوفر لاب</span>
                        <b className="text-[#0F172A]">
                          {formatNum(Number(stickerOverlapArea.toFixed(3)))} م²
                        </b>
                      </div>
                    </div>
                  )}

                  {/* Pricing per m² & area mode */}
                  <div className="space-y-3 pt-1">
                    {renderNumberInput('price', 'سعر المتر المربع', 0)}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-slate-600">احتساب المساحة</span>
                      <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                        {[
                          { val: 'net', label: 'بدون هدر' },
                          { val: 'gross', label: 'بالهدر' },
                          { val: 'manual', label: 'يدوي' },
                        ].map((opt) => {
                          const active = stickerAreaMode === opt.val;
                          return (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => onFieldChange('area', opt.val)}
                              className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                                active
                                  ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                                  : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {stickerAreaMode === 'manual' &&
                      renderNumberInput('manual', 'المساحة اليدوية (م²)', 0)}

                    <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 space-y-2 text-xs font-num">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">السعر بدون هدر</span>
                        <b className="text-[#0F172A]">{formatMoney(stickerNetCost)}</b>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">السعر بالهدر</span>
                        <b className="text-[#0F172A]">{formatMoney(stickerGrossCost)}</b>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* التشطيبات | Finishing */}
              <div className="pt-5 border-t border-slate-200/70 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-[#0F172A]">
                    التشطيبات | Finishing
                  </h4>
                  <span className="text-xs text-slate-500">السعر للكمية كاملة</span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {catFinishes.map((fin, idx) => renderNumberInput(`fin${idx}`, fin, 0))}
                </div>

                {/* إضافات أخرى */}
                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
                  <h5 className="text-xs font-bold text-[#0F172A]">إضافات أخرى</h5>

                  {extraServices.length > 0 && (
                    <div className="space-y-2.5">
                      {extraServices.map((srv, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                        >
                          <label className={`${labelCls} sm:col-span-6`}>
                            اسم الخدمة
                            <input
                              type="text"
                              placeholder="مثال: سلوفان أو تفريغ"
                              value={srv.name}
                              onChange={(e) => {
                                const next = [...extraServices];
                                next[idx] = { ...next[idx], name: e.target.value };
                                updateExtraServices(next);
                              }}
                              className={inputCls}
                            />
                          </label>
                          <label className={`${labelCls} sm:col-span-4`}>
                            السعر
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={srv.price}
                              onChange={(e) => {
                                const next = [...extraServices];
                                next[idx] = { ...next[idx], price: e.target.value };
                                updateExtraServices(next);
                              }}
                              className={inputCls}
                            />
                          </label>
                          <div className="sm:col-span-2 flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                const next = extraServices.filter((_, i) => i !== idx);
                                updateExtraServices(next);
                              }}
                              className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition-colors h-[38px] w-full sm:w-auto"
                              aria-label="حذف الخدمة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      updateExtraServices([...extraServices, { name: '', price: '0' }])
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50 hover:border-[#0F172A] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة خدمة</span>
                  </button>
                </div>
              </div>

              {!calc.valid && (
                <p className="text-xs font-bold text-red-600">
                  {!stickerSelected && stickerMode === 'normal'
                    ? 'المقاس أكبر من عرض الرولات المتاحة — اختر «تقسيم بالعرض» أو «مقاس خاص».'
                    : 'راجع المقاسات والكمية وإمكانية التنفيذ.'}
                </p>
              )}
            </div>
          );
        })()
      ) : cat === 'banner' ? (
        (() => {
          const bannerMode = String(getVal('mode', 'normal')) === 'tile' ? 'tile' : 'normal';
          const bannerBestW = stickerRollBlock?.bestRollWidth ?? 220;
          const bannerSelected = stickerRollBlock?.selected;
          const bannerNetArea = stickerRollBlock?.netArea ?? 0;
          const bannerOverlapArea = stickerRollBlock?.overlapArea ?? 0;
          const bannerWeldMeters = stickerRollBlock?.weldMeters ?? 0;
          const bannerAllowRotate =
            data.allowRotate === undefined ? true : Boolean(data.allowRotate);
          const bannerPriceVal = numVal('price', 0);
          const bannerAreaMode = String(getVal('area', 'net'));
          const bannerNetCost = bannerNetArea * bannerPriceVal;
          const bannerGrossCost = (bannerSelected?.area ?? 0) * bannerPriceVal;
          const bannerRw = String(getVal('rw', 'auto'));

          return (
            <div className="space-y-6">
              {/* Header */}
              <div className="pb-3 border-b border-slate-200/70">
                <h3 className="text-base font-extrabold text-[#0F172A]">
                  البنرات | Banners
                </h3>
              </div>

              {/* Quantity & Mode Toggle */}
              <div className="space-y-4">
                {renderNumberInput('q', 'الكمية | Quantity', 1, '1')}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-600">نظام المونتاج</span>
                  <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                    {[
                      { val: 'normal', label: 'مونتاج عادي' },
                      { val: 'tile', label: 'تقسيم بالعرض' },
                    ].map((opt) => {
                      const active = bannerMode === opt.val;
                      return (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => onFieldChange('mode', opt.val)}
                          className={`px-3.5 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                              : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Width & Length */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {renderNumberInput('a', 'العرض (سم)', 85)}
                  {renderNumberInput('b', 'الطول (سم)', 200)}
                </div>

                {/* Roll Width & Length */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-600">
                        عرض الرول
                      </span>
                      {bannerRw !== 'auto' && (
                        <button
                          type="button"
                          onClick={() => onFieldChange('rw', 'auto')}
                          className="text-[11px] font-bold text-[#059669] hover:underline"
                        >
                          اختيار الأنسب ({formatNum(bannerBestW)} سم)
                        </button>
                      )}
                    </div>
                    <select
                      value={bannerRw}
                      onChange={(e) => onFieldChange('rw', e.target.value)}
                      className={selectCls}
                      aria-label="عرض الرول"
                    >
                      <option value="auto">
                        تلقائي — أنسب رول ({formatNum(bannerBestW)} سم)
                      </option>
                      {[112, 137, 160, 220, 280, 320, 420, 500].map((w) => (
                        <option key={w} value={String(w)}>
                          {w} سم
                        </option>
                      ))}
                      <option value="custom">مقاس خاص</option>
                    </select>
                  </div>
                  {renderNumberInput('rl', 'طول الرول (متر)', 50)}
                </div>

                {bannerRw === 'custom' &&
                  renderNumberInput('custom', 'عرض الرول الخاص (سم)', 150)}

                {bannerMode === 'normal' ? (
                  <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs font-bold text-[#0F172A] pt-1">
                    <input
                      type="checkbox"
                      checked={bannerAllowRotate}
                      onChange={(e) => onFieldChange('allowRotate', e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 accent-[#0F172A] focus:ring-[#FACC15]"
                    />
                    <span>السماح بالتدوير</span>
                  </label>
                ) : (
                  renderNumberInput('ov', 'Overlap (سم)', 5)
                )}
              </div>

              {/* Imposition Metrics & Pricing */}
              {bannerSelected && (
                <div className="pt-5 border-t border-slate-200/70 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-extrabold text-[#0F172A]">
                      المساحة والتسعير
                    </h4>
                    {bannerMode === 'normal' && (
                      <span className="text-xs text-slate-500">
                        {stickerRollBlock?.isRotated ? 'اتجاه تدوير 90°' : 'اتجاه عادي'}
                      </span>
                    )}
                  </div>

                  {bannerMode === 'tile' && (
                    <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 space-y-2 text-xs font-num">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">عدد التقسيمات لكل تصميم</span>
                        <b className="text-[#0F172A]">{formatNum(bannerSelected.c)}</b>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">آخر قطعة</span>
                        <b className="text-[#0F172A]">
                          {formatNum(Number(bannerSelected.last.toFixed(2)))} ×{' '}
                          {formatNum(stickerRollBlock?.designH ?? 200)} سم
                        </b>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">طول اللحامات</span>
                        <b className="text-[#0F172A]">
                          {formatNum(Number(bannerWeldMeters.toFixed(2)))} م
                        </b>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">مساحة الأوفر لاب</span>
                        <b className="text-[#0F172A]">
                          {formatNum(Number(bannerOverlapArea.toFixed(3)))} م²
                        </b>
                      </div>
                    </div>
                  )}

                  {/* Pricing per m² & area mode */}
                  <div className="space-y-3 pt-1">
                    {renderNumberInput('price', 'سعر المتر المربع', 0)}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-semibold text-slate-600">احتساب المساحة</span>
                      <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                        {[
                          { val: 'net', label: 'بدون هدر' },
                          { val: 'gross', label: 'بالهدر' },
                          { val: 'manual', label: 'يدوي' },
                        ].map((opt) => {
                          const active = bannerAreaMode === opt.val;
                          return (
                            <button
                              key={opt.val}
                              type="button"
                              onClick={() => onFieldChange('area', opt.val)}
                              className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                                active
                                  ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                                  : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {bannerAreaMode === 'manual' &&
                      renderNumberInput('manual', 'المساحة اليدوية (م²)', 0)}

                    <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 space-y-2 text-xs font-num">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">السعر بدون هدر</span>
                        <b className="text-[#0F172A]">{formatMoney(bannerNetCost)}</b>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500">السعر بالهدر</span>
                        <b className="text-[#0F172A]">{formatMoney(bannerGrossCost)}</b>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* التشطيبات | Finishing */}
              <div className="pt-5 border-t border-slate-200/70 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-sm font-extrabold text-[#0F172A]">
                    التشطيبات | Finishing
                  </h4>
                  <span className="text-xs text-slate-500">السعر للكمية كاملة</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {catFinishes.map((fin, idx) => renderNumberInput(`fin${idx}`, fin, 0))}
                </div>

                {/* إضافات أخرى */}
                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
                  <h5 className="text-xs font-bold text-[#0F172A]">إضافات أخرى</h5>

                  {extraServices.length > 0 && (
                    <div className="space-y-2.5">
                      {extraServices.map((srv, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                        >
                          <label className={`${labelCls} sm:col-span-6`}>
                            اسم الخدمة
                            <input
                              type="text"
                              placeholder="مثال: شد على فريم أو تركيب"
                              value={srv.name}
                              onChange={(e) => {
                                const next = [...extraServices];
                                next[idx] = { ...next[idx], name: e.target.value };
                                updateExtraServices(next);
                              }}
                              className={inputCls}
                            />
                          </label>
                          <label className={`${labelCls} sm:col-span-4`}>
                            السعر
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={srv.price}
                              onChange={(e) => {
                                const next = [...extraServices];
                                next[idx] = { ...next[idx], price: e.target.value };
                                updateExtraServices(next);
                              }}
                              className={inputCls}
                            />
                          </label>
                          <div className="sm:col-span-2 flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                const next = extraServices.filter((_, i) => i !== idx);
                                updateExtraServices(next);
                              }}
                              className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition-colors h-[38px] w-full sm:w-auto"
                              aria-label="حذف الخدمة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      updateExtraServices([...extraServices, { name: '', price: '0' }])
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50 hover:border-[#0F172A] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة خدمة</span>
                  </button>
                </div>
              </div>

              {!calc.valid && (
                <p className="text-xs font-bold text-red-600">
                  {!bannerSelected && bannerMode === 'normal'
                    ? 'المقاس أكبر من عرض الرولات المتاحة — اختر «تقسيم بالعرض» أو «مقاس خاص».'
                    : 'راجع المقاسات والكمية وإمكانية التنفيذ.'}
                </p>
              )}
            </div>
          );
        })()
      ) : (
        <>
      {/* SECTION 1 (RIGHT BELOW CHART): مقاسات الورق / الخامة (محفوظة + مقاس مخصوص) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#0F172A]">
            {roll
              ? 'مقاسات الرول'
              : isBoardOrUv
              ? 'مقاسات اللوح / الماكينة'
              : 'مقاسات الورق والشيت'}
          </h3>
        </div>

        {roll ? (
          <div className="space-y-4">
            {cat === 'sub' && (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-600">نظام الحساب</span>
                <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                  {[
                    { val: 'linear', label: 'متر طولي' },
                    { val: 'sqm', label: 'متر مربع' },
                  ].map((opt) => {
                    const currentMode =
                      String(getVal('subPricingMode', 'linear')) === 'sqm' ? 'sqm' : 'linear';
                    const active = currentMode === opt.val;
                    return (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() => onFieldChange('subPricingMode', opt.val)}
                        className={`px-3.5 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                            : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {renderNumberInput('rw', 'عرض الرول (سم)', cat === 'sub' ? 150 : 60)}
              {renderNumberInput(
                'rl',
                'طول الرول (متر)',
                cat === 'sub' ? 22 : 30
              )}
              {renderNumberInput(
                'price',
                cat === 'sub' && String(getVal('subPricingMode', 'linear')) === 'sqm'
                  ? 'سعر المتر المربع'
                  : 'سعر المتر الطولي',
                0
              )}
            </div>

            {cat === 'sub' && String(getVal('subPricingMode', 'linear')) === 'sqm' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-600">احتساب المساحة</span>
                  <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
                    {[
                      { val: 'net', label: 'بدون هدر' },
                      { val: 'gross', label: 'بالهدر' },
                      { val: 'manual', label: 'يدوي' },
                    ].map((opt) => {
                      const active = String(getVal('area', 'net')) === opt.val;
                      return (
                        <button
                          key={opt.val}
                          type="button"
                          onClick={() => onFieldChange('area', opt.val)}
                          className={`px-3 py-1.5 text-xs rounded-md transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                              : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {String(getVal('area', 'net')) === 'manual' &&
                  renderNumberInput('manual', 'المساحة اليدوية (م²)', 0)}
              </div>
            )}

            {cat === 'sub' && subRollBlock && (
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs font-num">
                <div className="flex sm:flex-col items-center sm:items-start justify-between gap-1">
                  <span className="text-slate-500">المتر الطولي</span>
                  <b className="text-[#0F172A] text-sm">
                    {formatNum(Number(subRollBlock.selected.meters.toFixed(2)))} م
                  </b>
                </div>
                <div className="flex sm:flex-col items-center sm:items-start justify-between gap-1">
                  <span className="text-slate-500">المتر المربع (بدون هدر)</span>
                  <b className="text-[#0F172A] text-sm">
                    {formatNum(Number(subRollBlock.netArea.toFixed(2)))} م²
                  </b>
                </div>
                <div className="flex sm:flex-col items-center sm:items-start justify-between gap-1">
                  <span className="text-slate-500">المتر المربع (بالهدر)</span>
                  <b className="text-[#059669] text-sm">
                    {formatNum(Number(subRollBlock.selected.area.toFixed(2)))} م²
                  </b>
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPaperDetailsOpen((p) => !p)}
                className="w-full flex items-center justify-between text-right py-1 text-xs font-bold text-slate-600 hover:text-[#0F172A] transition-colors"
              >
                <span>خيارات الهوامش، المسافات، والتقسيم المتقدمة</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${
                    paperDetailsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {paperDetailsOpen && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {renderNumberInput('m', 'إجمالي هامش العرض (سم)', 1)}
                  {renderNumberInput('g', 'المسافة (سم)', 0.5)}
                  {renderNumberInput('extra', 'هدر إضافي %', 0)}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Saved Paper/Sheet Presets Bar + Custom Option */}
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 min-w-[210px] block text-xs font-semibold text-slate-600">
                {isBoardOrUv ? 'مقاسات اللوح المحفوظة' : 'مقاسات الورق المحفوظة'}
                <select
                  value={matchedSheetIdx >= 0 ? String(matchedSheetIdx) : 'custom'}
                  onChange={(e) => handleSheetPresetChange(e.target.value)}
                  className={selectCls}
                >
                  {allSheetSizes.map((s, idx) => (
                    <option key={`${s.n}-${idx}`} value={String(idx)}>
                      {s.n} ({formatNum(s.w)} × {formatNum(s.h)} سم)
                      {s.isDefault ? '' : ' ★'}
                    </option>
                  ))}
                  <option value="custom">مقاس مخصوص (أدخل الأبعاد يدوياً)</option>
                </select>
              </label>

              <button
                type="button"
                onClick={() => handleOpenSaveSheet()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
              >
                <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
                <span>{isBoardOrUv ? 'حفظ مقاس اللوح' : 'حفظ مقاس الورق'}</span>
              </button>

              {selectedCustomSheet && (
                <button
                  type="button"
                  onClick={() => setDeleteSheetIdx(selectedCustomSheet.customIdx)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 h-[38px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              )}
            </div>

            {sheetError && !sheetModalOpen && (
              <p className="text-xs font-semibold text-red-600">{sheetError}</p>
            )}

            {/* Custom Sheet Width x Height + Primary Sheet Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <label className={labelCls}>
                {isBoardOrUv ? 'عرض اللوح (سم)' : 'عرض الشيت (سم)'}
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={getVal<string | number>(`${activeSheetPrefix}sw`, defaultSheetW)}
                  onChange={(e) => {
                    setForceCustomSheet(false);
                    onFieldChange(`${activeSheetPrefix}sw`, e.target.value);
                  }}
                  className={inputCls}
                />
              </label>

              <label className={labelCls}>
                {isBoardOrUv ? 'طول اللوح (سم)' : 'طول الشيت (سم)'}
                <input
                  type="number"
                  min={0}
                  step="any"
                  value={getVal<string | number>(`${activeSheetPrefix}sh`, defaultSheetH)}
                  onChange={(e) => {
                    setForceCustomSheet(false);
                    onFieldChange(`${activeSheetPrefix}sh`, e.target.value);
                  }}
                  className={inputCls}
                />
              </label>

              {board && renderNumberInput('boardPrice', 'سعر اللوح', 0)}

              {cat === 'box' && (
                <>
                  {renderNumberInput('per', 'عدد العلب بالشيت', 2, '1')}
                  {renderNumberInput('ream', 'الشيتات بالمعون', 100, '1')}
                </>
              )}

              {!isBoardOrUv &&
                cat !== 'box' &&
                renderNumberInput(
                  `${activeSheetPrefix}price`,
                  'سعر الشيت شامل الأوجه',
                  0
                )}
            </div>

            {/* Collapsible Paper Margins, GSM, Sides, Maoun */}
            {cat !== 'box' && (!isBoardOrUv || cat === 'acrylic') && (
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setPaperDetailsOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between gap-4 text-right py-1 group"
                >
                  <div>
                    <span className="text-xs font-bold text-slate-700 group-hover:text-[#0F172A] transition-colors">
                      {cat === 'acrylic'
                        ? 'خيارات المسامير لكل قطعة'
                        : isBoardOrUv
                        ? 'الهوامش والمسافات'
                        : 'خيارات الورق، الهوامش، والمعون'}
                    </span>
                    {!isBoardOrUv && (
                      <span className="block text-[11px] text-slate-500 mt-0.5 font-num">
                        {getPaperSummary(activeSheetPrefix)}
                      </span>
                    )}
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform shrink-0 ${
                      paperDetailsOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {paperDetailsOpen && (
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    {cat === 'acrylic' ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {renderNumberInput('screws', 'مسامير لكل قطعة', 4, '1')}
                        {renderNumberInput('screwPrice', 'سعر المسمار', 0)}
                      </div>
                    ) : isBoardOrUv ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {renderNumberInput('m', 'الهامش (سم)', 0.5)}
                        {renderNumberInput('g', 'المسافة (سم)', 0.3)}
                      </div>
                    ) : (
                      renderPaperAdvancedBlock(activeSheetPrefix)
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* SECTION 2 (AFTER PAPER): الكمية ومقاس العنصر */}
      {isBoardOrUv ? (
        <div className="pt-5 border-t border-slate-200/70 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#1E293B]">
              {cat === 'uv' ? 'مقاسات العناصر والكمية' : 'مقاسات القطع والكمية'}
            </h3>
            {extraBoardItems.length > 0 && (
              <span className="text-xs font-semibold text-slate-500 font-num">
                {formatNum(1 + extraBoardItems.length)} {cat === 'uv' ? 'عناصر' : 'مقاسات'} · إجمالي {formatNum(calc.q)} قطعة
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <label className="flex-1 min-w-[180px] block text-xs font-semibold text-slate-600">
              مقاسات العنصر المحفوظة
              <select
                value={currentSizeIndex >= 0 ? String(currentSizeIndex) : ''}
                onChange={(e) => {
                  const idx = e.target.value;
                  if (idx === '') return;
                  const chosen = allElementSizes[Number(idx)];
                  if (chosen) onApplySize(chosen.a, chosen.b);
                }}
                className={selectCls}
              >
                <option value="">اختر مقاساً أو أدخل مقاساً مخصصاً...</option>
                {allElementSizes.map((s, idx) => (
                  <option key={`${s.n}-${idx}`} value={String(idx)}>
                    {s.n} ({formatNum(s.a)} × {formatNum(s.b)})
                    {s.isDefault ? '' : ' ★'}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleOpenSaveSize}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
            >
              <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
              <span>حفظ المقاس</span>
            </button>

            {selectedCustomSize && (
              <button
                type="button"
                onClick={() => setDeleteSizeIdx(selectedCustomSize.customIdx)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 h-[38px]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف</span>
              </button>
            )}
          </div>

          <div className={`grid grid-cols-1 ${board ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4 items-end`}>
            {board && renderNumberInput('thick', 'السمك (مم)', 3)}
            {renderNumberInput('g', 'المسافة بين عنصر وعنصر (سم)', 0.3)}
            {renderNumberInput('m', cat === 'uv' ? 'هامش أطراف الماكينة (سم)' : 'هامش أطراف اللوح (سم)', 0.5)}
          </div>

          {sizeError && !sizeModalOpen && (
            <p className="text-xs font-semibold text-red-600">{sizeError}</p>
          )}

          {/* Piece Size Rows */}
          <div className="space-y-3">
            {/* Primary Row (#1) */}
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F172A]">
                  {cat === 'uv' ? 'عنصر 1' : 'مقاس 1'}
                </span>
                {extraBoardItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const [firstExtra, ...rest] = extraBoardItems;
                      onFieldChange('a', firstExtra.a);
                      onFieldChange('b', firstExtra.b);
                      onFieldChange('q', firstExtra.q);
                      onFieldChange('price', firstExtra.price);
                      updateExtraBoardItems(rest);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                    aria-label={cat === 'uv' ? 'حذف عنصر 1' : 'حذف مقاس 1'}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {renderNumberInput('a', 'العرض (سم)', getDefaultDimA(cat))}
                {renderNumberInput('b', 'الطول (سم)', getDefaultDimB(cat))}
                {renderNumberInput('q', 'الكمية', getDefaultQty(cat), '1')}
                {renderNumberInput('price', 'سعر القطعة', 0)}
              </div>
            </div>

            {/* Extra Size Rows (#2+) */}
            {extraBoardItems.map((row, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F172A] font-num">
                    {cat === 'uv' ? `عنصر ${idx + 2}` : `مقاس ${idx + 2}`}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateExtraBoardItems(extraBoardItems.filter((_, i) => i !== idx))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                    aria-label={cat === 'uv' ? `حذف عنصر ${idx + 2}` : `حذف مقاس ${idx + 2}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <label className={labelCls}>
                    العرض (سم)
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={row.a}
                      onChange={(e) => {
                        const next = [...extraBoardItems];
                        next[idx] = { ...next[idx], a: e.target.value };
                        updateExtraBoardItems(next);
                      }}
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    الطول (سم)
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={row.b}
                      onChange={(e) => {
                        const next = [...extraBoardItems];
                        next[idx] = { ...next[idx], b: e.target.value };
                        updateExtraBoardItems(next);
                      }}
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    الكمية
                    <input
                      type="number"
                      min={1}
                      step="1"
                      value={row.q}
                      onChange={(e) => {
                        const next = [...extraBoardItems];
                        next[idx] = { ...next[idx], q: e.target.value };
                        updateExtraBoardItems(next);
                      }}
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    سعر القطعة
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={row.price}
                      onChange={(e) => {
                        const next = [...extraBoardItems];
                        next[idx] = { ...next[idx], price: e.target.value };
                        updateExtraBoardItems(next);
                      }}
                      className={inputCls}
                    />
                  </label>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                updateExtraBoardItems([
                  ...extraBoardItems,
                  { a: cat === 'uv' ? '20' : '40', b: cat === 'uv' ? '30' : '60', q: '1', price: '0' },
                ])
              }
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50 hover:border-[#0F172A] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{cat === 'uv' ? 'إضافة عنصر آخر للمونتاج' : 'إضافة مقاس آخر للمونتاج'}</span>
            </button>
          </div>

          {boardLayoutBlock && boardLayoutBlock.unfitItemIndex !== null && (
            <p className="text-xs font-bold text-red-600 font-num">
              {cat === 'uv'
                ? `العنصر رقم ${boardLayoutBlock.unfitItemIndex + 1} أكبر من المساحة الصافية للماكينة المحددة.`
                : `المقاس رقم ${boardLayoutBlock.unfitItemIndex + 1} أكبر من المساحة الصافية للوح المحدد.`}
            </p>
          )}
        </div>
      ) : cat === 'dtf' ? (
        <div className="pt-5 border-t border-slate-200/70 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#1E293B]">
              مقاسات العناصر والكمية
            </h3>
            {extraDtfItems.length > 0 && (
              <span className="text-xs font-semibold text-slate-500 font-num">
                {formatNum(1 + extraDtfItems.length)} عناصر · إجمالي {formatNum(calc.q)} قطعة
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-end gap-2">
            <label className="flex-1 min-w-[180px] block text-xs font-semibold text-slate-600">
              مقاسات العنصر المحفوظة
              <select
                value={currentSizeIndex >= 0 ? String(currentSizeIndex) : ''}
                onChange={(e) => {
                  const idx = e.target.value;
                  if (idx === '') return;
                  const chosen = allElementSizes[Number(idx)];
                  if (chosen) onApplySize(chosen.a, chosen.b);
                }}
                className={selectCls}
              >
                <option value="">اختر مقاساً أو أدخل مقاساً مخصصاً...</option>
                {allElementSizes.map((s, idx) => (
                  <option key={`${s.n}-${idx}`} value={String(idx)}>
                    {s.n} ({formatNum(s.a)} × {formatNum(s.b)})
                    {s.isDefault ? '' : ' ★'}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleOpenSaveSize}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
            >
              <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
              <span>حفظ المقاس</span>
            </button>

            {selectedCustomSize && (
              <button
                type="button"
                onClick={() => setDeleteSizeIdx(selectedCustomSize.customIdx)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 h-[38px]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>حذف</span>
              </button>
            )}
          </div>

          {sizeError && !sizeModalOpen && (
            <p className="text-xs font-semibold text-red-600">{sizeError}</p>
          )}

          {/* DTF Element Rows */}
          <div className="space-y-3">
            {/* Primary Row (#1) */}
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#0F172A]">عنصر 1</span>
                {extraDtfItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const [firstExtra, ...rest] = extraDtfItems;
                      onFieldChange('a', firstExtra.a);
                      onFieldChange('b', firstExtra.b);
                      onFieldChange('q', firstExtra.q);
                      updateExtraDtfItems(rest);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                    aria-label="حذف عنصر 1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {renderNumberInput('a', 'العرض (سم)', getDefaultDimA(cat))}
                {renderNumberInput('b', 'الطول (سم)', getDefaultDimB(cat))}
                {renderNumberInput('q', 'الكمية', getDefaultQty(cat), '1')}
              </div>
            </div>

            {/* Extra Element Rows (#2+) */}
            {extraDtfItems.map((row, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-3.5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F172A] font-num">
                    عنصر {idx + 2}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateExtraDtfItems(extraDtfItems.filter((_, i) => i !== idx))
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                    aria-label={`حذف عنصر ${idx + 2}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className={labelCls}>
                    العرض (سم)
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={row.a}
                      onChange={(e) => {
                        const next = [...extraDtfItems];
                        next[idx] = { ...next[idx], a: e.target.value };
                        updateExtraDtfItems(next);
                      }}
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    الطول (سم)
                    <input
                      type="number"
                      min={0}
                      step="any"
                      value={row.b}
                      onChange={(e) => {
                        const next = [...extraDtfItems];
                        next[idx] = { ...next[idx], b: e.target.value };
                        updateExtraDtfItems(next);
                      }}
                      className={inputCls}
                    />
                  </label>
                  <label className={labelCls}>
                    الكمية
                    <input
                      type="number"
                      min={1}
                      step="1"
                      value={row.q}
                      onChange={(e) => {
                        const next = [...extraDtfItems];
                        next[idx] = { ...next[idx], q: e.target.value };
                        updateExtraDtfItems(next);
                      }}
                      className={inputCls}
                    />
                  </label>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                updateExtraDtfItems([
                  ...extraDtfItems,
                  { a: '20', b: '25', q: '10' },
                ])
              }
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50 hover:border-[#0F172A] transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>إضافة عنصر آخر للمونتاج</span>
            </button>
          </div>

          {dtfGangBlock && dtfGangBlock.unfitItemIndex !== null && (
            <p className="text-xs font-bold text-red-600 font-num">
              العنصر رقم {dtfGangBlock.unfitItemIndex + 1} أكبر من العرض المتاح للرول المحدد.
            </p>
          )}
        </div>
      ) : (
      <div className="pt-5 border-t border-slate-200/70 space-y-4">
        <h3 className="text-sm font-bold text-[#1E293B]">
          الكمية ومقاس العنصر
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
          {renderNumberInput('q', 'الكمية المطلوبة', getDefaultQty(cat), '1')}

          {cat !== 'box' && (
            <div className="sm:col-span-2 flex flex-wrap items-end gap-2">
              <label className="flex-1 min-w-[180px] block text-xs font-semibold text-slate-600">
                مقاسات العنصر المحفوظة
                <select
                  value={currentSizeIndex >= 0 ? String(currentSizeIndex) : ''}
                  onChange={(e) => {
                    const idx = e.target.value;
                    if (idx === '') return;
                    const chosen = allElementSizes[Number(idx)];
                    if (chosen) onApplySize(chosen.a, chosen.b);
                  }}
                  className={selectCls}
                >
                  <option value="">اختر مقاساً أو أدخل مقاساً مخصصاً...</option>
                  {allElementSizes.map((s, idx) => (
                    <option key={`${s.n}-${idx}`} value={String(idx)}>
                      {s.n} ({formatNum(s.a)} × {formatNum(s.b)})
                      {s.isDefault ? '' : ' ★'}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={handleOpenSaveSize}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 h-[38px]"
              >
                <BookmarkPlus className="w-4 h-4 text-[#CA8A04]" />
                <span>حفظ المقاس</span>
              </button>

              {selectedCustomSize && (
                <button
                  type="button"
                  onClick={() => setDeleteSizeIdx(selectedCustomSize.customIdx)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 h-[38px]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف</span>
                </button>
              )}
            </div>
          )}
        </div>

        {sizeError && !sizeModalOpen && (
          <p className="text-xs font-semibold text-red-600">{sizeError}</p>
        )}

        {cat === 'box' ? (
          <div className="pt-2">
            <h4 className="text-xs font-bold text-slate-600 mb-3">
              مراحل التصنيع والتجهيز
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {BOX_SERVICES.map((srv) => {
                const checked =
                  data[`on${srv.key}`] === undefined
                    ? srv.defaultOn
                    : Boolean(data[`on${srv.key}`]);

                return (
                  <div
                    key={srv.key}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      checked
                        ? 'bg-white border-[#FACC15] ring-1 ring-[#FACC15]/40'
                        : 'bg-[#F8FAFC] border-slate-200/80'
                    }`}
                  >
                    <label className="flex items-center gap-2 cursor-pointer text-sm font-bold text-[#0F172A]">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) =>
                          onFieldChange(`on${srv.key}`, e.target.checked)
                        }
                        className="w-4 h-4 rounded border-slate-300 accent-[#0F172A] focus:ring-[#FACC15]"
                      />
                      <span>{srv.label}</span>
                    </label>

                    {checked && (
                      <div className="mt-3 space-y-2.5">
                        {renderNumberInput(srv.key, srv.priceLabel, srv.defaultPrice)}
                        {srv.extraKey &&
                          srv.extraLabel &&
                          renderNumberInput(
                            srv.extraKey,
                            srv.extraLabel,
                            srv.extraDefault ?? 1
                          )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* إضافات مراحل التصنيع */}
            <div className="mt-4 rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h5 className="text-xs font-bold text-[#0F172A]">
                  إضافات ومراحل أخرى
                </h5>
                {extraServices.length > 0 && (
                  <span className="text-[11px] font-semibold text-slate-500 font-num">
                    {formatNum(extraServices.length)} مضافة
                  </span>
                )}
              </div>

              {extraServices.length > 0 && (
                <div className="space-y-2.5">
                  {extraServices.map((srv, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                    >
                      <label className={`${labelCls} sm:col-span-5`}>
                        اسم المرحلة / الإضافة
                        <input
                          type="text"
                          placeholder="مثال: لصق مغناطيس أو شريط ستان"
                          value={srv.name}
                          onChange={(e) => {
                            const next = [...extraServices];
                            next[idx] = { ...next[idx], name: e.target.value };
                            updateExtraServices(next);
                          }}
                          className={inputCls}
                        />
                      </label>
                      <label className={`${labelCls} sm:col-span-3`}>
                        طريقة الحساب
                        <select
                          value={srv.unit || 'fixed'}
                          onChange={(e) => {
                            const next = [...extraServices];
                            next[idx] = {
                              ...next[idx],
                              unit: e.target.value as ExtraServiceItem['unit'],
                            };
                            updateExtraServices(next);
                          }}
                          className={selectCls}
                        >
                          <option value="fixed">مبلغ ثابت</option>
                          <option value="per_sheet">سعر الشيت</option>
                          <option value="per_unit">سعر القطعة</option>
                          <option value="per_1000">سعر الألف</option>
                        </select>
                      </label>
                      <label className={`${labelCls} sm:col-span-3`}>
                        السعر
                        <input
                          type="number"
                          min={0}
                          step="any"
                          value={srv.price}
                          onChange={(e) => {
                            const next = [...extraServices];
                            next[idx] = { ...next[idx], price: e.target.value };
                            updateExtraServices(next);
                          }}
                          className={inputCls}
                        />
                      </label>
                      <div className="sm:col-span-1 flex justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            const next = extraServices.filter((_, i) => i !== idx);
                            updateExtraServices(next);
                          }}
                          className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition-colors h-[38px] w-full sm:w-auto"
                          aria-label="حذف المرحلة"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  updateExtraServices([
                    ...extraServices,
                    { name: '', price: '0', unit: 'fixed' },
                  ])
                }
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50 hover:border-[#0F172A] transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة مرحلة تصنيع</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {renderNumberInput('a', 'عرض العنصر (سم)', getDefaultDimA(cat))}
            {renderNumberInput('b', 'طول العنصر (سم)', getDefaultDimB(cat))}

            {isBoardOrUv && (
              <>
                {renderNumberInput('price', 'سعر القطعة', 0)}
                {board && renderNumberInput('thick', 'السمك (مم)', 3)}
              </>
            )}

          </div>
        )}
      </div>
      )}
        </>
      )}

      {/* SECTION 3: التشطيبات والإضافات */}
      {cat !== 'folder' &&
        cat !== 'brochure' &&
        cat !== 'envelope' &&
        cat !== 'note' &&
        cat !== 'sticker' &&
        cat !== 'banner' && (
        <div className="pt-4 border-t border-slate-200/70">
          <button
            type="button"
            onClick={() => setFinishesOpen((prev) => !prev)}
            className="w-full flex items-center justify-between text-right py-1 group"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#0F172A] transition-colors">
                التشطيبات والإضافات
              </span>
              {activeFinishesCount > 0 && (
                <span className="text-xs font-bold text-[#059669] font-num">
                  ({activeFinishesCount} مفعّل)
                </span>
              )}
            </div>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform ${
                finishesOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {finishesOpen && (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {catFinishes.map((fin, idx) =>
                  renderNumberInput(`fin${idx}`, fin, 0)
                )}
                {renderNumberInput('extraCost', 'تكلفة إضافية', 0)}
              </div>

              {cat !== 'box' && (
                <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-3">
                  <h5 className="text-xs font-bold text-[#0F172A]">إضافات أخرى</h5>

                  {extraServices.length > 0 && (
                    <div className="space-y-2.5">
                      {extraServices.map((srv, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
                        >
                          <label className={`${labelCls} sm:col-span-6`}>
                            اسم الخدمة
                            <input
                              type="text"
                              placeholder="مثال: تصميم أو تغليف أو توصيل"
                              value={srv.name}
                              onChange={(e) => {
                                const next = [...extraServices];
                                next[idx] = { ...next[idx], name: e.target.value };
                                updateExtraServices(next);
                              }}
                              className={inputCls}
                            />
                          </label>
                          <label className={`${labelCls} sm:col-span-4`}>
                            السعر
                            <input
                              type="number"
                              min={0}
                              step="any"
                              value={srv.price}
                              onChange={(e) => {
                                const next = [...extraServices];
                                next[idx] = { ...next[idx], price: e.target.value };
                                updateExtraServices(next);
                              }}
                              className={inputCls}
                            />
                          </label>
                          <div className="sm:col-span-2 flex justify-end">
                            <button
                              type="button"
                              onClick={() => {
                                const next = extraServices.filter((_, i) => i !== idx);
                                updateExtraServices(next);
                              }}
                              className="inline-flex items-center justify-center rounded-lg border border-red-200 bg-white p-2 text-red-600 hover:bg-red-50 transition-colors h-[38px] w-full sm:w-auto"
                              aria-label="حذف الخدمة"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      updateExtraServices([
                        ...extraServices,
                        { name: '', price: '0' },
                      ])
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-[#0F172A] hover:bg-slate-50 hover:border-[#0F172A] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>إضافة خدمة</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: التسعير والضريبة */}
      <div className="pt-4 border-t border-slate-200/70 space-y-4">
        <h3 className="text-sm font-bold text-[#0F172A]">التسعير والضريبة</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            ضريبة القيمة المضافة
            <select
              value={settings.vat}
              onChange={(e) =>
                onSettingsChange('vat', e.target.value === 'no' ? 'no' : 'yes')
              }
              className={selectCls}
            >
              <option value="yes">مفعّلة</option>
              <option value="no">غير مفعّلة</option>
            </select>
          </label>

          <label className={labelCls}>
            نسبة الضريبة %
            <input
              type="number"
              min={0}
              step="any"
              value={settings.tax}
              disabled={settings.vat === 'no'}
              onChange={(e) =>
                onSettingsChange('tax', Math.max(0, Number(e.target.value) || 0))
              }
              className={`${inputCls} disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed`}
            />
          </label>
        </div>
      </div>

      {/* Save Element Size Modal */}
      <ModalDialog
        open={sizeModalOpen}
        title="حفظ مقاس العنصر"
        onClose={() => setSizeModalOpen(false)}
      >
        <form onSubmit={handleConfirmSaveSize} className="space-y-4">
          <p className="text-sm text-slate-600">
            سيتم حفظ المقاس{' '}
            <span className="font-bold text-[#1E293B] font-num">
              {formatNum(curA)} × {formatNum(curB)} سم
            </span>{' '}
            في قائمة مقاسات العنصر المفضلة.
          </p>
          <label className={labelCls}>
            اسم المقاس
            <input
              type="text"
              autoFocus
              placeholder="مثال: بروشور 3 طيات"
              value={newSizeName}
              onChange={(e) => {
                setNewSizeName(e.target.value);
                setSizeError('');
              }}
              className={inputCls}
            />
          </label>
          {sizeError && <p className="text-xs font-semibold text-red-600">{sizeError}</p>}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSizeModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#FACC15] px-4 py-2 text-sm font-bold text-[#0F172A] hover:bg-[#EAB308] transition-colors"
            >
              حفظ المقاس
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Element Size Modal */}
      <ModalDialog
        open={deleteSizeIdx !== null}
        title="حذف مقاس العنصر"
        onClose={() => setDeleteSizeIdx(null)}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            هل تريد حذف المقاس{' '}
            <span className="font-bold text-[#1E293B]">
              {deleteSizeIdx !== null ? savedSizes[deleteSizeIdx]?.n : ''}
            </span>{' '}
            من القائمة؟
          </p>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeleteSizeIdx(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => {
                if (deleteSizeIdx !== null) onDeleteSavedSize(deleteSizeIdx);
                setDeleteSizeIdx(null);
              }}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
            >
              حذف المقاس
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Save Sheet Size Modal */}
      <ModalDialog
        open={sheetModalOpen}
        title="حفظ مقاس الورق"
        onClose={() => setSheetModalOpen(false)}
      >
        <form onSubmit={handleConfirmSaveSheet} className="space-y-4">
          <p className="text-sm text-slate-600">
            سيتم حفظ مقاس الورق{' '}
            <span className="font-bold text-[#1E293B] font-num">
              {formatNum(sheetModalDims?.w ?? curSw)} × {formatNum(sheetModalDims?.h ?? curSh)} سم
            </span>{' '}
            في قائمة مقاسات الورق المحفوظة.
          </p>
          <label className={labelCls}>
            اسم المقاس
            <input
              type="text"
              autoFocus
              placeholder="مثال: فرخ مقصوص 48×64"
              value={newSheetName}
              onChange={(e) => {
                setNewSheetName(e.target.value);
                setSheetError('');
              }}
              className={inputCls}
            />
          </label>
          {sheetError && <p className="text-xs font-semibold text-red-600">{sheetError}</p>}
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSheetModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#FACC15] px-4 py-2 text-sm font-bold text-[#0F172A] hover:bg-[#EAB308] transition-colors"
            >
              حفظ مقاس الورق
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Delete Sheet Size Modal */}
      <ModalDialog
        open={deleteSheetIdx !== null}
        title="حذف مقاس الورق"
        onClose={() => setDeleteSheetIdx(null)}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            هل تريد حذف مقاس الورق{' '}
            <span className="font-bold text-[#1E293B]">
              {deleteSheetIdx !== null ? savedSheetSizes[deleteSheetIdx]?.n : ''}
            </span>{' '}
            من القائمة؟
          </p>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeleteSheetIdx(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => {
                if (deleteSheetIdx !== null) onDeleteSavedSheetSize(deleteSheetIdx);
                setDeleteSheetIdx(null);
              }}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 transition-colors"
            >
              حذف
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
};
