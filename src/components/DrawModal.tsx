import { useEffect, useRef, useState, type TouchEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Lightbulb,
  Share2,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import type { Prompt } from '../data/promptTypes';
import { categoryMap, toneMap } from '../data/taxonomy';
import { categoryVars, formatCount } from '../lib/helpers';
import { Icon } from './Icon';

interface DrawModalProps {
  prompt: Prompt;
  index: number;
  total: number;
  poolLabel: string;
  isSaved: boolean;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onShuffle: () => void;
  onToggleSave: (id: string) => void;
  onShare: () => void;
}

export function DrawModal({
  prompt,
  index,
  total,
  poolLabel,
  isSaved,
  onClose,
  onNext,
  onPrev,
  onShuffle,
  onToggleSave,
  onShare,
}: DrawModalProps) {
  const [nudgeOpen, setNudgeOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const category = categoryMap[prompt.category];
  const tone = toneMap[prompt.tone];

  useEffect(() => {
    setNudgeOpen(false);
  }, [prompt.id]);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        onNext();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        onPrev();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNext, onPrev]);

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1) {
      touchStart.current = null;
      return;
    }
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.changedTouches.length !== 1) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
    if (dx < 0) onNext();
    else onPrev();
  }

  return (
    <div
      className="draw-overlay"
      style={categoryVars(prompt)}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="draw-shell"
        role="dialog"
        aria-modal="true"
        aria-labelledby="draw-prompt"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="draw-topbar">
          <button
            ref={closeRef}
            type="button"
            className="round-btn draw-close"
            onClick={onClose}
            aria-label="Close card"
          >
            <X size={21} strokeWidth={2.4} aria-hidden="true" />
          </button>

          <div className="draw-progress" aria-live="polite">
            <span className="draw-progress-label">{poolLabel}</span>
            <span className="draw-progress-count">
              {formatCount(index + 1)} <i>/</i> {formatCount(total)}
            </span>
          </div>

          <button
            type="button"
            className="round-btn"
            onClick={onPrev}
            aria-label="Previous card"
            title="Previous card"
          >
            <ArrowLeft size={20} strokeWidth={2.3} aria-hidden="true" />
          </button>
        </div>

        <div
          className="draw-stage"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <article className="draw-card" key={prompt.id} style={categoryVars(prompt)}>
            <div className="draw-card-top">
              <span className="draw-category">
                <span className="draw-category-icon" aria-hidden="true">
                  <Icon name={category.icon} size={17} strokeWidth={2.2} />
                </span>
                {category.label}
              </span>
              <span className="draw-tone">
                <Icon name={tone.icon} size={14} strokeWidth={2.3} />
                {tone.label}
              </span>
            </div>

            <div className="draw-body">
              <h2 className="draw-prompt" id="draw-prompt">
                {prompt.text}
              </h2>

              <div className="nudge-area">
                {nudgeOpen ? (
                  <div className="nudge-box" role="note">
                    <span className="nudge-label">
                      <Lightbulb size={15} strokeWidth={2.3} aria-hidden="true" />
                      Need a nudge?
                    </span>
                    <p>{prompt.followUp}</p>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="nudge-btn"
                    aria-expanded={false}
                    onClick={() => setNudgeOpen(true)}
                  >
                    <Sparkles size={16} strokeWidth={2.2} aria-hidden="true" />
                    Need a nudge?
                    <span>Get a follow-up</span>
                  </button>
                )}
              </div>
            </div>

            <div className="draw-card-foot">
              <span>Swipe or use the arrow keys</span>
              <span className="draw-card-mark" aria-hidden="true">
                Kindling
              </span>
            </div>
          </article>
        </div>

        <div className="draw-actions">
          <button
            type="button"
            className={`draw-action ${isSaved ? 'is-saved' : ''}`}
            aria-pressed={isSaved}
            aria-label={isSaved ? 'Remove from saved' : 'Save this card'}
            title={isSaved ? 'Remove from saved' : 'Save card'}
            onClick={() => onToggleSave(prompt.id)}
          >
            <Bookmark size={19} strokeWidth={2.2} fill={isSaved ? 'currentColor' : 'none'} aria-hidden="true" />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
          <button
            type="button"
            className="draw-action"
            aria-label="Share this question"
            title="Share or copy"
            onClick={onShare}
          >
            <Share2 size={19} strokeWidth={2.2} aria-hidden="true" />
            <span>Share</span>
          </button>
          <button
            type="button"
            className="draw-action"
            aria-label="Shuffle the deck"
            title="Shuffle"
            onClick={onShuffle}
          >
            <Shuffle size={19} strokeWidth={2.2} aria-hidden="true" />
            <span>Shuffle</span>
          </button>
          <button type="button" className="draw-next" onClick={onNext}>
            <span>Next card</span>
            <span className="draw-next-icon" aria-hidden="true">
              <ArrowRight size={21} strokeWidth={2.4} />
            </span>
          </button>
        </div>
      </section>
    </div>
  );
}
