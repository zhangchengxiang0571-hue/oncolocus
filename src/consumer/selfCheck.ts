import type { CancerEntry, KnowledgeBase } from '../types/knowledge';
import type { LocaleCode } from '../i18n/locales';
import { getConsumerUI } from './consumerI18n';
import {
  CANCER_SCREENING_META,
  type CancerScreeningMeta,
  type LifestyleTrigger,
} from './cancerScreeningMeta';

export type SelfCheckSex = 'male' | 'female';
export type SelfCheckAgeBand = 'under35' | '35to49' | '50plus';

export interface SelfCheckInput {
  sex: SelfCheckSex;
  ageBand: SelfCheckAgeBand;
  triggers: LifestyleTrigger[];
}

export interface SelfCheckRecommendation {
  cancer: CancerEntry;
  meta: CancerScreeningMeta;
  score: number;
  matchedTriggers: LifestyleTrigger[];
}

const AGE_TARGET: Record<SelfCheckAgeBand, number> = {
  under35: 30,
  '35to49': 45,
  '50plus': 60,
};

function ageAffinity(audience: string, band: SelfCheckAgeBand): number {
  const numbers = (audience.match(/\d+/g) ?? [])
    .map((value) => Number(value))
    .filter((value) => value >= 10 && value <= 90);
  if (numbers.length === 0) return 0;
  const target = AGE_TARGET[band];
  const distance = Math.min(...numbers.map((value) => Math.abs(value - target)));
  if (distance <= 8) return 3;
  if (distance <= 18) return 1.5;
  return 0;
}

/**
 * Match a person to a short list of cancers worth discussing with a doctor.
 * The score is deliberately simple and explainable: selected habits/family history weigh most,
 * age range is a tie-breaker, and sex-specific cancers are never shown to the other sex.
 */
export function runSelfCheck(kb: KnowledgeBase, input: SelfCheckInput): SelfCheckRecommendation[] {
  const recommendations: SelfCheckRecommendation[] = [];
  const selected = new Set(input.triggers);

  for (const cancer of Object.values(kb.cancers)) {
    if (input.sex === 'male' && cancer.applicableSex === 'female') continue;
    if (input.sex === 'female' && cancer.applicableSex === 'male') continue;
    const meta = CANCER_SCREENING_META[cancer.id];
    if (!meta) continue;

    const matchedTriggers = meta.lifestyleTriggers.filter((trigger) => selected.has(trigger));
    let score = matchedTriggers.length * 3;
    score += ageAffinity(meta.screeningAction.audience, input.ageBand);
    if (selected.has('general_checkup') && meta.lifestyleTriggers.includes('general_checkup')) score += 0.5;
    if (score <= 0) continue;
    recommendations.push({ cancer, meta, score, matchedTriggers });
  }

  recommendations.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return Object.keys(kb.cancers).indexOf(a.cancer.id) - Object.keys(kb.cancers).indexOf(b.cancer.id);
  });

  if (recommendations.length === 0) {
    for (const cancer of Object.values(kb.cancers)) {
      if (input.sex === 'male' && cancer.applicableSex === 'female') continue;
      if (input.sex === 'female' && cancer.applicableSex === 'male') continue;
      const meta = CANCER_SCREENING_META[cancer.id];
      if (!meta) continue;
      recommendations.push({ cancer, meta, score: 0, matchedTriggers: [] });
      if (recommendations.length >= 4) break;
    }
  }

  return recommendations.slice(0, 6);
}

export function describeSelfCheck(input: SelfCheckInput, lang: LocaleCode = 'zh'): string {
  const ui = getConsumerUI(lang);
  const sex = input.sex === 'male' ? ui.sexMale : ui.sexFemale;
  const age =
    input.ageBand === 'under35'
      ? ui.ageUnder35
      : input.ageBand === '35to49'
        ? ui.age35to49
        : ui.age50plus;
  return `${sex} · ${age}`;
}
