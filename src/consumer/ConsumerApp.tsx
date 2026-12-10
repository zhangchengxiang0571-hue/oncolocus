import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from 'motion/react';
import knowledgeZh from '../data/knowledge_zh.json';
import knowledgeEn from '../data/knowledge_en.json';
import type { LocaleCode } from '../i18n/locales';
import type { KnowledgeBase, SearchSuggestion } from '../types/knowledge';
import { PAGE_TRANSITION } from '../lib/motion';
import { ToastProvider, useToast } from '../ui/Toast';
import { ConsumerDock, type ConsumerTab } from './ConsumerDock';
import { ConsumerCommandPalette } from './ConsumerCommandPalette';
import { ConsumerHomeStage, type ConsumerFocus, type ConsumerReport } from './ConsumerHomeStage';
import { ConsumerResultView } from './ConsumerResultView';
import { BodyAtlasView } from './BodyAtlasView';
import { LaymanCancerDetail } from './LaymanCancerDetail';
import { CheckupSheetStudio } from './CheckupSheetStudio';
import { EMPTY_CHECKUP_SUBJECT, type CheckupSubject } from './CheckupPrintDocument';
import { searchLayman } from './laymanSynonyms';
import { buildConsumerSample, matchConsumerSheets, parseConsumerFile, parseConsumerPaste } from './consumerParser';
import { getConsumerUI } from './consumerI18n';

const ReportGuidePanel = lazy(() => import('../components/public/ReportGuidePanel'));

type ConsumerView = 'home' | 'atlas' | 'detail' | 'sheet' | 'guide' | 'notfound';

const PUBLIC_LANG_STORAGE_KEY = 'oncolocus_public_lang';
const VALID_LOCALES = new Set<LocaleCode>(['zh', 'zh-TW', 'en', 'ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt']);

function readInitialLang(): LocaleCode {
  try {
    const saved = window.localStorage.getItem(PUBLIC_LANG_STORAGE_KEY) as LocaleCode | null;
    if (saved && VALID_LOCALES.has(saved)) return saved;
  } catch {
    // Ignore storage access errors in restricted/offline contexts.
  }
  return 'zh';
}

function ConsumerAppInner() {
  const [lang, setLang] = useState<LocaleCode>(readInitialLang);
  const [view, setView] = useState<ConsumerView>('home');
  const [query, setQuery] = useState('');
  const [report, setReport] = useState<ConsumerReport | null>(null);
  const [focus, setFocus] = useState<ConsumerFocus | null>(null);
  const [notFound, setNotFound] = useState<{ query: string; suggestions: SearchSuggestion[] } | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [detailFrom, setDetailFrom] = useState<'home' | 'atlas' | 'notfound'>('atlas');
  const [sheetIds, setSheetIds] = useState<string[]>([]);
  const [subject, setSubject] = useState<CheckupSubject>(() => ({ ...EMPTY_CHECKUP_SUBJECT }));
  const [isParsing, setIsParsing] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [dockPulseKey, setDockPulseKey] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { show: showToast } = useToast();

  const kb = (lang === 'zh' || lang === 'zh-TW' ? knowledgeZh : knowledgeEn) as KnowledgeBase;
  const ui = getConsumerUI(lang);

  useEffect(() => {
    document.documentElement.lang = ui.htmlLang;
    document.title = ui.pageTitle;
    try {
      window.localStorage.setItem(PUBLIC_LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage access errors.
    }
  }, [lang, ui.htmlLang, ui.pageTitle]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen((previous) => !previous);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const isAllowedForSubjectSex = (cancerId: string, sex: CheckupSubject['sex'] = subject.sex) => {
    const cancer = kb.cancers[cancerId];
    if (!cancer) return false;
    if (sex === 'male' && cancer.applicableSex === 'female') return false;
    if (sex === 'female' && cancer.applicableSex === 'male') return false;
    return true;
  };

  const handleChangeSubject = (next: CheckupSubject) => {
    setSubject(next);
    if (next.sex === 'male' || next.sex === 'female') {
      setSheetIds((previous) => previous.filter((id) => isAllowedForSubjectSex(id, next.sex)));
    }
  };

  const addToSheet = (cancerIds: string[]) => {
    const existing = new Set(sheetIds);
    const additions = cancerIds.filter((id) => !existing.has(id) && isAllowedForSubjectSex(id));
    if (additions.length === 0) {
      showToast(ui.toastAlreadyInSheet);
      return;
    }
    setSheetIds((previous) => [...previous, ...additions]);
    setDockPulseKey((key) => key + 1);
    showToast(ui.toastAddedCount(additions.length));
  };

  const toggleSheetItem = (cancerId: string) => {
    if (sheetIds.includes(cancerId)) {
      setSheetIds((previous) => previous.filter((id) => id !== cancerId));
      showToast(ui.toastRemovedFromSheet);
      return;
    }
    if (!isAllowedForSubjectSex(cancerId)) return;
    setSheetIds((previous) => [...previous, cancerId]);
    setDockPulseKey((key) => key + 1);
    showToast(ui.toastAddedOne);
  };

  const handleSearch = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setQuery(trimmed);
    const result = searchLayman(kb, trimmed);

    if (result.kind === 'not_found') {
      setNotFound({ query: result.query, suggestions: result.suggestions });
      setView('notfound');
      return;
    }

    if (result.kind === 'cancers') {
      setReport(null);
      setFocus({
        label: trimmed,
        cancerIds: result.cancers.map((cancer) => cancer.id),
        matchedTerms: result.matchedTerms,
      });
      setView('home');
      return;
    }

    const sheets = parseConsumerPaste(trimmed, kb, ui.tabSearchPaste);
    const match = matchConsumerSheets(sheets, kb);
    if (match.matchedCancers.length === 0) {
      setNotFound({ query: trimmed, suggestions: [] });
      setView('notfound');
      return;
    }
    setFocus(null);
    setReport({
      title: trimmed.includes('\n') ? ui.overviewLabelReport : `${ui.overviewLabelReport} · ${trimmed}`,
      match,
      source: 'paste',
    });
    setView('home');
  };

  const handleOpenSample = () => {
    const sampleFileName = `${ui.btnSampleReport}.txt`;
    const sample = buildConsumerSample(kb, sampleFileName, ui.btnSampleReport);
    setQuery(sample.fileName);
    setFocus(null);
    setReport({ title: ui.btnSampleReport, match: sample.match, source: 'sample' });
    setView('home');
  };

  const handleUploadFile = async (file: File) => {
    setImportError(null);
    setIsParsing(true);
    try {
      const sheets = await parseConsumerFile(file, kb);
      const match = matchConsumerSheets(sheets, kb);
      if (match.matchedCancers.length === 0) {
        setImportError(ui.errNoLociFound);
        return;
      }
      setQuery(file.name);
      setFocus(null);
      setReport({ title: file.name, match, source: 'import' });
      setView('home');
    } catch (error) {
      setImportError(`${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsParsing(false);
    }
  };

  const handleClearReport = () => {
    setReport(null);
    setFocus(null);
    setQuery('');
  };

  const handlePrintSheet = () => {
    setView('sheet');
    if (sheetIds.length === 0) {
      showToast(ui.toastSheetEmptyPrint);
      return;
    }
    window.setTimeout(() => window.print(), 260);
  };

  const openDetail = (cancerId: string, from: 'home' | 'atlas' | 'notfound') => {
    setDetailId(cancerId);
    setDetailFrom(from);
    setView('detail');
  };

  const activeTab: ConsumerTab =
    view === 'sheet'
      ? 'sheet'
      : view === 'guide'
        ? 'guide'
        : view === 'atlas' || (view === 'detail' && detailFrom === 'atlas')
          ? 'atlas'
          : 'home';

  const pageMotion = PAGE_TRANSITION.consumer;

  return (
    <div className="edition-consumer relative min-h-screen text-[#111113] print:min-h-0 print:bg-white">
      <input
        ref={fileInputRef}
        type="file"
        accept=".xlsx,.xls,.csv,.txt,.tsv"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void handleUploadFile(file);
          event.target.value = '';
        }}
      />

      {/* Invisible Electron window drag strip along the top edge */}
      <div aria-hidden="true" className="mac-titlebar-drag no-print" />

      {/* Warm ambient halo behind the dock so the liquid glass refracts a gentle alabaster/amber glow */}
      <div aria-hidden="true" data-glisse-backdrop="" className="dock-aurora-halo-warm no-print" />

      {/* Four-layer progressive blur matching the research edition */}
      <div aria-hidden="true" className="top-progressive-blur no-print">
        <div className="tpb-layer tpb-1" />
        <div className="tpb-layer tpb-2" />
        <div className="tpb-layer tpb-3" />
        <div className="tpb-layer tpb-4" />
      </div>

      <ConsumerDock
        activeTab={activeTab}
        lang={lang}
        sheetCount={sheetIds.length}
        pulseKey={dockPulseKey}
        onSelect={(tab) => {
          if (tab === 'home') setView('home');
          else if (tab === 'atlas') setView('atlas');
          else if (tab === 'guide') setView('guide');
          else setView('sheet');
        }}
        onSelectLang={setLang}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <ConsumerCommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        kb={kb}
        lang={lang}
        onSelectQuery={handleSearch}
        onLoadSample={handleOpenSample}
        onUploadReport={() => fileInputRef.current?.click()}
        onOpenSheet={() => setView('sheet')}
        onOpenGuide={() => setView('guide')}
        onPrintSheet={handlePrintSheet}
      />

      <AnimatePresence mode="wait">
        {view === 'home' && (
          <motion.div key="consumer-home" {...pageMotion}>
            <ConsumerHomeStage
              kb={kb}
              lang={lang}
              searchValue={query}
              onChangeSearch={setQuery}
              onSubmitSearch={handleSearch}
              onOpenSample={handleOpenSample}
              onUploadFile={(file) => {
                void handleUploadFile(file);
              }}
              onPickFile={() => fileInputRef.current?.click()}
              onOpenPalette={() => setPaletteOpen(true)}
              onOpenSheet={() => setView('sheet')}
              onPrintSheet={handlePrintSheet}
              onOpenDetail={(cancerId) => openDetail(cancerId, 'home')}
              onAddToSheet={addToSheet}
              onToggleSheet={toggleSheetItem}
              sheetIds={sheetIds}
              isParsing={isParsing}
              importError={importError}
              report={report}
              focus={focus}
              onClearReport={handleClearReport}
            />
          </motion.div>
        )}

        {view === 'notfound' && notFound && (
          <motion.div key="consumer-notfound" {...pageMotion}>
            <ConsumerResultView
              kb={kb}
              lang={lang}
              payload={{ kind: 'not_found', query: notFound.query, suggestions: notFound.suggestions }}
              onBack={() => setView('home')}
              onOpenDetail={(cancerId) => openDetail(cancerId, 'notfound')}
              onAddToSheet={addToSheet}
              onRetrySearch={handleSearch}
              onOpenSheet={() => setView('sheet')}
              sheetIds={sheetIds}
            />
          </motion.div>
        )}

        {view === 'atlas' && (
          <motion.div key="consumer-atlas" {...pageMotion}>
            <BodyAtlasView
              kb={kb}
              lang={lang}
              sheetIds={sheetIds}
              onToggleSheet={toggleSheetItem}
              onOpenDetail={(cancerId) => openDetail(cancerId, 'atlas')}
            />
          </motion.div>
        )}

        {view === 'detail' && detailId && (
          <motion.div key={`consumer-detail-${detailId}`} {...pageMotion}>
            <LaymanCancerDetail
              kb={kb}
              lang={lang}
              cancerId={detailId}
              backLabel={
                detailFrom === 'atlas'
                  ? ui.backToAtlas
                  : detailFrom === 'notfound'
                    ? ui.backToResult
                    : ui.backToWorkbench
              }
              onBack={() => setView(detailFrom)}
              onToggleSheet={toggleSheetItem}
              sheetIds={sheetIds}
            />
          </motion.div>
        )}

        {view === 'sheet' && (
          <motion.div key="consumer-sheet" {...pageMotion}>
            <CheckupSheetStudio
              kb={kb}
              lang={lang}
              selectedIds={sheetIds}
              subject={subject}
              match={report?.match ?? null}
              onChangeSubject={handleChangeSubject}
              onRemove={(cancerId) => setSheetIds((previous) => previous.filter((id) => id !== cancerId))}
              onAdd={(cancerId) => addToSheet([cancerId])}
              onClear={() => setSheetIds([])}
            />
          </motion.div>
        )}

        {view === 'guide' && (
          <motion.div key="consumer-guide" {...pageMotion}>
            <Suspense fallback={<div className="min-h-screen" />}>
              <ReportGuidePanel
                lang={lang}
                onGoHome={() => setView('home')}
                onTrySample={handleOpenSample}
              />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ConsumerApp() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <LayoutGroup>
          <ConsumerAppInner />
        </LayoutGroup>
      </ToastProvider>
    </MotionConfig>
  );
}

export default ConsumerApp;
