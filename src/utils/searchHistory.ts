const HISTORY_KEY = 'genosearch:history';

export const MAX_HISTORY = 6;

function readStore(): string[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!Array.isArray(parsed) || !parsed.every((v) => typeof v === 'string' && (v as string).trim() !== '')) {
      return [];
    }
    return parsed as string[];
  } catch {
    return [];
  }
}

function writeStore(list: string[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {
    // localStorage unavailable (private mode, blocked site data, quota) — history is a per-viewer convenience only
  }
}

/** Most-recent first. */
export function loadHistory(): string[] {
  return readStore();
}

/** Moves an existing entry to the front, caps at MAX_HISTORY, persists; ignores empty/whitespace-only queries. */
export function pushHistory(query: string): string[] {
  const q = query.trim();
  if (!q) return loadHistory();
  const next = [q, ...readStore().filter((v) => v !== q)].slice(0, MAX_HISTORY);
  writeStore(next);
  return next;
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
}

export function removeHistory(query: string): void {
  const q = query.trim();
  if (!q) return;
  writeStore(readStore().filter((v) => v !== q));
}
