import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { GAME_DISCIPLINES, PLAYSTYLE_OPTIONS } from '../data/conceptData';

interface WaitlistSectionProps {
  selectedGameName: string;
  onGameNameChange: (name: string) => void;
}

interface WaitlistEntry {
  email: string;
  game: string;
  playstyle: string;
}

const STORAGE_KEY = 'squadfinder_waitlist_entry';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function WaitlistSection({
  selectedGameName,
  onGameNameChange,
}: WaitlistSectionProps) {
  const [email, setEmail] = useState('');
  const [playstyle, setPlaystyle] = useState(PLAYSTYLE_OPTIONS[0]);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<WaitlistEntry | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WaitlistEntry;
        if (parsed && typeof parsed.email === 'string') {
          setSubmitted(parsed);
        }
      }
    } catch {
      // Ignore storage read errors in restricted contexts
    }
  }, []);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      setError('გთხოვ მიუთითო ელფოსტის მისამართი.');
      return;
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('გთხოვ შეიყვანო სწორი ელფოსტის ფორმატი.');
      return;
    }

    const entry: WaitlistEntry = {
      email: trimmedEmail,
      game: selectedGameName,
      playstyle,
    };

    setError(null);
    setSubmitted(entry);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
    } catch {
      // Ignore storage write errors in restricted contexts
    }
  };

  const handleReset = () => {
    setSubmitted(null);
    setEmail('');
    setError(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section
      id="waitlist"
      className="border-t border-white/8 bg-gradient-to-b from-[#070D1D] to-[#050914] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 rounded-2xl border border-white/10 bg-[#0A1124] p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[#38BDF8]">ადრეული წვდომა</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-3xl">
              დაიწყე თამაში SquadFinder-ის პირველ ტალღაში
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
              პლატფორმა ახლა პირველ სატესტო გაშვებამდე მზადდება. დაგვიტოვე ელფოსტა, რომ
              გაშვებისთანავე მიიღო მოწვევა, შექმნა პროფილი და მოძებნო შენი გუნდი.
            </p>
            <p className="mt-5 text-xs text-slate-400">
              მხოლოდ გაშვების შეტყობინება · ზედმეტი წერილების გარეშე
            </p>
          </div>

          <div className="lg:col-span-6">
            {submitted ? (
              <div className="flex h-full flex-col justify-center rounded-xl border border-[#38BDF8]/25 bg-[#0E1730] p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-6 w-6 text-[#38BDF8] shrink-0" aria-hidden="true" />
                  <h3 className="text-lg font-semibold text-white">განაცხადი მიღებულია</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  მადლობა, რომ დაინტერესდი SquadFinder-ით. შეტყობინებას გაშვებისთანავე
                  გამოგიგზავნით მისამართზე{' '}
                  <span className="font-mono text-white">{submitted.email}</span>.
                </p>
                <p className="mt-4 border-t border-white/10 pt-4 text-xs text-slate-400">
                  თამაში: {submitted.game} · სტილი: {submitted.playstyle}
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-6 self-start text-sm font-medium text-[#A78BFA] underline-offset-4 hover:underline"
                >
                  მონაცემების შეცვლა
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                <div>
                  <label
                    htmlFor="waitlist-email"
                    className="mb-1.5 block text-sm font-medium text-slate-200"
                  >
                    ელფოსტა
                  </label>
                  <input
                    id="waitlist-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="name@example.com"
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'waitlist-email-error' : undefined}
                    className={`min-h-[44px] w-full rounded-lg border bg-[#050914] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors focus:border-[#38BDF8] focus:outline-none ${
                      error ? 'border-rose-400/80' : 'border-white/12 hover:border-white/25'
                    }`}
                  />
                  {error && (
                    <p id="waitlist-email-error" className="mt-1.5 text-xs text-rose-300">
                      {error}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="waitlist-game"
                    className="mb-1.5 block text-sm font-medium text-slate-200"
                  >
                    მთავარი თამაში
                  </label>
                  <select
                    id="waitlist-game"
                    value={selectedGameName}
                    onChange={(event) => onGameNameChange(event.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#050914] px-4 py-2.5 text-sm text-white transition-colors hover:border-white/25 focus:border-[#38BDF8] focus:outline-none"
                  >
                    {GAME_DISCIPLINES.map((game) => (
                      <option key={game.id} value={game.name} className="bg-[#0A1124]">
                        {game.name}
                      </option>
                    ))}
                    <option value="სხვა თამაში" className="bg-[#0A1124]">
                      სხვა თამაში
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="waitlist-playstyle"
                    className="mb-1.5 block text-sm font-medium text-slate-200"
                  >
                    სათამაშო სტილი
                  </label>
                  <select
                    id="waitlist-playstyle"
                    value={playstyle}
                    onChange={(event) => setPlaystyle(event.target.value)}
                    className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#050914] px-4 py-2.5 text-sm text-white transition-colors hover:border-white/25 focus:border-[#38BDF8] focus:outline-none"
                  >
                    {PLAYSTYLE_OPTIONS.map((option) => (
                      <option key={option} value={option} className="bg-[#0A1124]">
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="mt-1 inline-flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8]"
                >
                  ჩაეწერე მოლოდინის სიაში
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
