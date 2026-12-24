import { ArrowUpRight, Bookmark } from 'lucide-react';
import type { Prompt } from '../data/promptTypes';
import { categoryMap, toneMap } from '../data/taxonomy';
import { categoryVars } from '../lib/helpers';
import { Icon } from './Icon';

interface PromptCardProps {
  prompt: Prompt;
  isSaved: boolean;
  onOpen: () => void;
  onToggleSave: () => void;
}

export function PromptCard({ prompt, isSaved, onOpen, onToggleSave }: PromptCardProps) {
  const category = categoryMap[prompt.category];
  const tone = toneMap[prompt.tone];

  return (
    <article className="prompt-card" style={categoryVars(prompt)}>
      <button type="button" className="prompt-card-open" onClick={onOpen}>
        <span className="prompt-card-meta">
          <Icon name={category.icon} size={13} strokeWidth={2.3} />
          {category.label}
          <span className="meta-sep" aria-hidden="true">
            ·
          </span>
          <Icon name={tone.icon} size={13} strokeWidth={2.3} />
          {tone.label}
        </span>
        <span className="prompt-card-text">{prompt.text}</span>
        <span className="prompt-card-foot">
          Open card
          <ArrowUpRight size={16} strokeWidth={2.3} aria-hidden="true" />
        </span>
      </button>
      <button
        type="button"
        className={`icon-btn prompt-card-save ${isSaved ? 'is-saved' : ''}`}
        aria-pressed={isSaved}
        aria-label={isSaved ? `Remove from saved: ${prompt.text}` : `Save prompt: ${prompt.text}`}
        onClick={onToggleSave}
      >
        <Bookmark size={18} strokeWidth={2.1} fill={isSaved ? 'currentColor' : 'none'} />
      </button>
    </article>
  );
}
