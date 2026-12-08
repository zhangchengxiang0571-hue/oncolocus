import knowledgeEn from '../data/knowledge_en.json';
import type { CancerEntry } from '../types/knowledge';

const EN_REFS = Object.fromEntries(
  Object.entries(
    (knowledgeEn as unknown as { cancers: Record<string, { references: string[] }> }).cancers
  ).map(([id, c]) => [id, c.references])
);

/** References are always shown in English (international citation style), regardless of UI language. */
export function getEnglishReferences(cancer: CancerEntry): string[] {
  return EN_REFS[cancer.id] ?? cancer.references;
}
