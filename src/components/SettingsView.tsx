import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { GlobalSettings, SavedSheetSize, SavedSize } from '../types/print';
import { formatNum } from '../utils/calculator';
import { ModalDialog } from './ModalDialog';

interface SettingsViewProps {
  settings: GlobalSettings;
  savedSizes: SavedSize[];
  savedSheetSizes: SavedSheetSize[];
  onSettingsChange: <K extends keyof GlobalSettings>(key: K, value: GlobalSettings[K]) => void;
  onDeleteSavedSize: (index: number) => void;
  onDeleteSavedSheetSize: (index: number) => void;
}

const inputCls =
  'mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#0F172A] transition-colors hover:border-slate-300 focus:border-[#0F172A] focus:outline-none focus:ring-3 focus:ring-[#FACC15]/35';

const labelCls = 'block text-xs font-semibold text-slate-600';

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  savedSizes,
  savedSheetSizes,
  onSettingsChange,
  onDeleteSavedSize,
  onDeleteSavedSheetSize,
}) => {
  const [deleteTarget, setDeleteTarget] = useState<{
    kind: 'element' | 'sheet';
    index: number;
    name: string;
  } | null>(null);

  return (
    <div className="max-w-3xl space-y-6">
      <section className="rounded-xl bg-white border border-slate-200/90 shadow-xs p-6 space-y-5">
        <div className="pb-4 border-b border-slate-100">
          <h2 className="text-xl font-extrabold text-[#0F172A]">إعدادات المطبعة والتسعير</h2>
          <p className="mt-1 text-xs text-slate-500">
            يتم حفظ جميع التغييرات تلقائياً في المتصفح وتُطبق مباشرة على الحسابات.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className={labelCls}>
            اسم المطبعة (يظهر أعلى الصفحة والتقارير)
            <input
              type="text"
              value={settings.company}
              onChange={(e) => onSettingsChange('company', e.target.value)}
              className={inputCls}
            />
          </label>
          <label className={labelCls}>
            العملة
            <input
              type="text"
              value={settings.cur}
              onChange={(e) => onSettingsChange('cur', e.target.value)}
              className={inputCls}
            />
          </label>
          <label className={labelCls}>
            نسبة الضريبة %
            <input
              type="number"
              min={0}
              step="any"
              value={settings.tax}
              onChange={(e) =>
                onSettingsChange('tax', Number(e.target.value) || 0)
              }
              className={`${inputCls} font-num`}
            />
          </label>
          <label className={labelCls}>
            رقم التسلسل التالي للطلبات
            <input
              type="number"
              min={1}
              step="1"
              value={settings.seq}
              onChange={(e) =>
                onSettingsChange('seq', Math.max(1, Number(e.target.value) || 1))
              }
              className={`${inputCls} font-num`}
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl bg-white border border-slate-200/90 shadow-xs p-6 space-y-4">
        <div className="pb-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-[#0F172A]">مقاسات الورق المخصصة المحفوظة</h3>
          <p className="mt-1 text-xs text-slate-500">
            مقاسات الفرخ والألواح التي قمت بحفظها للاستخدام السريع.
          </p>
        </div>

        {savedSheetSizes.length === 0 ? (
          <p className="text-sm text-slate-500 py-2">
            لم تقم بحفظ أي مقاسات ورق مخصصة بعد.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {savedSheetSizes.map((sz, idx) => (
              <div
                key={`${sz.n}-${idx}`}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div>
                  <span className="font-bold text-[#0F172A]">{sz.n}</span>
                  <span className="mr-3 text-xs text-slate-500 font-num">
                    {formatNum(sz.w)} × {formatNum(sz.h)} سم
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ kind: 'sheet', index: idx, name: sz.n })
                  }
                  className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50 transition-colors"
                  aria-label={`حذف ${sz.n}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl bg-white border border-slate-200/90 shadow-xs p-6 space-y-4">
        <div className="pb-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-[#0F172A]">مقاسات العناصر المخصصة المحفوظة</h3>
          <p className="mt-1 text-xs text-slate-500">
            مقاسات المنتجات التي قمت بحفظها للاستخدام السريع في الحاسبة.
          </p>
        </div>

        {savedSizes.length === 0 ? (
          <p className="text-sm text-slate-500 py-2">
            لم تقم بحفظ أي مقاسات مخصصة بعد. يمكنك حفظ أي مقاس من شريط المقاسات داخل الحاسبة.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {savedSizes.map((sz, idx) => (
              <div
                key={`${sz.n}-${idx}`}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div>
                  <span className="font-bold text-[#0F172A]">{sz.n}</span>
                  <span className="mr-3 text-xs text-slate-500 font-num">
                    {formatNum(sz.a)} × {formatNum(sz.b)} سم
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ kind: 'element', index: idx, name: sz.n })
                  }
                  className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50 transition-colors"
                  aria-label={`حذف ${sz.n}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <ModalDialog
        open={deleteTarget !== null}
        title="حذف المقاس"
        onClose={() => setDeleteTarget(null)}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            هل تريد حذف المقاس{' '}
            <span className="font-bold text-[#0F172A]">
              {deleteTarget?.name ?? ''}
            </span>
            ؟
          </p>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setDeleteTarget(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="button"
              onClick={() => {
                if (deleteTarget) {
                  if (deleteTarget.kind === 'sheet') {
                    onDeleteSavedSheetSize(deleteTarget.index);
                  } else {
                    onDeleteSavedSize(deleteTarget.index);
                  }
                }
                setDeleteTarget(null);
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
