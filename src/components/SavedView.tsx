import { Bookmark, Compass, Sparkles } from 'lucide-react';
import type { Prompt } from '../data/promptTypes';
import { PromptCard } from './PromptCard';

interface SavedViewProps {
  savedPrompts: readonly Prompt[];
  onToggleSave: (id: string) => void;
  onOpen: (prompt: Prompt, pool: readonly Prompt[], label: string) => void;
  onExplore: () => void;
  onDrawSaved: () => void;
}

export function SavedView({
  savedPrompts,
  onToggleSave,
  onOpen,
  onExplore,
  onDrawSaved,
}: SavedViewProps) {
  const count = savedPrompts.length;

  return (
    <div className="view saved-view">
      <header className="page-heading saved-heading">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Your collection
          </p>
          <h1>Saved for later.</h1>
        </div>
        {count > 0 && (
          <div className="saved-heading-actions">
            <p className="page-heading-side">
              {count} {count === 1 ? 'question' : 'questions'} ready for your next good talk.
            </p>
            <button type="button" className="btn-primary" onClick={onDrawSaved}>
              <Sparkles size={17} strokeWidth={2.3} aria-hidden="true" />
              Draw from saved
            </button>
          </div>
        )}
      </header>

      {count > 0 ? (
        <div className="prompt-grid">
          {savedPrompts.map((prompt) => (
            <PromptCard
              key={prompt.id}
              prompt={prompt}
              isSaved
              onOpen={() => onOpen(prompt, savedPrompts, 'Saved prompts')}
              onToggleSave={() => onToggleSave(prompt.id)}
            />
          ))}
        </div>
      ) : (
        <div className="empty-state saved-empty">
          <div className="empty-stack" aria-hidden="true">
            <span className="empty-card empty-card-back" />
            <span className="empty-card empty-card-front">
              <Bookmark size={30} strokeWidth={1.8} />
            </span>
          </div>
          <h2>Nothing saved. Yet.</h2>
          <p>
            Tap the bookmark on any question to keep it here for the next dinner, road trip, or
            slow Sunday.
          </p>
          <button type="button" className="btn-primary" onClick={onExplore}>
            <Compass size={17} strokeWidth={2.3} aria-hidden="true" />
            Explore the deck
          </button>
        </div>
      )}
    </div>
  );
}
