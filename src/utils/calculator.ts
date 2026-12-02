import { CATEGORIES, FINISHES } from '../constants/printData';
import type {
  BoardPieceItem,
  BoardPlacement,
  BoardSheetPlan,
  CalcOutput,
  CategoryData,
  CategoryId,
  DtfPlacement,
  DtfRollItem,
  FitResult,
  GlobalSettings,
  LayoutBlock,
  RollLayoutBlock,
  RollOption,
  SheetLayoutBlock,
} from '../types/print';

export const isRollCategory = (cat: CategoryId): boolean =>
  ['sticker', 'banner', 'dtf', 'sub'].includes(cat);

export const isLargeFormatCategory = (cat: CategoryId): boolean =>
  ['sticker', 'banner'].includes(cat);

export const isBoardCategory = (cat: CategoryId): boolean =>
  ['acrylic', 'forex'].includes(cat);

export function getDefaultDimA(cat: CategoryId): number {
  if (isLargeFormatCategory(cat)) return 85;
  if (isRollCategory(cat)) return 50;
  if (cat === 'digital') return 9;
  if (cat === 'profile') return 14.8;
  if (cat === 'folder') return 45;
  if (cat === 'note') return 14.85;
  if (cat === 'envelope') return 11;
  return 21;
}

export function getDefaultDimB(cat: CategoryId): number {
  if (isRollCategory(cat)) return 200;
  if (cat === 'digital') return 5.5;
  if (cat === 'profile') return 21;
  if (cat === 'folder') return 35;
  if (cat === 'note') return 21;
  if (cat === 'envelope') return 22;
  return 29.7;
}

export function getDefaultQty(cat: CategoryId): number {
  if (isLargeFormatCategory(cat) || isBoardCategory(cat)) return 1;
  if (cat === 'profile' || cat === 'folder' || cat === 'note') return 100;
  return 1000;
}

export function formatNum(val: number): string {
  return Number(val || 0).toLocaleString('en-US', { maximumFractionDigits: 3 });
}

export function formatMoney(val: number): string {
  return Number(val || 0).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

export function fitOnSheet(
  a: number,
  b: number,
  w: number,
  h: number,
  m: number,
  g: number
): FitResult {
  const candidates = [
    [a, b],
    [b, a],
  ].map(([x, y]) => {
    const c = x > 0 ? Math.max(0, Math.floor((w - 2 * m + g) / (x + g))) : 0;
    const r = y > 0 ? Math.max(0, Math.floor((h - 2 * m + g) / (y + g))) : 0;
    return { x, y, c, r, count: c * r };
  });
  candidates.sort((u, v) => v.count - u.count);
  return candidates[0];
}

interface FreeRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function packBoardItems(
  items: BoardPieceItem[],
  sheetW: number,
  sheetH: number,
  margin: number,
  gap: number,
  originBottomLeft = false
): { boards: BoardSheetPlan[]; unfitItemIndex: number | null } {
  const usableW = sheetW - 2 * margin;
  const usableH = sheetH - 2 * margin;
  if (usableW <= 0 || usableH <= 0) {
    return { boards: [], unfitItemIndex: 0 };
  }

  for (let idx = 0; idx < items.length; idx++) {
    const it = items[idx];
    const fitsNormal = it.w <= usableW + 1e-9 && it.h <= usableH + 1e-9;
    const fitsRot = it.h <= usableW + 1e-9 && it.w <= usableH + 1e-9;
    if (!(it.w > 0 && it.h > 0 && (fitsNormal || fitsRot))) {
      return { boards: [], unfitItemIndex: idx };
    }
  }

  interface PieceInstance {
    w: number;
    h: number;
    itemIdx: number;
  }
  const pieces: PieceInstance[] = [];
  items.forEach((it, itemIdx) => {
    const count = Math.min(2500 - pieces.length, Math.max(0, Math.floor(it.qty)));
    for (let k = 0; k < count; k++) {
      pieces.push({ w: it.w, h: it.h, itemIdx });
    }
  });

  pieces.sort((u, v) => {
    const maxDiff = Math.max(v.w, v.h) - Math.max(u.w, u.h);
    if (Math.abs(maxDiff) > 1e-6) return maxDiff;
    return v.w * v.h - u.w * u.h;
  });

  const binW = usableW + gap;
  const binH = usableH + gap;

  interface OpenBin {
    freeRects: FreeRect[];
    placements: BoardPlacement[];
    usedArea: number;
  }

  const bins: OpenBin[] = [];

  const findBestInBin = (bin: OpenBin, pw: number, ph: number) => {
    let bestRectIdx = -1;
    let bestShortSide = Infinity;
    let bestLongSide = Infinity;
    let bestRot = false;
    let bestX = 0;
    let bestY = 0;
    let bestW = 0;
    let bestH = 0;

    const tryOrient = (ow: number, oh: number, rotated: boolean) => {
      const ew = ow + gap;
      const eh = oh + gap;
      for (let i = 0; i < bin.freeRects.length; i++) {
        const fr = bin.freeRects[i];
        if (ew <= fr.w + 1e-9 && eh <= fr.h + 1e-9) {
          const leftoverH = Math.abs(fr.w - ew);
          const leftoverV = Math.abs(fr.h - eh);
          const shortSide = Math.min(leftoverH, leftoverV);
          const longSide = Math.max(leftoverH, leftoverV);
          if (
            shortSide < bestShortSide - 1e-6 ||
            (Math.abs(shortSide - bestShortSide) <= 1e-6 && longSide < bestLongSide)
          ) {
            bestRectIdx = i;
            bestShortSide = shortSide;
            bestLongSide = longSide;
            bestRot = rotated;
            bestX = fr.x;
            bestY = fr.y;
            bestW = ow;
            bestH = oh;
          }
        }
      }
    };

    tryOrient(pw, ph, false);
    if (Math.abs(pw - ph) > 1e-6) {
      tryOrient(ph, pw, true);
    }

    return bestRectIdx >= 0
      ? {
          shortSide: bestShortSide,
          longSide: bestLongSide,
          rotated: bestRot,
          x: bestX,
          y: bestY,
          w: bestW,
          h: bestH,
        }
      : null;
  };

  const placeInBin = (
    bin: OpenBin,
    placed: { x: number; y: number; w: number; h: number; itemIdx: number; rotated: boolean }
  ) => {
    const ew = placed.w + gap;
    const eh = placed.h + gap;
    const px = placed.x;
    const py = placed.y;

    const nextFree: FreeRect[] = [];
    for (const fr of bin.freeRects) {
      if (
        px >= fr.x + fr.w - 1e-9 ||
        px + ew <= fr.x + 1e-9 ||
        py >= fr.y + fr.h - 1e-9 ||
        py + eh <= fr.y + 1e-9
      ) {
        nextFree.push(fr);
        continue;
      }
      if (px > fr.x + 1e-9) {
        nextFree.push({ x: fr.x, y: fr.y, w: px - fr.x, h: fr.h });
      }
      if (px + ew < fr.x + fr.w - 1e-9) {
        nextFree.push({ x: px + ew, y: fr.y, w: fr.x + fr.w - (px + ew), h: fr.h });
      }
      if (py > fr.y + 1e-9) {
        nextFree.push({ x: fr.x, y: fr.y, w: fr.w, h: py - fr.y });
      }
      if (py + eh < fr.y + fr.h - 1e-9) {
        nextFree.push({ x: fr.x, y: py + eh, w: fr.w, h: fr.y + fr.h - (py + eh) });
      }
    }

    bin.freeRects = nextFree.filter((rectA, i) => {
      if (rectA.w <= 1e-6 || rectA.h <= 1e-6) return false;
      for (let j = 0; j < nextFree.length; j++) {
        if (i === j) continue;
        const rectB = nextFree[j];
        if (
          rectA.x >= rectB.x - 1e-9 &&
          rectA.y >= rectB.y - 1e-9 &&
          rectA.x + rectA.w <= rectB.x + rectB.w + 1e-9 &&
          rectA.y + rectA.h <= rectB.y + rectB.h + 1e-9
        ) {
          return false;
        }
      }
      return true;
    });

    bin.placements.push({
      x: margin + px,
      y: originBottomLeft ? sheetH - margin - py - placed.h : margin + py,
      w: placed.w,
      h: placed.h,
      itemIdx: placed.itemIdx,
      rotated: placed.rotated,
    });
    bin.usedArea += placed.w * placed.h;
  };

  for (const piece of pieces) {
    let placedOnExisting = false;
    for (const bin of bins) {
      const candidate = findBestInBin(bin, piece.w, piece.h);
      if (candidate) {
        placeInBin(bin, { ...candidate, itemIdx: piece.itemIdx });
        placedOnExisting = true;
        break;
      }
    }
    if (!placedOnExisting) {
      const newBin: OpenBin = {
        freeRects: [{ x: 0, y: 0, w: binW, h: binH }],
        placements: [],
        usedArea: 0,
      };
      const candidate = findBestInBin(newBin, piece.w, piece.h);
      if (candidate) {
        placeInBin(newBin, { ...candidate, itemIdx: piece.itemIdx });
      }
      bins.push(newBin);
    }
  }

  const sheetArea = Math.max(1, sheetW * sheetH);
  const boards: BoardSheetPlan[] = bins.map((bin, idx) => ({
    boardNumber: idx + 1,
    placements: bin.placements,
    usedArea: bin.usedArea,
    utilizationPct: Math.min(100, Math.max(0, (bin.usedArea / sheetArea) * 100)),
  }));

  return { boards, unfitItemIndex: null };
}

function packDtfRollItems(
  items: DtfRollItem[],
  rollW: number,
  rollLenMeters: number,
  sideMarginTotal: number,
  gap: number
): {
  rolls: number;
  meters: number;
  previewPlacements: DtfPlacement[];
  previewHeightCm: number;
  unfitItemIndex: number | null;
} {
  const usableW = rollW - sideMarginTotal;
  const usableH = rollLenMeters * 100;
  if (usableW <= 0 || usableH <= 0) {
    return {
      rolls: 0,
      meters: 0,
      previewPlacements: [],
      previewHeightCm: 0,
      unfitItemIndex: 0,
    };
  }

  for (let idx = 0; idx < items.length; idx++) {
    const it = items[idx];
    const fitsNormal = it.w <= usableW + 1e-9 && it.h <= usableH + 1e-9;
    const fitsRot = it.h <= usableW + 1e-9 && it.w <= usableH + 1e-9;
    if (!(it.w > 0 && it.h > 0 && (fitsNormal || fitsRot))) {
      return {
        rolls: 0,
        meters: 0,
        previewPlacements: [],
        previewHeightCm: 0,
        unfitItemIndex: idx,
      };
    }
  }

  const totalRequested = items.reduce(
    (sum, it) => sum + Math.max(0, Math.floor(it.qty)),
    0
  );
  if (totalRequested <= 0) {
    return {
      rolls: 0,
      meters: 0,
      previewPlacements: [],
      previewHeightCm: 0,
      unfitItemIndex: null,
    };
  }

  const MAX_PACK = 3500;
  const scaleFactor = totalRequested > MAX_PACK ? totalRequested / MAX_PACK : 1;

  interface PieceInstance {
    w: number;
    h: number;
    itemIdx: number;
  }
  const basePieces: PieceInstance[] = [];
  if (scaleFactor === 1) {
    items.forEach((it, itemIdx) => {
      const cnt = Math.max(0, Math.floor(it.qty));
      for (let k = 0; k < cnt; k++) {
        basePieces.push({ w: it.w, h: it.h, itemIdx });
      }
    });
  } else {
    items.forEach((it, itemIdx) => {
      const cnt = Math.max(
        1,
        Math.round((Math.max(0, Math.floor(it.qty)) / totalRequested) * MAX_PACK)
      );
      for (let k = 0; k < cnt; k++) {
        basePieces.push({ w: it.w, h: it.h, itemIdx });
      }
    });
  }

  const binW = usableW + gap;
  const binH = usableH + gap;
  const startX = sideMarginTotal / 2;

  const runPass = (sortedPieces: PieceInstance[]) => {
    interface RollBin {
      freeRects: FreeRect[];
      placements: DtfPlacement[];
      maxY: number;
    }
    const bins: RollBin[] = [];

    const findBestInRoll = (bin: RollBin, pw: number, ph: number) => {
      let bestRectIdx = -1;
      let bestNewMaxY = Infinity;
      let bestEdgeY = Infinity;
      let bestFrY = Infinity;
      let bestFrX = Infinity;
      let bestRot = false;
      let bestX = 0;
      let bestY = 0;
      let bestW = 0;
      let bestH = 0;

      const tryOrient = (ow: number, oh: number, rotated: boolean) => {
        const ew = ow + gap;
        const eh = oh + gap;
        for (let idx = 0; idx < bin.freeRects.length; idx++) {
          const fr = bin.freeRects[idx];
          if (ew <= fr.w + 1e-9 && eh <= fr.h + 1e-9) {
            const edgeY = fr.y + oh;
            const newMaxY = Math.max(bin.maxY, edgeY);
            const better =
              newMaxY < bestNewMaxY - 1e-6 ||
              (Math.abs(newMaxY - bestNewMaxY) <= 1e-6 &&
                (edgeY < bestEdgeY - 1e-6 ||
                  (Math.abs(edgeY - bestEdgeY) <= 1e-6 &&
                    (fr.y < bestFrY - 1e-6 ||
                      (Math.abs(fr.y - bestFrY) <= 1e-6 && fr.x < bestFrX - 1e-6)))));
            if (better) {
              bestRectIdx = idx;
              bestNewMaxY = newMaxY;
              bestEdgeY = edgeY;
              bestFrY = fr.y;
              bestFrX = fr.x;
              bestRot = rotated;
              bestX = fr.x;
              bestY = fr.y;
              bestW = ow;
              bestH = oh;
            }
          }
        }
      };

      tryOrient(pw, ph, false);
      if (Math.abs(pw - ph) > 1e-6) {
        tryOrient(ph, pw, true);
      }

      return bestRectIdx >= 0
        ? { x: bestX, y: bestY, w: bestW, h: bestH, rotated: bestRot }
        : null;
    };

    const placeInRoll = (
      bin: RollBin,
      placed: { x: number; y: number; w: number; h: number; itemIdx: number; rotated: boolean }
    ) => {
      const ew = placed.w + gap;
      const eh = placed.h + gap;
      const px = placed.x;
      const py = placed.y;

      const nextFree: FreeRect[] = [];
      for (const fr of bin.freeRects) {
        if (
          px >= fr.x + fr.w - 1e-9 ||
          px + ew <= fr.x + 1e-9 ||
          py >= fr.y + fr.h - 1e-9 ||
          py + eh <= fr.y + 1e-9
        ) {
          nextFree.push(fr);
          continue;
        }
        if (px > fr.x + 1e-9) {
          nextFree.push({ x: fr.x, y: fr.y, w: px - fr.x, h: fr.h });
        }
        if (px + ew < fr.x + fr.w - 1e-9) {
          nextFree.push({ x: px + ew, y: fr.y, w: fr.x + fr.w - (px + ew), h: fr.h });
        }
        if (py > fr.y + 1e-9) {
          nextFree.push({ x: fr.x, y: fr.y, w: fr.w, h: py - fr.y });
        }
        if (py + eh < fr.y + fr.h - 1e-9) {
          nextFree.push({ x: fr.x, y: py + eh, w: fr.w, h: fr.y + fr.h - (py + eh) });
        }
      }

      bin.freeRects = nextFree.filter((rectA, i) => {
        if (rectA.w <= 1e-6 || rectA.h <= 1e-6) return false;
        for (let j = 0; j < nextFree.length; j++) {
          if (i === j) continue;
          const rectB = nextFree[j];
          if (
            rectA.x >= rectB.x - 1e-9 &&
            rectA.y >= rectB.y - 1e-9 &&
            rectA.x + rectA.w <= rectB.x + rectB.w + 1e-9 &&
            rectA.y + rectA.h <= rectB.y + rectB.h + 1e-9
          ) {
            return false;
          }
        }
        return true;
      });

      bin.placements.push({
        x: startX + px,
        y: py,
        w: placed.w,
        h: placed.h,
        itemIdx: placed.itemIdx,
        rotated: placed.rotated,
      });
      bin.maxY = Math.max(bin.maxY, py + placed.h);
    };

    for (const piece of sortedPieces) {
      let placedOnExisting = false;
      for (const bin of bins) {
        const candidate = findBestInRoll(bin, piece.w, piece.h);
        if (candidate) {
          placeInRoll(bin, { ...candidate, itemIdx: piece.itemIdx });
          placedOnExisting = true;
          break;
        }
      }
      if (!placedOnExisting) {
        const newBin: RollBin = {
          freeRects: [{ x: 0, y: 0, w: binW, h: binH }],
          placements: [],
          maxY: 0,
        };
        const candidate = findBestInRoll(newBin, piece.w, piece.h);
        if (candidate) {
          placeInRoll(newBin, { ...candidate, itemIdx: piece.itemIdx });
        }
        bins.push(newBin);
      }
    }

    const totalCm = bins.reduce((sum, b) => sum + b.maxY, 0);
    return { bins, totalCm };
  };

  const passA = runPass(
    [...basePieces].sort((u, v) => {
      const maxDiff = Math.max(v.w, v.h) - Math.max(u.w, u.h);
      if (Math.abs(maxDiff) > 1e-6) return maxDiff;
      return v.w * v.h - u.w * u.h;
    })
  );
  const passB = runPass(
    [...basePieces].sort((u, v) => {
      const areaDiff = v.w * v.h - u.w * u.h;
      if (Math.abs(areaDiff) > 1e-6) return areaDiff;
      return Math.max(v.w, v.h) - Math.max(u.w, u.h);
    })
  );

  const chosen = passA.totalCm <= passB.totalCm ? passA : passB;
  const rawMeters = (chosen.totalCm / 100) * scaleFactor;
  const meters = Math.max(0, rawMeters);
  const rolls =
    scaleFactor === 1
      ? chosen.bins.length
      : Math.max(1, Math.ceil(meters / rollLenMeters));

  const firstBin = chosen.bins[0];
  let previewPlacements: DtfPlacement[] = [];
  let previewHeightCm = 0;

  if (firstBin && firstBin.placements.length > 0) {
    const maxPreviewH = Math.max(120, rollW * 2.8);
    const filtered = firstBin.placements.filter((p) => p.y < maxPreviewH);
    previewPlacements = (filtered.length > 0 ? filtered : firstBin.placements).slice(0, 120);
    previewHeightCm = previewPlacements.reduce(
      (mx, p) => Math.max(mx, p.y + p.h),
      0
    );
  }

  return {
    rolls,
    meters,
    previewPlacements,
    previewHeightCm,
    unfitItemIndex: null,
  };
}

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function calculatePrintJob(
  cat: CategoryId,
  data: CategoryData,
  settings: GlobalSettings
): CalcOutput {
  const getVal = <T extends string | number | boolean>(key: string, def: T): T => {
    const val = data[key];
    return (val !== undefined && val !== '' ? val : def) as T;
  };

  const num = (key: string, def = 0): number => {
    const raw = data[key];
    if (raw === undefined || raw === '') return Math.max(0, def);
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
  };

  const flag = (key: string, def: boolean): boolean => {
    const raw = data[key];
    if (raw === undefined) return def;
    return Boolean(raw);
  };

  const large = isLargeFormatCategory(cat);
  const roll = isRollCategory(cat);
  const board = isBoardCategory(cat);

  let q = num('q', getDefaultQty(cat));
  let a = num('a', getDefaultDimA(cat));
  let b = num('b', getDefaultDimB(cat));

  let valid = q > 0 && Number.isInteger(q);
  const rows: [string, number][] = [];
  const maounList: [string, number][] = [];
  const blocks: LayoutBlock[] = [];

  const computeSheet = (
    prefix: string,
    x: number,
    y: number,
    qty: number,
    label: string
  ): number => {
    const w = num(
      `${prefix}sw`,
      cat === 'folder' || cat === 'brochure' || cat === 'envelope' || cat === 'note'
        ? 48.7
        : 33
    );
    const z = num(
      `${prefix}sh`,
      cat === 'folder' || cat === 'brochure' || cat === 'envelope' || cat === 'note'
        ? 33
        : 48.7
    );
    const g = num(`${prefix}g`, 0.5);
    const m = num(`${prefix}m`, 0.5);
    const bleed = num(`${prefix}bleed`, cat === 'brochure' ? 0.3 : 0);
    const pw = x + 2 * bleed;
    const ph = y + 2 * bleed;
    const fitRes = fitOnSheet(pw, ph, w, z, m, g);
    const sheetsNeeded = fitRes.count ? Math.ceil(qty / fitRes.count) : 0;
    valid = valid && (qty === 0 || fitRes.count > 0);

    const mn = String(getVal(`${prefix}mn`, 'none'));
    let maounInfo: SheetLayoutBlock['maoun'];

    if (mn !== 'none' && sheetsNeeded > 0) {
      const bigW = mn === 'custom' ? num(`${prefix}lw`, 100) : 100;
      const bigH = mn === 'custom' ? num(`${prefix}lh`, 70) : 70;
      const cnt = mn === 'custom' ? num(`${prefix}cnt`, 100) : Number(mn);
      const sheetsPerBig = fitOnSheet(w, z, bigW, bigH, 0, 0).count;

      if (sheetsPerBig > 0 && cnt > 0 && Number.isInteger(cnt)) {
        const bigNeeded = Math.ceil(sheetsNeeded / sheetsPerBig);
        const maounCount = Math.ceil(bigNeeded / cnt);
        maounList.push([label, maounCount]);
        maounInfo = {
          valid: true,
          sheetsPerBig,
          bigW,
          bigH,
          bigNeeded,
          maounCount,
          remainingInLast: maounCount * cnt - bigNeeded,
        };
      } else {
        valid = false;
        maounInfo = {
          valid: false,
          sheetsPerBig: 0,
          bigW,
          bigH,
          bigNeeded: 0,
          maounCount: 0,
          remainingInLast: 0,
        };
      }
    }

    const usedW =
      fitRes.count > 0
        ? fitRes.c * fitRes.x + Math.max(0, fitRes.c - 1) * g
        : 0;
    const usedH =
      fitRes.count > 0
        ? fitRes.r * fitRes.y + Math.max(0, fitRes.r - 1) * g
        : 0;
    const actualMarginW = fitRes.count > 0 ? Math.max(0, (w - usedW) / 2) : 0;
    const actualMarginH = fitRes.count > 0 ? Math.max(0, (z - usedH) / 2) : 0;
    const rotated = fitRes.count > 0 ? Math.abs(fitRes.x - pw) > 0.001 : false;
    const folds = cat === 'brochure' ? num('folds', 2) : 0;

    blocks.push({
      kind: 'sheet',
      label,
      sheetW: w,
      sheetH: z,
      gap: g,
      bleed,
      folds,
      actualMarginW,
      actualMarginH,
      rotated,
      isNotebookCover: cat === 'note' && prefix === 'c',
      hasSpine: cat === 'note' && prefix === 'c' && String(getVal('binding', 'glue')) === 'glue',
      qty,
      piecesPerSheet: fitRes.count,
      sheetsNeeded,
      fit: fitRes,
      maoun: maounInfo,
    });

    return sheetsNeeded * num(`${prefix}price`, 0);
  };

  if (cat === 'box') {
    const per = num('per', 2);
    const ream = num('ream', 100);
    const sheetsNeeded = per ? Math.ceil(q / per) : 0;
    valid = valid && per > 0 && Number.isInteger(per) && ream > 0;
    const maounCount = ream > 0 ? Math.ceil(sheetsNeeded / ream) : 0;

    if (valid) {
      maounList.push(['البوكسات', maounCount]);
    }
    blocks.push({
      kind: 'box',
      sheetsNeeded,
      maounCount,
    });

    const boxEntries: Array<{ key: string; label: string; defOn: boolean; calc: () => number }> = [
      { key: 'paper', label: 'الورق', defOn: true, calc: () => sheetsNeeded * num('paper', 2) },
      { key: 'print', label: 'الطباعة', defOn: true, calc: () => num('print', 300) },
      { key: 'plate', label: 'الزنكات', defOn: true, calc: () => num('plate', 100) * num('plates', 4) },
      { key: 'lam', label: 'السلوفان', defOn: true, calc: () => sheetsNeeded * num('lam', 0.8) },
      { key: 'die', label: 'الداي كات', defOn: true, calc: () => num('die', 300) },
      { key: 'crease', label: 'التكسير', defOn: true, calc: () => num('crease', 100) },
      { key: 'glue', label: 'تغرية اللسان', defOn: true, calc: () => (q / 1000) * num('glue', 30) * num('tongues', 2) },
      { key: 'assembly', label: 'التقفيل', defOn: true, calc: () => (q / 1000) * num('assembly', 150) },
      { key: 'foil', label: 'البصمة', defOn: false, calc: () => num('foilplate', 400) + (q / 1000) * num('foil', 250) },
      { key: 'emboss', label: 'الكفراج', defOn: false, calc: () => num('embossplate', 250) + (q / 1000) * num('emboss', 25) },
      { key: 'window', label: 'شباك سلوفان', defOn: false, calc: () => num('windows', 1) * num('window', 300) },
      { key: 'bags', label: 'تغرية الأكياس', defOn: false, calc: () => num('bagsQty', 500) * num('bags', 1) },
    ];

    for (const item of boxEntries) {
      if (flag(`on${item.key}`, item.defOn)) {
        rows.push([item.label, item.calc()]);
      }
    }
  } else if (roll) {
    a = num('a', large ? 85 : 50);
    b = num('b', 200);
    const tile = large && getVal<string>('mode', 'normal') === 'tile';
    const ov = num('ov', cat === 'banner' ? 5 : 2);
    const isLargeNormal = large && !tile;
    const ms = large ? 0 : num('ms', 0.5);
    const m = large ? 0 : num('m', 1);
    const g = large ? 0 : num('g', 0.5);
    const rl = num('rl', large ? 50 : cat === 'sub' ? 22 : 30);
    const allowRotate = large ? flag('allowRotate', true) : true;
    const extraVal = large ? 0 : num('extra', 0);
    const qty = q + Math.ceil((q * extraVal) / 100);
    const netArea = (a * b * q) / 10000;

    const rwSetting = getVal<string | number>('rw', large ? 'auto' : cat === 'sub' ? 150 : 60);

    let extraDtfItems: DtfRollItem[] = [];
    if (cat === 'dtf' && typeof data.dtfItemsJson === 'string' && data.dtfItemsJson) {
      try {
        const parsed = JSON.parse(data.dtfItemsJson) as Array<{
          a?: number | string;
          b?: number | string;
          q?: number | string;
        }>;
        if (Array.isArray(parsed)) {
          extraDtfItems = parsed.map((row) => ({
            w: Math.max(0, Number(row.a) || 0),
            h: Math.max(0, Number(row.b) || 0),
            qty: Math.max(0, Number(row.q) || 0),
          }));
        }
      } catch {
        // Ignore malformed JSON cleanly
      }
    }

    if (cat === 'dtf' && extraDtfItems.length > 0) {
      const rollW = num('rw', 60);
      const priceVal = num('price', 0);
      const allItems: DtfRollItem[] = [{ w: a, h: b, qty: q }, ...extraDtfItems];
      const allItemsValid = allItems.every(
        (it) => it.w > 0 && it.h > 0 && it.qty > 0 && Number.isInteger(it.qty)
      );
      const totalPieces = allItems.reduce((sum, it) => sum + Math.max(0, it.qty), 0);
      q = totalPieces;

      const packedItems = allItems.map((it) => ({
        w: it.w,
        h: it.h,
        qty: it.qty + Math.ceil((it.qty * extraVal) / 100),
      }));

      const packed =
        allItemsValid && rollW > 0 && rl > 0
          ? packDtfRollItems(packedItems, rollW, rl, m, g)
          : {
              rolls: 0,
              meters: 0,
              previewPlacements: [],
              previewHeightCm: 0,
              unfitItemIndex: null,
            };

      const totalNetArea = allItems.reduce(
        (sum, it) => sum + (it.w * it.h * it.qty) / 10000,
        0
      );
      const totalArea = (packed.meters * rollW) / 100;
      const wasteArea = Math.max(0, totalArea - totalNetArea);
      const utilPct =
        totalArea > 0 ? Math.min(100, Math.max(0, (totalNetArea / totalArea) * 100)) : 0;

      valid =
        valid &&
        allItemsValid &&
        rollW > 0 &&
        rl > 0 &&
        packed.unfitItemIndex === null &&
        packed.rolls > 0;

      blocks.push({
        kind: 'dtfGang',
        rollW,
        rollLenMeters: rl,
        sideMargin: m,
        gap: g,
        items: allItems,
        totalPieces,
        rolls: packed.rolls,
        meters: packed.meters,
        area: totalArea,
        netArea: totalNetArea,
        wasteArea,
        utilizationPct: utilPct,
        previewPlacements: packed.previewPlacements,
        previewHeightCm: packed.previewHeightCm,
        unfitItemIndex: packed.unfitItemIndex,
        pricePerMeter: priceVal,
      });

      rows.push(['الطباعة', packed.meters * priceVal]);
    } else {
      const widths: number[] = large
        ? cat === 'sticker'
          ? [107, 124, 137, 150]
          : [112, 137, 160, 220, 280, 320, 420, 500]
        : [num('rw', cat === 'sub' ? 150 : 60)];

      if (large && String(rwSetting) === 'custom') {
        const cw = num('custom', 150);
        if (cw > 0 && !widths.includes(cw)) {
          widths.push(cw);
          widths.sort((u, v) => u - v);
        }
      }

      const res: RollOption[] = [];
      for (const w of widths) {
        const orientations =
          tile || !allowRotate ? [[a, b]] : a === b ? [[a, b]] : [[a, b], [b, a]];
        const perWidthCandidates: RollOption[] = [];

        for (const [x, y] of orientations) {
          const p = isLargeNormal ? w - 2 * ms : w - m;
          if (!(p > 0 && x > 0 && y > 0 && rl > 0) || (tile && p <= ov)) continue;
          const c = tile
            ? Math.max(1, Math.ceil((x - ov) / (p - ov) - 1e-10))
            : Math.min(qty, Math.floor((p + g) / (x + g)));
          const cap = isLargeNormal
            ? Math.floor((rl * 100 - 2 * ms + g) / (y + g))
            : Math.floor((rl * 100 + g) / (y + g));
          if (c < 1 || cap < 1) continue;
          const r = tile ? c * qty : Math.ceil(qty / c);
          const rolls = Math.ceil(r / cap);
          const meters = isLargeNormal
            ? (r * y + Math.max(0, r - rolls) * g + 2 * ms * rolls) / 100
            : (r * y + Math.max(0, r - rolls) * g) / 100;
          perWidthCandidates.push({
            w,
            c,
            r,
            rolls,
            meters,
            area: (meters * w) / 100,
            x,
            y,
            p,
            last: x - (c - 1) * (p - ov),
          });
        }

        if (perWidthCandidates.length > 0) {
          perWidthCandidates.sort((u, v) => (large ? u.area - v.area : u.meters - v.meters));
          res.push(perWidthCandidates[0]);
        }
      }

      const sortedByBest = [...res].sort((u, v) =>
        large ? u.area - v.area : u.meters - v.meters
      );
      const bestOption = sortedByBest[0];
      const targetWidth = String(rwSetting) === 'custom' ? num('custom', 150) : Number(rwSetting);
      const selected =
        large && String(rwSetting) !== 'auto'
          ? res.find((item) => item.w === targetWidth)
          : bestOption;

      valid = valid && Boolean(selected);

      if (selected && bestOption) {
        const priceVal = num('price', 0);
        const areaMode = String(getVal('area', 'net'));
        const subUnit: 'linear' | 'sqm' =
          cat === 'sub'
            ? String(getVal('subPricingMode', 'linear')) === 'sqm'
              ? 'sqm'
              : 'linear'
            : large
            ? 'sqm'
            : 'linear';
        const billedArea =
          areaMode === 'gross'
            ? selected.area
            : areaMode === 'manual'
            ? num('manual', 0)
            : netArea;
        const wasteArea = Math.max(0, selected.area - netArea);
        const overlapArea = tile
          ? (Math.max(0, selected.c - 1) * ov * b * qty) / 10000
          : 0;
        const weldMeters =
          tile && cat === 'banner'
            ? (Math.max(0, selected.c - 1) * b * qty) / 100
            : 0;
        const isRotated = !tile && Math.abs(selected.x - a) > 0.001;

        blocks.push({
          kind: 'roll',
          bestRollWidth: bestOption.w,
          selected,
          allOptions: res,
          netArea,
          isLarge: large,
          isTile: tile,
          overlap: ov,
          designW: a,
          designH: b,
          qty,
          gap: g,
          marginSide: isLargeNormal ? ms : undefined,
          wasteArea,
          overlapArea,
          weldMeters,
          isRotated,
          pricePerUnit: priceVal,
          pricingUnit: cat === 'sub' ? subUnit : undefined,
          billedArea: cat === 'sub' || large ? billedArea : undefined,
        });

        if (cat === 'sub') {
          if (subUnit === 'sqm') {
            rows.push(['الطباعة (متر مربع)', billedArea * priceVal]);
          } else {
            rows.push(['الطباعة (متر طولي)', selected.meters * priceVal]);
          }
        } else if (large) {
          rows.push(['الطباعة', billedArea * priceVal]);
        } else {
          rows.push(['الطباعة', selected.meters * priceVal]);
        }
      }
    }
  } else if (board || cat === 'uv') {
    const w = num('sw', board ? 122 : 90);
    const z = num('sh', board ? 240 : 140);
    const m = num('m', 0.5);
    const g = num('g', 0.3);
    const boardPrice = board ? num('boardPrice', 0) : 0;

    let extraBoardItems: BoardPieceItem[] = [];
    if (typeof data.boardItemsJson === 'string' && data.boardItemsJson) {
      try {
        const parsed = JSON.parse(data.boardItemsJson) as Array<{
          a?: number | string;
          b?: number | string;
          q?: number | string;
          price?: number | string;
        }>;
        if (Array.isArray(parsed)) {
          extraBoardItems = parsed.map((row) => ({
            w: Math.max(0, Number(row.a) || 0),
            h: Math.max(0, Number(row.b) || 0),
            qty: Math.max(0, Number(row.q) || 0),
            price: Math.max(0, Number(row.price) || 0),
          }));
        }
      } catch {
        // Ignore malformed JSON cleanly
      }
    }

    if (extraBoardItems.length > 0) {
      const allItems: BoardPieceItem[] = [
        { w: a, h: b, qty: q, price: num('price', 0) },
        ...extraBoardItems,
      ];
      const allItemsValid = allItems.every(
        (it) => it.w > 0 && it.h > 0 && it.qty > 0 && Number.isInteger(it.qty)
      );
      const totalPieces = allItems.reduce((sum, it) => sum + Math.max(0, it.qty), 0);
      q = totalPieces;

      const packed = allItemsValid
        ? packBoardItems(allItems, w, z, m, g, cat === 'uv')
        : { boards: [], unfitItemIndex: null };
      const boardsNeeded = packed.boards.length;
      const totalUsedArea = packed.boards.reduce((sum, blk) => sum + blk.usedArea, 0);
      const overallUtil =
        boardsNeeded > 0 && w * z > 0
          ? Math.min(100, (totalUsedArea / (boardsNeeded * w * z)) * 100)
          : 0;

      valid =
        valid &&
        allItemsValid &&
        packed.unfitItemIndex === null &&
        boardsNeeded > 0;

      blocks.push({
        kind: 'board',
        label:
          cat === 'uv'
            ? 'مونتاج عناصر متعددة على ماكينة UV'
            : 'مونتاج مقاسات متعددة على اللوح',
        sheetW: w,
        sheetH: z,
        margin: m,
        gap: g,
        portraitLayout: cat === 'uv',
        originBottomLeft: cat === 'uv',
        items: allItems,
        boards: packed.boards,
        totalPieces,
        boardsNeeded,
        overallUtilizationPct: overallUtil,
        unfitItemIndex: packed.unfitItemIndex,
      });

      if (board && boardPrice > 0) {
        rows.push(['الألواح', boardsNeeded * boardPrice]);
      }
      const piecesCost = allItems.reduce((sum, it) => sum + it.qty * it.price, 0);
      if (piecesCost > 0 || !board || boardPrice <= 0) {
        rows.push(['القطع', piecesCost]);
      }
      if (cat === 'acrylic') {
        const screwsCost = totalPieces * num('screws', 4) * num('screwPrice', 0);
        if (screwsCost > 0) {
          rows.push(['المسامير', screwsCost]);
        }
      }
    } else {
      const fitRes = fitOnSheet(a, b, w, z, m, g);
      valid = valid && fitRes.count > 0;
      const sheetsNeeded = fitRes.count ? Math.ceil(q / fitRes.count) : 0;

      blocks.push({
        kind: 'sheet',
        label: 'توزيع اللوح / الماكينة',
        sheetW: w,
        sheetH: z,
        gap: g,
        margin: m,
        portraitLayout: cat === 'uv',
        originBottomLeft: cat === 'uv',
        qty: q,
        piecesPerSheet: fitRes.count,
        sheetsNeeded,
        fit: fitRes,
      });

      if (board && boardPrice > 0) {
        rows.push(['الألواح', sheetsNeeded * boardPrice]);
      }
      const piecesCost = q * num('price', 0);
      if (piecesCost > 0 || !board || boardPrice <= 0) {
        rows.push(['القطع', piecesCost]);
      }
      if (cat === 'acrylic') {
        const screwsCost = q * num('screws', 4) * num('screwPrice', 0);
        if (screwsCost > 0) {
          rows.push(['المسامير', screwsCost]);
        }
      }
    }
  } else if (cat === 'profile') {
    const sw = num('sw', 48.7);
    const sh = num('sh', 33);
    const margin = num('m', 0);
    const gutter = num('g', 0);
    const pages = num('pages', 12);
    const hasCover = String(getVal('hasCover', 'yes')) !== 'no';
    const innerMaounPackSize = Number(getVal('innerWt', '250')) === 100 ? 100 : 250;

    const spreadW = 2 * a;
    const spreadH = b;
    const fitRes = fitOnSheet(spreadW, spreadH, sw, sh, margin, gutter);
    const spreadsPerFace = fitRes.count;
    const pagesPerSheet = 4 * spreadsPerFace;
    const orientationLabel: 'عرضي' | 'طولي' =
      fitRes.x !== spreadW ? 'عرضي' : 'طولي';

    const coverPages = hasCover ? 4 : 0;
    const innerPages = hasCover ? Math.max(0, pages - 4) : pages;

    const coverSheets =
      hasCover && spreadsPerFace > 0 ? Math.ceil(q / spreadsPerFace) : 0;
    const innerSheets =
      spreadsPerFace > 0 && innerPages > 0
        ? Math.ceil((q * (innerPages / 4)) / spreadsPerFace)
        : 0;
    const totalSheets = coverSheets + innerSheets;

    const sheetsPer70x100 = fitOnSheet(sw, sh, 100, 70, 0, 0).count;
    const cover70x100 =
      sheetsPer70x100 > 0 ? Math.ceil(coverSheets / sheetsPer70x100) : 0;
    const inner70x100 =
      sheetsPer70x100 > 0 ? Math.ceil(innerSheets / sheetsPer70x100) : 0;
    const total70x100 = cover70x100 + inner70x100;

    const coverMaoun = cover70x100 > 0 ? Math.ceil(cover70x100 / 100) : 0;
    const innerMaoun =
      inner70x100 > 0 ? Math.ceil(inner70x100 / innerMaounPackSize) : 0;
    const totalMaoun = coverMaoun + innerMaoun;

    valid = valid && pages >= 4 && pages % 4 === 0 && spreadsPerFace > 0;

    blocks.push({
      kind: 'booklet',
      sheetW: sw,
      sheetH: sh,
      pageW: a,
      pageH: b,
      spreadW,
      spreadH,
      margin,
      gutter,
      fit: fitRes,
      orientationLabel,
      spreadsPerFace,
      pagesPerSheet,
      hasCover,
      coverPages,
      innerPages,
      coverSheets,
      innerSheets,
      totalSheets,
      sheetsPer70x100,
      cover70x100,
      inner70x100,
      total70x100,
      innerMaounPackSize,
      coverMaoun,
      innerMaoun,
      totalMaoun,
    });

    if (hasCover) {
      rows.push(['الغلاف', coverSheets * num('cprice', 0)]);
    }
    rows.push(['الداخلي', innerSheets * num('iprice', 0)]);

    if (coverMaoun > 0) maounList.push(['غلاف (300-350جم)', coverMaoun]);
    if (innerMaoun > 0) {
      maounList.push([
        `داخلي (${innerMaounPackSize === 100 ? '300-350' : '150-170'}جم)`,
        innerMaoun,
      ]);
    }
  } else if (cat === 'note') {
    const isGlue = String(getVal('binding', 'glue')) === 'glue';
    const leaves = num('leaves', 50);

    valid = valid && leaves > 0;

    const coverCost = computeSheet(
      'c',
      a,
      isGlue ? 2 * b + num('spine', 0.5) : b,
      q * (!isGlue ? 2 : 1),
      'الغلاف'
    );
    const innerCost = computeSheet('i', a, b, q * leaves, 'الداخلي');
    rows.push(['الغلاف', coverCost], ['الداخلي', innerCost]);
  } else if (cat === 'envelope') {
    const mode = String(getVal('mode', 'custom'));
    if (mode === 'custom') {
      const moldW = num('moldW', 30);
      const moldH = num('moldH', 25);
      computeSheet('', moldW, moldH, q, 'المونتاج');
      rows.push(['الطباعة', num('print', 0)]);
    } else {
      valid = valid && a > 0 && b > 0;
      rows.push(
        ['الأظرف', num('readyCost', 0)],
        ['الطباعة', num('print', 0)]
      );
    }
  } else {
    const sheetCost = computeSheet('', a, b, q, 'المونتاج');

    if (cat === 'folder') {
      const pockets = num('pockets', 0);
      rows.push(['الفولدر', q * num('unit', 0)]);
      if (pockets > 0) {
        rows.push(['الجيوب', q * pockets * num('pocketPrice', 0)]);
      }
      if (sheetCost > 0) {
        rows.push(['الطباعة', sheetCost]);
      }
    } else {
      rows.push(['الطباعة', sheetCost]);
    }
  }

  const envelopeReady = cat === 'envelope' && String(getVal('mode', 'custom')) === 'ready';
  const catFinishes = envelopeReady ? [] : (FINISHES[cat] ?? []);
  catFinishes.forEach((finishName, idx) => {
    const v = num(`fin${idx}`, 0);
    if (v > 0) {
      rows.push([finishName, v]);
    }
  });

  if (typeof data.extraServicesJson === 'string' && data.extraServicesJson) {
    try {
      const parsed = JSON.parse(data.extraServicesJson) as Array<{
        name?: string;
        price?: number | string;
        unit?: string;
      }>;
      if (Array.isArray(parsed)) {
        const boxBlock = blocks.find((blk) => blk.kind === 'box');
        const boxSheets = boxBlock?.kind === 'box' ? boxBlock.sheetsNeeded : 0;
        parsed.forEach((srv) => {
          const srvPrice = Math.max(0, Number(srv.price) || 0);
          let lineCost = srvPrice;
          if (srv.unit === 'per_sheet') {
            lineCost = boxSheets * srvPrice;
          } else if (srv.unit === 'per_unit') {
            lineCost = q * srvPrice;
          } else if (srv.unit === 'per_1000') {
            lineCost = (q / 1000) * srvPrice;
          }
          if (lineCost > 0) {
            rows.push([srv.name?.trim() || 'إضافة تصنيع', lineCost]);
          }
        });
      }
    } catch {
      // Ignore malformed JSON cleanly
    }
  }

  const extraCost = num('extraCost', 0);
  if (extraCost > 0) {
    rows.push(['إضافات', extraCost]);
  }

  const cost = rows.reduce((sum, [, val]) => sum + val, 0);
  const preTaxBeforeDisc = cost;
  const discAmount = 0;
  const net = preTaxBeforeDisc;
  const taxAmount = settings.vat === 'yes' ? (net * Math.max(0, Number(settings.tax) || 0)) / 100 : 0;
  const rawTotal = net + taxAmount;
  const total = rawTotal;
  const roundingAdj = 0;
  const qn = `#${String(settings.seq || 1).padStart(4, '0')}`;

  const catName = CATEGORIES.find((c) => c.id === cat)?.ar ?? cat;
  const rollSummaryBlock = blocks.find((blk): blk is RollLayoutBlock => blk.kind === 'roll');
  const rollExtraLines =
    cat === 'sub' && rollSummaryBlock
      ? [
          `المتر الطولي: ${formatNum(Number(rollSummaryBlock.selected.meters.toFixed(2)))} م`,
          `المتر المربع: ${formatNum(Number(rollSummaryBlock.netArea.toFixed(2)))} م² (بالهدر ${formatNum(
            Number(rollSummaryBlock.selected.area.toFixed(2))
          )} م²)`,
        ]
      : [];
  const reportText = [
    settings.company,
    catName,
    `الكمية: ${q}`,
    ...rollExtraLines,
    ...rows.map(([label, val]) => `${label}: ${formatMoney(val)}`),
    ...maounList.map(([label, count]) => `معون ${label}: ${count}`),
    `التكلفة: ${formatMoney(cost)}`,
    `السعر قبل الضريبة: ${formatMoney(net)}`,
    `الضريبة: ${formatMoney(taxAmount)}`,
    `الإجمالي: ${formatMoney(total)} ${settings.cur || ''}`.trim(),
  ].join('\n');

  return {
    valid,
    q,
    qn,
    rows,
    maounList,
    blocks,
    cost,
    preTaxBeforeDisc,
    discAmount,
    net,
    taxAmount,
    rawTotal,
    total,
    roundingAdj,
    reportText,
  };
}
