import { useCallback, useEffect, useMemo, useState } from 'react';
import { promptMap, prompts } from './data/prompts';
import type { Prompt } from './data/promptTypes';
import { toneMap, type CategoryFilter, type VibeFilter } from './data/taxonomy';
import { BottomNav } from './components/BottomNav';
import { BrowseView } from './components/BrowseView';
import { DrawModal } from './components/DrawModal';
import { Header, type Tab } from './components/Header';
import { HomeView } from './components/HomeView';
import { SavedView } from './components/SavedView';
import { TipsSheet } from './components/TipsSheet';
import { Toast, type ToastMessage } from './components/Toast';
import { useLocalStorage } from './hooks/useLocalStorage';
import {
  RECENT_KEY,
  SAVED_KEY,
  buildQueue,
  copyToClipboard,
  dailyIndex,
  promptShareText,
  todayKey,
} from './lib/helpers';

interface DrawSession {
  queue: string[];
  index: number;
  poolIds: string[];
  label: string;
}

function poolFromIds(ids: readonly string[]): Prompt[] {
  return ids.map((id) => promptMap[id]).filter((prompt): prompt is Prompt => Boolean(prompt));
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home');
  const [browseCategory, setBrowseCategory] = useState<CategoryFilter>('all');
  const [vibe, setVibe] = useState<VibeFilter>('all');
  const [savedIds, setSavedIds] = useLocalStorage<string[]>(SAVED_KEY, []);
  const [recentIds, setRecentIds] = useLocalStorage<string[]>(RECENT_KEY, []);
  const [session, setSession] = useState<DrawSession | null>(null);
  const [tipsOpen, setTipsOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const dayKey = useMemo(() => todayKey(), []);
  const dailyPosition = useMemo(() => dailyIndex(dayKey, prompts.length), [dayKey]);
  const dailyPrompt = prompts[dailyPosition];

  const currentPrompt = session ? promptMap[session.queue[session.index]] ?? null : null;

  const showToast = useCallback((text: string) => {
    setToast({ id: Date.now(), text });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!currentPrompt) return;
    setRecentIds((previous) => {
      if (previous[0] === currentPrompt.id) return previous;
      return [currentPrompt.id, ...previous.filter((id) => id !== currentPrompt.id)].slice(0, 60);
    });
  }, [currentPrompt, setRecentIds]);

  const toggleSave = useCallback(
    (id: string) => {
      const exists = savedIds.includes(id);
      setSavedIds((previous) =>
        exists ? previous.filter((item) => item !== id) : [...previous, id],
      );
      showToast(exists ? 'Removed from saved' : 'Saved for later');
    },
    [savedIds, setSavedIds, showToast],
  );

  const openSession = useCallback(
    (pool: readonly Prompt[], label: string, startId?: string) => {
      if (pool.length === 0) return;
      const queue = buildQueue(pool, { startId, seenIds: recentIds });
      setSession({ queue, index: 0, poolIds: pool.map((prompt) => prompt.id), label });
    },
    [recentIds],
  );

  const handleDraw = useCallback(
    (selectedVibe: VibeFilter) => {
      const pool =
        selectedVibe === 'all'
          ? prompts
          : prompts.filter((prompt) => prompt.tone === selectedVibe);
      const label = selectedVibe === 'all' ? 'All prompts' : `${toneMap[selectedVibe].label} cards`;
      openSession(pool, label);
    },
    [openSession],
  );

  const closeSession = useCallback(() => setSession(null), []);

  const handleNext = useCallback(() => {
    setSession((current) => {
      if (!current) return current;
      if (current.index < current.queue.length - 1) {
        return { ...current, index: current.index + 1 };
      }
      const pool = poolFromIds(current.poolIds);
      const currentId = current.queue[current.index];
      const queue = buildQueue(pool, { avoidId: currentId, seenIds: recentIds });
      return { ...current, queue, index: 0 };
    });
  }, [recentIds]);

  const handlePrev = useCallback(() => {
    setSession((current) => {
      if (!current) return current;
      const previousIndex = (current.index - 1 + current.queue.length) % current.queue.length;
      return { ...current, index: previousIndex };
    });
  }, []);

  const handleShuffle = useCallback(() => {
    if (!session) return;
    const currentId = session.queue[session.index];
    const pool = poolFromIds(session.poolIds);
    const queue = buildQueue(pool, { avoidId: currentId, seenIds: recentIds });
    setSession({ ...session, queue, index: 0 });
    if (pool.length <= 1) showToast('Only one card in this pile');
  }, [recentIds, session, showToast]);

  async function handleShare() {
    if (!currentPrompt) return;
    const text = promptShareText(currentPrompt);

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'A question from Kindling', text });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        // If the native share sheet is blocked, fall back to copying.
      }
    }

    const copied = await copyToClipboard(text);
    showToast(
      copied ? 'Prompt copied to clipboard' : 'Could not copy. Select the text to share.',
    );
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleNavigate(nextTab: Tab) {
    if (nextTab === 'browse') setBrowseCategory('all');
    setTab(nextTab);
    scrollToTop();
  }

  function handleOpenCategory(category: CategoryFilter) {
    setBrowseCategory(category);
    setTab('browse');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  const savedPrompts = useMemo(
    () =>
      [...savedIds]
        .reverse()
        .map((id) => promptMap[id])
        .filter((prompt): prompt is Prompt => Boolean(prompt)),
    [savedIds],
  );

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <Header
        activeTab={tab}
        savedCount={savedIds.length}
        onNavigate={handleNavigate}
        onDraw={() => handleDraw(vibe)}
      />

      <main className="app-main" id="main-content">
        {tab === 'home' && (
          <HomeView
            vibe={vibe}
            dailyPrompt={dailyPrompt}
            dailyNumber={dailyPosition + 1}
            savedIds={savedIds}
            onVibeChange={setVibe}
            onDraw={handleDraw}
            onDailyOpen={() => openSession(prompts, 'Daily spark', dailyPrompt.id)}
            onOpenCategory={handleOpenCategory}
            onToggleSave={toggleSave}
          />
        )}

        {tab === 'browse' && (
          <BrowseView
            category={browseCategory}
            savedIds={savedIds}
            onCategoryChange={setBrowseCategory}
            onToggleSave={toggleSave}
            onOpen={(prompt, pool, label) => openSession(pool, label, prompt.id)}
          />
        )}

        {tab === 'saved' && (
          <SavedView
            savedPrompts={savedPrompts}
            onToggleSave={toggleSave}
            onOpen={(prompt, pool, label) => openSession(pool, label, prompt.id)}
            onExplore={() => handleOpenCategory('all')}
            onDrawSaved={() =>
              openSession(savedPrompts, 'Saved prompts', savedPrompts[0]?.id)
            }
          />
        )}
      </main>

      <BottomNav
        activeTab={tab}
        savedCount={savedIds.length}
        onNavigate={handleNavigate}
        onDraw={() => handleDraw(vibe)}
        onTips={() => setTipsOpen(true)}
        tipsOpen={tipsOpen}
      />

      {session && currentPrompt && (
        <DrawModal
          prompt={currentPrompt}
          index={session.index}
          total={session.queue.length}
          poolLabel={session.label}
          isSaved={savedIds.includes(currentPrompt.id)}
          onClose={closeSession}
          onNext={handleNext}
          onPrev={handlePrev}
          onShuffle={handleShuffle}
          onToggleSave={toggleSave}
          onShare={() => {
            void handleShare();
          }}
        />
      )}

      {tipsOpen && <TipsSheet onClose={() => setTipsOpen(false)} />}

      <Toast toast={toast} />
    </div>
  );
}
