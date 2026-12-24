import { ArrowRight, ArrowUpRight, Bookmark, Flame, Sparkles } from 'lucide-react';
import { prompts } from '../data/prompts';
import type { Prompt } from '../data/promptTypes';
import {
  categories,
  categoryMap,
  toneMap,
  tones,
  type CategoryId,
  type IconName,
  type VibeFilter,
} from '../data/taxonomy';
import {
  categoryStyle,
  categoryVars,
  formatLongDate,
  formatCount,
} from '../lib/helpers';
import { Icon } from './Icon';

interface HomeViewProps {
  vibe: VibeFilter;
  dailyPrompt: Prompt;
  dailyNumber: number;
  savedIds: readonly string[];
  onVibeChange: (vibe: VibeFilter) => void;
  onDraw: (vibe: VibeFilter) => void;
  onDailyOpen: () => void;
  onOpenCategory: (category: CategoryId | 'all') => void;
  onToggleSave: (id: string) => void;
}

const vibeOptions: { id: VibeFilter; label: string; description: string; icon: IconName }[] = [
  {
    id: 'all',
    label: 'All vibes',
    description: 'A mix of playful, deep, and everything in between.',
    icon: 'layers',
  },
  ...tones.map((tone) => ({
    id: tone.id,
    label: tone.label,
    description: tone.description,
    icon: tone.icon,
  })),
];

export function HomeView({
  vibe,
  dailyPrompt,
  dailyNumber,
  savedIds,
  onVibeChange,
  onDraw,
  onDailyOpen,
  onOpenCategory,
  onToggleSave,
}: HomeViewProps) {
  const selectedVibe = vibeOptions.find((option) => option.id === vibe) ?? vibeOptions[0];
  const poolCount =
    vibe === 'all' ? prompts.length : prompts.filter((prompt) => prompt.tone === vibe).length;
  const dealLabel =
    vibe === 'all' ? 'Deal me a question' : `Deal me a ${toneMap[vibe].label.toLowerCase()} card`;

  const dailyCategory = categoryMap[dailyPrompt.category];
  const dailyTone = toneMap[dailyPrompt.tone];
  const dailySaved = savedIds.includes(dailyPrompt.id);

  return (
    <div className="view home-view">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            A pocket deck for better conversations
          </p>
          <h1 id="hero-title">
            Skip the <em>small talk.</em>
          </h1>
        </div>
        <div className="hero-side">
          <p>
            {prompts.length} original questions for stories, friendly debates, and the kind of night
            people remember.
          </p>
          <p className="hero-side-note">Pick a vibe. Deal a card. See where it goes.</p>
        </div>
      </section>

      <section className="vibe-section" aria-labelledby="vibe-title">
        <div className="vibe-head">
          <h2 id="vibe-title" className="mini-heading">
            Set the mood
          </h2>
          <p className="vibe-current" aria-live="polite">
            {selectedVibe.description}
          </p>
        </div>
        <div className="vibe-row" role="group" aria-label="Choose a conversation mood">
          {vibeOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              className="vibe-chip"
              aria-pressed={vibe === option.id}
              onClick={() => onVibeChange(option.id)}
            >
              <span className="chip-icon" aria-hidden="true">
                <Icon name={option.icon} size={15} strokeWidth={2.2} />
              </span>
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <div className="home-grid">
        <section className="draw-panel" aria-labelledby="draw-title">
          <div className="deck-art" aria-hidden="true">
            <span className="deck-card deck-card-a" />
            <span className="deck-card deck-card-b" />
            <span className="deck-card deck-card-c">
              <Sparkles size={22} strokeWidth={1.8} />
            </span>
          </div>
          <div className="draw-panel-copy">
            <p className="eyebrow eyebrow-on-dark">
              <span className="eyebrow-dot" aria-hidden="true" />
              The deck
            </p>
            <h2 id="draw-title">A better question is waiting.</h2>
            <p>
              One tap pulls a random card for the mood you chose. Skip anything that doesn&apos;t
              fit. There are no wrong answers here.
            </p>
          </div>
          <div className="draw-panel-action">
            <button type="button" className="btn-deal" onClick={() => onDraw(vibe)}>
              <span>{dealLabel}</span>
              <span className="btn-deal-icon" aria-hidden="true">
                <ArrowRight size={21} strokeWidth={2.3} />
              </span>
            </button>
            <p className="draw-panel-foot">
              Shuffling {poolCount} {poolCount === 1 ? 'card' : 'cards'} · {selectedVibe.label}
            </p>
          </div>
        </section>

        <article
          className="daily-card"
          style={categoryVars(dailyPrompt)}
          aria-labelledby="daily-prompt"
        >
          <div className="daily-top">
            <span className="badge-label">
              <Flame size={14} strokeWidth={2.4} aria-hidden="true" />
              Today&apos;s spark
            </span>
            <span className="daily-date">
              {formatLongDate()} · No. {formatCount(dailyNumber)}
            </span>
          </div>

          <p className="daily-prompt" id="daily-prompt">
            {dailyPrompt.text}
          </p>

          <div className="daily-meta">
            <span className="meta-pill">
              <Icon name={dailyCategory.icon} size={13} strokeWidth={2.2} />
              {dailyCategory.label}
            </span>
            <span className="meta-pill">
              <Icon name={dailyTone.icon} size={13} strokeWidth={2.2} />
              {dailyTone.label}
            </span>
          </div>

          <div className="daily-actions">
            <button type="button" className="daily-open" onClick={onDailyOpen}>
              <span>Talk about this</span>
              <span className="daily-open-icon" aria-hidden="true">
                <ArrowRight size={18} strokeWidth={2.3} />
              </span>
            </button>
            <button
              type="button"
              className={`icon-btn daily-save ${dailySaved ? 'is-saved' : ''}`}
              aria-pressed={dailySaved}
              aria-label={dailySaved ? 'Remove today’s spark from saved' : 'Save today’s spark'}
              onClick={() => onToggleSave(dailyPrompt.id)}
            >
              <Bookmark size={19} strokeWidth={2.1} fill={dailySaved ? 'currentColor' : 'none'} />
            </button>
          </div>
        </article>
      </div>

      <section className="themes-section" aria-labelledby="themes-title">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" aria-hidden="true" />
              Browse by theme
            </p>
            <h2 id="themes-title">Pick a door.</h2>
          </div>
          <button type="button" className="text-link" onClick={() => onOpenCategory('all')}>
            See all {prompts.length}
            <ArrowUpRight size={16} strokeWidth={2.3} aria-hidden="true" />
          </button>
        </div>

        <div className="themes-grid">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className="theme-card"
              style={categoryStyle(category)}
              aria-label={`Explore ${category.label}: 30 prompts`}
              onClick={() => onOpenCategory(category.id)}
            >
              <span className="theme-icon" aria-hidden="true">
                <Icon name={category.icon} size={21} strokeWidth={2.1} />
              </span>
              <span className="theme-name">{category.label}</span>
              <span className="theme-blurb">{category.blurb}</span>
              <span className="theme-foot">
                <span>30 prompts</span>
                <ArrowUpRight size={16} strokeWidth={2.3} aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      <p className="home-footnote">
        No scores. No timer. No pressure. <span aria-hidden="true">·</span> Just better talk.
      </p>
    </div>
  );
}
