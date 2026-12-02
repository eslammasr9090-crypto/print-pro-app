import React, { useState } from 'react';
import {
  ChevronDown,
  Copy,
  AlertCircle,
  Check,
} from 'lucide-react';
import type { CalcOutput, GlobalSettings, RollLayoutBlock } from '../types/print';
import { formatMoney, formatNum } from '../utils/calculator';

interface QuoteSummaryProps {
  calc: CalcOutput;
  settings: GlobalSettings;
  onCopyReport: () => void;
  copied: boolean;
}

export const QuoteSummary: React.FC<QuoteSummaryProps> = ({
  calc,
  settings,
  onCopyReport,
  copied,
}) => {
  const [breakdownOpen, setBreakdownOpen] = useState(true);
  const currency = settings.cur || '';

  if (!calc.valid) {
    return (
      <section className="rounded-xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-6">
        <div className="flex items-start gap-3 rounded-xl bg-red-50/70 border border-red-200/80 p-4 text-red-700">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-bold">بيانات غير مكتملة</p>
            <p className="text-xs text-red-600/90 leading-relaxed">
              راجع المقاسات والكمية المدخلة للتأكد من أنها مناسبة لمقاس الفرخ أو الرول.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const unitPrice = calc.q > 0 ? calc.total / calc.q : 0;
  const subRollBlock = calc.blocks.find(
    (b): b is RollLayoutBlock => b.kind === 'roll' && Boolean(b.pricingUnit)
  );

  return (
    <section className="rounded-xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-6 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
        <h2 className="text-base font-extrabold text-[#0F172A]">ملخص التسعير</h2>
        <span className="text-xs text-slate-500 font-num">{calc.qn}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Hero Total, Unit Price & Actions */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 px-4 py-5 text-center">
            <span className="block text-xs font-semibold text-slate-500">
              الإجمالي النهائي
            </span>
            <div className="mt-1.5 flex items-baseline justify-center gap-1.5">
              <strong className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] font-num tracking-tight">
                {formatMoney(calc.total)}
              </strong>
              {currency && (
                <span className="text-sm font-bold text-slate-500">{currency}</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 divide-x divide-x-reverse divide-slate-200 rounded-xl bg-[#F8FAFC] border border-slate-200/80 py-3 text-center">
            <div className="px-3">
              <span className="block text-xs text-slate-500">سعر الوحدة</span>
              <b className="mt-1 block text-base font-bold text-[#0F172A] font-num">
                {formatMoney(unitPrice)}
              </b>
            </div>
            <div className="px-3">
              <span className="block text-xs text-slate-500">قبل الضريبة</span>
              <b className="mt-1 block text-base font-bold text-[#059669] font-num">
                {formatMoney(calc.net)}
              </b>
            </div>
          </div>

          {subRollBlock && (
            <div className="grid grid-cols-2 divide-x divide-x-reverse divide-slate-200 rounded-xl bg-[#F8FAFC] border border-slate-200/80 py-2.5 text-center">
              <div className="px-3">
                <span className="block text-[11px] text-slate-500">المتر الطولي</span>
                <b className="mt-0.5 block text-sm font-bold text-[#0F172A] font-num">
                  {formatNum(Number(subRollBlock.selected.meters.toFixed(2)))} م
                </b>
              </div>
              <div className="px-3">
                <span className="block text-[11px] text-slate-500">المتر المربع</span>
                <b className="mt-0.5 block text-sm font-bold text-[#059669] font-num">
                  {formatNum(
                    Number(
                      (
                        subRollBlock.pricingUnit === 'sqm' &&
                        subRollBlock.billedArea !== undefined
                          ? subRollBlock.billedArea
                          : subRollBlock.selected.area
                      ).toFixed(2)
                    )
                  )}{' '}
                  م²
                </b>
              </div>
            </div>
          )}

          {calc.maounList.length > 0 && (
            <div className="pt-2 border-t border-slate-200/70 space-y-1.5">
              <h4 className="text-xs font-bold text-slate-500">الورق والمعون</h4>
              {calc.maounList.map(([label, count], idx) => (
                <div
                  key={`${label}-${idx}`}
                  className="flex items-center justify-between text-sm py-1"
                >
                  <span className="text-slate-600">{label}</span>
                  <span className="font-bold text-[#1E293B] font-num">
                    {formatNum(count)} معون
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={onCopyReport}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E293B] transition-colors focus-visible:outline-2 focus-visible:outline-[#0F172A] focus-visible:outline-offset-2"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#10B981]" />
                  <span className="text-[#10B981]">تم نسخ الملخص</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-300" />
                  <span>نسخ ملخص التكلفة</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="lg:col-span-7 lg:border-r lg:border-slate-200/80 lg:pr-6">
          <button
            type="button"
            onClick={() => setBreakdownOpen((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-bold text-slate-600 hover:text-[#1E293B] transition-colors pb-2"
          >
            <span>تفصيل الحساب</span>
            <ChevronDown
              className={`w-4 h-4 text-slate-400 transition-transform ${
                breakdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {breakdownOpen && (
            <div className="divide-y divide-slate-200/60 text-sm">
              {calc.rows.map(([label, val], idx) => (
                <div
                  key={`${label}-${idx}`}
                  className="flex items-center justify-between py-2.5"
                >
                  <span className="text-slate-600">{label}</span>
                  <span className="font-medium text-[#1E293B] font-num">
                    {formatMoney(val)}
                  </span>
                </div>
              ))}

              <div className="flex items-center justify-between py-2.5 font-bold text-[#1E293B] border-t-2 border-slate-200/80">
                <span>إجمالي التكلفة</span>
                <span className="font-num">{formatMoney(calc.cost)}</span>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">قبل الضريبة</span>
                <span className="font-medium text-[#1E293B] font-num">
                  {formatMoney(calc.net)}
                </span>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">
                  الضريبة ({settings.vat === 'yes' ? `${formatNum(settings.tax)}%` : 'غير مفعّلة'})
                </span>
                <span className="font-medium text-[#1E293B] font-num">
                  {formatMoney(calc.taxAmount)}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
