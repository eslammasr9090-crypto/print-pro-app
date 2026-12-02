import React, { useState } from 'react';
import { AlertCircle, LayoutGrid } from 'lucide-react';
import type {
  BoardLayoutBlock,
  BookletLayoutBlock,
  CalcOutput,
  CategoryData,
  CategoryId,
  DtfGangLayoutBlock,
  RollLayoutBlock,
  SheetLayoutBlock,
} from '../types/print';
import {
  formatNum,
  isBoardCategory,
  isLargeFormatCategory,
  isRollCategory,
} from '../utils/calculator';

interface TopVisualDashboardProps {
  cat: CategoryId;
  data: CategoryData;
  calc: CalcOutput;
  onFieldChange?: (key: string, value: string | number | boolean) => void;
}

function getSheetUtilization(block: SheetLayoutBlock): number {
  const sheetArea = block.sheetW * block.sheetH;
  if (sheetArea <= 0 || block.piecesPerSheet <= 0) return 0;
  const usedArea = block.piecesPerSheet * block.fit.x * block.fit.y;
  return Math.min(100, Math.max(0, (usedArea / sheetArea) * 100));
}

function getBookletUtilization(block: BookletLayoutBlock): number {
  const sheetArea = block.sheetW * block.sheetH;
  if (sheetArea <= 0 || block.spreadsPerFace <= 0) return 0;
  const usedArea = block.spreadsPerFace * block.fit.x * block.fit.y;
  return Math.min(100, Math.max(0, (usedArea / sheetArea) * 100));
}

function getRollUtilization(block: RollLayoutBlock): number {
  if (block.selected.area <= 0) return 0;
  return Math.min(100, Math.max(0, (block.netArea / block.selected.area) * 100));
}

const BookletIllustrationSvg: React.FC<{ block: BookletLayoutBlock }> = ({ block }) => {
  const { fit, sheetW, sheetH, gutter, spreadW } = block;
  if (!fit.count || sheetW <= 0 || sheetH <= 0) {
    return (
      <div className="h-52 rounded-xl bg-white border-2 border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500">
        مقاس السبريد أكبر من أبعاد الشيت المحددة
      </div>
    );
  }

  const rotateForDisplay = sheetH > sheetW;
  const dispW = rotateForDisplay ? sheetH : sheetW;
  const dispH = rotateForDisplay ? sheetW : sheetH;
  const cols = rotateForDisplay ? fit.r : fit.c;
  const rows = rotateForDisplay ? fit.c : fit.r;
  const cellW = rotateForDisplay ? fit.y : fit.x;
  const cellH = rotateForDisplay ? fit.x : fit.y;

  const gridW = cols * cellW + (cols - 1) * gutter;
  const gridH = rows * cellH + (rows - 1) * gutter;
  const offsetX = (dispW - gridW) / 2;
  const offsetY = (dispH - gridH) / 2;

  const minDim = Math.min(dispW, dispH);
  const pad = minDim * 0.055;
  const markGap = minDim * 0.008;
  const markLen = minDim * 0.032;
  const strokeW = Math.max(dispW, dispH) * 0.0024;
  const numFontSize = Math.min(cellW, cellH) * 0.28;

  // Determine whether the spread fold splits horizontally (along cellW) or vertically (along cellH)
  const splitAlongWidth = Math.abs(cellW - spreadW) < 0.01;

  const vEdges = new Set<number>();
  for (let c = 0; c < cols; c++) {
    const x1 = offsetX + c * (cellW + gutter);
    vEdges.add(Number(x1.toFixed(4)));
    vEdges.add(Number((x1 + cellW).toFixed(4)));
  }
  const hEdges = new Set<number>();
  for (let r = 0; r < rows; r++) {
    const y1 = offsetY + r * (cellH + gutter);
    hEdges.add(Number(y1.toFixed(4)));
    hEdges.add(Number((y1 + cellH).toFixed(4)));
  }

  const centerX = dispW / 2;
  const centerY = dispH / 2;
  const crossLen = minDim * 0.025;

  return (
    <div className="space-y-2.5">
      <div className="rounded-xl border-2 border-dashed border-slate-300 bg-[#FAFAFA] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-num">
          <span className="font-bold text-[#0F172A]">
            {formatNum(dispW)} × {formatNum(dispH)} سم
          </span>
          <span>{fit.count} سبريد / وجه</span>
        </div>
        <svg
          viewBox={`${-pad} ${-pad} ${dispW + pad * 2} ${dispH + pad * 2}`}
          className="w-full max-h-[340px] block mx-auto"
          aria-label={`معاينة مونتاج البوكليت ${formatNum(dispW)} × ${formatNum(dispH)} سم`}
        >
          <rect x={0} y={0} width={dispW} height={dispH} fill="#FFFFFF" />

          {/* Prepress Crop Marks */}
          <g stroke="#1E293B" strokeWidth={strokeW * 0.9}>
            {Array.from(vEdges).map((vx, idx) => (
              <React.Fragment key={`v-${idx}`}>
                <line
                  x1={vx}
                  y1={offsetY - markGap}
                  x2={vx}
                  y2={offsetY - markGap - markLen}
                />
                <line
                  x1={vx}
                  y1={offsetY + gridH + markGap}
                  x2={vx}
                  y2={offsetY + gridH + markGap + markLen}
                />
              </React.Fragment>
            ))}
            {Array.from(hEdges).map((hy, idx) => (
              <React.Fragment key={`h-${idx}`}>
                <line
                  x1={offsetX - markGap}
                  y1={hy}
                  x2={offsetX - markGap - markLen}
                  y2={hy}
                />
                <line
                  x1={offsetX + gridW + markGap}
                  y1={hy}
                  x2={offsetX + gridW + markGap + markLen}
                  y2={hy}
                />
              </React.Fragment>
            ))}
          </g>

          {/* Spreads with center fold line */}
          {Array.from({ length: fit.count }, (_, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const px = offsetX + col * (cellW + gutter);
            const py = offsetY + row * (cellH + gutter);

            return (
              <g key={i}>
                <rect
                  x={px}
                  y={py}
                  width={cellW}
                  height={cellH}
                  fill="#FACC15"
                  stroke="#0F172A"
                  strokeWidth={strokeW}
                />
                {splitAlongWidth ? (
                  <line
                    x1={px + cellW / 2}
                    y1={py}
                    x2={px + cellW / 2}
                    y2={py + cellH}
                    stroke="#713F12"
                    strokeWidth={strokeW * 0.8}
                    strokeDasharray={`${strokeW * 3} ${strokeW * 2}`}
                  />
                ) : (
                  <line
                    x1={px}
                    y1={py + cellH / 2}
                    x2={px + cellW}
                    y2={py + cellH / 2}
                    stroke="#713F12"
                    strokeWidth={strokeW * 0.8}
                    strokeDasharray={`${strokeW * 3} ${strokeW * 2}`}
                  />
                )}
                <text
                  x={px + cellW / 2}
                  y={py + cellH / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={numFontSize}
                  fontWeight="700"
                  fill="#422006"
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {`سبريد ${i + 1}`}
                </text>
              </g>
            );
          })}

          <g stroke="#0F172A" strokeWidth={strokeW * 0.9} opacity={0.75}>
            <line
              x1={centerX - crossLen}
              y1={centerY}
              x2={centerX + crossLen}
              y2={centerY}
            />
            <line
              x1={centerX}
              y1={centerY - crossLen}
              x2={centerX}
              y2={centerY + crossLen}
            />
          </g>
        </svg>
      </div>

      <p className="text-center text-xs text-slate-500">
        المعاينة نسبية للحجم لكنها دقيقة في النِّسب والاتجاه (الخط المتقطع يوضح ثنية السبريد).
      </p>
    </div>
  );
};

const SheetIllustrationSvg: React.FC<{ block: SheetLayoutBlock }> = ({ block }) => {
  const { fit, sheetW, sheetH, qty, gap } = block;
  const bleed = block.bleed ?? 0;
  const folds = block.folds ?? 0;
  if (!fit.count || sheetW <= 0 || sheetH <= 0) {
    return (
      <div className="h-52 rounded-xl bg-white border-2 border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500">
        المقاس لا يناسب أبعاد الفرخ المحددة
      </div>
    );
  }

  const margin = block.margin ?? 0;
  const originBL = Boolean(block.originBottomLeft);
  const rotateForDisplay = block.portraitLayout ? false : sheetH > sheetW;
  const dispW = rotateForDisplay ? sheetH : sheetW;
  const dispH = rotateForDisplay ? sheetW : sheetH;
  const cols = rotateForDisplay ? fit.r : fit.c;
  const rows = rotateForDisplay ? fit.c : fit.r;
  const cellW = rotateForDisplay ? fit.y : fit.x;
  const cellH = rotateForDisplay ? fit.x : fit.y;
  const foldAlongCellW = rotateForDisplay
    ? Boolean(block.rotated)
    : !Boolean(block.rotated);
  const spineVertical = rotateForDisplay
    ? !Boolean(block.rotated)
    : Boolean(block.rotated);

  const gridW = cols * cellW + (cols - 1) * gap;
  const gridH = rows * cellH + (rows - 1) * gap;
  const offsetX = originBL ? margin : (dispW - gridW) / 2;
  const offsetY = originBL ? dispH - margin - gridH : (dispH - gridH) / 2;

  const minDim = Math.min(dispW, dispH);
  const pad = minDim * 0.055;
  const markGap = minDim * 0.008;
  const markLen = minDim * 0.032;
  const strokeW = Math.max(dispW, dispH) * 0.0024;
  const showNumbers = fit.count <= 120;
  const numFontSize = Math.min(cellW, cellH) * 0.36;

  const vEdges = new Set<number>();
  for (let c = 0; c < cols; c++) {
    const x1 = offsetX + c * (cellW + gap);
    vEdges.add(Number(x1.toFixed(4)));
    vEdges.add(Number((x1 + cellW).toFixed(4)));
  }
  const hEdges = new Set<number>();
  for (let r = 0; r < rows; r++) {
    const y1 = originBL
      ? dispH - margin - (r + 1) * cellH - r * gap
      : offsetY + r * (cellH + gap);
    hEdges.add(Number(y1.toFixed(4)));
    hEdges.add(Number((y1 + cellH).toFixed(4)));
  }

  const centerX = dispW / 2;
  const centerY = dispH / 2;
  const crossLen = minDim * 0.025;

  return (
    <div className="space-y-2.5">
      <div className="rounded-xl border-2 border-dashed border-slate-300 bg-[#FAFAFA] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-num">
          <span className="font-bold text-[#0F172A]">
            {formatNum(dispW)} × {formatNum(dispH)} سم
          </span>
          <span>
            {cols} × {rows} = {formatNum(fit.count)} قطعة
          </span>
        </div>
        <svg
          viewBox={`${-pad} ${-pad} ${dispW + pad * 2} ${dispH + pad * 2}`}
          className={`w-full block mx-auto ${
            dispH > dispW ? 'max-h-[420px]' : 'max-h-[340px]'
          }`}
          aria-label={`معاينة الشيت ${formatNum(dispW)} × ${formatNum(dispH)} سم بعدد ${fit.count} قطعة`}
        >
          <rect
            x={0}
            y={0}
            width={dispW}
            height={dispH}
            fill="#FFFFFF"
            stroke={originBL ? '#94A3B8' : 'none'}
            strokeWidth={originBL ? strokeW * 0.8 : 0}
          />
          {originBL && margin > 0 && dispW > margin * 2 && dispH > margin * 2 && (
            <rect
              x={margin}
              y={margin}
              width={dispW - margin * 2}
              height={dispH - margin * 2}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth={strokeW * 0.6}
              strokeDasharray={`${strokeW * 3} ${strokeW * 2}`}
            />
          )}

          <g stroke="#1E293B" strokeWidth={strokeW * 0.9}>
            {Array.from(vEdges).map((vx, idx) => (
              <React.Fragment key={`v-${idx}`}>
                <line
                  x1={vx}
                  y1={offsetY - markGap}
                  x2={vx}
                  y2={offsetY - markGap - markLen}
                />
                <line
                  x1={vx}
                  y1={offsetY + gridH + markGap}
                  x2={vx}
                  y2={offsetY + gridH + markGap + markLen}
                />
              </React.Fragment>
            ))}
            {Array.from(hEdges).map((hy, idx) => (
              <React.Fragment key={`h-${idx}`}>
                <line
                  x1={offsetX - markGap}
                  y1={hy}
                  x2={offsetX - markGap - markLen}
                  y2={hy}
                />
                <line
                  x1={offsetX + gridW + markGap}
                  y1={hy}
                  x2={offsetX + gridW + markGap + markLen}
                  y2={hy}
                />
              </React.Fragment>
            ))}
          </g>

          {Array.from({ length: Math.min(fit.count, 500) }, (_, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const px = offsetX + col * (cellW + gap);
            const py = originBL
              ? dispH - margin - (row + 1) * cellH - row * gap
              : offsetY + row * (cellH + gap);
            const isActive = i < qty;
            const hasTrim = bleed > 0 && cellW > bleed * 2 && cellH > bleed * 2;
            const trimX = hasTrim ? px + bleed : px;
            const trimY = hasTrim ? py + bleed : py;
            const trimW = hasTrim ? cellW - bleed * 2 : cellW;
            const trimH = hasTrim ? cellH - bleed * 2 : cellH;

            const showNotebookSpine = Boolean(block.isNotebookCover && block.hasSpine);
            const spineThick = Math.max(
              strokeW * 3,
              (spineVertical ? trimW : trimH) * 0.03
            );
            const coverFontSize = Math.min(trimW, trimH) * 0.16;

            return (
              <g key={i}>
                <rect
                  x={px}
                  y={py}
                  width={cellW}
                  height={cellH}
                  fill={
                    showNotebookSpine
                      ? '#DBEAFE'
                      : isActive
                      ? '#FACC15'
                      : '#FEF3C7'
                  }
                  stroke="#0F172A"
                  strokeWidth={strokeW}
                />
                {showNotebookSpine &&
                  (spineVertical ? (
                    <>
                      <rect
                        x={trimX}
                        y={trimY}
                        width={(trimW - spineThick) / 2}
                        height={trimH}
                        fill="#DBEAFE"
                      />
                      <rect
                        x={trimX + (trimW - spineThick) / 2}
                        y={trimY}
                        width={spineThick}
                        height={trimH}
                        fill="#FACC15"
                      />
                      <rect
                        x={trimX + (trimW + spineThick) / 2}
                        y={trimY}
                        width={(trimW - spineThick) / 2}
                        height={trimH}
                        fill="#BFDBFE"
                      />
                      {showNumbers && (
                        <>
                          <text
                            x={trimX + (trimW - spineThick) / 4}
                            y={trimY + trimH / 2}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={coverFontSize}
                            fontWeight="700"
                            fill="#1E293B"
                            transform={`rotate(90 ${trimX + (trimW - spineThick) / 4} ${trimY + trimH / 2})`}
                          >
                            BACK
                          </text>
                          <text
                            x={trimX + trimW - (trimW - spineThick) / 4}
                            y={trimY + trimH / 2}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={coverFontSize}
                            fontWeight="700"
                            fill="#1E293B"
                            transform={`rotate(90 ${trimX + trimW - (trimW - spineThick) / 4} ${trimY + trimH / 2})`}
                          >
                            FRONT
                          </text>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      <rect
                        x={trimX}
                        y={trimY}
                        width={trimW}
                        height={(trimH - spineThick) / 2}
                        fill="#BFDBFE"
                      />
                      <rect
                        x={trimX}
                        y={trimY + (trimH - spineThick) / 2}
                        width={trimW}
                        height={spineThick}
                        fill="#FACC15"
                      />
                      <rect
                        x={trimX}
                        y={trimY + (trimH + spineThick) / 2}
                        width={trimW}
                        height={(trimH - spineThick) / 2}
                        fill="#DBEAFE"
                      />
                      {showNumbers && (
                        <>
                          <text
                            x={trimX + trimW / 2}
                            y={trimY + (trimH - spineThick) / 4}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={coverFontSize}
                            fontWeight="700"
                            fill="#1E293B"
                          >
                            FRONT
                          </text>
                          <text
                            x={trimX + trimW / 2}
                            y={trimY + trimH - (trimH - spineThick) / 4}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fontSize={coverFontSize}
                            fontWeight="700"
                            fill="#1E293B"
                          >
                            BACK
                          </text>
                        </>
                      )}
                    </>
                  ))}
                {hasTrim && (
                  <rect
                    x={trimX}
                    y={trimY}
                    width={trimW}
                    height={trimH}
                    fill="none"
                    stroke="#15803D"
                    strokeWidth={strokeW * 0.65}
                  />
                )}
                {folds > 0 &&
                  Array.from({ length: folds }, (_, fi) => {
                    const ratio = (fi + 1) / (folds + 1);
                    return foldAlongCellW ? (
                      <line
                        key={`fold-${fi}`}
                        x1={trimX + trimW * ratio}
                        y1={trimY}
                        x2={trimX + trimW * ratio}
                        y2={trimY + trimH}
                        stroke="#713F12"
                        strokeWidth={strokeW * 0.85}
                        strokeDasharray={`${strokeW * 3} ${strokeW * 2}`}
                      />
                    ) : (
                      <line
                        key={`fold-${fi}`}
                        x1={trimX}
                        y1={trimY + trimH * ratio}
                        x2={trimX + trimW}
                        y2={trimY + trimH * ratio}
                        stroke="#713F12"
                        strokeWidth={strokeW * 0.85}
                        strokeDasharray={`${strokeW * 3} ${strokeW * 2}`}
                      />
                    );
                  })}
                {!showNotebookSpine && showNumbers && (
                  <text
                    x={px + cellW / 2}
                    y={py + cellH / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={numFontSize}
                    fontWeight="700"
                    fill={isActive ? '#422006' : '#94A3B8'}
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })}

          {originBL ? (
            <g>
              <line
                x1={margin}
                y1={dispH - margin}
                x2={margin + minDim * 0.08}
                y2={dispH - margin}
                stroke="#DC2626"
                strokeWidth={strokeW * 1.6}
                strokeLinecap="round"
              />
              <line
                x1={margin}
                y1={dispH - margin}
                x2={margin}
                y2={dispH - margin - minDim * 0.08}
                stroke="#DC2626"
                strokeWidth={strokeW * 1.6}
                strokeLinecap="round"
              />
              <circle
                cx={margin}
                cy={dispH - margin}
                r={strokeW * 2.2}
                fill="#DC2626"
              />
            </g>
          ) : (
            <g stroke="#0F172A" strokeWidth={strokeW * 0.9} opacity={0.75}>
              <line
                x1={centerX - crossLen}
                y1={centerY}
                x2={centerX + crossLen}
                y2={centerY}
              />
              <line
                x1={centerX}
                y1={centerY - crossLen}
                x2={centerX}
                y2={centerY + crossLen}
              />
            </g>
          )}
        </svg>
      </div>

      <p className="text-center text-xs text-slate-500">
        {originBL
          ? 'المعاينة بالطول (نقطة بداية المونتاج: أسفل يسار).'
          : 'المعاينة نسبية للحجم لكنها دقيقة في النِّسب والاتجاه.'}
      </p>
    </div>
  );
};

const BoxIllustrationSvg: React.FC<{
  sheetW: number;
  sheetH: number;
  perSheet: number;
}> = ({ sheetW, sheetH, perSheet }) => {
  const rawW = sheetW > 0 ? sheetW : 70;
  const rawH = sheetH > 0 ? sheetH : 100;
  const w = Math.max(rawW, rawH);
  const h = Math.min(rawW, rawH);
  const count = Math.max(1, Math.min(24, Math.floor(perSheet || 2)));
  const cols = Math.ceil(Math.sqrt(count * (w / h)));
  const rows = Math.ceil(count / cols);
  const pad = Math.min(w, h) * 0.06;
  const gap = Math.min(w, h) * 0.03;
  const cellW = (w - pad * 2 - gap * (cols - 1)) / cols;
  const cellH = (h - pad * 2 - gap * (rows - 1)) / rows;
  const strokeW = Math.max(w, h) * 0.003;

  return (
    <div className="space-y-2.5">
      <div className="rounded-xl border-2 border-dashed border-slate-300 bg-[#FAFAFA] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-num">
          <span className="font-bold text-[#0F172A]">
            {formatNum(w)} × {formatNum(h)} سم
          </span>
          <span>{formatNum(perSheet)} علبة / فرخ</span>
        </div>
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full max-h-[320px] block mx-auto"
          aria-label={`رسم توضيحي لتوزيع ${perSheet} علبة على الفرخ`}
        >
          <rect width={w} height={h} fill="#FFFFFF" />
          {Array.from({ length: count }, (_, i) => {
            const col = i % cols;
            const row = Math.floor(i / cols);
            const x = pad + col * (cellW + gap);
            const y = pad + row * (cellH + gap);
            const innerPadX = cellW * 0.14;
            const innerPadY = cellH * 0.14;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y={y}
                  width={cellW}
                  height={cellH}
                  fill="#FACC15"
                  stroke="#0F172A"
                  strokeWidth={strokeW}
                />
                <rect
                  x={x + innerPadX}
                  y={y + innerPadY}
                  width={Math.max(1, cellW - innerPadX * 2)}
                  height={Math.max(1, cellH - innerPadY * 2)}
                  fill="none"
                  stroke="#422006"
                  strokeWidth={strokeW * 0.8}
                  strokeDasharray={`${strokeW * 3} ${strokeW * 2}`}
                />
                <text
                  x={x + cellW / 2}
                  y={y + cellH / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={Math.min(cellW, cellH) * 0.3}
                  fontWeight="700"
                  fill="#422006"
                >
                  {i + 1}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="text-center text-xs text-slate-500">
        المعاينة نسبية للحجم لكنها دقيقة في النِّسب والاتجاه.
      </p>
    </div>
  );
};

const RollIllustrationSvg: React.FC<{ block: RollLayoutBlock }> = ({ block }) => {
  const { selected, isTile, overlap, designW, designH, qty, gap, marginSide, isRotated } = block;

  if (isTile && designW > 0 && designH > 0) {
    const strokeW = Math.max(designW, designH) * 0.004;
    return (
      <div className="space-y-2.5">
        <div className="rounded-xl border-2 border-dashed border-slate-300 bg-[#FAFAFA] p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 font-num">
            <span className="font-bold text-[#0F172A]">
              عرض التصميم {formatNum(designW)} × {formatNum(designH)} سم
            </span>
            <span>رول {formatNum(selected.w)} سم</span>
          </div>
          <svg
            viewBox={`0 0 ${designW} ${designH}`}
            className="w-full max-h-[320px] block mx-auto"
            aria-label="رسم توضيحي لتقسيم التصميم بالعرض"
          >
            {Array.from({ length: Math.min(200, selected.c) }, (_, i) => {
              const segX = i * (selected.p - overlap);
              const segW = i === selected.c - 1 ? selected.last : selected.p;
              return (
                <g key={i}>
                  <rect
                    x={segX}
                    y={0}
                    width={segW}
                    height={designH}
                    fill={i % 2 ? '#BFDBFE' : '#93C5FD'}
                    stroke="#2563EB"
                    strokeWidth={strokeW}
                  />
                  {i > 0 && overlap > 0 && (
                    <rect
                      x={segX}
                      y={0}
                      width={Math.min(overlap, segW)}
                      height={designH}
                      fill="#FACC15"
                      fillOpacity={0.7}
                    />
                  )}
                  <text
                    x={segX + segW / 2}
                    y={designH / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={Math.min(segW, designH) * 0.24}
                    fontWeight="700"
                    fill="#1E293B"
                  >
                    {i + 1}
                  </text>
                </g>
              );
            })}
          </svg>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 font-num pt-1">
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#93C5FD] border border-[#2563EB]" />
                شرائح الطباعة
              </span>
              {overlap > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#FACC15]" />
                  أوفر لاب ({formatNum(overlap)} سم)
                </span>
              )}
            </div>
            <span>{formatNum(selected.c)} تقسيمات عرضية</span>
          </div>
        </div>
      </div>
    );
  }

  const rowsToDraw = Math.min(5, selected.r);
  const contentH = rowsToDraw * selected.y + Math.max(0, rowsToDraw - 1) * gap;
  const viewH = Math.max(1, contentH);
  const strokeW = Math.max(selected.w, viewH) * 0.004;
  const totalDraw = Math.min(qty, selected.c * rowsToDraw, 120);
  const startX = marginSide ?? Math.max(0, (selected.w - selected.c * selected.x - Math.max(0, selected.c - 1) * gap) / 2);
  const fontSize = Math.min(selected.x, selected.y) * 0.28;

  return (
    <div className="space-y-2.5">
      <div className="rounded-xl border-2 border-dashed border-slate-300 bg-[#FAFAFA] p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 font-num">
          <span className="font-bold text-[#0F172A]">
            عرض الرول {formatNum(selected.w)} سم
          </span>
          <span>
            {formatNum(selected.c)} بالعرض · {isRotated ? 'تدوير 90°' : 'اتجاه عادي'}
          </span>
        </div>
        <svg
          viewBox={`0 0 ${selected.w} ${viewH}`}
          className="w-full max-h-[320px] block mx-auto"
          aria-label="رسم توضيحي لتوزيع الطباعة على الرول"
        >
          {/* Roll waste / unused margin backdrop */}
          <rect
            x={0}
            y={0}
            width={selected.w}
            height={viewH}
            fill="#FED7AA"
            stroke="#EA580C"
            strokeOpacity={0.35}
            strokeWidth={strokeW * 0.8}
          />
          {Array.from({ length: totalDraw }, (_, i) => {
            const col = i % selected.c;
            const row = Math.floor(i / selected.c);
            const px = startX + col * (selected.x + gap);
            const py = row * (selected.y + gap);
            return (
              <g key={i}>
                <rect
                  x={px}
                  y={py}
                  width={selected.x}
                  height={selected.y}
                  fill="#93C5FD"
                  stroke="#2563EB"
                  strokeWidth={strokeW}
                />
                {totalDraw <= 80 && (
                  <text
                    x={px + selected.x / 2}
                    y={py + selected.y / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={fontSize}
                    fontWeight="700"
                    fill="#1E293B"
                  >
                    {i + 1}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 font-num pt-1">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#93C5FD] border border-[#2563EB]" />
              المطبوع
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#FED7AA] border border-[#EA580C]/40" />
              الهدر الجانبي
            </span>
          </div>
          <span>
            أول {rowsToDraw} صفوف · {formatNum(Number(selected.meters.toFixed(2)))} م طولي ·{' '}
            {formatNum(Number(selected.area.toFixed(2)))} م²
          </span>
        </div>
      </div>
    </div>
  );
};

const BOARD_ITEM_COLORS = [
  { fill: '#FACC15', stroke: '#854D0E', text: '#422006' },
  { fill: '#93C5FD', stroke: '#1D4ED8', text: '#1E3A8A' },
  { fill: '#86EFAC', stroke: '#15803D', text: '#14532D' },
  { fill: '#FCA5A5', stroke: '#B91C1C', text: '#7F1D1D' },
  { fill: '#C4B5FD', stroke: '#6D28D9', text: '#4C1D95' },
  { fill: '#FDBA74', stroke: '#C2410C', text: '#7C2D12' },
];

const BoardIllustrationSvg: React.FC<{
  block: BoardLayoutBlock;
  activeBoardIdx: number;
  onSelectBoard: (idx: number) => void;
}> = ({ block, activeBoardIdx, onSelectBoard }) => {
  const {
    sheetW,
    sheetH,
    margin,
    boards,
    items,
    unfitItemIndex,
    portraitLayout,
    originBottomLeft,
  } = block;
  const isUvMode = Boolean(portraitLayout || originBottomLeft);

  if (unfitItemIndex !== null) {
    return (
      <div className="h-52 rounded-xl bg-red-50/70 border border-red-200/80 flex flex-col items-center justify-center gap-1.5 p-4 text-center text-red-700">
        <AlertCircle className="w-5 h-5" />
        <span className="text-xs font-bold">
          المقاس رقم {formatNum(unfitItemIndex + 1)} أكبر من مساحة {isUvMode ? 'ماكينة UV' : 'اللوح'} المحددة
        </span>
      </div>
    );
  }

  if (boards.length === 0 || sheetW <= 0 || sheetH <= 0) {
    return (
      <div className="h-52 rounded-xl bg-white border-2 border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500">
        راجع مقاسات العناصر والكمية لعرض المونتاج
      </div>
    );
  }

  const safeIdx = Math.min(activeBoardIdx, boards.length - 1);
  const currentBoard = boards[safeIdx];
  const rotateForDisplay = portraitLayout ? false : sheetH > sheetW;
  const dispW = rotateForDisplay ? sheetH : sheetW;
  const dispH = rotateForDisplay ? sheetW : sheetH;
  const minDim = Math.min(dispW, dispH);
  const pad = minDim * 0.04;
  const strokeW = Math.max(dispW, dispH) * 0.0028;

  return (
    <div className="space-y-3">
      {boards.length > 1 && (
        <div className="flex flex-wrap items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
          {boards.slice(0, 12).map((b, idx) => (
            <button
              key={b.boardNumber}
              type="button"
              onClick={() => onSelectBoard(idx)}
              className={`px-2.5 py-1 text-xs rounded-md transition-colors font-num ${
                idx === safeIdx
                  ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                  : 'text-slate-600 font-semibold hover:text-[#0F172A]'
              }`}
            >
              {isUvMode ? `تشغيل ${formatNum(b.boardNumber)}` : `لوح ${formatNum(b.boardNumber)}`}
            </button>
          ))}
          {boards.length > 12 && (
            <span className="px-2 text-[11px] text-slate-500 font-num">
              +{formatNum(boards.length - 12)}
            </span>
          )}
        </div>
      )}

      <div className="rounded-xl border-2 border-dashed border-slate-300 bg-[#FAFAFA] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-num">
          <span className="font-bold text-[#0F172A]">
            {isUvMode ? `تشغيل ${formatNum(currentBoard.boardNumber)}` : `لوح ${formatNum(currentBoard.boardNumber)}`} · {formatNum(dispW)} × {formatNum(dispH)} سم
          </span>
          <span>
            {formatNum(currentBoard.placements.length)} قطعة ·{' '}
            {Math.round(currentBoard.utilizationPct)}%
          </span>
        </div>

        <svg
          viewBox={`${-pad} ${-pad} ${dispW + pad * 2} ${dispH + pad * 2}`}
          className={`w-full block mx-auto ${
            dispH > dispW ? 'max-h-[420px]' : 'max-h-[340px]'
          }`}
          aria-label={`معاينة توزيع المقاسات ${formatNum(dispW)} × ${formatNum(dispH)} سم`}
        >
          <rect
            x={0}
            y={0}
            width={dispW}
            height={dispH}
            fill="#FFFFFF"
            stroke="#94A3B8"
            strokeWidth={strokeW * 0.8}
          />
          {margin > 0 && dispW > margin * 2 && dispH > margin * 2 && (
            <rect
              x={margin}
              y={margin}
              width={dispW - margin * 2}
              height={dispH - margin * 2}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth={strokeW * 0.6}
              strokeDasharray={`${strokeW * 3} ${strokeW * 2}`}
            />
          )}

          {currentBoard.placements.map((p, idx) => {
            const rx = rotateForDisplay ? p.y : p.x;
            const ry = rotateForDisplay ? p.x : p.y;
            const rw = rotateForDisplay ? p.h : p.w;
            const rh = rotateForDisplay ? p.w : p.h;
            const palette = BOARD_ITEM_COLORS[p.itemIdx % BOARD_ITEM_COLORS.length];
            const fontSize = Math.max(1.8, Math.min(rw, rh) * 0.24);
            const showDimText = rw >= dispW * 0.14 && rh >= dispH * 0.12;
            const origItem = items[p.itemIdx];

            return (
              <g key={idx}>
                <rect
                  x={rx}
                  y={ry}
                  width={rw}
                  height={rh}
                  fill={palette.fill}
                  stroke={palette.stroke}
                  strokeWidth={strokeW}
                />
                <text
                  x={rx + rw / 2}
                  y={ry + rh / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={showDimText ? fontSize * 0.72 : fontSize}
                  fontWeight="700"
                  fill={palette.text}
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {showDimText && origItem
                    ? `${formatNum(origItem.w)}×${formatNum(origItem.h)}`
                    : `#${p.itemIdx + 1}`}
                </text>
              </g>
            );
          })}
          {originBottomLeft && (
            <g>
              <line
                x1={margin}
                y1={dispH - margin}
                x2={margin + minDim * 0.08}
                y2={dispH - margin}
                stroke="#DC2626"
                strokeWidth={strokeW * 1.6}
                strokeLinecap="round"
              />
              <line
                x1={margin}
                y1={dispH - margin}
                x2={margin}
                y2={dispH - margin - minDim * 0.08}
                stroke="#DC2626"
                strokeWidth={strokeW * 1.6}
                strokeLinecap="round"
              />
              <circle
                cx={margin}
                cy={dispH - margin}
                r={strokeW * 2.2}
                fill="#DC2626"
              />
            </g>
          )}
        </svg>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600 font-num pt-1">
          {items.map((it, idx) => {
            const palette = BOARD_ITEM_COLORS[idx % BOARD_ITEM_COLORS.length];
            return (
              <span key={idx} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs border shrink-0"
                  style={{ backgroundColor: palette.fill, borderColor: palette.stroke }}
                />
                <span>
                  #{idx + 1}: {formatNum(it.w)}×{formatNum(it.h)} ({formatNum(it.qty)})
                </span>
              </span>
            );
          })}
        </div>
      </div>

      {originBottomLeft && (
        <p className="text-center text-xs text-slate-500">
          المعاينة بالطول (نقطة بداية المونتاج: أسفل يسار).
        </p>
      )}
    </div>
  );
};

const DtfGangIllustrationSvg: React.FC<{ block: DtfGangLayoutBlock }> = ({ block }) => {
  const {
    rollW,
    sideMargin,
    items,
    previewPlacements,
    previewHeightCm,
    meters,
    unfitItemIndex,
  } = block;

  if (unfitItemIndex !== null) {
    return (
      <div className="h-52 rounded-xl bg-red-50/70 border border-red-200/80 flex flex-col items-center justify-center gap-1.5 p-4 text-center text-red-700">
        <AlertCircle className="w-5 h-5" />
        <span className="text-xs font-bold">
          العنصر رقم {formatNum(unfitItemIndex + 1)} أكبر من العرض المتاح للرول
        </span>
      </div>
    );
  }

  if (rollW <= 0 || previewPlacements.length === 0 || previewHeightCm <= 0) {
    return (
      <div className="h-52 rounded-xl bg-white border-2 border-dashed border-slate-300 flex items-center justify-center text-xs text-slate-500">
        راجع مقاسات العناصر والكمية لعرض المونتاج على الرول
      </div>
    );
  }

  const viewH = Math.max(previewHeightCm, rollW * 0.45);
  const pad = rollW * 0.04;
  const strokeW = Math.max(rollW, viewH) * 0.003;
  const sidePadEach = sideMargin / 2;

  return (
    <div className="space-y-2.5">
      <div className="rounded-xl border-2 border-dashed border-slate-300 bg-[#FAFAFA] p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between text-xs text-slate-500 font-num">
          <span className="font-bold text-[#0F172A]">
            عرض {formatNum(rollW)} سم · {formatNum(Number(meters.toFixed(2)))} م طولي
          </span>
          <span>
            {formatNum(items.length)} عناصر · {formatNum(block.totalPieces)} قطعة
          </span>
        </div>

        <svg
          viewBox={`${-pad} ${-pad} ${rollW + pad * 2} ${viewH + pad * 2}`}
          className="w-full max-h-[340px] block mx-auto"
          aria-label={`معاينة مونتاج DTF متعدد العناصر على رول عرض ${formatNum(rollW)} سم`}
        >
          <rect
            x={0}
            y={0}
            width={rollW}
            height={viewH}
            fill="#FED7AA"
            stroke="#EA580C"
            strokeOpacity={0.35}
            strokeWidth={strokeW * 0.8}
          />
          {rollW > sideMargin && (
            <rect
              x={sidePadEach}
              y={0}
              width={rollW - sideMargin}
              height={viewH}
              fill="#FFFFFF"
            />
          )}

          {previewPlacements.map((p, idx) => {
            const palette = BOARD_ITEM_COLORS[p.itemIdx % BOARD_ITEM_COLORS.length];
            const fontSize = Math.max(1.4, Math.min(p.w, p.h) * 0.25);
            const showDimText = p.w >= rollW * 0.16 && p.h >= viewH * 0.1;
            const origItem = items[p.itemIdx];

            return (
              <g key={idx}>
                <rect
                  x={p.x}
                  y={p.y}
                  width={p.w}
                  height={p.h}
                  fill={palette.fill}
                  stroke={palette.stroke}
                  strokeWidth={strokeW}
                />
                <text
                  x={p.x + p.w / 2}
                  y={p.y + p.h / 2}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={showDimText ? fontSize * 0.72 : fontSize}
                  fontWeight="700"
                  fill={palette.text}
                  style={{ fontFamily: 'var(--font-sans)' }}
                >
                  {showDimText && origItem
                    ? `${formatNum(origItem.w)}×${formatNum(origItem.h)}`
                    : `#${p.itemIdx + 1}`}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-slate-600 font-num pt-1">
          {items.map((it, idx) => {
            const palette = BOARD_ITEM_COLORS[idx % BOARD_ITEM_COLORS.length];
            return (
              <span key={idx} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-xs border shrink-0"
                  style={{ backgroundColor: palette.fill, borderColor: palette.stroke }}
                />
                <span>
                  #{idx + 1}: {formatNum(it.w)}×{formatNum(it.h)} ({formatNum(it.qty)})
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export const TopVisualDashboard: React.FC<TopVisualDashboardProps> = ({
  cat,
  data,
  calc,
  onFieldChange,
}) => {
  const [activeSheetIdx, setActiveSheetIdx] = useState(0);
  const [activeBoardIdx, setActiveBoardIdx] = useState(0);

  const boxSheetW = Number(data.sw) || 70;
  const boxSheetH = Number(data.sh) || 100;
  const boxPerSheet = Number(data.per) || 2;

  const isEnvelopeReady =
    cat === 'envelope' && String(data.mode || 'custom') === 'ready';
  const envA = Math.max(0, Number(data.a) || 11);
  const envB = Math.max(0, Number(data.b) || 22);

  const bookletBlock = calc.blocks.find(
    (b): b is BookletLayoutBlock => b.kind === 'booklet'
  );
  const sheetBlocks = calc.blocks.filter(
    (b): b is SheetLayoutBlock => b.kind === 'sheet'
  );
  const boardBlock = calc.blocks.find(
    (b): b is BoardLayoutBlock => b.kind === 'board'
  );
  const dtfGangBlock = calc.blocks.find(
    (b): b is DtfGangLayoutBlock => b.kind === 'dtfGang'
  );
  const rollBlock = calc.blocks.find(
    (b): b is RollLayoutBlock => b.kind === 'roll'
  );
  const boxBlock = calc.blocks.find((b) => b.kind === 'box');

  const safeSheetIdx = Math.min(activeSheetIdx, Math.max(0, sheetBlocks.length - 1));
  const currentSheet = sheetBlocks[safeSheetIdx];

  const utilizationPct = bookletBlock
    ? getBookletUtilization(bookletBlock)
    : boardBlock
    ? boardBlock.overallUtilizationPct
    : dtfGangBlock
    ? dtfGangBlock.utilizationPct
    : currentSheet
    ? getSheetUtilization(currentSheet)
    : rollBlock
    ? getRollUtilization(rollBlock)
    : null;

  const previewSizeText = bookletBlock
    ? `${formatNum(Math.max(bookletBlock.sheetW, bookletBlock.sheetH))} × ${formatNum(
        Math.min(bookletBlock.sheetW, bookletBlock.sheetH)
      )}`
    : boardBlock
    ? boardBlock.portraitLayout
      ? `${formatNum(boardBlock.sheetW)} × ${formatNum(boardBlock.sheetH)}`
      : `${formatNum(Math.max(boardBlock.sheetW, boardBlock.sheetH))} × ${formatNum(
          Math.min(boardBlock.sheetW, boardBlock.sheetH)
        )}`
    : dtfGangBlock
    ? `${formatNum(dtfGangBlock.rollW)} سم`
    : currentSheet
    ? currentSheet.portraitLayout
      ? `${formatNum(currentSheet.sheetW)} × ${formatNum(currentSheet.sheetH)}`
      : `${formatNum(Math.max(currentSheet.sheetW, currentSheet.sheetH))} × ${formatNum(
          Math.min(currentSheet.sheetW, currentSheet.sheetH)
        )}`
    : rollBlock
    ? `${rollBlock.selected.w} سم`
    : boxBlock
    ? `${formatNum(Math.max(boxSheetW, boxSheetH))} × ${formatNum(
        Math.min(boxSheetW, boxSheetH)
      )}`
    : isEnvelopeReady && envA > 0 && envB > 0
    ? `${formatNum(envA)} × ${formatNum(envB)} سم`
    : '';

  return (
    <section className="rounded-xl bg-white border border-slate-200/90 shadow-xs p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80">
        <div className="flex items-center gap-2 flex-wrap">
          <LayoutGrid className="w-4 h-4 text-[#CA8A04] shrink-0" />
          <h2 className="text-base font-extrabold text-[#0F172A]">
            {rollBlock || dtfGangBlock || isRollCategory(cat)
              ? 'معاينة الرول'
              : cat === 'uv'
              ? 'معاينة ماكينة UV'
              : boardBlock || isBoardCategory(cat)
              ? 'معاينة اللوح'
              : isEnvelopeReady
              ? 'معاينة الظرف الجاهز'
              : 'معاينة الشّيت'}
          </h2>
          {previewSizeText && (
            <span className="rounded-md bg-[#0F172A] px-2 py-0.5 text-xs font-bold text-white font-num">
              {previewSizeText}
            </span>
          )}
        </div>

        {sheetBlocks.length > 1 && (
          <div className="flex items-center gap-1 bg-[#F1F5F9] p-1 rounded-lg border border-slate-200/70">
            {sheetBlocks.map((blk, idx) => (
              <button
                key={blk.label}
                type="button"
                onClick={() => setActiveSheetIdx(idx)}
                className={`px-2.5 py-1 text-xs rounded-md transition-colors ${
                  idx === safeSheetIdx
                    ? 'bg-[#FACC15] text-[#0F172A] font-bold shadow-xs'
                    : 'text-slate-600 font-semibold hover:text-[#0F172A]'
                }`}
              >
                {blk.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {!calc.valid && calc.blocks.length === 0 ? (
        <div className="h-52 rounded-xl bg-red-50/70 border border-red-200/80 flex flex-col items-center justify-center gap-2 p-4 text-center text-red-700">
          <AlertCircle className="w-5 h-5" />
          <span className="text-xs font-semibold">
            راجع المقاسات والكمية لعرض معاينة الشيت
          </span>
        </div>
      ) : bookletBlock ? (
            <div className="space-y-3">
              <BookletIllustrationSvg block={bookletBlock} />

              <div className="grid grid-cols-3 divide-x divide-x-reverse divide-slate-200 rounded-xl bg-[#F8FAFC] border border-slate-200/70 py-2.5 text-center">
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">سبريد / وجه</span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {formatNum(bookletBlock.spreadsPerFace)}
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">صفحات / شيت</span>
                  <b className="text-sm font-bold text-[#059669] font-num">
                    {formatNum(bookletBlock.pagesPerSheet)}
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">إجمالي الشيتات</span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {formatNum(bookletBlock.totalSheets)}
                  </b>
                </div>
              </div>
            </div>
          ) : boardBlock ? (
            <div className="space-y-3">
              <BoardIllustrationSvg
                block={boardBlock}
                activeBoardIdx={activeBoardIdx}
                onSelectBoard={setActiveBoardIdx}
              />

              <div className="grid grid-cols-3 divide-x divide-x-reverse divide-slate-200 rounded-xl bg-[#F8FAFC] border border-slate-200/70 py-2.5 text-center">
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">إجمالي القطع</span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {formatNum(boardBlock.totalPieces)}
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">
                    {cat === 'uv' ? 'تشغيلات الماكينة' : 'الألواح المطلوبة'}
                  </span>
                  <b className="text-sm font-bold text-[#059669] font-num">
                    {formatNum(boardBlock.boardsNeeded)}
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">الاستغلال</span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {Math.round(boardBlock.overallUtilizationPct)}%
                  </b>
                </div>
              </div>
            </div>
          ) : currentSheet ? (
            <div className="space-y-3">
              <SheetIllustrationSvg block={currentSheet} />

              <div className="grid grid-cols-3 divide-x divide-x-reverse divide-slate-200 rounded-xl bg-[#F8FAFC] border border-slate-200/70 py-2.5 text-center">
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">قطع بالشيت</span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {formatNum(currentSheet.piecesPerSheet)}
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">عدد الشيتات</span>
                  <b className="text-sm font-bold text-[#059669] font-num">
                    {formatNum(currentSheet.sheetsNeeded)}
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">
                    {currentSheet.maoun?.valid ? 'عدد المعون' : 'الاستغلال'}
                  </span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {currentSheet.maoun?.valid
                      ? `${formatNum(currentSheet.maoun.maounCount)} معون`
                      : `${Math.round(utilizationPct ?? 0)}%`}
                  </b>
                </div>
              </div>

              {((currentSheet.folds && currentSheet.folds > 0) ||
                cat === 'envelope' ||
                cat === 'brochure' ||
                cat === 'note') &&
                currentSheet.piecesPerSheet > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-0.5 font-num">
                    <span>
                      الهامش الفعلي:{' '}
                      <b className="text-[#0F172A]">
                        {formatNum(Math.round((currentSheet.actualMarginW ?? 0) * 100) / 100)} ×{' '}
                        {formatNum(Math.round((currentSheet.actualMarginH ?? 0) * 100) / 100)} سم
                      </b>
                    </span>
                    <span>
                      الاتجاه:{' '}
                      <b className="text-[#0F172A]">
                        {currentSheet.rotated ? 'تدوير 90°' : 'عادي'}
                      </b>
                    </span>
                  </div>
                )}

              {currentSheet.maoun?.valid && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-0.5 font-num">
                  <span>
                    ورق كبير ({formatNum(currentSheet.maoun.bigW)}×
                    {formatNum(currentSheet.maoun.bigH)}):{' '}
                    <b className="text-[#0F172A]">
                      {formatNum(currentSheet.maoun.bigNeeded)}
                    </b>
                  </span>
                  <span>
                    المتبقي من آخر معون:{' '}
                    <b className="text-[#0F172A]">
                      {formatNum(currentSheet.maoun.remainingInLast)}
                    </b>{' '}
                    ورقة
                  </span>
                </div>
              )}

              {currentSheet.maoun && !currentSheet.maoun.valid && (
                <p className="text-xs font-semibold text-red-600">
                  مقاس الشيت أكبر من الورقة الكبيرة أو عدد الورق بالمعون غير صحيح.
                </p>
              )}
            </div>
          ) : rollBlock ? (
            <div className="space-y-3">
              <RollIllustrationSvg block={rollBlock} />

              {cat === 'sub' ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-x-reverse divide-slate-200 rounded-xl bg-[#F8FAFC] border border-slate-200/70 py-2.5 text-center">
                  <div className="px-2">
                    <span className="block text-[11px] text-slate-500">المتر الطولي</span>
                    <b className="text-sm font-bold text-[#059669] font-num">
                      {formatNum(Number(rollBlock.selected.meters.toFixed(2)))} م
                    </b>
                  </div>
                  <div className="px-2">
                    <span className="block text-[11px] text-slate-500">صافي م²</span>
                    <b className="text-sm font-bold text-[#0F172A] font-num">
                      {formatNum(Number(rollBlock.netArea.toFixed(2)))} م²
                    </b>
                  </div>
                  <div className="px-2">
                    <span className="block text-[11px] text-slate-500">بالهدر م²</span>
                    <b className="text-sm font-bold text-[#0F172A] font-num">
                      {formatNum(Number(rollBlock.selected.area.toFixed(2)))} م²
                    </b>
                  </div>
                  <div className="px-2">
                    <span className="block text-[11px] text-slate-500">الرولات</span>
                    <b className="text-sm font-bold text-[#0F172A] font-num">
                      {formatNum(rollBlock.selected.rolls)}
                    </b>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-x-reverse divide-slate-200 rounded-xl bg-[#F8FAFC] border border-slate-200/70 py-2.5 text-center">
                  <div className="px-2">
                    <span className="block text-[11px] text-slate-500">
                      {rollBlock.selected.w === rollBlock.bestRollWidth
                        ? 'أنسب رول'
                        : 'الرول المختار'}
                    </span>
                    <b className="text-sm font-bold text-[#059669] font-num">
                      {rollBlock.selected.w} سم
                    </b>
                  </div>
                  <div className="px-2">
                    <span className="block text-[11px] text-slate-500">الرولات</span>
                    <b className="text-sm font-bold text-[#0F172A] font-num">
                      {formatNum(rollBlock.selected.rolls)}
                    </b>
                  </div>
                  <div className="px-2">
                    <span className="block text-[11px] text-slate-500">صافي م²</span>
                    <b className="text-sm font-bold text-[#0F172A] font-num">
                      {formatNum(rollBlock.netArea)}
                    </b>
                  </div>
                  <div className="px-2">
                    <span className="block text-[11px] text-slate-500">بالهدر م²</span>
                    <b className="text-sm font-bold text-[#0F172A] font-num">
                      {formatNum(rollBlock.selected.area)}
                    </b>
                  </div>
                </div>
              )}

              {isLargeFormatCategory(cat) && rollBlock.allOptions.length > 0 && (
                <div className="pt-3 border-t border-slate-200/70 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-extrabold text-[#0F172A] font-num">
                      مقارنة الرولات — الأنسب {formatNum(rollBlock.bestRollWidth)} سم
                    </h3>
                    <span className="text-[11px] text-slate-400">
                      اضغط للتغيير
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-[11px] sm:text-xs">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-slate-200 text-slate-500">
                          <th className="px-2.5 py-2 text-right font-semibold">الرول</th>
                          <th className="px-2 py-2 text-center font-semibold">بالعرض</th>
                          <th className="px-2 py-2 text-center font-semibold">م طولي</th>
                          <th className="px-2 py-2 text-center font-semibold">م²</th>
                          <th className="px-2.5 py-2 text-left font-semibold">هدر م²</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white font-num">
                        {rollBlock.allOptions.map((opt) => {
                          const isBest = opt.w === rollBlock.bestRollWidth;
                          const isCurrent = rollBlock.selected.w === opt.w;
                          const optWaste = Math.max(0, opt.area - rollBlock.netArea);
                          return (
                            <tr
                              key={opt.w}
                              onClick={() => onFieldChange?.('rw', isBest ? 'auto' : opt.w)}
                              className={`cursor-pointer transition-colors ${
                                isCurrent ? 'bg-[#FEFCE8]' : 'hover:bg-slate-50'
                              }`}
                            >
                              <td
                                className={`px-2.5 py-2 text-right font-bold whitespace-nowrap ${
                                  isBest ? 'text-[#059669]' : 'text-[#0F172A]'
                                }`}
                              >
                                {isBest ? `✓ ${formatNum(opt.w)}` : formatNum(opt.w)}
                              </td>
                              <td className="px-2 py-2 text-center text-slate-700">
                                {formatNum(opt.c)}
                              </td>
                              <td className="px-2 py-2 text-center text-slate-700">
                                {formatNum(Number(opt.meters.toFixed(2)))}
                              </td>
                              <td className="px-2 py-2 text-center text-slate-700">
                                {formatNum(Number(opt.area.toFixed(2)))}
                              </td>
                              <td className="px-2.5 py-2 text-left text-slate-700">
                                {formatNum(Number(optWaste.toFixed(2)))}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          ) : dtfGangBlock ? (
            <div className="space-y-3">
              <DtfGangIllustrationSvg block={dtfGangBlock} />

              <div className="grid grid-cols-2 sm:grid-cols-4 divide-x divide-x-reverse divide-slate-200 rounded-xl bg-[#F8FAFC] border border-slate-200/70 py-2.5 text-center">
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">عرض الرول</span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {formatNum(dtfGangBlock.rollW)} سم
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">المتر الطولي</span>
                  <b className="text-sm font-bold text-[#059669] font-num">
                    {formatNum(Number(dtfGangBlock.meters.toFixed(2)))} م
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">الرولات</span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {formatNum(dtfGangBlock.rolls)}
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">الاستغلال</span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {Math.round(dtfGangBlock.utilizationPct)}%
                  </b>
                </div>
              </div>
            </div>
          ) : boxBlock ? (
            <div className="space-y-3">
              <BoxIllustrationSvg
                sheetW={boxSheetW}
                sheetH={boxSheetH}
                perSheet={boxPerSheet}
              />
              <div className="grid grid-cols-2 divide-x divide-x-reverse divide-slate-200 rounded-xl bg-[#F8FAFC] border border-slate-200/70 py-2.5 text-center">
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">الشيتات المطلوبة</span>
                  <b className="text-sm font-bold text-[#059669] font-num">
                    {formatNum(boxBlock.sheetsNeeded)}
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">عدد المعاون</span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {formatNum(boxBlock.maounCount)}
                  </b>
                </div>
              </div>
            </div>
      ) : isEnvelopeReady ? (
        (() => {
          const dispW = Math.max(envA, envB, 1);
          const dispH = Math.min(envA, envB) || 1;
          const pad = Math.min(dispW, dispH) * 0.14;
          const sw = Math.max(dispW, dispH) * 0.008;
          const flapY = dispH * 0.45;
          return (
            <div className="space-y-3">
              <div className="rounded-xl border-2 border-dashed border-slate-300 bg-[#FAFAFA] p-4 sm:p-5 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-slate-500 font-num">
                  <span className="font-bold text-[#0F172A]">
                    {formatNum(envA)} × {formatNum(envB)} سم
                  </span>
                  <span>ظرف جاهز</span>
                </div>
                <svg
                  viewBox={`${-pad} ${-pad} ${dispW + pad * 2} ${dispH + pad * 2}`}
                  className="w-full max-h-[260px] block mx-auto"
                  aria-label={`معاينة ظرف جاهز ${formatNum(envA)} × ${formatNum(envB)} سم`}
                >
                  <rect
                    x={0}
                    y={0}
                    width={dispW}
                    height={dispH}
                    rx={sw * 2}
                    fill="#FEF9C3"
                    stroke="#0F172A"
                    strokeWidth={sw}
                  />
                  <polyline
                    points={`0,0 ${dispW / 2},${flapY} ${dispW},0`}
                    fill="#FACC15"
                    fillOpacity="0.6"
                    stroke="#0F172A"
                    strokeWidth={sw}
                    strokeLinejoin="round"
                  />
                  <text
                    x={dispW / 2}
                    y={dispH * 0.73}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={Math.min(dispW, dispH) * 0.16}
                    fontWeight="700"
                    fill="#0F172A"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {`${formatNum(envA)} × ${formatNum(envB)}`}
                  </text>
                </svg>
              </div>
              <div className="grid grid-cols-2 divide-x divide-x-reverse divide-slate-200 rounded-xl bg-[#F8FAFC] border border-slate-200/70 py-2.5 text-center">
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">المقاس (سم)</span>
                  <b className="text-sm font-bold text-[#0F172A] font-num">
                    {formatNum(envA)} × {formatNum(envB)}
                  </b>
                </div>
                <div className="px-2">
                  <span className="block text-[11px] text-slate-500">الكمية</span>
                  <b className="text-sm font-bold text-[#059669] font-num">
                    {formatNum(calc.q)}
                  </b>
                </div>
              </div>
            </div>
          );
        })()
      ) : null}
    </section>
  );
};
