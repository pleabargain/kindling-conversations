import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';
import { prompts } from '../data/prompts';
import type { Prompt } from '../data/promptTypes';
import {
  categories,
  categoryMap,
  toneMap,
  tones,
  type CategoryFilter,
  type VibeFilter,
} from '../data/taxonomy';
import { PromptCard } from './PromptCard';
import { Icon } from './Icon';

const PAGE_SIZE = 12;

interface BrowseViewProps {
  category: CategoryFilter;
  savedIds: readonly string[];
  onCategoryChange: (category: CategoryFilter) => void;
  onToggleSave: (id: string) => void;
  onOpen: (prompt: Prompt, pool: readonly Prompt[], label: string) => void;
}

function searchableText(prompt: Prompt): string {
  const category = categoryMap[prompt.category].label;
  const tone = toneMap[prompt.tone].label;
  return `${prompt.text} ${prompt.followUp} ${category} ${tone}`.toLowerCase();
}

export function BrowseView({
  category,
  savedIds,
  onCategoryChange,
  onToggleSave,
  onOpen,
}: BrowseViewProps) {
  const [query, setQuery] = useState('');
  const [tone, setTone] = useState<VibeFilter>('all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const filtered = useMemo(() => {
    const terms = deferredQuery.split(/\s+/).filter(Boolean);
    return prompts.filter((prompt) => {
      if (category !== 'all' && prompt.category !== category) return false;
      if (tone !== 'all' && prompt.tone !== tone) return false;
      if (terms.length === 0) return true;
      const haystack = searchableText(prompt);
      return terms.every((term) => haystack.includes(term));
    });
  }, [category, tone, deferredQuery]);

  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [category, tone, deferredQuery]);

  const hasFilters = category !== 'all' || tone !== 'all' || query.trim() !== '';
  const visible = filtered.slice(0, limit);
  const remaining = filtered.length - visible.length;

  const sourceLabel =
    category !== 'all'
      ? categoryMap[category].label
      : tone !== 'all'
        ? `${toneMap[tone].label} cards`
        : query.trim()
          ? 'Your search results'
          : 'All prompts';

  function clearFilters() {
    setQuery('');
    setTone('all');
    onCategoryChange('all');
  }

  return (
    <div className="view browse-view">
      <header className="page-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Explore the deck
          </p>
          <h1>Find your next spark.</h1>
        </div>
        <p className="page-heading-side">
          Search all {prompts.length} questions, or narrow them down by theme and mood.
        </p>
      </header>

      <section className="browse-controls" aria-label="Filter prompts">
        <div className="browse-tools">
          <label className="search-field">
            <Search size={19} strokeWidth={2.2} aria-hidden="true" />
            <span className="sr-only">Search questions</span>
            <input
              type="search"
              value={query}
              placeholder="Search questions, themes, or moods"
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                aria-label="Clear search"
                onClick={() => setQuery('')}
              >
                <X size={16} strokeWidth={2.5} aria-hidden="true" />
              </button>
            )}
          </label>

          <label className="mood-select">
            <span className="sr-only">Filter by mood</span>
            <Icon name="layers" size={18} strokeWidth={2.2} />
            <select value={tone} onChange={(event) => setTone(event.target.value as VibeFilter)}>
              <option value="all">Any mood</option>
              {tones.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
            <ChevronDown size={17} strokeWidth={2.3} aria-hidden="true" />
          </label>
        </div>

        <div className="theme-filter-row" role="group" aria-label="Filter by theme">
          <button
            type="button"
            className="filter-chip"
            aria-pressed={category === 'all'}
            onClick={() => onCategoryChange('all')}
          >
            All themes
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className="filter-chip"
              aria-pressed={category === item.id}
              onClick={() => onCategoryChange(item.id)}
            >
              <span
                className="filter-dot"
                style={{ backgroundColor: item.accent }}
                aria-hidden="true"
              />
              {item.label}
            </button>
          ))}
        </div>
      </section>

      <div className="results-bar">
        <p className="results-count" aria-live="polite">
          <strong>{filtered.length}</strong> {filtered.length === 1 ? 'question' : 'questions'}
          {hasFilters
            ? filtered.length === 1
              ? ' matches your filters'
              : ' match your filters'
            : ' in the deck'}
        </p>
        {hasFilters && (
          <button type="button" className="text-link" onClick={clearFilters}>
            Clear filters
            <X size={15} strokeWidth={2.4} aria-hidden="true" />
          </button>
        )}
      </div>

      {filtered.length > 0 ? (
        <>
          <div className="prompt-grid">
            {visible.map((prompt) => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                isSaved={savedIds.includes(prompt.id)}
                onOpen={() => onOpen(prompt, filtered, sourceLabel)}
                onToggleSave={() => onToggleSave(prompt.id)}
              />
            ))}
          </div>
          {remaining > 0 && (
            <div className="load-more-wrap">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setLimit((current) => current + PAGE_SIZE)}
              >
                Show {Math.min(PAGE_SIZE, remaining)} more
                <ChevronDown size={18} strokeWidth={2.3} aria-hidden="true" />
              </button>
              <p className="load-more-note">
                {remaining} more {remaining === 1 ? 'question' : 'questions'} waiting
              </p>
            </div>
          )}
        </>
      ) : (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <Search size={28} strokeWidth={1.8} />
          </span>
          <h2>No sparks match that mix.</h2>
          <p>Try a different word, a broader theme, or another mood.</p>
          <button type="button" className="btn-secondary" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
