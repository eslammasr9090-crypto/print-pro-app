import React, { useEffect, useMemo, useState } from 'react';
import {
  Layers,
  Menu,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_GROUPS,
  DEFAULT_GLOBAL_SETTINGS,
  STORAGE_KEYS,
} from './constants/printData';
import type {
  AllCategoryData,
  CategoryGroup,
  CategoryId,
  GlobalSettings,
  SavedSheetSize,
  SavedSize,
} from './types/print';
import {
  calculatePrintJob,
  isLargeFormatCategory,
  readStorage,
  writeStorage,
} from './utils/calculator';
import { CategoryForm } from './components/CategoryForm';
import { TopVisualDashboard } from './components/TopVisualDashboard';
import { QuoteSummary } from './components/QuoteSummary';
import { SettingsView } from './components/SettingsView';
import { ModalDialog } from './components/ModalDialog';

type ActiveView = 'calculator' | 'settings';

export default function App() {
  const [view, setView] = useState<ActiveView>('calculator');
  const [activeCat, setActiveCat] = useState<CategoryId>('digital');
  const [allData, setAllData] = useState<AllCategoryData>(() =>
    readStorage<AllCategoryData>(STORAGE_KEYS.categoryData, {})
  );
  const [settings, setSettings] = useState<GlobalSettings>(() => ({
    ...DEFAULT_GLOBAL_SETTINGS,
    ...readStorage<Partial<GlobalSettings>>(STORAGE_KEYS.globalSettings, {}),
  }));
  const [savedSizes, setSavedSizes] = useState<SavedSize[]>(() =>
    readStorage<SavedSize[]>(STORAGE_KEYS.savedSizes, [])
  );
  const [savedSheetSizes, setSavedSheetSizes] = useState<SavedSheetSize[]>(() =>
    readStorage<SavedSheetSize[]>(STORAGE_KEYS.savedSheetSizes, [])
  );

  const [catSearch, setCatSearch] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [fallbackCopyOpen, setFallbackCopyOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const currentCatDef = useMemo(
    () => CATEGORIES.find((c) => c.id === activeCat) ?? CATEGORIES[0],
    [activeCat]
  );

  const currentData = allData[activeCat] ?? {};

  const calc = useMemo(
    () => calculatePrintJob(activeCat, currentData, settings),
    [activeCat, currentData, settings]
  );

  const handleFieldChange = (key: string, value: string | number | boolean) => {
    setAllData((prev) => {
      const cur = prev[activeCat] ?? {};
      const shouldResetRoll =
        isLargeFormatCategory(activeCat) &&
        (key === 'a' || key === 'b' || key === 'mode') &&
        cur.rw !== undefined &&
        cur.rw !== 'auto' &&
        cur.rw !== 'custom';
      const next: AllCategoryData = {
        ...prev,
        [activeCat]: {
          ...cur,
          [key]: value,
          ...(shouldResetRoll ? { rw: 'auto' } : {}),
        },
      };
      writeStorage(STORAGE_KEYS.categoryData, next);
      return next;
    });
  };

  const handleApplySize = (a: number, b: number) => {
    setAllData((prev) => {
      const cur = prev[activeCat] ?? {};
      const shouldResetRoll =
        isLargeFormatCategory(activeCat) &&
        cur.rw !== undefined &&
        cur.rw !== 'auto' &&
        cur.rw !== 'custom';
      const next: AllCategoryData = {
        ...prev,
        [activeCat]: {
          ...cur,
          a,
          b,
          ...(shouldResetRoll ? { rw: 'auto' } : {}),
        },
      };
      writeStorage(STORAGE_KEYS.categoryData, next);
      return next;
    });
  };

  const handleApplySheetSize = (prefix: string, w: number, h: number) => {
    setAllData((prev) => {
      const next: AllCategoryData = {
        ...prev,
        [activeCat]: {
          ...(prev[activeCat] ?? {}),
          [`${prefix}sw`]: w,
          [`${prefix}sh`]: h,
        },
      };
      writeStorage(STORAGE_KEYS.categoryData, next);
      return next;
    });
  };

  const handleResetCategory = () => {
    setAllData((prev) => {
      const next = { ...prev };
      delete next[activeCat];
      writeStorage(STORAGE_KEYS.categoryData, next);
      return next;
    });
    setToast(`تم تصفير بيانات ${currentCatDef.ar}`);
  };

  const handleSettingsChange = <K extends keyof GlobalSettings>(
    key: K,
    value: GlobalSettings[K]
  ) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: value };
      writeStorage(STORAGE_KEYS.globalSettings, next);
      return next;
    });
  };

  const handleAddSavedSize = (size: SavedSize) => {
    setSavedSizes((prev) => {
      const next = [...prev, size];
      writeStorage(STORAGE_KEYS.savedSizes, next);
      return next;
    });
    setToast(`تم حفظ المقاس "${size.n}"`);
  };

  const handleDeleteSavedSize = (index: number) => {
    setSavedSizes((prev) => {
      const next = prev.filter((_, i) => i !== index);
      writeStorage(STORAGE_KEYS.savedSizes, next);
      return next;
    });
    setToast('تم حذف المقاس');
  };

  const handleAddSavedSheetSize = (size: SavedSheetSize) => {
    setSavedSheetSizes((prev) => {
      const next = [...prev, size];
      writeStorage(STORAGE_KEYS.savedSheetSizes, next);
      return next;
    });
    setToast(`تم حفظ مقاس الورق "${size.n}"`);
  };

  const handleDeleteSavedSheetSize = (index: number) => {
    setSavedSheetSizes((prev) => {
      const next = prev.filter((_, i) => i !== index);
      writeStorage(STORAGE_KEYS.savedSheetSizes, next);
      return next;
    });
    setToast('تم حذف مقاس الورق');
  };

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(calc.reportText);
      setCopied(true);
      setToast('تم نسخ ملخص التكلفة');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setFallbackCopyOpen(true);
    }
  };

  const filteredCategories = useMemo(() => {
    const q = catSearch.trim().toLowerCase();
    if (!q) return CATEGORIES;
    return CATEGORIES.filter(
      (c) => c.ar.toLowerCase().includes(q) || c.en.toLowerCase().includes(q)
    );
  }, [catSearch]);

  const groupedCategories = useMemo(() => {
    const groups: CategoryGroup[] = ['commercial', 'large', 'specialty'];
    return groups
      .map((g) => ({
        group: g,
        title: CATEGORY_GROUPS[g],
        items: filteredCategories.filter((c) => c.group === g),
      }))
      .filter((g) => g.items.length > 0);
  }, [filteredCategories]);

  const renderCategoryList = (onSelect?: () => void) => (
    <div className="space-y-4">
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={catSearch}
          onChange={(e) => setCatSearch(e.target.value)}
          placeholder="ابحث عن منتج..."
          className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] pr-8 pl-3 py-1.5 text-xs text-[#0F172A] placeholder:text-slate-400 focus:bg-white focus:border-[#0F172A] focus:outline-none"
        />
      </div>

      <div className="space-y-4">
        {groupedCategories.map((grp) => (
          <div key={grp.group} className="space-y-1">
            <h3 className="px-2.5 text-[11px] font-bold text-slate-400">
              {grp.title}
            </h3>
            <div className="space-y-0.5">
              {grp.items.map((item) => {
                const active = item.id === activeCat;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveCat(item.id);
                      if (view !== 'calculator') setView('calculator');
                      onSelect?.();
                    }}
                    className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-right text-sm transition-colors ${
                      active
                        ? 'bg-[#FACC15] text-[#0F172A] font-bold'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-[#0F172A] font-medium'
                    }`}
                  >
                    <span className="truncate">{item.ar}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {groupedCategories.length === 0 && (
          <p className="px-2.5 py-4 text-xs text-slate-400 text-center">
            لا يوجد منتج مطابق
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#0F172A]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="bg-[#0F172A] border-b border-slate-800">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark (single line, no badges) */}
          <button
            type="button"
            onClick={() => setView('calculator')}
            className="text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-[#FACC15] transition-colors"
          >
            {settings.company?.trim() || 'PRINT PRO'}
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav className="flex items-center gap-5 sm:gap-7 overflow-x-auto">
            <button
              type="button"
              onClick={() => setView('calculator')}
              className={`py-1 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                view === 'calculator'
                  ? 'border-[#10B981] text-[#10B981]'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              الحاسبة
            </button>
            <button
              type="button"
              onClick={() => setView('settings')}
              className={`py-1 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                view === 'settings'
                  ? 'border-[#10B981] text-[#10B981]'
                  : 'border-transparent text-slate-300 hover:text-white'
              }`}
            >
              الإعدادات
            </button>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            {view === 'calculator' ? (
              <button
                type="button"
                onClick={handleResetCategory}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>طلب جديد</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setView('calculator')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#059669] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0"
              >
                <span>العودة للحاسبة</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 py-7">
        {view === 'calculator' && (
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            {/* Desktop Sidebar (224px) */}
            <aside className="hidden lg:block w-56 shrink-0 rounded-xl bg-white border border-slate-200/90 shadow-xs p-4 sticky top-6">
              {renderCategoryList()}
            </aside>

            {/* Mobile Category Bar */}
            <div className="lg:hidden order-1 w-full flex items-center justify-between gap-3 rounded-xl bg-white border border-slate-200/90 shadow-xs px-4 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <Layers className="w-4 h-4 text-[#CA8A04] shrink-0" />
                <span className="text-sm font-bold text-[#0F172A] truncate">
                  {currentCatDef.ar}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 whitespace-nowrap shrink-0"
              >
                <Menu className="w-4 h-4" />
                <span>تغيير القسم</span>
              </button>
            </div>

            {/* Center Calculator Workspace */}
            <div className="flex-1 min-w-0 w-full space-y-6 order-3 lg:order-none">
              <div className="flex items-baseline justify-between gap-4 px-1">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F172A]">
                    {currentCatDef.ar}
                  </h1>
                  <span className="text-xs font-medium text-slate-400">
                    {currentCatDef.en}
                  </span>
                </div>
                <span className="text-xs text-slate-400 font-num">
                  {calc.qn}
                </span>
              </div>

              <section className="rounded-xl bg-white border border-slate-200/90 shadow-xs p-5 sm:p-6">
                <CategoryForm
                  cat={activeCat}
                  data={currentData}
                  calc={calc}
                  savedSizes={savedSizes}
                  savedSheetSizes={savedSheetSizes}
                  settings={settings}
                  onFieldChange={handleFieldChange}
                  onApplySize={handleApplySize}
                  onApplySheetSize={handleApplySheetSize}
                  onAddSavedSize={handleAddSavedSize}
                  onDeleteSavedSize={handleDeleteSavedSize}
                  onAddSavedSheetSize={handleAddSavedSheetSize}
                  onDeleteSavedSheetSize={handleDeleteSavedSheetSize}
                  onSettingsChange={handleSettingsChange}
                />
              </section>

              {/* Bottom Pricing Summary */}
              <QuoteSummary
                calc={calc}
                settings={settings}
                onCopyReport={handleCopyReport}
                copied={copied}
              />
            </div>

            {/* Left Column (RTL End): Sticky Sheet & Roll Preview */}
            <aside className="w-full lg:w-[380px] xl:w-[440px] shrink-0 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto order-2 lg:order-none">
              <TopVisualDashboard
                cat={activeCat}
                data={currentData}
                calc={calc}
                onFieldChange={handleFieldChange}
              />
            </aside>
          </div>
        )}

        {view === 'settings' && (
          <SettingsView
            settings={settings}
            savedSizes={savedSizes}
            savedSheetSizes={savedSheetSizes}
            onSettingsChange={handleSettingsChange}
            onDeleteSavedSize={handleDeleteSavedSize}
            onDeleteSavedSheetSize={handleDeleteSavedSheetSize}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-bold text-[#0F172A]">Eslam Magdy</span>
          <a
            href="mailto:eslammagdy027@gmail.com"
            className="font-num text-slate-600 hover:text-[#0F172A] transition-colors"
            dir="ltr"
          >
            eslammagdy027@gmail.com
          </a>
        </div>
      </footer>

      {/* Mobile Category Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex bg-slate-900/40 backdrop-blur-[1px]"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="w-72 max-w-[85vw] h-full bg-white p-5 overflow-y-auto shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <span className="font-bold text-slate-900">أقسام الطباعة</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                aria-label="إغلاق القائمة"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderCategoryList(() => setMobileMenuOpen(false))}
          </div>
        </div>
      )}

      {/* Fallback Copy Report Modal */}
      <ModalDialog
        open={fallbackCopyOpen}
        title="نسخ ملخص التكلفة"
        onClose={() => setFallbackCopyOpen(false)}
      >
        <div className="space-y-3">
          <p className="text-xs text-slate-500">
            حدد النص التالي وانسخه يدوياً:
          </p>
          <textarea
            readOnly
            rows={10}
            value={calc.reportText}
            onFocus={(e) => e.currentTarget.select()}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 text-xs text-slate-800 font-mono"
          />
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setFallbackCopyOpen(false)}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
            >
              إغلاق
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* Subtle Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 left-5 z-50 rounded-lg bg-slate-900 text-white px-4 py-2.5 text-xs font-semibold shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
