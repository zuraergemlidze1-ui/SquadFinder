import { useEffect } from 'react';
import { Check, UserPlus, X } from 'lucide-react';
import type { DemoBot, MatchResult } from '../data/demoBots';
import { BotAvatar } from './BotAvatar';

interface BotProfileModalProps {
  result: MatchResult | null;
  isOnline: boolean;
  isInvited: boolean;
  onClose: () => void;
  onInviteBot: (bot: DemoBot) => void;
}

export function BotProfileModal({
  result,
  isOnline,
  isInvited,
  onClose,
  onInviteBot,
}: BotProfileModalProps) {
  useEffect(() => {
    if (!result) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [result, onClose]);

  if (!result) {
    return null;
  }

  const { bot, score, breakdown } = result;

  const breakdownRows = [
    { label: 'თამაშის შესაბამისობა', value: breakdown.game },
    { label: 'რეგიონის შესაბამისობა', value: breakdown.region },
    { label: 'Rank / დონის შესაბამისობა', value: breakdown.rank },
    { label: 'როლის შესაბამისობა', value: breakdown.role },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060E]/82 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bot-profile-title"
      onClick={onClose}
    >
      <div
        className="animate-bot-enter w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/14 bg-[#0A1124] p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <BotAvatar
              username={bot.username}
              variant={bot.avatarVariant}
              accentFrom={bot.accentFrom}
              accentTo={bot.accentTo}
              size="lg"
            />
            <div className="min-w-0">
              <p className="font-mono text-xs font-semibold text-[#A78BFA]">
                DEMO BOT · სიმულირებული პროფილი
              </p>
              <h2
                id="bot-profile-title"
                className="mt-1 font-display-brand text-2xl font-bold tracking-tight text-white truncate"
              >
                {bot.username}
              </h2>
              <p
                className={`mt-1 inline-flex items-center gap-1.5 text-xs font-medium ${
                  isOnline ? 'text-emerald-300' : 'text-slate-400'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    isOnline ? 'animate-live-dot bg-emerald-400' : 'bg-slate-500'
                  }`}
                  aria-hidden="true"
                />
                {isOnline ? 'ამჟამად Online (სიმულაცია)' : 'ამჟამად Offline (სიმულაცია)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="პროფილის დახურვა"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:border-white/25 hover:text-white shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-slate-300">{bot.bio}</p>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-5 text-sm">
          <div>
            <dt className="text-xs text-slate-500">საყვარელი თამაში</dt>
            <dd className="mt-1 font-semibold text-white">{bot.game}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Rank / დონე</dt>
            <dd className="mt-1 font-semibold text-white">
              {bot.rank}{' '}
              <span className="font-normal text-slate-400">({bot.rankTier})</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">სათამაშო როლი</dt>
            <dd className="mt-1 font-semibold text-[#A78BFA]">{bot.role}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">რეგიონი</dt>
            <dd className="mt-1 font-semibold text-white">{bot.region}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">სასურველი დრო</dt>
            <dd className="mt-1 font-mono font-medium text-slate-200 tabular-nums">
              {bot.preferredTime}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">სათამაშო სტილი</dt>
            <dd className="mt-1 font-medium text-slate-200">{bot.playstyle}</dd>
          </div>
        </dl>

        {/* Match Breakdown */}
        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-sm font-semibold text-white">
              დემო შესაბამისობის ანალიზი
            </h3>
            <span className="font-mono text-lg font-bold text-[#38BDF8] tabular-nums">
              {score}%
            </span>
          </div>

          <div className="mt-3 space-y-3">
            {breakdownRows.map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{row.label}</span>
                  <span className="font-mono text-slate-200 tabular-nums">
                    {row.value}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/8">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#A78BFA] transition-all duration-300"
                    style={{ width: `${row.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="mt-5 text-xs text-slate-500">
          შენიშვნა: ეს არ არის რეალური მომხმარებელი. მოწვევის გაგზავნა მუშაობს მხოლოდ
          დემო რეჟიმში.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white"
          >
            დახურვა
          </button>

          <button
            type="button"
            onClick={() => onInviteBot(bot)}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors ${
              isInvited
                ? 'border border-[#38BDF8]/40 bg-[#2563EB]/20 text-[#38BDF8] hover:bg-[#2563EB]/30'
                : 'bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
            }`}
          >
            {isInvited ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>მოწვევა გაგზავნილია</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>გუნდში მოწვევა</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
