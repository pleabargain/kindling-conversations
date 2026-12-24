import type { CSSProperties } from 'react';
import type { Prompt } from '../data/promptTypes';
import { categoryMap, toneMap, type Category } from '../data/taxonomy';

export const SAVED_KEY = 'kindling.saved.v1';
export const RECENT_KEY = 'kindling.recent.v1';

/** Fisher-Yates shuffle that never mutates the input. */
export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface QueueOptions {
  startId?: string;
  avoidId?: string;
  seenIds?: readonly string[];
}

/**
 * Build a draw order. Unseen prompts come first, then recently seen ones.
 * A chosen starting prompt is placed at the front.
 */
export function buildQueue(pool: readonly Prompt[], options: QueueOptions = {}): string[] {
  const { startId, avoidId, seenIds = [] } = options;
  const seen = new Set(seenIds);
  const candidates = pool.filter((prompt) => prompt.id !== startId && prompt.id !== avoidId);
  const fresh = candidates.filter((prompt) => !seen.has(prompt.id));
  const rest = candidates.filter((prompt) => seen.has(prompt.id));
  let ids = [...shuffle(fresh), ...shuffle(rest)].map((prompt) => prompt.id);

  if (startId && pool.some((prompt) => prompt.id === startId)) {
    ids = [startId, ...ids.filter((id) => id !== startId)];
  } else if (ids.length === 0) {
    const fallback = pool.find((prompt) => prompt.id !== avoidId) ?? pool[0];
    if (fallback) ids = [fallback.id];
  }
  return ids;
}

export function todayKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function dailyIndex(key: string, total: number): number {
  let hash = 2166136261;
  for (let i = 0; i < key.length; i += 1) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash) % total;
}

export function formatLongDate(date = new Date()): string {
  return new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric' }).format(date);
}

export function formatCount(value: number): string {
  return String(value).padStart(2, '0');
}

export function promptShareText(prompt: Prompt): string {
  const category = categoryMap[prompt.category].label;
  const tone = toneMap[prompt.tone].label;
  return [
    `"${prompt.text}"`,
    '',
    `A question from Kindling - ${category} / ${tone}`,
    'Skip the small talk. Start something better.',
  ].join('\n');
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy path.
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

type StyleVars = CSSProperties & Record<`--${string}`, string>;

export function categoryStyle(category: Category): StyleVars {
  return {
    '--cat-accent': category.accent,
    '--cat-soft': category.soft,
    '--cat-ink': category.ink,
  };
}

export function categoryVars(prompt: Prompt): StyleVars {
  return categoryStyle(categoryMap[prompt.category]);
}
