import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  Globe,
  Grid2x2,
  Home,
  Layers,
  Lightbulb,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Trophy,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  ALLOCATION_CATEGORIES,
  ALLOCATION_TOTAL,
  GAME_LEVELS,
  LEVEL_STATIONS,
  TOTAL_GAME_POINTS,
  getAllocationSum,
  getMaxUnlockedLevelId,
  isLevelUnlocked,
  isValidAllocation,
  type AllocationKey,
  type GameLevel,
  type GameProgressState,
  type LevelStationItem,
  type ResourceAllocation,
} from '../types/game';
import { Game3DScene, type TouchInputState } from './Game3DScene';
import { LevelArenaScene, type LevelNearTarget } from './LevelArenaScene';

interface GamePageProps {
  progress: GameProgressState;
  onInteractLevelItem: (
    levelId: number,
    itemId: string
  ) => {
    alreadyDone: boolean;
    incompatible: boolean;
    levelCompletedNow: boolean;
  };
  onUpdateLevel7Allocation: (allocation: ResourceAllocation) => void;
  onConfirmLevel7Allocation: (allocation: ResourceAllocation) => boolean;
  onSelectLastLevel: (levelId: number) => void;
  onResetProgress: () => void;
  onBackHome: () => void;
}

const LEVEL_ICONS: Record<GameLevel['iconKey'], typeof AlertCircle> = {
  problem: AlertCircle,
  idea: Lightbulb,
  product: Layers,
  market: Globe,
  gtm: Compass,
  business: Briefcase,
  grant: Award,
};

export function GamePage({
  progress,
  onInteractLevelItem,
  onUpdateLevel7Allocation,
  onConfirmLevel7Allocation,
  onSelectLastLevel,
  onResetProgress,
  onBackHome,
}: GamePageProps) {
  // null = 3D Hub; 1..7 = inside that playable 3D level arena
  const [activeArenaLevelId, setActiveArenaLevelId] = useState<number | null>(null);
  const [isLevelListOpen, setIsLevelListOpen] = useState(false);
  const [nearHubPortalId, setNearHubPortalId] = useState<number | null>(null);
  const [nearArenaTarget, setNearArenaTarget] = useState<LevelNearTarget>(null);
  const [activeDialog, setActiveDialog] = useState<{
    item: LevelStationItem;
    alreadyDone: boolean;
    incompatible: boolean;
    levelCompletedNow: boolean;
  } | null>(null);
  const [isAllocationOpen, setIsAllocationOpen] = useState(false);
  const [isVictoryOpen, setIsVictoryOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [teleportRequest, setTeleportRequest] = useState<{
    levelId: number;
    nonce: number;
  } | null>(null);

  const touchInputRef = useRef<TouchInputState>({ x: 0, y: 0, sprint: false });

  const completedCount = progress.completedLevelIds.length;
  const progressPercent = Math.round((completedCount / GAME_LEVELS.length) * 100);
  const maxUnlockedLevelId = getMaxUnlockedLevelId(progress.completedLevelIds);

  const activeLevelMeta =
    activeArenaLevelId !== null
      ? GAME_LEVELS.find((l) => l.id === activeArenaLevelId) ?? null
      : null;

  const activeStations =
    activeArenaLevelId !== null ? LEVEL_STATIONS[activeArenaLevelId] ?? [] : [];
  const activeCompletedItems =
    activeArenaLevelId !== null && activeArenaLevelId <= 6
      ? progress.levelProgress[activeArenaLevelId] ?? []
      : [];

  const nextLevelUnlockedInArena =
    activeArenaLevelId !== null && activeArenaLevelId < 7
      ? isLevelUnlocked(activeArenaLevelId + 1, progress.completedLevelIds)
      : false;

  const canGoPrev = activeArenaLevelId !== null && activeArenaLevelId > 1;
  const canGoNext =
    activeArenaLevelId !== null &&
    activeArenaLevelId < GAME_LEVELS.length &&
    isLevelUnlocked(activeArenaLevelId + 1, progress.completedLevelIds);

  const nearHubPortalMeta =
    nearHubPortalId !== null
      ? GAME_LEVELS.find((l) => l.id === nearHubPortalId) ?? null
      : null;

  const nearStationItem =
    nearArenaTarget?.type === 'station'
      ? activeStations.find((s) => s.id === nearArenaTarget.id) ?? null
      : null;

  const allocSum = getAllocationSum(progress.level7Allocation);
  const allocValid = isValidAllocation(progress.level7Allocation);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (event.code === 'KeyH') {
        setDockCollapsed((prev) => !prev);
      }
      if (event.code === 'Escape') {
        setIsLevelListOpen(false);
        setActiveDialog(null);
        setIsAllocationOpen(false);
        setIsVictoryOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const enterArenaLevel = (levelId: number) => {
    if (!isLevelUnlocked(levelId, progress.completedLevelIds)) {
      // Redirect cleanly to the highest unlocked level so the player knows where to continue
      const fallbackId = maxUnlockedLevelId;
      setActiveDialog(null);
      setIsAllocationOpen(false);
      setIsLevelListOpen(false);
      setNearArenaTarget(null);
      setActiveArenaLevelId(fallbackId);
      onSelectLastLevel(fallbackId);
      return;
    }

    setActiveDialog(null);
    setIsAllocationOpen(false);
    setIsVictoryOpen(false);
    setIsLevelListOpen(false);
    setNearArenaTarget(null);
    setActiveArenaLevelId(levelId);
    onSelectLastLevel(levelId);
  };

  const handleReturnToHub = () => {
    setActiveArenaLevelId(null);
    setActiveDialog(null);
    setIsAllocationOpen(false);
    setNearArenaTarget(null);
  };

  const handleJumpToHubPortal = (levelId: number) => {
    setActiveArenaLevelId(null);
    setActiveDialog(null);
    setIsAllocationOpen(false);
    setIsLevelListOpen(false);
    setTeleportRequest({ levelId, nonce: Date.now() });
    onSelectLastLevel(Math.min(levelId, maxUnlockedLevelId));
  };

  const handleStationInteract = (stationId: string) => {
    if (activeArenaLevelId === null) return;
    if (activeArenaLevelId === 7) {
      setIsAllocationOpen(true);
      return;
    }

    const item = activeStations.find((s) => s.id === stationId);
    if (!item) return;

    const res = onInteractLevelItem(activeArenaLevelId, stationId);
    setActiveDialog({
      item,
      alreadyDone: res.alreadyDone,
      incompatible: res.incompatible,
      levelCompletedNow: res.levelCompletedNow,
    });
  };

  const handleAdjustAllocation = (key: AllocationKey, rawValue: number) => {
    const clamped = Math.max(5, Math.min(85, Math.round(rawValue)));
    const next: ResourceAllocation = {
      ...progress.level7Allocation,
      [key]: clamped,
    };
    onUpdateLevel7Allocation(next);
  };

  const handleAutoBalanceAllocation = () => {
    onUpdateLevel7Allocation({
      product: 30,
      design: 20,
      marketing: 25,
      infrastructure: 25,
    });
  };

  const handleConfirmAllocation = () => {
    const ok = onConfirmLevel7Allocation(progress.level7Allocation);
    if (ok) {
      setIsAllocationOpen(false);
      setIsVictoryOpen(true);
    }
  };

  const setTouchDir = (x: number, y: number) => {
    touchInputRef.current.x = x;
    touchInputRef.current.y = y;
  };

  const isOverlayOpen =
    isLevelListOpen || activeDialog !== null || isAllocationOpen || isVictoryOpen;

  const currentArenaPercent =
    activeArenaLevelId !== null && activeLevelMeta
      ? activeArenaLevelId === 7
        ? progress.level7Confirmed
          ? 100
          : allocValid
            ? 85
            : 50
        : Math.round((activeCompletedItems.length / activeLevelMeta.requiredCount) * 100)
      : progressPercent;

  return (
    <section
      aria-label="SquadFinder 3D ინტერაქტიული თამაში"
      className="relative h-[calc(100vh-4rem)] min-h-[560px] w-full overflow-hidden bg-[#050914]"
    >
      {/* Active 3D Viewport: Main 7-Portal Hub OR Unique Playable Level Arena (1..7) */}
      {activeArenaLevelId !== null ? (
        <LevelArenaScene
          levelId={activeArenaLevelId}
          completedItemIds={activeCompletedItems}
          nextUnlocked={nextLevelUnlockedInArena}
          level7Allocation={progress.level7Allocation}
          level7Confirmed={progress.level7Confirmed}
          paused={isOverlayOpen}
          touchInputRef={touchInputRef}
          onNearTargetChange={setNearArenaTarget}
          onInteractStation={handleStationInteract}
          onInteractConsole={() => setIsAllocationOpen(true)}
          onEnterNextPortal={() => {
            if (activeArenaLevelId < 7 && nextLevelUnlockedInArena) {
              enterArenaLevel(activeArenaLevelId + 1);
            }
          }}
        />
      ) : (
        <Game3DScene
          completedLevelIds={progress.completedLevelIds}
          maxUnlockedLevelId={maxUnlockedLevelId}
          paused={isOverlayOpen}
          teleportRequest={teleportRequest}
          touchInputRef={touchInputRef}
          onNearPortalChange={setNearHubPortalId}
          onEnterPortal={enterArenaLevel}
        />
      )}

      {/* Top HUD Bar (no backdrop-filter over active WebGL canvas) */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-2.5 p-3 sm:p-5">
        {/* Top-Left: Main Menu + Hub + Level Title */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 rounded-xl border border-white/12 bg-[#050914]/92 px-2.5 py-2 sm:gap-2 sm:px-3">
          <button
            type="button"
            onClick={onBackHome}
            title="მთავარ მენიუში დაბრუნება"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap"
          >
            <Home className="h-3.5 w-3.5" aria-hidden="true" />
            <span>მთავარი მენიუ</span>
          </button>

          {activeArenaLevelId !== null && (
            <>
              <span className="h-4 w-px bg-white/15" aria-hidden="true" />
              <button
                type="button"
                onClick={handleReturnToHub}
                className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white whitespace-nowrap"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>3D ჰაბი</span>
              </button>
            </>
          )}

          <span className="h-4 w-px bg-white/15" aria-hidden="true" />
          <div className="flex items-center gap-2 pr-1">
            <span className="font-display-brand text-xs font-bold text-white sm:text-sm whitespace-nowrap">
              {activeLevelMeta
                ? `0${activeLevelMeta.id}. ${activeLevelMeta.title}`
                : 'SquadFinder 3D'}
            </span>
            {activeLevelMeta && (
              <span className="hidden font-mono text-[10px] text-[#38BDF8] lg:inline whitespace-nowrap">
                {activeLevelMeta.envName}
              </span>
            )}
          </div>
        </div>

        {/* Top-Right: Score (X/700) + Progress + Level Selector */}
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-[#050914]/92 px-3 py-2 sm:px-3.5">
            <Trophy className="h-4 w-4 text-[#38BDF8] shrink-0" aria-hidden="true" />
            <div className="min-w-[82px]">
              <p className="font-mono text-sm font-bold leading-none text-white tabular-nums">
                {progress.score}
                <span className="text-[11px] font-normal text-slate-400">
                  /{TOTAL_GAME_POINTS}
                </span>
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400 tabular-nums">
                {activeLevelMeta
                  ? activeLevelMeta.id === 7
                    ? progress.level7Confirmed
                      ? 'დასრულებული'
                      : `ჯამი: ${allocSum}/100`
                    : `${activeCompletedItems.length}/${activeLevelMeta.requiredCount} მისია`
                  : `${completedCount}/${GAME_LEVELS.length} ლეველი · ${progressPercent}%`}
              </p>
            </div>
            <div
              role="progressbar"
              aria-valuenow={currentArenaPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="თამაშის პროგრესი"
              className="hidden h-2 w-20 overflow-hidden rounded-full bg-white/10 sm:block"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#A78BFA] transition-all duration-300"
                style={{ width: `${currentArenaPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveDialog(null);
              setIsAllocationOpen(false);
              setIsLevelListOpen(true);
            }}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-white/12 bg-[#050914]/92 px-3 py-2 text-xs font-semibold text-white transition-colors hover:border-[#38BDF8]/60 hover:bg-[#0E1730] whitespace-nowrap"
          >
            <Grid2x2 className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
            <span>ლეველები</span>
          </button>
        </div>
      </div>

      {/* Compact Mission Objective Banner (strictly <= 12 words) */}
      {activeLevelMeta && !isOverlayOpen && (
        <div className="pointer-events-none absolute left-1/2 top-[4.6rem] z-10 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 rounded-lg border border-white/12 bg-[#050914]/92 px-4 py-1.5 text-center xl:top-5">
          <p className="text-xs font-medium text-slate-200">
            {progress.completedLevelIds.includes(activeLevelMeta.id)
              ? activeLevelMeta.id === 7
                ? 'ყველა ლეველი დასრულებულია — გილოცავთ!'
                : 'შემდეგი ლეველის პორტალი გაიხსნა!'
              : activeLevelMeta.missionShort}
          </p>
        </div>
      )}

      {/* Hub Portal Proximity Prompt */}
      {activeArenaLevelId === null && nearHubPortalMeta && !isOverlayOpen && (
        <div
          className={`pointer-events-auto absolute left-1/2 z-10 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-xl border bg-[#070D1F]/95 p-3.5 shadow-2xl transition-all duration-200 ${
            isLevelUnlocked(nearHubPortalMeta.id, progress.completedLevelIds)
              ? 'border-[#38BDF8]/55'
              : 'border-white/15'
          } ${dockCollapsed ? 'bottom-14' : 'bottom-28 sm:bottom-24'}`}
        >
          {(() => {
            const unlocked = isLevelUnlocked(
              nearHubPortalMeta.id,
              progress.completedLevelIds
            );
            const done = progress.completedLevelIds.includes(nearHubPortalMeta.id);
            return (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold text-[#38BDF8]">
                    პორტალი 0{nearHubPortalMeta.id}
                    {!unlocked
                      ? ' · ჩაკეტილია'
                      : done
                        ? ' · დასრულებული'
                        : ' · +100 ქულა'}
                  </p>
                  <p className="truncate text-sm font-bold text-white">
                    {nearHubPortalMeta.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => enterArenaLevel(nearHubPortalMeta.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    unlocked
                      ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                      : 'border border-white/20 bg-[#0A1124] text-slate-200 hover:border-[#38BDF8]'
                  }`}
                >
                  {unlocked ? (
                    <span>შესვლა (E)</span>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ლეველი 0{maxUnlockedLevelId}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })()}
        </div>
      )}

      {/* Active Arena Proximity Prompt (Station / Level 7 Console / Exit Portal) */}
      {activeArenaLevelId !== null && nearArenaTarget && !isOverlayOpen && (
        <div
          className={`pointer-events-auto absolute left-1/2 z-10 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-xl border bg-[#070D1F]/95 p-3.5 shadow-2xl transition-all duration-200 ${
            nearArenaTarget.type === 'portal' && !nextLevelUnlockedInArena
              ? 'border-white/15'
              : 'border-[#38BDF8]/55'
          } ${dockCollapsed ? 'bottom-14' : 'bottom-28 sm:bottom-24'}`}
        >
          {nearArenaTarget.type === 'station' && nearStationItem ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-semibold text-[#A78BFA]">
                  {activeArenaLevelId === 7
                    ? `${progress.level7Allocation[nearStationItem.allocationKey!] ?? 0} ერთეული`
                    : activeCompletedItems.includes(nearStationItem.id)
                      ? 'დასრულებულია'
                      : nearStationItem.subLabel ?? `0${nearStationItem.index}`}
                </p>
                <p className="truncate text-sm font-bold text-white">
                  {nearStationItem.label}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleStationInteract(nearStationItem.id)}
                className="inline-flex min-h-[38px] items-center rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
              >
                {activeArenaLevelId === 7 ? 'განაწილება (E)' : 'ინტერაქცია (E)'}
              </button>
            </div>
          ) : nearArenaTarget.type === 'console' ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-semibold text-[#C084FC]">
                  ვირტუალური რესურსები
                </p>
                <p className="truncate text-sm font-bold text-white">
                  განაწილების პულტი
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAllocationOpen(true)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>გახსნა (E)</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-semibold text-[#38BDF8]">
                  პორტალი 0{activeArenaLevelId + 1}
                </p>
                <p className="truncate text-sm font-bold text-white">
                  {GAME_LEVELS.find((l) => l.id === activeArenaLevelId + 1)?.title ?? ''}
                </p>
              </div>
              {nextLevelUnlockedInArena ? (
                <button
                  type="button"
                  onClick={() => enterArenaLevel(activeArenaLevelId + 1)}
                  className="inline-flex min-h-[38px] items-center rounded-lg bg-[#2563EB] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
                >
                  შესვლა (E)
                </button>
              ) : (
                <span className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-400">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {activeCompletedItems.length}/{activeLevelMeta?.requiredCount ?? 3}
                  </span>
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Collapsible Bottom Control Dock with Prev / Next Level Buttons */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-col items-center px-3 pb-3 sm:pb-4">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#050914]/92 px-3 py-1 text-[11px] font-medium text-slate-300 transition-colors hover:text-white"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>კონტროლები (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>დამალვა (H)</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto flex w-full max-w-[1040px] flex-col gap-2.5 rounded-2xl border border-white/12 bg-[#050914]/92 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:px-4">
            {/* Desktop Key Legend */}
            <div className="hidden items-center gap-2 text-xs text-slate-300 lg:flex whitespace-nowrap shrink-0">
              <span className="font-mono font-semibold text-[#38BDF8]">WASD</span>
              <span className="text-slate-500">მოძრაობა</span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="font-mono font-semibold text-[#A78BFA]">E</span>
              <span className="text-slate-500">ინტერაქცია</span>
            </div>

            {/* Center: Inside Arena = Prev / Stations / Next | Hub = 01..07 Jump Pills */}
            {activeArenaLevelId !== null ? (
              <div className="flex flex-1 flex-wrap items-center justify-center gap-1.5">
                <button
                  type="button"
                  disabled={!canGoPrev}
                  onClick={() => canGoPrev && enterArenaLevel(activeArenaLevelId - 1)}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/14 bg-[#0A1124] px-2.5 text-xs font-medium text-slate-200 transition-colors hover:border-[#38BDF8]/60 hover:text-white disabled:opacity-35 whitespace-nowrap"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>წინა</span>
                </button>

                {activeArenaLevelId === 7 ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setIsAllocationOpen(true)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#2563EB] px-3.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] whitespace-nowrap"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>განაწილება</span>
                    </button>
                    {progress.level7Confirmed && (
                      <button
                        type="button"
                        onClick={() => setIsVictoryOpen(true)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#C084FC]/60 bg-[#7C3AED]/25 px-3 text-xs font-semibold text-white hover:bg-[#7C3AED]/40 whitespace-nowrap"
                      >
                        <Trophy className="h-3.5 w-3.5 text-[#FDE047]" aria-hidden="true" />
                        <span>შედეგი</span>
                      </button>
                    )}
                  </>
                ) : (
                  activeStations.map((s) => {
                    const done = activeCompletedItems.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleStationInteract(s.id)}
                        title={s.label}
                        className={`inline-flex h-9 items-center gap-1 rounded-lg border px-2.5 font-mono text-xs font-semibold tabular-nums transition-colors whitespace-nowrap ${
                          done
                            ? 'border-[#A78BFA]/55 bg-[#7C3AED]/20 text-[#E2E8F0]'
                            : s.compatible === false
                              ? 'border-amber-500/35 bg-[#0A1124] text-amber-200 hover:border-amber-400'
                              : 'border-white/10 bg-[#0A1124] text-slate-300 hover:border-[#38BDF8]/60 hover:text-white'
                        }`}
                      >
                        <span>0{s.index}</span>
                        {done && <CheckCircle2 className="h-3.5 w-3.5 text-[#A78BFA]" />}
                      </button>
                    );
                  })
                )}

                <button
                  type="button"
                  disabled={!canGoNext}
                  onClick={() => canGoNext && enterArenaLevel(activeArenaLevelId + 1)}
                  className={`inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    canGoNext
                      ? 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                      : 'border border-white/10 bg-[#0A1124] text-slate-500 opacity-60'
                  }`}
                >
                  <span>შემდეგი</span>
                  {canGoNext ? (
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-3 w-3" aria-hidden="true" />
                  )}
                </button>
              </div>
            ) : (
              <div className="flex flex-1 items-center justify-center gap-1.5 overflow-x-auto">
                {GAME_LEVELS.map((level) => {
                  const isDone = progress.completedLevelIds.includes(level.id);
                  const isNear = nearHubPortalId === level.id;
                  const unlocked = isLevelUnlocked(level.id, progress.completedLevelIds);
                  return (
                    <button
                      key={level.id}
                      type="button"
                      onClick={() => handleJumpToHubPortal(level.id)}
                      title={`პორტალი 0${level.id}: ${level.title}`}
                      className={`inline-flex h-9 min-w-[36px] items-center justify-center rounded-lg border font-mono text-xs font-semibold tabular-nums transition-colors shrink-0 ${
                        isNear
                          ? 'border-[#38BDF8] bg-[#2563EB]/30 text-white'
                          : isDone
                            ? 'border-[#A78BFA]/55 bg-[#7C3AED]/20 text-[#E2E8F0]'
                            : !unlocked
                              ? 'border-white/8 bg-[#050914] text-slate-500 hover:border-white/20'
                              : 'border-white/10 bg-[#0A1124] text-slate-300 hover:border-white/25 hover:text-white'
                      }`}
                    >
                      0{level.id}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Touch D-Pad (mobile only) + Reset */}
            <div className="flex items-center justify-between gap-2 sm:justify-end">
              <div className="flex items-center gap-1 md:hidden">
                <button
                  type="button"
                  aria-label="მარცხნივ"
                  onPointerDown={() => setTouchDir(-1, 0)}
                  onPointerUp={() => setTouchDir(0, 0)}
                  onPointerLeave={() => setTouchDir(0, 0)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0A1124] text-slate-200 active:bg-[#2563EB]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="წინ"
                  onPointerDown={() => setTouchDir(0, 1)}
                  onPointerUp={() => setTouchDir(0, 0)}
                  onPointerLeave={() => setTouchDir(0, 0)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0A1124] text-slate-200 active:bg-[#2563EB]"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="უკან"
                  onPointerDown={() => setTouchDir(0, -1)}
                  onPointerUp={() => setTouchDir(0, 0)}
                  onPointerLeave={() => setTouchDir(0, 0)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0A1124] text-slate-200 active:bg-[#2563EB]"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="მარჯვნივ"
                  onPointerDown={() => setTouchDir(1, 0)}
                  onPointerUp={() => setTouchDir(0, 0)}
                  onPointerLeave={() => setTouchDir(0, 0)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-[#0A1124] text-slate-200 active:bg-[#2563EB]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              {(completedCount > 0 || progress.score > 0 || activeCompletedItems.length > 0) &&
                (confirmReset ? (
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                        setIsVictoryOpen(false);
                        setActiveDialog(null);
                        setIsAllocationOpen(false);
                      }}
                      className="rounded-md bg-rose-500/25 px-2 py-1 font-medium text-rose-100 hover:bg-rose-500/40"
                    >
                      განულება
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="rounded-md border border-white/15 px-2 py-1 text-slate-300"
                    >
                      არა
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    title="პროგრესის განულება"
                    aria-label="პროგრესის განულება"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[#0A1124] text-slate-300 transition-colors hover:border-white/25 hover:text-white shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Station Interaction Dialog (Levels 1–6, strictly <= 12 words) */}
      {activeDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060E]/82 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="station-dialog-title"
          onClick={() => setActiveDialog(null)}
        >
          <div
            className="animate-bot-enter w-full max-w-md rounded-2xl border border-[#38BDF8]/40 bg-[#0A1124] p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p
                  className={`font-mono text-xs font-semibold ${
                    activeDialog.incompatible ? 'text-amber-300' : 'text-[#A78BFA]'
                  }`}
                >
                  {activeDialog.item.subLabel ?? `ობიექტი 0${activeDialog.item.index}`}
                </p>
                <h2
                  id="station-dialog-title"
                  className="mt-1.5 text-2xl font-bold leading-snug text-white"
                >
                  {activeDialog.item.label}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveDialog(null)}
                aria-label="დახურვა"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-slate-300 hover:border-white/25 hover:text-white shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeDialog.item.metaLine && (
              <p className="mt-3 font-mono text-xs text-[#38BDF8]">
                {activeDialog.item.metaLine}
              </p>
            )}

            <p className="mt-4 text-base font-medium leading-relaxed text-slate-100">
              {activeDialog.item.description}
            </p>

            {activeDialog.levelCompletedNow ? (
              <p className="mt-4 font-mono text-sm font-semibold text-[#C084FC]">
                {activeDialog.item.levelId === 2
                  ? 'სამი ელემენტი გაერთიანდა — SquadFinder-ის იდეა მზადაა! (+100)'
                  : 'ლეველი დასრულდა! +100 ქულა და შემდეგი პორტალი გაიხსნა!'}
              </p>
            ) : activeDialog.incompatible ? (
              <p className="mt-4 font-mono text-xs font-semibold text-amber-300">
                გუნდში არ დაემატა — სცადე თავსებადი მოთამაშე.
              </p>
            ) : activeDialog.alreadyDone ? (
              <p className="mt-4 font-mono text-xs font-semibold text-slate-400">
                უკვე შესრულებულია (ქულა არ მეორდება).
              </p>
            ) : (
              <p className="mt-4 font-mono text-xs font-semibold text-[#38BDF8]">
                მისია განახლდა ({activeCompletedItems.length}/{activeLevelMeta?.requiredCount ?? 3})
              </p>
            )}

            <div className="mt-6 flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveDialog(null)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-white/15 bg-[#050914] px-4 py-2.5 text-sm font-semibold text-slate-100 transition-colors hover:border-[#38BDF8]"
              >
                გაგრძელება
              </button>
              {activeDialog.levelCompletedNow &&
                activeArenaLevelId !== null &&
                activeArenaLevelId < 7 && (
                  <button
                    type="button"
                    onClick={() => enterArenaLevel(activeArenaLevelId + 1)}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    <span>შემდეგი ლეველი</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
            </div>
          </div>
        </div>
      )}

      {/* Level 7 Virtual Resource Allocation Modal */}
      {isAllocationOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060E]/86 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="alloc-modal-title"
          onClick={() => setIsAllocationOpen(false)}
        >
          <div
            className="animate-bot-enter w-full max-w-xl rounded-2xl border border-[#C084FC]/45 bg-[#0A1124] p-6 shadow-2xl sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <p className="font-mono text-xs font-semibold text-[#C084FC]">
                  ლეველი 07 · Final Arena
                </p>
                <h2 id="alloc-modal-title" className="mt-1 text-2xl font-bold text-white">
                  ვირტუალური რესურსების განაწილება
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  ვირტუალური გეგმა — რეალური თანხა არ არის მითითებული.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAllocationOpen(false)}
                aria-label="დახურვა"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 text-slate-300 hover:border-white/25 hover:text-white shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {ALLOCATION_CATEGORIES.map((cat) => {
                const value = progress.level7Allocation[cat.key];
                return (
                  <div key={cat.key} className="rounded-xl border border-white/10 bg-[#050914] p-3.5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-white">{cat.label}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label={`${cat.label} შემცირება`}
                          onClick={() => handleAdjustAllocation(cat.key, value - 5)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#0A1124] text-slate-200 hover:border-[#38BDF8]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-12 text-center font-mono text-sm font-bold text-[#38BDF8] tabular-nums">
                          {value}%
                        </span>
                        <button
                          type="button"
                          aria-label={`${cat.label} გაზრდა`}
                          onClick={() => handleAdjustAllocation(cat.key, value + 5)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-white/15 bg-[#0A1124] text-slate-200 hover:border-[#38BDF8]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={85}
                      step={5}
                      value={value}
                      aria-label={cat.label}
                      onChange={(e) =>
                        handleAdjustAllocation(cat.key, Number(e.target.value))
                      }
                      className="mt-2.5 h-2 w-full cursor-pointer accent-[#38BDF8]"
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <div className="flex items-center gap-3">
                <span
                  className={`font-mono text-sm font-bold tabular-nums ${
                    allocValid ? 'text-emerald-300' : 'text-amber-300'
                  }`}
                >
                  ჯამი: {allocSum}/{ALLOCATION_TOTAL}
                </span>
                {!allocValid && (
                  <button
                    type="button"
                    onClick={handleAutoBalanceAllocation}
                    className="rounded-md border border-white/15 px-2.5 py-1 text-xs font-medium text-slate-200 hover:border-[#38BDF8]"
                  >
                    ავტო-ბალანსი
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={!allocValid}
                onClick={handleConfirmAllocation}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>განაწილების დადასტურება</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Victory Screen (Level 7 Completed) */}
      {isVictoryOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060E]/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="victory-title"
        >
          <div className="animate-bot-enter w-full max-w-lg rounded-2xl border border-[#C084FC]/55 bg-[#0A1124] p-7 text-center shadow-2xl sm:p-10">
            <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-[#C084FC]/45 bg-[#7C3AED]/20 text-[#FDE047]">
              <Trophy className="h-8 w-8" aria-hidden="true" />
            </span>

            <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">
              გამარჯვება · 7/7 ლეველი
            </p>
            <h2
              id="victory-title"
              className="mt-2 font-display-brand text-3xl font-bold text-white"
            >
              Find your team. Play your game.
            </h2>

            <p className="mt-3 text-sm text-slate-300">
              ყველა ლეველი დასრულებულია — SquadFinder-ის მოგზაურობა შესრულდა!
            </p>

            <div className="mx-auto mt-6 inline-flex items-baseline gap-1.5 rounded-xl border border-[#38BDF8]/35 bg-[#050914] px-6 py-4">
              <span className="font-mono text-4xl font-bold text-white tabular-nums">
                {progress.score}
              </span>
              <span className="font-mono text-lg text-slate-400">
                /{TOTAL_GAME_POINTS} ქულა
              </span>
            </div>

            <div className="mt-7 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setIsVictoryOpen(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/15 bg-[#050914] px-4 py-2.5 text-sm font-semibold text-slate-100 hover:border-[#38BDF8]"
              >
                3D არენაზე დაბრუნება
              </button>
              <button
                type="button"
                onClick={onBackHome}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8]"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>მთავარი მენიუ</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7-Level Select Overlay Modal */}
      {isLevelListOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060E]/88 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="level-select-title"
          onClick={() => setIsLevelListOpen(false)}
        >
          <div
            className="animate-bot-enter w-full max-w-4xl max-h-[88vh] overflow-y-auto rounded-2xl border border-white/12 bg-[#0A1124] p-6 sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-xs font-medium text-[#A78BFA]">
                  3D არენის პორტალები · {completedCount}/7 დასრულებული
                </p>
                <h2 id="level-select-title" className="mt-1 text-2xl font-bold text-white">
                  7 ლეველის არჩევა
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsLevelListOpen(false)}
                aria-label="დახურვა"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/12 text-slate-300 hover:border-white/25 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {GAME_LEVELS.map((level) => {
                const Icon = LEVEL_ICONS[level.iconKey];
                const isDone = progress.completedLevelIds.includes(level.id);
                const unlocked = isLevelUnlocked(level.id, progress.completedLevelIds);
                const itemCount =
                  level.id <= 6 ? (progress.levelProgress[level.id] ?? []).length : 0;

                return (
                  <div
                    key={level.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 ${
                      isDone
                        ? 'border-[#A78BFA]/45 bg-[#0D132B]'
                        : !unlocked
                          ? 'border-white/8 bg-[#050914]/70 opacity-80'
                          : 'border-white/10 bg-[#050914]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        {!unlocked ? (
                          <Lock className="h-5 w-5 text-slate-500" aria-hidden="true" />
                        ) : (
                          <Icon
                            className={`h-5 w-5 ${
                              isDone ? 'text-[#A78BFA]' : 'text-[#38BDF8]'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-mono text-xs text-slate-400 tabular-nums">
                          0{level.id} · +{level.points}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-semibold text-white">
                        {level.title}
                      </h3>
                      <p className="mt-0.5 font-mono text-[10px] text-[#38BDF8]/80">
                        {level.envName}
                      </p>
                      <p className="mt-2 text-xs text-slate-400">
                        {!unlocked
                          ? `დაასრულე ლეველი 0${level.id - 1}`
                          : isDone
                            ? 'დასრულებული'
                            : level.id === 7
                              ? 'მზადაა განაწილებისთვის'
                              : `${itemCount}/${level.requiredCount} მისია`}
                      </p>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleJumpToHubPortal(level.id)}
                        className="min-h-[36px] rounded-lg border border-white/12 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-[#38BDF8]/60 hover:text-white"
                      >
                        პორტალთან
                      </button>
                      <button
                        type="button"
                        onClick={() => enterArenaLevel(level.id)}
                        className={`min-h-[36px] rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                          !unlocked
                            ? 'border border-white/15 bg-[#0A1124] text-slate-300 hover:text-white'
                            : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                        }`}
                      >
                        {!unlocked ? `ლეველი 0${maxUnlockedLevelId}` : 'გახსნა'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
