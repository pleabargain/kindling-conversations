import { Flame, Shuffle } from 'lucide-react';

export type Tab = 'home' | 'browse' | 'saved';

interface HeaderProps {
  activeTab: Tab;
  savedCount: number;
  onNavigate: (tab: Tab) => void;
  onDraw: () => void;
}

export function Brand({ onClick }: { onClick?: () => void }) {
  const content = (
    <>
      <span className="brand-mark" aria-hidden="true">
        <Flame size={17} strokeWidth={2.6} />
      </span>
      <span className="brand-word">Kindling</span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" className="brand" onClick={onClick} aria-label="Kindling, go to home">
        {content}
      </button>
    );
  }
  return <div className="brand">{content}</div>;
}

export function Header({ activeTab, savedCount, onNavigate, onDraw }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand onClick={() => onNavigate('home')} />

        <nav className="desktop-nav" aria-label="Primary">
          <button
            type="button"
            className={`desktop-nav-link ${activeTab === 'home' ? 'is-active' : ''}`}
            aria-current={activeTab === 'home' ? 'page' : undefined}
            onClick={() => onNavigate('home')}
          >
            Home
          </button>
          <button
            type="button"
            className={`desktop-nav-link ${activeTab === 'browse' ? 'is-active' : ''}`}
            aria-current={activeTab === 'browse' ? 'page' : undefined}
            onClick={() => onNavigate('browse')}
          >
            Explore
          </button>
          <button
            type="button"
            className={`desktop-nav-link ${activeTab === 'saved' ? 'is-active' : ''}`}
            aria-current={activeTab === 'saved' ? 'page' : undefined}
            onClick={() => onNavigate('saved')}
          >
            Saved
            {savedCount > 0 && <span className="nav-count">{savedCount}</span>}
          </button>
        </nav>

        <div className="header-right">
          <span className="header-stat">
            <span className="header-stat-dot" aria-hidden="true" />
            360 questions
          </span>
          <button type="button" className="header-draw" onClick={onDraw}>
            <Shuffle size={16} aria-hidden="true" />
            Draw a card
          </button>
        </div>
      </div>
    </header>
  );
}
