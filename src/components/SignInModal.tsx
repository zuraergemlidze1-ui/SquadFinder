import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, X } from 'lucide-react';

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinueAsGuest: () => void;
  onGoToWaitlist: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignInModal({
  isOpen,
  onClose,
  onContinueAsGuest,
  onGoToWaitlist,
}: SignInModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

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
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  const handleClose = () => {
    setError(null);
    setSubmittedNotice(false);
    onClose();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setError('გთხოვ შეიყვანო სწორი ელფოსტის მისამართი.');
      return;
    }

    if (password.trim().length < 6) {
      setError('პაროლი უნდა შეიცავდეს მინიმუმ 6 სიმბოლოს.');
      return;
    }

    setError(null);
    setSubmittedNotice(true);
  };

  const handleWaitlistRedirect = () => {
    handleClose();
    onGoToWaitlist();
  };

  const handleGuestRedirect = () => {
    handleClose();
    onContinueAsGuest();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#03060E]/80 px-4 py-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signin-modal-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-white/12 bg-[#0A1124] p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#38BDF8]">SquadFinder</p>
            <h2
              id="signin-modal-title"
              className="mt-1 text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              შესვლა ანგარიშში
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="ფანჯრის დახურვა"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:border-white/25 hover:text-white shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {submittedNotice ? (
          <div className="mt-6">
            <div className="rounded-xl border border-[#38BDF8]/25 bg-[#0E1730] p-5">
              <h3 className="text-base font-semibold text-white">
                ავტორიზაცია მალე გაიხსნება
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                ეს არის SquadFinder-ის მთავარი გვერდის კონცეფცია — ანგარიშებისა და
                პროფილების სისტემა მომდევნო ეტაპზე ჩაერთვება. ამ ეტაპზე შეგიძლია ჩაეწერო
                ადრეული წვდომის სიაში ან გააგრძელო გვერდის დათვალიერება სტუმრად.
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleWaitlistRedirect}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                <span>ადრეულ წვდომაზე ჩაწერა</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleGuestRedirect}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 transition-colors hover:border-white/30 hover:text-white"
              >
                სტუმრად გაგრძელება
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-slate-300">
              გაიარე ავტორიზაცია, რომ მოგვიანებით მართო შენი პროფილი, თანაგუნდელები და გუნდი.
            </p>

            <div>
              <label
                htmlFor="signin-email"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                ელფოსტა
              </label>
              <input
                id="signin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="name@example.com"
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#050914] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-white/25 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="signin-password"
                className="mb-1.5 block text-sm font-medium text-slate-200"
              >
                პაროლი
              </label>
              <input
                id="signin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="შეიყვანე პაროლი"
                className="min-h-[44px] w-full rounded-lg border border-white/12 bg-[#050914] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 transition-colors hover:border-white/25 focus:border-[#38BDF8] focus:outline-none"
              />
            </div>

            {error && <p className="text-xs text-rose-300">{error}</p>}

            <button
              type="submit"
              className="mt-1 inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
            >
              შესვლა
            </button>

            <div className="border-t border-white/10 pt-4 text-center">
              <button
                type="button"
                onClick={handleGuestRedirect}
                className="text-sm font-medium text-slate-300 underline-offset-4 transition-colors hover:text-[#38BDF8] hover:underline"
              >
                სტუმრად გაგრძელება
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
