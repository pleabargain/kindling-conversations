import { Bookmark, CircleHelp, Compass, House, Sparkles } from 'lucide-react';
import type { Tab } from './Header';

interface BottomNavProps {
  activeTab: Tab;
  savedCount: number;
  onNavigate: (tab: Tab) => void;
  onDraw: () => void;
  onTips: () => void;
  tipsOpen: boolean;
}

export function BottomNav({ activeTab, savedCount, onNavigate, onDraw, onTips, tipsOpen }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Primary">
      <button
        type="button"
        className={`bottom-tab ${activeTab === 'home' && !tipsOpen ? 'is-active' : ''}`}
        aria-current={activeTab === 'home' && !tipsOpen ? 'page' : undefined}
        onClick={() => onNavigate('home')}
      >
        <House size={21} strokeWidth={2} aria-hidden="true" />
        <span>Home</span>
      </button>
      <button
        type="button"
        className={`bottom-tab ${activeTab === 'browse' && !tipsOpen ? 'is-active' : ''}`}
        aria-current={activeTab === 'browse' && !tipsOpen ? 'page' : undefined}
        onClick={() => onNavigate('browse')}
      >
        <Compass size={21} strokeWidth={2} aria-hidden="true" />
        <span>Explore</span>
      </button>

      <div className="bottom-fab-slot" aria-hidden="true" />

      <button
        type="button"
        className={`bottom-tab ${activeTab === 'saved' && !tipsOpen ? 'is-active' : ''}`}
        aria-current={activeTab === 'saved' && !tipsOpen ? 'page' : undefined}
        onClick={() => onNavigate('saved')}
      >
        <span className="bottom-icon-wrap">
          <Bookmark size={21} strokeWidth={2} aria-hidden="true" />
          {savedCount > 0 && <span className="bottom-badge">{savedCount > 9 ? '9+' : savedCount}</span>}
        </span>
        <span>Saved</span>
      </button>
      <button
        type="button"
        className={`bottom-tab ${tipsOpen ? 'is-active' : ''}`}
        aria-haspopup="dialog"
        onClick={onTips}
      >
        <CircleHelp size={21} strokeWidth={2} aria-hidden="true" />
        <span>Tips</span>
      </button>

      <button type="button" className="draw-fab" onClick={onDraw} aria-label="Draw a random question">
        <Sparkles size={22} strokeWidth={2.3} aria-hidden="true" />
        <span>Draw</span>
      </button>
    </nav>
  );
}
