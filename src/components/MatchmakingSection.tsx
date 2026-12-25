import { Check, Eye, RotateCcw, Search, UserPlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  BOT_GAMES,
  BOT_RANK_TIERS,
  BOT_REGIONS,
  DEMO_BOTS,
  calculateBotMatch,
  getExactRanksForGame,
  getRolesForGame,
  matchesAllFilters,
  type BotGame,
  type BotRegion,
  type DemoBot,
  type MatchFilters,
  type MatchResult,
} from '../data/demoBots';
import { BotAvatar } from './BotAvatar';

interface MatchmakingSectionProps {
  onlineMap: Record<string, boolean>;
  recentlyUpdatedId: string | null;
  invitedIds: Set<string>;
  onInviteBot: (bot: DemoBot) => void;
  onViewProfile: (result: MatchResult, isOnline: boolean) => void;
  onSearchCompleted: (count: number) => void;
}

const DEFAULT_FILTERS: MatchFilters = {
  game: 'ყველა',
  region: 'ყველა',
  rank: 'ყველა',
  role: 'ყველა',
  onlyOnline: false,
};

export function MatchmakingSection({
  onlineMap,
  recentlyUpdatedId,
  invitedIds,
  onInviteBot,
  onViewProfile,
  onSearchCompleted,
}: MatchmakingSectionProps) {
  const [filters, setFilters] = useState<MatchFilters>(DEFAULT_FILTERS);
  const [isSearching, setIsSearching] = useState(false);
  const [animationKey, setAnimationKey] = useState(0);

  const availableRoles = useMemo(
    () => getRolesForGame(filters.game),
    [filters.game]
  );

  const availableExactRanks = useMemo(
    () => getExactRanksForGame(filters.game),
    [filters.game]
  );

  const totalOnline = useMemo(
    () => DEMO_BOTS.filter((bot) => onlineMap[bot.id]).length,
    [onlineMap]
  );

  // Strict AND filtering across game, region, rank (tier or exact demo rank), role, and online status
  const rankedResults = useMemo(() => {
    const filteredBots = DEMO_BOTS.filter((bot) =>
      matchesAllFilters(bot, filters, Boolean(onlineMap[bot.id]))
    );

    const scored = filteredBots.map((bot) => calculateBotMatch(bot, filters));

    scored.sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }
      const aOnline = onlineMap[a.bot.id] ? 1 : 0;
      const bOnline = onlineMap[b.bot.id] ? 1 : 0;
      if (bOnline !== aOnline) {
        return bOnline - aOnline;
      }
      return a.bot.username.localeCompare(b.bot.username);
    });

    return scored;
  }, [filters, onlineMap]);

  const hasActiveFilters =
    filters.game !== 'ყველა' ||
    filters.region !== 'ყველა' ||
    filters.rank !== 'ყველა' ||
    filters.role !== 'ყველა' ||
    filters.onlyOnline;

  const handleGameChange = (nextGame: BotGame | 'ყველა') => {
    const nextRoles = getRolesForGame(nextGame);
    const nextExactRanks = getExactRanksForGame(nextGame);
    const isTier = (BOT_RANK_TIERS as readonly string[]).includes(filters.rank);

    setFilters((prev) => ({
      ...prev,
      game: nextGame,
      role: prev.role !== 'ყველა' && !nextRoles.includes(prev.role) ? 'ყველა' : prev.role,
      rank:
        prev.rank !== 'ყველა' && !isTier && !nextExactRanks.includes(prev.rank)
          ? 'ყველა'
          : prev.rank,
    }));
    setAnimationKey((prev) => prev + 1);
  };

  const handleRegionChange = (nextRegion: BotRegion | 'ყველა') => {
    setFilters((prev) => ({ ...prev, region: nextRegion }));
    setAnimationKey((prev) => prev + 1);
  };

  const handleRankChange = (nextRank: string) => {
    setFilters((prev) => ({ ...prev, rank: nextRank }));
    setAnimationKey((prev) => prev + 1);
  };

  const handleRoleChange = (nextRole: string) => {
    setFilters((prev) => ({ ...prev, role: nextRole }));
    setAnimationKey((prev) => prev + 1);
  };

  const handleToggleOnlyOnline = () => {
    setFilters((prev) => ({ ...prev, onlyOnline: !prev.onlyOnline }));
    setAnimationKey((prev) => prev + 1);
  };

  const handleStartSearch = () => {
    setIsSearching(true);
    window.setTimeout(() => {
      setAnimationKey((prev) => prev + 1);
      setIsSearching(false);
      onSearchCompleted(rankedResults.length);
    }, 260);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setAnimationKey((prev) => prev + 1);
  };

  const visibleOnlineCount = rankedResults.filter((item) => onlineMap[item.bot.id]).length;

  return (
    <section
      id="matchmaking"
      className="border-b border-white/8 bg-[#060B19] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#38BDF8]">
              Matchmaking · დემო რეჟიმი
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-3xl lg:text-[34px]">
              თანაგუნდელების ძებნა და აქტიური DEMO BOT მოთამაშეები
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              აირჩიე თამაში, რეგიონი, Rank და როლი — შედეგები მყისიერად იფილტრება და
              ჩანს მხოლოდ ყველა არჩეული პირობის დამაკმაყოფილებელი მოთამაშეები.
            </p>
          </div>

          <div className="flex flex-col gap-1.5 rounded-xl border border-white/10 bg-[#0A1124] px-4 py-3 sm:min-w-[230px]">
            <div className="flex items-center gap-2">
              <span
                className="animate-live-dot h-2 w-2 rounded-full bg-emerald-400"
                aria-hidden="true"
              />
              <span className="font-mono text-sm font-semibold text-white tabular-nums">
                {totalOnline} / {DEMO_BOTS.length} Online
              </span>
            </div>
            <p className="text-xs text-slate-400">
              სიმულირებული DEMO BOT სტატუსები ავტომატურად იცვლება
            </p>
          </div>
        </div>

        {/* Search & Filter Panel */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#0A1124] p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label
                htmlFor="mm-game"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                თამაში
              </label>
              <select
                id="mm-game"
                value={filters.game}
                onChange={(event) =>
                  handleGameChange(event.target.value as BotGame | 'ყველა')
                }
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2 text-sm text-white transition-colors hover:border-white/25 focus:border-[#38BDF8] focus:outline-none"
              >
                <option value="ყველა" className="bg-[#0A1124]">
                  ყველა თამაში
                </option>
                {BOT_GAMES.map((game) => (
                  <option key={game} value={game} className="bg-[#0A1124]">
                    {game}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="mm-region"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                რეგიონი
              </label>
              <select
                id="mm-region"
                value={filters.region}
                onChange={(event) =>
                  handleRegionChange(event.target.value as BotRegion | 'ყველა')
                }
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2 text-sm text-white transition-colors hover:border-white/25 focus:border-[#38BDF8] focus:outline-none"
              >
                <option value="ყველა" className="bg-[#0A1124]">
                  ყველა რეგიონი
                </option>
                {BOT_REGIONS.map((region) => (
                  <option key={region} value={region} className="bg-[#0A1124]">
                    {region}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="mm-rank"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Rank / დონე
              </label>
              <select
                id="mm-rank"
                value={filters.rank}
                onChange={(event) => handleRankChange(event.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2 text-sm text-white transition-colors hover:border-white/25 focus:border-[#38BDF8] focus:outline-none"
              >
                <option value="ყველა" className="bg-[#0A1124]">
                  ყველა Rank
                </option>
                <optgroup label="კონკრეტული Rank" className="bg-[#0A1124]">
                  {availableExactRanks.map((exactRank) => (
                    <option key={exactRank} value={exactRank} className="bg-[#0A1124]">
                      {exactRank}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="დონის მიხედვით" className="bg-[#0A1124]">
                  {BOT_RANK_TIERS.map((tier) => (
                    <option key={tier} value={tier} className="bg-[#0A1124]">
                      {tier}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div>
              <label
                htmlFor="mm-role"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                სათამაშო როლი
              </label>
              <select
                id="mm-role"
                value={filters.role}
                onChange={(event) => handleRoleChange(event.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#050914] px-3.5 py-2 text-sm text-white transition-colors hover:border-white/25 focus:border-[#38BDF8] focus:outline-none"
              >
                <option value="ყველა" className="bg-[#0A1124]">
                  ყველა როლი
                </option>
                {availableRoles.map((role) => (
                  <option key={role} value={role} className="bg-[#0A1124]">
                    {role}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-white/8 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                role="switch"
                aria-checked={filters.onlyOnline}
                onClick={handleToggleOnlyOnline}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filters.onlyOnline
                    ? 'border-[#38BDF8]/60 bg-[#2563EB]/18 text-[#38BDF8]'
                    : 'border-white/12 bg-[#050914] text-slate-300 hover:border-white/25'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    filters.onlyOnline ? 'bg-emerald-400' : 'bg-slate-500'
                  }`}
                  aria-hidden="true"
                />
                <span>მხოლოდ Online</span>
              </button>

              <p className="text-xs text-slate-400 tabular-nums">
                ნაჩვენებია {rankedResults.length} DEMO BOT · {visibleOnlineCount} Online
              </p>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={handleReset}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  hasActiveFilters
                    ? 'border-white/25 text-white hover:border-[#38BDF8]/60'
                    : 'border-white/12 text-slate-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>გასუფთავება</span>
              </button>

              <button
                type="button"
                onClick={handleStartSearch}
                disabled={isSearching}
                className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] disabled:opacity-70 whitespace-nowrap shrink-0"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>{isSearching ? 'იძებნება...' : 'ძებნის დაწყება'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Active filter summary */}
        {hasActiveFilters && (
          <p className="mt-4 text-xs text-slate-300">
            აქტიური ფილტრები:{' '}
            {[
              filters.game !== 'ყველა' ? filters.game : null,
              filters.region !== 'ყველა' ? filters.region : null,
              filters.rank !== 'ყველა' ? filters.rank : null,
              filters.role !== 'ყველა' ? filters.role : null,
              filters.onlyOnline ? 'მხოლოდ Online' : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}

        {/* Notice banner */}
        <p className="mt-3 text-xs text-slate-400">
          ყველა მოთამაშე არის სიმულირებული{' '}
          <span className="font-mono font-semibold text-[#A78BFA]">DEMO BOT</span> — არ
          წარმოადგენს რეალურ მომხმარებელს. Discord-ის დაკავშირება საჭირო არ არის.
        </p>

        {/* Results Grid */}
        {isSearching ? (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: Math.min(Math.max(rankedResults.length, 3), 6) }).map(
              (_, index) => (
                <div
                  key={index}
                  className="h-[270px] rounded-2xl border border-white/8 bg-[#0A1124]/60 p-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-12 rounded-xl bg-white/6" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-2/3 rounded bg-white/8" />
                      <div className="h-3 w-1/3 rounded bg-white/5" />
                    </div>
                  </div>
                  <div className="mt-6 space-y-3">
                    <div className="h-3 w-full rounded bg-white/5" />
                    <div className="h-3 w-4/5 rounded bg-white/5" />
                    <div className="h-3 w-3/4 rounded bg-white/5" />
                  </div>
                </div>
              )
            )}
          </div>
        ) : rankedResults.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-white/10 bg-[#0A1124] px-6 py-12 text-center">
            <h3 className="text-lg font-semibold text-white">
              შესაბამისი მოთამაშე ვერ მოიძებნა
            </h3>
            <p className="mt-2 text-sm text-slate-400">
              არჩეული თამაშის, რეგიონის, Rank-ისა და როლის კომბინაციას ამჟამად არცერთი
              DEMO BOT არ ემთხვევა.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-6 inline-flex min-h-[42px] items-center justify-center rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              გასუფთავება
            </button>
          </div>
        ) : (
          <div
            key={animationKey}
            className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3"
          >
            {rankedResults.map((result, idx) => {
              const { bot, score } = result;
              const isOnline = Boolean(onlineMap[bot.id]);
              const isInvited = invitedIds.has(bot.id);
              const isJustUpdated = recentlyUpdatedId === bot.id;

              return (
                <article
                  key={bot.id}
                  style={{ animationDelay: `${Math.min(idx * 45, 320)}ms` }}
                  className={`animate-bot-enter flex flex-col justify-between rounded-2xl border bg-[#0A1124] p-5 transition-colors duration-200 sm:p-6 ${
                    isJustUpdated
                      ? 'border-[#38BDF8]/65'
                      : 'border-white/10 hover:border-white/22'
                  }`}
                >
                  <div>
                    {/* Top identity row */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3.5">
                        <BotAvatar
                          username={bot.username}
                          variant={bot.avatarVariant}
                          accentFrom={bot.accentFrom}
                          accentTo={bot.accentTo}
                        />
                        <div className="min-w-0">
                          <h3 className="font-display-brand truncate text-lg font-bold tracking-tight text-white">
                            {bot.username}
                          </h3>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-mono font-semibold text-[#A78BFA]">
                              DEMO BOT
                            </span>
                            <span className="text-slate-600" aria-hidden="true">
                              ·
                            </span>
                            <span
                              className={`inline-flex items-center gap-1.5 font-medium ${
                                isOnline ? 'text-emerald-300' : 'text-slate-400'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isOnline
                                    ? 'animate-live-dot bg-emerald-400'
                                    : 'bg-slate-500'
                                }`}
                                aria-hidden="true"
                              />
                              {isOnline ? 'Online' : 'Offline'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="font-mono text-xl font-semibold leading-none text-[#38BDF8] tabular-nums">
                          {score}%
                        </p>
                        <p className="mt-1 text-[11px] text-slate-400">შესაბამისობა</p>
                      </div>
                    </div>

                    {/* Structured unboxed details */}
                    <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/8 pt-4 text-sm">
                      <div>
                        <dt className="text-[11px] text-slate-500">თამაში</dt>
                        <dd className="mt-0.5 truncate font-medium text-slate-100">
                          {bot.game}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-500">Rank / დონე</dt>
                        <dd className="mt-0.5 truncate font-medium text-slate-200">
                          {bot.rank}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-500">როლი</dt>
                        <dd className="mt-0.5 truncate font-medium text-[#A78BFA]">
                          {bot.role}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[11px] text-slate-500">რეგიონი</dt>
                        <dd className="mt-0.5 truncate font-medium text-slate-200">
                          {bot.region}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-3 flex items-baseline justify-between gap-2 border-t border-white/6 pt-3 text-xs">
                      <span className="text-slate-500">სათამაშო დრო</span>
                      <span className="font-mono text-slate-200 tabular-nums">
                        {bot.preferredTime}
                      </span>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="mt-5 grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onViewProfile(result, isOnline)}
                      className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-white/14 bg-[#050914] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap"
                    >
                      <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>პროფილის ნახვა</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onInviteBot(bot)}
                      className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        isInvited
                          ? 'border border-[#38BDF8]/40 bg-[#2563EB]/20 text-[#38BDF8] hover:bg-[#2563EB]/30'
                          : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                      }`}
                    >
                      {isInvited ? (
                        <>
                          <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>მოწვეულია</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>გუნდში მოწვევა</span>
                        </>
                      )}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
