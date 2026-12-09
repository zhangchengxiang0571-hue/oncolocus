/**
 * Regenerates src/i18n/localeDicts.ts as a fully-typed Record of all non-base locales.
 *
 * The existing translated bodies are preserved verbatim; the missing UIStrings keys
 * authored in scripts/i18n/research-extra.mjs are appended so that every locale is a
 * complete UIStrings object — no silent English fallback remains.
 *
 * Run: node scripts/i18n/merge-research-locales.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { RESEARCH_EXTRA } from './research-extra.mjs';

const ROOT = process.cwd();
const TARGET = path.join(ROOT, 'src/i18n/localeDicts.ts');
const LOCALES = ['ja', 'ko', 'es', 'fr', 'de', 'ru', 'pt'];

const source = fs.readFileSync(TARGET, 'utf8');

/** Pull the body of `  <locale>: { ... }` out of the legacy OVERRIDES object. */
function extractBody(locale) {
  const startMarker = `\n  ${locale}: {`;
  const start = source.indexOf(startMarker);
  if (start === -1) throw new Error(`locale block not found: ${locale}`);
  const bodyStart = start + startMarker.length;
  const end = source.indexOf('\n  },', bodyStart);
  if (end === -1) throw new Error(`locale block end not found: ${locale}`);
  return { body: source.slice(bodyStart, end), end };
}

function serialize(value, indent) {
  if (typeof value === 'function') return value.toString();
  if (typeof value === 'string') return JSON.stringify(value);
  throw new Error(`unsupported value type: ${typeof value}`);
}

function renderExtra(extra, indent) {
  const lines = [];
  for (const [key, value] of Object.entries(extra)) {
    if (key === 'subjectFields') continue;
    lines.push(`${indent}${key}: ${serialize(value, indent)},`);
  }
  return lines.join('\n');
}

/** Inject missing subjectFields keys inside the nested subjectFields object. */
function patchSubjectFields(body, subjectFields) {
  const marker = '\n    subjectFields: {';
  const start = body.indexOf(marker);
  if (start === -1) throw new Error('subjectFields block not found');
  const bodyStart = start + marker.length;
  const end = body.indexOf('\n    },', bodyStart);
  if (end === -1) throw new Error('subjectFields block end not found');
  const block = body.slice(bodyStart, end);
  const additions = Object.entries(subjectFields)
    .filter(([key]) => !new RegExp(`\\n\\s*${key}:`).test(block))
    .map(([key, value]) => `\n      ${key}: ${JSON.stringify(value)},`)
    .join('');
  return body.slice(0, end) + additions + body.slice(end);
}

const chunks = [];
const report = [];

for (const locale of LOCALES) {
  const { body } = extractBody(locale);
  const extra = RESEARCH_EXTRA[locale];
  if (!extra) throw new Error(`missing extra translations for ${locale}`);

  const existingKeys = new Set([...body.matchAll(/^ {4}([A-Za-z0-9_]+):/gm)].map((m) => m[1]));
  const pending = Object.fromEntries(
    Object.entries(extra).filter(([key]) => key !== 'subjectFields' && !existingKeys.has(key))
  );

  const patched = patchSubjectFields(body, extra.subjectFields ?? {});
  const extraText = renderExtra(pending, '    ');
  const merged = `${patched}\n${extraText}`.replace(/\n{3,}/g, '\n\n');

  chunks.push(`  ${locale}: {${merged}\n  },`);
  report.push(`${locale}: +${Object.keys(pending).length} keys, +${Object.keys(extra.subjectFields ?? {}).length} subjectFields`);
}

const header = `import type { LocaleCode } from './locales';
import { UI_TEXT, type UIStrings } from './ui';
import { UI_ZH_TW } from './uiZhTw';

/**
 * Complete UI dictionaries for every supported locale.
 *
 * Typed as Record<Exclude<LocaleCode, 'zh' | 'en'>, UIStrings> so TypeScript fails the
 * build the moment any locale is missing a key — silent English fallback is impossible.
 */
const LOCALE_STRINGS: Record<Exclude<LocaleCode, 'zh' | 'en'>, UIStrings> = {
  'zh-TW': UI_ZH_TW,
`;

const footer = `
};

export function getUIText(locale: LocaleCode): UIStrings {
  if (locale === 'zh') return UI_TEXT.zh;
  if (locale === 'en') return UI_TEXT.en;
  return LOCALE_STRINGS[locale];
}
`;

fs.writeFileSync(TARGET, header + chunks.join('\n') + footer, 'utf8');
console.log(report.join('\n'));
console.log('written:', TARGET);
