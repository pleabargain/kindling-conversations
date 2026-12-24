import { useEffect, useRef } from 'react';
import { Flame, X } from 'lucide-react';

interface TipsSheetProps {
  onClose: () => void;
}

const tips = [
  {
    title: 'Set the mood.',
    body: 'Pick a vibe on the home screen. Playful is for easy laughs. Reflect is for slower, honest answers.',
  },
  {
    title: 'Deal a card.',
    body: 'Read it out loud. The person who drew answers first, or passes it to someone else.',
  },
  {
    title: 'Take a nudge.',
    body: 'If the table goes quiet, tap “Need a nudge?” for a follow-up question that opens things up.',
  },
  {
    title: 'Skip with zero guilt.',
    body: 'Not every question fits every table. Tap “Next card” and keep moving.',
  },
];

export function TipsSheet({ onClose }: TipsSheetProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div
      className="sheet-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="tips-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tips-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="tips-head">
          <span className="tips-mark" aria-hidden="true">
            <Flame size={21} strokeWidth={2.3} />
          </span>
          <button
            ref={closeRef}
            type="button"
            className="round-btn"
            onClick={onClose}
            aria-label="Close tips"
          >
            <X size={20} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>

        <p className="eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          How to play
        </p>
        <h2 id="tips-title">A little less awkward.</h2>
        <p className="tips-intro">
          Kindling takes about ten seconds to learn. The conversation is the main event.
        </p>

        <ol className="tips-list">
          {tips.map((tip, index) => (
            <li key={tip.title}>
              <span className="tip-number" aria-hidden="true">
                {index + 1}
              </span>
              <div>
                <h3>{tip.title}</h3>
                <p>{tip.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="tips-foot">
          <p>No timer. No score. No wrong answers.</p>
          <button type="button" className="btn-primary tips-cta" onClick={onClose}>
            Got it — let&apos;s talk
          </button>
        </div>
      </section>
    </div>
  );
}
