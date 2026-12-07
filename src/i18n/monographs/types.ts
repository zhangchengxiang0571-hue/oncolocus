import type { CancerEntry } from '../../types/knowledge';

/**
 * The long-form clinical prose of one cancer, per UI language.
 *
 * `overview` is deliberately absent: it is short and already localized by
 * `getLocalizedCancerSummary` in `../cancerSummaries`. `references` is absent
 * too: those are bibliographic citations, which stay in their published form.
 */
export interface MonographSections {
  etiology: string;
  symptoms: string;
  diagnosis: string;
  prevention: string;
  scientific_basis: string;
}

export type MonographByCancer = Record<CancerEntry['id'], MonographSections>;

/** The per-cancer limitation list, identical for all 25 cancers. */
export type MonographLimitations = string[];
