import type { LocaleCode } from '../i18n/locales';

/**
 * Localized captions for the FIG. 01 genomic helix plate.
 * Kept in a plain .ts dictionary (not a .tsx view) so the 10-locale coverage
 * is strongly typed and no user-facing string lives inside the component.
 */
export interface GenomicHelixLabels {
  ariaLabel: string;
  plateTitle: string;
  hoverHint: string;
}

export const GENOMIC_HELIX_LABELS: Record<LocaleCode, GenomicHelixLabels> = {
  zh: {
    ariaLabel: '基因组双螺旋交互图谱',
    plateTitle: '双螺旋位点拓扑图版',
    hoverHint: '悬停预览 · 点击直达',
  },
  'zh-TW': {
    ariaLabel: '基因組雙螺旋互動圖譜',
    plateTitle: '雙螺旋位點拓撲圖版',
    hoverHint: '懸停預覽 · 點擊直達',
  },
  en: {
    ariaLabel: 'Interactive genomic helix atlas',
    plateTitle: 'HELIX VARIANT TOPOLOGY',
    hoverHint: 'HOVER · CLICK',
  },
  ja: {
    ariaLabel: 'ゲノム二重螺旋のインタラクティブ図譜',
    plateTitle: '二重螺旋バリアント位相図',
    hoverHint: 'ホバーでプレビュー · クリックで開く',
  },
  ko: {
    ariaLabel: '게놈 이중 나선 인터랙티브 도감',
    plateTitle: '이중 나선 변이 위상도',
    hoverHint: '마우스 오버 미리보기 · 클릭 이동',
  },
  es: {
    ariaLabel: 'Atlas interactivo de la doble hélice genómica',
    plateTitle: 'TOPOLOGÍA DE VARIANTES DE LA HÉLICE',
    hoverHint: 'PASA EL CURSOR · CLIC',
  },
  fr: {
    ariaLabel: 'Atlas interactif de la double hélice génomique',
    plateTitle: 'TOPOLOGIE DES VARIANTS DE L’HÉLICE',
    hoverHint: 'SURVOL · CLIC',
  },
  de: {
    ariaLabel: 'Interaktiver Genom-Doppelhelix-Atlas',
    plateTitle: 'HELIX-VARIANTEN-TOPOLOGIE',
    hoverHint: 'HOVER · KLICK',
  },
  ru: {
    ariaLabel: 'Интерактивный атлас геномной двойной спирали',
    plateTitle: 'ТОПОЛОГИЯ ВАРИАНТОВ СПИРАЛИ',
    hoverHint: 'НАВЕДЕНИЕ · КЛИК',
  },
  pt: {
    ariaLabel: 'Atlas interativo da dupla hélice genômica',
    plateTitle: 'TOPOLOGIA DE VARIANTES DA HÉLICE',
    hoverHint: 'PASSAR O CURSOR · CLIQUE',
  },
};

export function getGenomicHelixLabels(lang: LocaleCode): GenomicHelixLabels {
  return GENOMIC_HELIX_LABELS[lang];
}
