import type { CancerEntry } from '../../types/knowledge';
import type { LocaleCode } from '../locales';
import type { MonographByCancer, MonographLimitations, MonographSections } from './types';
import { MONOGRAPH as ZH_TW, LIMITATIONS as ZH_TW_LIMITATIONS } from './zhTw';
import { MONOGRAPH as ES, LIMITATIONS as ES_LIMITATIONS } from './es';
import { MONOGRAPH as FR, LIMITATIONS as FR_LIMITATIONS } from './fr';
import { MONOGRAPH as JA, LIMITATIONS as JA_LIMITATIONS } from './ja';
import { MONOGRAPH as KO, LIMITATIONS as KO_LIMITATIONS } from './ko';
import { MONOGRAPH as DE, LIMITATIONS as DE_LIMITATIONS } from './de';
import { MONOGRAPH as PT, LIMITATIONS as PT_LIMITATIONS } from './pt';
import { MONOGRAPH as RU, LIMITATIONS as RU_LIMITATIONS } from './ru';

type NonZhEnLocale = Exclude<LocaleCode, 'zh' | 'en'>;

const BY_LOCALE: Partial<
  Record<NonZhEnLocale, { monograph: MonographByCancer; limitations: MonographLimitations }>
> = {
  'zh-TW': { monograph: ZH_TW, limitations: ZH_TW_LIMITATIONS },
  es: { monograph: ES, limitations: ES_LIMITATIONS },
  fr: { monograph: FR, limitations: FR_LIMITATIONS },
  ja: { monograph: JA, limitations: JA_LIMITATIONS },
  ko: { monograph: KO, limitations: KO_LIMITATIONS },
  de: { monograph: DE, limitations: DE_LIMITATIONS },
  pt: { monograph: PT, limitations: PT_LIMITATIONS },
  ru: { monograph: RU, limitations: RU_LIMITATIONS },
};

/**
 * The long-form clinical prose of a cancer in the UI language, or `null` when
 * the locale reads the knowledge base directly (zh / en) or has no entry.
 * Callers fall back to the English field on `cancer` when this returns `null`.
 */
export function getLocalizedMonograph(
  cancer: Pick<CancerEntry, 'id'>,
  locale: LocaleCode
): MonographSections | null {
  if (locale === 'zh' || locale === 'en') return null;
  return BY_LOCALE[locale]?.monograph[cancer.id] ?? null;
}

/** The limitation list in the UI language, or `null` for zh / en. */
export function getLocalizedLimitations(locale: LocaleCode): MonographLimitations | null {
  if (locale === 'zh' || locale === 'en') return null;
  return BY_LOCALE[locale]?.limitations ?? null;
}
