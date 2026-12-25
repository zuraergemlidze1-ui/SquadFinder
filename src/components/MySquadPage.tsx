import {
  ArrowLeft,
  Check,
  Edit3,
  Plus,
  Save,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BOT_GAMES, DEMO_BOTS, type BotGame, type DemoBot } from '../data/demoBots';
import {
  SQUAD_EMBLEM_PRESETS,
  formatSavedTime,
  type Squad,
  type SquadEmblemId,
} from '../types/squad';
import { BotAvatar } from './BotAvatar';
import { SquadEmblem } from './SquadEmblem';

interface MySquadPageProps {
  squads: Squad[];
  activeSquadId: string | null;
  onlineMap: Record<string, boolean>;
  invitedIds: Set<string>;
  onSelectSquad: (id: string) => void;
  onCreateSquad: (data: {
    name: string;
    game: BotGame;
    emblemId: SquadEmblemId;
    accentFrom: string;
    accentTo: string;
  }) => void;
  onUpdateSquadMeta: (
    squadId: string,
    data: {
      name: string;
      game: BotGame;
      emblemId: SquadEmblemId;
      accentFrom: string;
      accentTo: string;
    }
  ) => void;
  onDeleteSquad: (squadId: string) => void;
  onAddMember: (squadId: string, bot: DemoBot) => void;
  onRemoveMember: (squadId: string, bot: DemoBot) => void;
  onSaveSquad: (squadId: string) => void;
  onBackHome: () => void;
}

export function MySquadPage({
  squads,
  activeSquadId,
  onlineMap,
  invitedIds,
  onSelectSquad,
  onCreateSquad,
  onUpdateSquadMeta,
  onDeleteSquad,
  onAddMember,
  onRemoveMember,
  onSaveSquad,
  onBackHome,
}: MySquadPageProps) {
  const activeSquad =
    squads.find((s) => s.id === activeSquadId) ?? squads[0] ?? null;

  const [formMode, setFormMode] = useState<'closed' | 'create' | 'edit'>(() =>
    squads.length === 0 ? 'create' : 'closed'
  );
  const [nameInput, setNameInput] = useState('');
  const [gameInput, setGameInput] = useState<BotGame>('CS2');
  const [emblemInput, setEmblemInput] = useState<SquadEmblemId>('vanguard');
  const [formError, setFormError] = useState<string | null>(null);
  const [botFilterMode, setBotFilterMode] = useState<'all' | 'game'>('game');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (squads.length === 0 && formMode === 'closed') {
      setFormMode('create');
    }
  }, [squads.length, formMode]);

  const openCreateForm = () => {
    setNameInput('');
    setGameInput('CS2');
    setEmblemInput('vanguard');
    setFormError(null);
    setConfirmDeleteId(null);
    setFormMode('create');
  };

  const openEditForm = () => {
    if (!activeSquad) return;
    setNameInput(activeSquad.name);
    setGameInput(activeSquad.game);
    setEmblemInput(activeSquad.emblemId);
    setFormError(null);
    setConfirmDeleteId(null);
    setFormMode('edit');
  };

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = nameInput.trim();

    if (trimmed.length < 2) {
      setFormError('გუნდის სახელი უნდა შეიცავდეს მინიმუმ 2 სიმბოლოს.');
      return;
    }

    if (trimmed.length > 40) {
      setFormError('გუნდის სახელი მაქსიმუმ 40 სიმბოლო უნდა იყოს.');
      return;
    }

    const preset =
      SQUAD_EMBLEM_PRESETS.find((p) => p.id === emblemInput) ??
      SQUAD_EMBLEM_PRESETS[0];

    if (formMode === 'edit' && activeSquad) {
      onUpdateSquadMeta(activeSquad.id, {
        name: trimmed,
        game: gameInput,
        emblemId: preset.id,
        accentFrom: preset.accentFrom,
        accentTo: preset.accentTo,
      });
    } else {
      onCreateSquad({
        name: trimmed,
        game: gameInput,
        emblemId: preset.id,
        accentFrom: preset.accentFrom,
        accentTo: preset.accentTo,
      });
    }

    setFormError(null);
    setFormMode('closed');
  };

  const squadMembers = useMemo(() => {
    if (!activeSquad) return [];
    return activeSquad.memberIds
      .map((id) => DEMO_BOTS.find((bot) => bot.id === id))
      .filter((bot): bot is DemoBot => Boolean(bot));
  }, [activeSquad]);

  const availableBots = useMemo(() => {
    if (!activeSquad) return [];
    const list =
      botFilterMode === 'game'
        ? DEMO_BOTS.filter((bot) => bot.game === activeSquad.game)
        : [...DEMO_BOTS];

    return list.sort((a, b) => {
      const aInvited = invitedIds.has(a.id) ? 1 : 0;
      const bInvited = invitedIds.has(b.id) ? 1 : 0;
      if (bInvited !== aInvited) return bInvited - aInvited;

      const aOnline = onlineMap[a.id] ? 1 : 0;
      const bOnline = onlineMap[b.id] ? 1 : 0;
      if (bOnline !== aOnline) return bOnline - aOnline;

      return a.username.localeCompare(b.username);
    });
  }, [activeSquad, botFilterMode, invitedIds, onlineMap]);

  return (
    <section className="min-h-[calc(100vh-4rem)] py-10 sm:py-14 lg:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col gap-5 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="mb-4 inline-flex min-h-[38px] items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-[#38BDF8]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>მთავარ გვერდზე დაბრუნება</span>
            </button>

            <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
              ჩემი გუნდი
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              შექმენი საკუთარი კიბერსპორტული გუნდი, აირჩიე თამაში და ლოგო, დაამატე
              არსებული DEMO BOT მოთამაშეები და შეინახე შემადგენლობა.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>გუნდის შექმნა</span>
          </button>
        </div>

        {/* Squad Switcher (when 1+ squads exist) */}
        {squads.length > 0 && (
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            {squads.map((squad) => {
              const isSelected = activeSquad?.id === squad.id;
              return (
                <button
                  key={squad.id}
                  type="button"
                  onClick={() => {
                    onSelectSquad(squad.id);
                    setConfirmDeleteId(null);
                    setFormMode('closed');
                  }}
                  className={`inline-flex min-h-[48px] items-center gap-3 rounded-xl border px-3.5 py-2 text-left transition-colors ${
                    isSelected
                      ? 'border-[#38BDF8]/70 bg-[#0E1730] text-white'
                      : 'border-white/10 bg-[#0A1124] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <SquadEmblem
                    emblemId={squad.emblemId}
                    accentFrom={squad.accentFrom}
                    accentTo={squad.accentTo}
                    size="sm"
                    instanceKey={`tab-${squad.id}`}
                  />
                  <div className="min-w-0">
                    <p className="max-w-[160px] truncate text-sm font-semibold leading-tight">
                      {squad.name}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                      {squad.game} · {squad.memberIds.length} წევრი
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Create / Edit Squad Form */}
        {formMode !== 'closed' && (
          <div className="animate-bot-enter mt-8 rounded-2xl border border-[#38BDF8]/30 bg-[#0A1124] p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#38BDF8]">
                  {formMode === 'edit' ? 'გუნდის რედაქტირება' : 'ახალი გუნდი'}
                </p>
                <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                  {formMode === 'edit'
                    ? 'განაახლე გუნდის მონაცემები'
                    : 'შექმენი შენი გუნდი'}
                </h2>
              </div>

              {squads.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setFormError(null);
                    setFormMode('closed');
                  }}
                  aria-label="ფორმის დახურვა"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>

            <form onSubmit={handleFormSubmit} noValidate className="mt-6 space-y-6">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label
                    htmlFor="squad-name"
                    className="mb-1.5 block text-sm font-medium text-slate-200"
                  >
                    გუნდის სახელი
                  </label>
                  <input
                    id="squad-name"
                    type="text"
                    value={nameInput}
                    maxLength={40}
                    onChange={(event) => {
                      setNameInput(event.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="მაგ: Tbilisi Vanguard"
                    className={`min-h-[46px] w-full rounded-lg border bg-[#050914] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-[#38BDF8] focus:outline-none ${
                      formError ? 'border-rose-400/80' : 'border-white/12 hover:border-white/25'
                    }`}
                  />
                  {formError && (
                    <p className="mt-1.5 text-xs text-rose-300">{formError}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="squad-game"
                    className="mb-1.5 block text-sm font-medium text-slate-200"
                  >
                    თამაში
                  </label>
                  <select
                    id="squad-game"
                    value={gameInput}
                    onChange={(event) => setGameInput(event.target.value as BotGame)}
                    className="min-h-[46px] w-full rounded-lg border border-white/12 bg-[#050914] px-4 py-2.5 text-sm text-white transition-colors hover:border-white/25 focus:border-[#38BDF8] focus:outline-none"
                  >
                    {BOT_GAMES.map((game) => (
                      <option key={game} value={game} className="bg-[#0A1124]">
                        {game}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <p className="mb-3 text-sm font-medium text-slate-200">
                  აირჩიე გუნდის ლოგო / ავატარი
                </p>
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
                  {SQUAD_EMBLEM_PRESETS.map((preset) => {
                    const isSelected = emblemInput === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => setEmblemInput(preset.id)}
                        aria-pressed={isSelected}
                        className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 transition-colors ${
                          isSelected
                            ? 'border-[#38BDF8] bg-[#2563EB]/15'
                            : 'border-white/10 bg-[#050914] hover:border-white/25'
                        }`}
                      >
                        <SquadEmblem
                          emblemId={preset.id}
                          accentFrom={preset.accentFrom}
                          accentTo={preset.accentTo}
                          size="sm"
                          instanceKey={`picker-${preset.id}`}
                        />
                        <span
                          className={`text-[11px] font-medium ${
                            isSelected ? 'text-[#38BDF8]' : 'text-slate-400'
                          }`}
                        >
                          {preset.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-end">
                {squads.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormError(null);
                      setFormMode('closed');
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white"
                  >
                    გაუქმება
                  </button>
                )}

                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                >
                  {formMode === 'edit' ? (
                    <>
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>ცვლილებების შენახვა</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>გუნდის შექმნა</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Active Squad Dedicated View */}
        {activeSquad && (
          <div className="mt-8 space-y-8">
            {/* Overview Card */}
            <div className="rounded-2xl border border-white/12 bg-[#0A1124] p-6 sm:p-8">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex items-center gap-5 min-w-0">
                  <SquadEmblem
                    emblemId={activeSquad.emblemId}
                    accentFrom={activeSquad.accentFrom}
                    accentTo={activeSquad.accentTo}
                    size="lg"
                    instanceKey={`active-${activeSquad.id}`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#38BDF8]">
                      {activeSquad.game}
                      <span className="mx-2 text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-400">
                        შენახულია {formatSavedTime(activeSquad.updatedAt) || 'ახლახან'}
                      </span>
                    </p>
                    <h2 className="mt-1 truncate text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      {activeSquad.name}
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                      <span className="inline-flex items-center gap-1.5 font-medium text-white tabular-nums">
                        <Users className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                        გუნდის წევრები: {squadMembers.length}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={openEditForm}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#050914] px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white whitespace-nowrap"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    <span>რედაქტირება</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSaveSquad(activeSquad.id)}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span>გუნდის შენახვა</span>
                  </button>
                </div>
              </div>

              {/* Subtle delete confirmation bar */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4 text-xs">
                <p className="text-slate-400">
                  გუნდის მონაცემები ავტომატურად და ღილაკით „გუნდის შენახვა“ ინახება
                  ბრაუზერში — გვერდის განახლებისას არ იკარგება.
                </p>

                {confirmDeleteId === activeSquad.id ? (
                  <div className="flex items-center gap-2">
                    <span className="text-rose-300">წაიშალოს გუნდი?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteSquad(activeSquad.id);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded-md bg-rose-500/20 px-2.5 py-1 font-medium text-rose-200 transition-colors hover:bg-rose-500/35"
                    >
                      კი, წაშლა
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-md border border-white/15 px-2.5 py-1 text-slate-300 hover:text-white"
                    >
                      არა
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeSquad.id)}
                    className="inline-flex items-center gap-1.5 text-slate-400 transition-colors hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>გუნდის წაშლა</span>
                  </button>
                )}
              </div>
            </div>

            {/* Current Members Roster */}
            <div>
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-bold text-white">
                  გუნდის შემადგენლობა
                </h3>
                <span className="font-mono text-sm text-[#38BDF8] tabular-nums">
                  სულ: {squadMembers.length}
                </span>
              </div>

              {squadMembers.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-white/15 bg-[#0A1124]/60 px-6 py-10 text-center">
                  <p className="text-base font-medium text-slate-200">
                    გუნდში ჯერ წევრები არ არიან
                  </p>
                  <p className="mt-1.5 text-sm text-slate-400">
                    ქვემოთ ჩამონათვალიდან აირჩიე DEMO BOT მოთამაშეები და დაამატე შენს გუნდში.
                  </p>
                </div>
              ) : (
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {squadMembers.map((member) => {
                    const isOnline = Boolean(onlineMap[member.id]);
                    return (
                      <article
                        key={member.id}
                        className="animate-bot-enter flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A1124] p-5"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3.5">
                            <BotAvatar
                              username={member.username}
                              variant={member.avatarVariant}
                              accentFrom={member.accentFrom}
                              accentTo={member.accentTo}
                            />
                            <div className="min-w-0">
                              <h4 className="font-display-brand truncate text-lg font-bold text-white">
                                {member.username}
                              </h4>
                              <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-mono font-semibold text-[#A78BFA]">
                                  DEMO BOT
                                </span>
                                <span className="text-slate-600" aria-hidden="true">
                                  ·
                                </span>
                                <span
                                  className={
                                    isOnline ? 'text-emerald-300' : 'text-slate-400'
                                  }
                                >
                                  {isOnline ? 'Online' : 'Offline'}
                                </span>
                              </p>
                            </div>
                          </div>
                        </div>

                        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-white/8 pt-4 text-sm">
                          <div>
                            <dt className="text-[11px] text-slate-500">თამაში</dt>
                            <dd className="mt-0.5 truncate font-medium text-slate-100">
                              {member.game}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] text-slate-500">როლი</dt>
                            <dd className="mt-0.5 truncate font-medium text-[#A78BFA]">
                              {member.role}
                            </dd>
                          </div>
                        </dl>

                        <button
                          type="button"
                          onClick={() => onRemoveMember(activeSquad.id, member)}
                          className="mt-4 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-white/12 bg-[#050914] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:border-rose-400/50 hover:text-rose-200"
                        >
                          <UserMinus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>გუნდიდან წაშლა</span>
                        </button>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Add Demo Bots Panel */}
            <div className="border-t border-white/10 pt-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    DEMO BOT მოთამაშეების დამატება
                  </h3>
                  <p className="mt-1 text-sm text-slate-400">
                    დაამატე არსებული დემო-ბოტები პირდაპირ „{activeSquad.name}“-ში.
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="ბოტების ფილტრი"
                  className="inline-flex items-center gap-1 self-start rounded-xl border border-white/10 bg-[#050914] p-1 sm:self-auto"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={botFilterMode === 'game'}
                    onClick={() => setBotFilterMode('game')}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      botFilterMode === 'game'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    მხოლოდ {activeSquad.game}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={botFilterMode === 'all'}
                    onClick={() => setBotFilterMode('all')}
                    className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      botFilterMode === 'all'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    ყველა თამაში ({DEMO_BOTS.length})
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {availableBots.map((bot) => {
                  const isAdded = activeSquad.memberIds.includes(bot.id);
                  const isOnline = Boolean(onlineMap[bot.id]);
                  const isInvited = invitedIds.has(bot.id);

                  return (
                    <article
                      key={bot.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#070D1D] p-5 transition-colors hover:border-white/20"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <BotAvatar
                          username={bot.username}
                          variant={bot.avatarVariant}
                          accentFrom={bot.accentFrom}
                          accentTo={bot.accentTo}
                        />
                        <div className="min-w-0">
                          <h4 className="font-display-brand truncate text-base font-bold text-white">
                            {bot.username}
                          </h4>
                          <p className="mt-0.5 truncate text-xs text-slate-400">
                            <span className="font-mono font-semibold text-[#A78BFA]">
                              DEMO BOT
                            </span>
                            {' · '}
                            {isOnline ? (
                              <span className="text-emerald-300">Online</span>
                            ) : (
                              <span>Offline</span>
                            )}
                          </p>
                        </div>
                      </div>

                      <p className="mt-3 border-t border-white/8 pt-3 text-xs text-slate-300">
                        {bot.game} · <span className="text-[#A78BFA]">{bot.role}</span> ·{' '}
                        {bot.rank}
                      </p>

                      {isInvited && !isAdded && (
                        <p className="mt-2 text-xs text-[#38BDF8]">
                          მოწვეულია Matchmaking-დან
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          isAdded
                            ? onRemoveMember(activeSquad.id, bot)
                            : onAddMember(activeSquad.id, bot)
                        }
                        className={`mt-4 inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                          isAdded
                            ? 'border border-[#38BDF8]/40 bg-[#2563EB]/20 text-[#38BDF8] hover:bg-rose-500/15 hover:border-rose-400/40 hover:text-rose-200'
                            : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                        }`}
                      >
                        {isAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>დამატებულია</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>გუნდში დამატება</span>
                          </>
                        )}
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
