import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import knowledgeZh from './data/knowledge_zh.json';
import knowledgeEn from './data/knowledge_en.json';
import { getUIText } from './i18n/localeDicts';
import type {
  AppMode,
  KnowledgeBase,
  Language,
  ParsedSheet,
  SubjectInfo,
} from './types/knowledge';
import { PAGE_TRANSITION } from './lib/motion';
import { executeSearch } from './utils/search';
import {
  buildSampleSheets,
  buildSheetsFromRsids,
  matchImportedLoci,
  parseUploadedWorkbook,
} from './utils/excel';
import { pushHistory } from './utils/searchHistory';
import { LiquidGlassDock } from './components/LiquidGlassDock';
import { DnaHelix } from './ui/DnaHelix';
import { HeroSearchStage } from './components/HeroSearchStage';
import { CommandBar } from './components/CommandBar';
import { CommandPalette } from './components/CommandPalette';
import { SearchResults } from './components/SearchResults';
import { A4ProofingStudio } from './components/A4ProofingStudio';
import { CatalogView } from './components/CatalogView';
import { ToastProvider, useToast } from './ui/Toast';
import { RESULTS_WIDTH } from './ui/tokens';

const MethodsAndQcPanel = lazy(() => import('./components/pro/MethodsAndQcPanel'));

function AppShell() {
  const [lang, setLang] = useState<Language>('zh');
  const [mode, setMode] = useState<AppMode>('search');
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [searchInput, setSearchInput] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);
  const [selectedCancerId, setSelectedCancerId] = useState<string>('all');
  const [dockPulseKey, setDockPulseKey] = useState(0);

  const [manualReportRsids, setManualReportRsids] = useState<string[]>([]);
  const [hasExternalWorkbook, setHasExternalWorkbook] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [sheets, setSheets] = useState<ParsedSheet[]>([]);
  const [selectedSheets, setSelectedSheets] = useState<string[]>([]);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [subjectInfo, setSubjectInfo] = useState<SubjectInfo>(() => ({
    reportTitle: '',
    nameOrId: '',
    sex: '',
    age: '',
    sampleId: '',
    reportDate: new Date().toISOString().slice(0, 10),
  }));

  const globalExcelInputRef = useRef<HTMLInputElement>(null);
  const { show: showToast } = useToast();

  const kb = (lang === 'zh' ? knowledgeZh : knowledgeEn) as KnowledgeBase;
  const ui = getUIText(lang);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = `${ui.brandName} · ${ui.homeTitle}`;
  }, [lang, ui]);

  useEffect(() => {
    if (!hasExternalWorkbook && manualReportRsids.length > 0) {
      const sheetName = ui.multiRsidSheetName;
      setFileName(ui.multiRsidFileName(manualReportRsids.length));
      setSheets(buildSheetsFromRsids(manualReportRsids, sheetName));
      setSelectedSheets([sheetName]);
    }
  }, [hasExternalWorkbook, manualReportRsids, ui]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchResult = useMemo(() => {
    if (submittedQuery === null) return null;
    return executeSearch(kb, submittedQuery, ui, lang);
  }, [kb, submittedQuery, ui, lang]);

  useEffect(() => {
    if (searchResult?.kind === 'cancer') {
      setSelectedCancerId(searchResult.cancer.id);
    }
  }, [searchResult]);

  const reportRsidsSet = useMemo(
    () => new Set(manualReportRsids.map((r) => r.toLowerCase())),
    [manualReportRsids]
  );

  const reportCount = useMemo(() => {
    if (hasExternalWorkbook && sheets.length > 0 && selectedSheets.length > 0) {
      const selectedSet = new Set(selectedSheets);
      const unique = new Set<string>();
      for (const s of sheets) {
        if (!selectedSet.has(s.name)) continue;
        for (const row of s.rows) {
          const id = row.rsid.toLowerCase();
          if (kb.loci[id]) unique.add(id);
        }
      }
      return unique.size;
    }
    return manualReportRsids.length;
  }, [hasExternalWorkbook, sheets, selectedSheets, kb.loci, manualReportRsids]);

  const externalBatchSummary = useMemo(() => {
    if (!hasExternalWorkbook || sheets.length === 0 || selectedSheets.length === 0) {
      return null;
    }
    const res = matchImportedLoci(sheets, selectedSheets, kb, {
      increased: ui.riskIncreased,
      decreased: ui.riskDecreased,
      normal: ui.riskNormal,
      unannotated: ui.riskUnannotated,
    });
    return {
      cancersCount: res.matchedCancers.length,
      matchedCount: res.matchedUniqueRsids,
      highRiskCount: res.matchedCancers.reduce((sum, g) => sum + g.increasedCount, 0),
    };
  }, [hasExternalWorkbook, sheets, selectedSheets, kb, ui]);

  const handleResetHome = () => {
    setMode('search');
    setSubmittedQuery(null);
    setSearchInput('');
    window.scrollTo({ top: 0 });
  };

  const handleChangeMode = (nextMode: AppMode) => {
    if (nextMode === 'search' && mode === 'search' && submittedQuery !== null) {
      handleResetHome();
      return;
    }
    setMode(nextMode);
    window.scrollTo({ top: 0 });
  };

  const handleSubmitSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSubmittedQuery(null);
      return;
    }
    pushHistory(trimmed);
    setSearchInput(trimmed);
    setSubmittedQuery(trimmed);
    setMode('search');
    window.scrollTo({ top: 0 });
  };

  const handleSelectFromCatalog = (query: string) => {
    handleSubmitSearch(query);
  };

  const handleToggleReportRsid = (rsid: string) => {
    const lower = rsid.trim().toLowerCase();
    if (!lower) return;
    const exists = manualReportRsids.some((r) => r.toLowerCase() === lower);
    const next = exists
      ? manualReportRsids.filter((r) => r.toLowerCase() !== lower)
      : [...manualReportRsids, lower];

    setManualReportRsids(next);
    if (!exists) {
      setDockPulseKey((k) => k + 1);
    }
    showToast(exists ? ui.removedLocusToast(lower) : ui.addedLocusToast(lower));

    if (!hasExternalWorkbook) {
      if (next.length === 0) {
        setFileName(null);
        setSheets([]);
        setSelectedSheets([]);
      } else {
        const sheetName = ui.multiRsidSheetName;
        setBatchError(null);
        setFileName(ui.multiRsidFileName(next.length));
        setSheets(buildSheetsFromRsids(next, sheetName));
        setSelectedSheets([sheetName]);
      }
    }
  };

  const handleBatchAddReportRsids = (rsids: string[]) => {
    if (rsids.length === 0) return;
    const existingSet = new Set(manualReportRsids.map((r) => r.toLowerCase()));
    const toAdd = rsids
      .map((r) => r.trim().toLowerCase())
      .filter((r) => r && !existingSet.has(r));
    if (toAdd.length === 0) return;

    const next = [...manualReportRsids, ...toAdd];
    setManualReportRsids(next);
    setDockPulseKey((k) => k + 1);
    showToast(ui.consoleStatusDone(toAdd.length));

    if (!hasExternalWorkbook) {
      const sheetName = ui.multiRsidSheetName;
      setBatchError(null);
      setFileName(ui.multiRsidFileName(next.length));
      setSheets(buildSheetsFromRsids(next, sheetName));
      setSelectedSheets([sheetName]);
    }
  };

  const handleSendRsidsToReport = (rsids: string[]) => {
    if (rsids.length === 0) return;
    const unique = Array.from(new Set(rsids.map((r) => r.trim().toLowerCase())));
    const sheetName = ui.multiRsidSheetName;
    const generated = buildSheetsFromRsids(unique, sheetName);
    setHasExternalWorkbook(false);
    setManualReportRsids(unique);
    setDockPulseKey((k) => k + 1);
    setBatchError(null);
    setFileName(ui.multiRsidFileName(unique.length));
    setSheets(generated);
    setSelectedSheets([sheetName]);
    setMode('batch');
    window.scrollTo({ top: 0 });
  };

  const handleOpenSampleBatch = () => {
    const parsed = buildSampleSheets(kb, ui);
    const selected = parsed
      .filter((s) => s.detectedRsidCount > 0)
      .map((s) => s.name);
    setHasExternalWorkbook(true);
    setBatchError(null);
    setFileName(ui.sampleFileName);
    setSheets(parsed);
    setSelectedSheets(selected.length > 0 ? selected : parsed.slice(0, 1).map((s) => s.name));
    setMode('batch');
    window.scrollTo({ top: 0 });
  };

  const handleUploadExcel = async (file: File) => {
    setBatchError(null);
    try {
      const parsed = await parseUploadedWorkbook(file);
      const autoSelected = parsed
        .filter((s) => s.detectedRsidCount > 0)
        .map((s) => s.name);
      setHasExternalWorkbook(true);
      setFileName(file.name);
      setSheets(parsed);
      setSelectedSheets(
        autoSelected.length > 0 ? autoSelected : parsed.slice(0, 1).map((s) => s.name)
      );
      if (mode !== 'search') {
        setMode('batch');
        window.scrollTo({ top: 0 });
      }
    } catch (err) {
      setBatchError(`${ui.parseErrorPrefix}${err instanceof Error ? err.message : String(err)}`);
      setMode('batch');
      window.scrollTo({ top: 0 });
    }
  };

  const handleExportA4PdfFromPalette = () => {
    if (mode !== 'batch') {
      if (!fileName && manualReportRsids.length === 0) {
        handleOpenSampleBatch();
      } else {
        setMode('batch');
      }
      window.setTimeout(() => window.print(), 220);
      return;
    }
    window.print();
  };

  const isHeroStage = mode === 'search' && (submittedQuery === null || !searchResult);

  return (
    <div className="app-shell edition-research relative min-h-screen text-[#0F1115] print:bg-white">
      <input
        ref={globalExcelInputRef}
        type="file"
        accept=".xlsx,.xls,.csv"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void handleUploadExcel(f);
          e.target.value = '';
        }}
      />

      {/* Invisible macOS Electron window drag strip along the top edge (sits below z-40/z-50 interactive bars) */}
      <div aria-hidden="true" className="mac-titlebar-drag no-print" />

      {/* Cool ambient halo behind the dock — gives the liquid glass something to refract at rest */}
      <div aria-hidden="true" data-glisse-backdrop="" className="dock-aurora-halo no-print" />

      {/* True 4-Layer Apple-Style Progressive Gaussian Blur (z-20: sits below sticky search z-40 & Dock z-50) */}
      <div aria-hidden="true" className="top-progressive-blur no-print">
        <div className="tpb-layer tpb-1" />
        <div className="tpb-layer tpb-2" />
        <div className="tpb-layer tpb-3" />
        <div className="tpb-layer tpb-4" />
      </div>

      {/* iOS 26 Bottom-Centered Liquid Glass Dock */}
      <LiquidGlassDock
        mode={mode}
        lang={lang}
        ui={ui}
        reportCount={reportCount}
        pulseKey={dockPulseKey}
        onChangeMode={handleChangeMode}
        onSelectLang={setLang}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        kb={kb}
        ui={ui}
        lang={lang}
        onSelectQuery={handleSubmitSearch}
        onChangeMode={handleChangeMode}
        onResetHome={handleResetHome}
        onSelectLang={setLang}
        onExportA4Pdf={handleExportA4PdfFromPalette}
        onTriggerExcelUpload={() => globalExcelInputRef.current?.click()}
        onLoadSampleBatch={handleOpenSampleBatch}
      />

      <AnimatePresence mode="wait">
        {mode === 'search' &&
          (isHeroStage ? (
            <motion.div
              key="mode-hero"
              {...PAGE_TRANSITION.research}
            >
              <HeroSearchStage
                kb={kb}
                ui={ui}
                lang={lang}
                query={searchInput}
                selectedCancerId={selectedCancerId}
                reportRsids={reportRsidsSet}
                batchSummary={externalBatchSummary}
                onSelectCancerId={setSelectedCancerId}
                onChangeQuery={setSearchInput}
                onSubmitSearch={handleSubmitSearch}
                onUploadExcel={handleUploadExcel}
                onOpenCommandPalette={() => setPaletteOpen(true)}
                onToggleReportRsid={handleToggleReportRsid}
                onBatchAddReportRsids={handleBatchAddReportRsids}
                onOpenProofingStudio={() => {
                  setMode('batch');
                  window.scrollTo({ top: 0 });
                }}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`detail-${submittedQuery}`}
              {...PAGE_TRANSITION.research}
              className="pt-24 pb-16 sm:pt-24 print:pt-0 print:pb-0"
            >
              {/* Docked Top Bar: Brand + Back + Sticky Search Pod in one flex row (z-40 above blur z-20) */}
              <div className="no-print sticky top-20 z-40 pb-3 pt-1">
                <div className={`${RESULTS_WIDTH} flex items-center gap-3 px-5 sm:px-8`}>
                  <button
                    type="button"
                    onClick={handleResetHome}
                    aria-label={ui.backToHome}
                    className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border border-black/[0.08] bg-white/85 px-3 text-[13px] font-semibold text-[#0F1115] backdrop-blur-md transition-colors hover:bg-white"
                  >
                    <DnaHelix variant="ink" className="h-[18px] w-[18px]" />
                    <span className="hidden md:inline">{ui.brandName}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedQuery(null);
                      setSearchInput('');
                      window.scrollTo({ top: 0 });
                    }}
                    aria-label={ui.backToHeroStage}
                    title={ui.backToHeroStage}
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-black/[0.08] bg-white/85 text-[#6B7280] backdrop-blur-md transition-colors hover:bg-white hover:text-[#0F1115]"
                  >
                    <ArrowLeft className="h-4 w-4" strokeWidth={1.65} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <CommandBar
                      kb={kb}
                      ui={ui}
                      lang={lang}
                      value={searchInput}
                      onChange={setSearchInput}
                      onSubmit={handleSubmitSearch}
                      onUploadExcel={handleUploadExcel}
                      onOpenCommandPalette={() => setPaletteOpen(true)}
                      variant="docked"
                    />
                  </div>
                </div>
              </div>

              <SearchResults
                kb={kb}
                ui={ui}
                lang={lang}
                result={searchResult!}
                reportRsids={reportRsidsSet}
                onToggleReportRsid={handleToggleReportRsid}
                onChangeQuery={setSearchInput}
                onSubmitSearch={handleSubmitSearch}
                onBackHome={handleResetHome}
                onSendRsidsToReport={handleSendRsidsToReport}
              />
            </motion.div>
          ))}

        {mode === 'batch' && (
          <motion.div
            key="batch-proofing"
            {...PAGE_TRANSITION.research}
          >
            <A4ProofingStudio
              kb={kb}
              ui={ui}
              lang={lang}
              fileName={fileName}
              sheets={sheets}
              selectedSheets={selectedSheets}
              subjectInfo={subjectInfo}
              externalError={batchError}
              onResetHome={handleResetHome}
              onClearExternalError={() => setBatchError(null)}
              onUpdateWorkbook={(name, parsed, selected) => {
                setHasExternalWorkbook(true);
                setBatchError(null);
                setFileName(name);
                setSheets(parsed);
                setSelectedSheets(selected);
              }}
              onUpdateSelectedSheets={setSelectedSheets}
              onUpdateSubjectInfo={setSubjectInfo}
            />
          </motion.div>
        )}

        {mode === 'catalog' && (
          <motion.div
            key="catalog-atlas"
            {...PAGE_TRANSITION.research}
          >
            <CatalogView kb={kb} ui={ui} lang={lang} onSelect={handleSelectFromCatalog} />
          </motion.div>
        )}

        {mode === 'methods' && import.meta.env.VITE_APP_EDITION !== 'public' && (
          <motion.div
            key="pro-methods-qc"
            {...PAGE_TRANSITION.research}
          >
            <Suspense fallback={<div className="min-h-screen bg-white" />}>
              <MethodsAndQcPanel
                lang={lang}
                ui={ui}
                kb={kb}
                onOpenProofingStudio={() => {
                  setMode('batch');
                  window.scrollTo({ top: 0 });
                }}
              />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <LayoutGroup>
          <AppShell />
        </LayoutGroup>
      </ToastProvider>
    </MotionConfig>
  );
}

export default App;
