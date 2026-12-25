import { useCallback, useEffect, useRef, useState } from 'react';
import { BotProfileModal } from './components/BotProfileModal';
import { ConceptPreview } from './components/ConceptPreview';
import { CoreFeaturesSection } from './components/CoreFeaturesSection';
import { CriteriaBento } from './components/CriteriaBento';
import { Footer } from './components/Footer';
import { GamePage } from './components/GamePage';
import { HeroSection } from './components/HeroSection';
import { MatchmakingSection } from './components/MatchmakingSection';
import { MySquadPage } from './components/MySquadPage';
import { Navbar } from './components/Navbar';
import { SignInModal } from './components/SignInModal';
import { ToastNotice, type ToastItem } from './components/ToastNotice';
import { WaitlistSection } from './components/WaitlistSection';
import { WorkflowSection } from './components/WorkflowSection';
import { GAME_DISCIPLINES, type GameDiscipline } from './data/conceptData';
import { DEMO_BOTS, type BotGame, type DemoBot, type MatchResult } from './data/demoBots';
import {
  DEFAULT_GAME_PROGRESS,
  GAME_LEVELS,
  LEVEL_STATIONS,
  computeGameScore,
  isLevelUnlocked,
  isValidAllocation,
  loadGameProgress,
  saveGameProgress,
  type GameProgressState,
  type ResourceAllocation,
} from './types/game';
import {
  loadSavedSquads,
  saveSquadsToStorage,
  type Squad,
  type SquadEmblemId,
} from './types/squad';

type PageRoute = 'home' | 'my-squad' | 'game';

function createInitialOnlineMap(): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const bot of DEMO_BOTS) {
    map[bot.id] = bot.initialOnline;
  }
  return map;
}

function getInitialRoute(): PageRoute {
  if (typeof window !== 'undefined') {
    if (window.location.hash === '#my-squad') return 'my-squad';
    if (window.location.hash === '#game') return 'game';
  }
  return 'home';
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>(getInitialRoute);
  const [activeGameId, setActiveGameId] = useState<GameDiscipline['id']>('cs2');
  const [waitlistGameName, setWaitlistGameName] = useState<string>(GAME_DISCIPLINES[0].name);
  const [isSignInOpen, setIsSignInOpen] = useState(false);

  // Persistent Game Progress & Score state (saved to localStorage)
  const [gameProgress, setGameProgress] = useState<GameProgressState>(() =>
    loadGameProgress()
  );
  const gameProgressRef = useRef<GameProgressState>(gameProgress);

  // Persistent Squad state (saved to localStorage)
  const [squads, setSquads] = useState<Squad[]>(() => loadSavedSquads());
  const [activeSquadId, setActiveSquadId] = useState<string | null>(() => {
    const initial = loadSavedSquads();
    return initial[0]?.id ?? null;
  });

  // Simulated DEMO BOT live online/offline state
  const [onlineMap, setOnlineMap] = useState<Record<string, boolean>>(createInitialOnlineMap);
  const [recentlyUpdatedId, setRecentlyUpdatedId] = useState<string | null>(null);
  const [invitedIds, setInvitedIds] = useState<Set<string>>(() => new Set());
  const [selectedBotProfile, setSelectedBotProfile] = useState<MatchResult | null>(null);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: ToastItem['tone'] = 'success') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Keep localStorage synced whenever squads change so refresh never loses data
  useEffect(() => {
    saveSquadsToStorage(squads);
  }, [squads]);

  // Keep localStorage and ref synced whenever game progress changes
  useEffect(() => {
    gameProgressRef.current = gameProgress;
    saveGameProgress(gameProgress);
  }, [gameProgress]);

  // Listen for browser back/forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash === '#my-squad') {
        setCurrentPage('my-squad');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else if (window.location.hash === '#game') {
        setCurrentPage('game');
        window.scrollTo({ top: 0, behavior: 'auto' });
      } else {
        setCurrentPage('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Periodically flip 1 DEMO BOT between Online and Offline so the platform stays alive
  useEffect(() => {
    const interval = window.setInterval(() => {
      setOnlineMap((prev) => {
        const onlineBots = DEMO_BOTS.filter((b) => prev[b.id]);
        const offlineBots = DEMO_BOTS.filter((b) => !prev[b.id]);

        const goOnline =
          onlineBots.length <= 5
            ? true
            : offlineBots.length <= 2
              ? false
              : Math.random() > 0.45;

        const pool = goOnline ? offlineBots : onlineBots;
        if (pool.length === 0) return prev;

        const chosen = pool[Math.floor(Math.random() * pool.length)];
        setRecentlyUpdatedId(chosen.id);

        return {
          ...prev,
          [chosen.id]: goOnline,
        };
      });
    }, 6500);

    return () => window.clearInterval(interval);
  }, []);

  // Clear card highlight outline shortly after status toggle
  useEffect(() => {
    if (!recentlyUpdatedId) return;
    const timeout = window.setTimeout(() => {
      setRecentlyUpdatedId(null);
    }, 2200);
    return () => window.clearTimeout(timeout);
  }, [recentlyUpdatedId]);

  const scrollToSection = useCallback((sectionId: string) => {
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const openMySquadPage = useCallback(() => {
    setCurrentPage('my-squad');
    window.history.replaceState(null, '', '#my-squad');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openGamePage = useCallback(() => {
    setCurrentPage('game');
    window.history.replaceState(null, '', '#game');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navigateByHref = useCallback(
    (href: string) => {
      if (href === '#my-squad') {
        openMySquadPage();
        return;
      }

      if (href === '#game') {
        openGamePage();
        return;
      }

      const sectionId = href.replace(/^#/, '') || 'top';
      if (currentPage !== 'home') {
        setCurrentPage('home');
        window.history.replaceState(null, '', `#${sectionId}`);
        window.setTimeout(() => {
          scrollToSection(sectionId);
        }, 60);
      } else {
        window.history.replaceState(null, '', `#${sectionId}`);
        scrollToSection(sectionId);
      }
    },
    [currentPage, openGamePage, openMySquadPage, scrollToSection]
  );

  const handleRequestGameAccess = (gameName: string) => {
    setWaitlistGameName(gameName);
    scrollToSection('waitlist');
  };

  const handleInviteBot = (bot: DemoBot) => {
    const alreadyInvited = invitedIds.has(bot.id);
    if (alreadyInvited) {
      showToast(
        `დემო-მოთამაშეს ${bot.username} მოწვევა უკვე გაგზავნილი აქვს (DEMO რეჟიმი).`,
        'info'
      );
      return;
    }

    setInvitedIds((prev) => {
      const next = new Set(prev);
      next.add(bot.id);
      return next;
    });

    showToast(
      `დემო-მოთამაშეს ${bot.username} მოწვევა გაეგზავნა (DEMO რეჟიმი).`,
      'success'
    );
  };

  const handleSearchCompleted = (count: number) => {
    showToast(
      `ძებნა დასრულდა — ნაჩვენებია ${count} DEMO BOT მოთამაშე შესაბამისობის მიხედვით.`,
      'info'
    );
  };

  // Squad CRUD handlers (persisted automatically to localStorage)
  const handleCreateSquad = (data: {
    name: string;
    game: BotGame;
    emblemId: SquadEmblemId;
    accentFrom: string;
    accentTo: string;
  }) => {
    const now = new Date().toISOString();
    const newSquad: Squad = {
      id: `squad-${Date.now()}`,
      name: data.name,
      game: data.game,
      emblemId: data.emblemId,
      accentFrom: data.accentFrom,
      accentTo: data.accentTo,
      memberIds: [],
      createdAt: now,
      updatedAt: now,
    };

    setSquads((prev) => {
      const next = [newSquad, ...prev];
      saveSquadsToStorage(next);
      return next;
    });
    setActiveSquadId(newSquad.id);
    showToast(`გუნდი „${newSquad.name}“ შეიქმნა და შეინახა.`, 'success');
  };

  const handleUpdateSquadMeta = (
    squadId: string,
    data: {
      name: string;
      game: BotGame;
      emblemId: SquadEmblemId;
      accentFrom: string;
      accentTo: string;
    }
  ) => {
    const now = new Date().toISOString();
    setSquads((prev) => {
      const next = prev.map((squad) =>
        squad.id === squadId
          ? {
              ...squad,
              name: data.name,
              game: data.game,
              emblemId: data.emblemId,
              accentFrom: data.accentFrom,
              accentTo: data.accentTo,
              updatedAt: now,
            }
          : squad
      );
      saveSquadsToStorage(next);
      return next;
    });
    showToast(`გუნდის „${data.name}“ მონაცემები განახლდა.`, 'success');
  };

  const handleDeleteSquad = (squadId: string) => {
    const target = squads.find((s) => s.id === squadId);
    setSquads((prev) => {
      const next = prev.filter((s) => s.id !== squadId);
      saveSquadsToStorage(next);
      setActiveSquadId(next[0]?.id ?? null);
      return next;
    });
    if (target) {
      showToast(`გუნდი „${target.name}“ წაიშალა.`, 'info');
    }
  };

  const handleAddMember = (squadId: string, bot: DemoBot) => {
    const now = new Date().toISOString();
    let added = false;

    setSquads((prev) => {
      const next = prev.map((squad) => {
        if (squad.id !== squadId) return squad;
        if (squad.memberIds.includes(bot.id)) return squad;
        added = true;
        return {
          ...squad,
          memberIds: [...squad.memberIds, bot.id],
          updatedAt: now,
        };
      });
      saveSquadsToStorage(next);
      return next;
    });

    if (added) {
      showToast(`${bot.username} დაემატა გუნდს.`, 'success');
    }
  };

  const handleRemoveMember = (squadId: string, bot: DemoBot) => {
    const now = new Date().toISOString();
    setSquads((prev) => {
      const next = prev.map((squad) =>
        squad.id === squadId
          ? {
              ...squad,
              memberIds: squad.memberIds.filter((id) => id !== bot.id),
              updatedAt: now,
            }
          : squad
      );
      saveSquadsToStorage(next);
      return next;
    });
    showToast(`${bot.username} წაიშალა გუნდიდან.`, 'info');
  };

  const handleSaveSquad = (squadId: string) => {
    const now = new Date().toISOString();
    const target = squads.find((s) => s.id === squadId);
    setSquads((prev) => {
      const next = prev.map((squad) =>
        squad.id === squadId ? { ...squad, updatedAt: now } : squad
      );
      saveSquadsToStorage(next);
      return next;
    });
    showToast(
      target
        ? `გუნდი „${target.name}“ წარმატებით შეინახა.`
        : 'გუნდი წარმატებით შეინახა.',
      'success'
    );
  };

  const handleInteractLevelItem = useCallback(
    (
      levelId: number,
      itemId: string
    ): {
      alreadyDone: boolean;
      incompatible: boolean;
      levelCompletedNow: boolean;
    } => {
      const level = GAME_LEVELS.find((l) => l.id === levelId);
      const list = LEVEL_STATIONS[levelId] ?? [];
      const item = list.find((s) => s.id === itemId);
      if (!level || !item) {
        return { alreadyDone: false, incompatible: false, levelCompletedNow: false };
      }

      if (levelId === 3 && item.compatible === false) {
        showToast('ეს დემო გეიმერი განსხვავებული პროფილითაა — აირჩიე თავსებადი.', 'info');
        return { alreadyDone: false, incompatible: true, levelCompletedNow: false };
      }

      const prev = gameProgressRef.current;
      const currentItems = prev.levelProgress[levelId] ?? [];
      if (currentItems.includes(itemId)) {
        return { alreadyDone: true, incompatible: false, levelCompletedNow: false };
      }

      const nextItems = [...currentItems, itemId];
      const levelProgress: Record<number, string[]> = {
        ...prev.levelProgress,
        [levelId]: nextItems,
      };

      const wasCompleted = prev.completedLevelIds.includes(levelId);
      const isNowComplete = nextItems.length >= level.requiredCount;
      const levelCompletedNow = isNowComplete && !wasCompleted;

      const completedLevelIds =
        isNowComplete && !wasCompleted
          ? [...prev.completedLevelIds, levelId].sort((a, b) => a - b)
          : prev.completedLevelIds;

      const next: GameProgressState = {
        ...prev,
        levelProgress,
        completedLevelIds,
        score: computeGameScore(completedLevelIds),
        lastPlayedLevelId: levelId,
      };

      gameProgressRef.current = next;
      setGameProgress(next);
      saveGameProgress(next);

      if (levelCompletedNow) {
        showToast(
          `ლეველი „${level.title}“ დასრულდა! (+100 ქულა)`,
          'success'
        );
      } else {
        showToast(
          `${item.label} — დასრულებულია (${nextItems.length}/${level.requiredCount}).`,
          'info'
        );
      }

      return { alreadyDone: false, incompatible: false, levelCompletedNow };
    },
    [showToast]
  );

  const handleUpdateLevel7Allocation = useCallback(
    (allocation: ResourceAllocation) => {
      const prev = gameProgressRef.current;
      const next: GameProgressState = {
        ...prev,
        level7Allocation: allocation,
        lastPlayedLevelId: 7,
      };
      gameProgressRef.current = next;
      setGameProgress(next);
      saveGameProgress(next);
    },
    []
  );

  const handleConfirmLevel7Allocation = useCallback(
    (allocation: ResourceAllocation): boolean => {
      if (!isValidAllocation(allocation)) {
        showToast('ჯამი უნდა იყოს 100 ვირტუალური ერთეული.', 'info');
        return false;
      }

      const prev = gameProgressRef.current;
      if (!isLevelUnlocked(7, prev.completedLevelIds)) {
        showToast('პირველ რიგში დაასრულე წინა ლეველები.', 'info');
        return false;
      }

      const wasCompleted = prev.completedLevelIds.includes(7);
      const completedLevelIds = wasCompleted
        ? prev.completedLevelIds
        : [...prev.completedLevelIds, 7].sort((a, b) => a - b);

      const next: GameProgressState = {
        ...prev,
        level7Allocation: allocation,
        level7Confirmed: true,
        completedLevelIds,
        score: computeGameScore(completedLevelIds),
        lastPlayedLevelId: 7,
      };

      gameProgressRef.current = next;
      setGameProgress(next);
      saveGameProgress(next);

      if (!wasCompleted) {
        showToast('გილოცავთ! ლეველი 07 დასრულდა (+100 ქულა).', 'success');
      } else {
        showToast('ვირტუალური განაწილება განახლდა.', 'success');
      }

      return true;
    },
    [showToast]
  );

  const handleSelectLastLevel = (levelId: number) => {
    const prev = gameProgressRef.current;
    if (!isLevelUnlocked(levelId, prev.completedLevelIds)) return;
    const next: GameProgressState = {
      ...prev,
      lastPlayedLevelId: levelId,
    };
    gameProgressRef.current = next;
    setGameProgress(next);
    saveGameProgress(next);
  };

  const handleResetGameProgress = () => {
    gameProgressRef.current = DEFAULT_GAME_PROGRESS;
    setGameProgress(DEFAULT_GAME_PROGRESS);
    saveGameProgress(DEFAULT_GAME_PROGRESS);
    showToast('თამაშის პროგრესი და ქულები განულდა.', 'info');
  };

  return (
    <div className="min-h-screen bg-[#050914] text-slate-100">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateByHref}
        onOpenSignIn={() => setIsSignInOpen(true)}
      />

      <main>
        {currentPage === 'game' ? (
          <GamePage
            progress={gameProgress}
            onInteractLevelItem={handleInteractLevelItem}
            onUpdateLevel7Allocation={handleUpdateLevel7Allocation}
            onConfirmLevel7Allocation={handleConfirmLevel7Allocation}
            onSelectLastLevel={handleSelectLastLevel}
            onResetProgress={handleResetGameProgress}
            onBackHome={() => navigateByHref('#top')}
          />
        ) : currentPage === 'my-squad' ? (
          <MySquadPage
            squads={squads}
            activeSquadId={activeSquadId}
            onlineMap={onlineMap}
            invitedIds={invitedIds}
            onSelectSquad={setActiveSquadId}
            onCreateSquad={handleCreateSquad}
            onUpdateSquadMeta={handleUpdateSquadMeta}
            onDeleteSquad={handleDeleteSquad}
            onAddMember={handleAddMember}
            onRemoveMember={handleRemoveMember}
            onSaveSquad={handleSaveSquad}
            onBackHome={() => navigateByHref('#top')}
          />
        ) : (
          <>
            <HeroSection
              onStartPlaying={openGamePage}
              onContinueAsGuest={() => scrollToSection('matchmaking')}
            />
            <MatchmakingSection
              onlineMap={onlineMap}
              recentlyUpdatedId={recentlyUpdatedId}
              invitedIds={invitedIds}
              onInviteBot={handleInviteBot}
              onViewProfile={(result) => setSelectedBotProfile(result)}
              onSearchCompleted={handleSearchCompleted}
            />
            <CoreFeaturesSection
              onOpenSignIn={() => setIsSignInOpen(true)}
              onOpenMySquad={openMySquadPage}
            />
            <CriteriaBento />
            <ConceptPreview
              activeGameId={activeGameId}
              onSelectGame={setActiveGameId}
              onRequestGameAccess={handleRequestGameAccess}
            />
            <WorkflowSection />
            <WaitlistSection
              selectedGameName={waitlistGameName}
              onGameNameChange={setWaitlistGameName}
            />
          </>
        )}
      </main>

      {currentPage !== 'game' && <Footer onNavigate={navigateByHref} />}

      <SignInModal
        isOpen={isSignInOpen}
        onClose={() => setIsSignInOpen(false)}
        onContinueAsGuest={() => navigateByHref('#matchmaking')}
        onGoToWaitlist={() => navigateByHref('#waitlist')}
      />

      <BotProfileModal
        result={selectedBotProfile}
        isOnline={
          selectedBotProfile ? Boolean(onlineMap[selectedBotProfile.bot.id]) : false
        }
        isInvited={
          selectedBotProfile ? invitedIds.has(selectedBotProfile.bot.id) : false
        }
        onClose={() => setSelectedBotProfile(null)}
        onInviteBot={handleInviteBot}
      />

      <ToastNotice toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
