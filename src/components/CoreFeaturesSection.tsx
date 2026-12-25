import { ArrowRight, Search, UserRound, Users } from 'lucide-react';
import { CORE_FEATURES, type CoreFeature } from '../data/conceptData';

interface CoreFeaturesSectionProps {
  onOpenSignIn: () => void;
  onOpenMySquad: () => void;
}

const FEATURE_ICONS = {
  profile: UserRound,
  search: Search,
  team: Users,
} as const;

export function CoreFeaturesSection({
  onOpenSignIn,
  onOpenMySquad,
}: CoreFeaturesSectionProps) {
  const handleAction = (type: CoreFeature['actionType']) => {
    if (type === 'signin') {
      onOpenSignIn();
      return;
    }

    if (type === 'waitlist') {
      onOpenMySquad();
      return;
    }

    const element = document.getElementById('matchmaking');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="features"
      className="border-b border-white/8 bg-[#070D1D] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#38BDF8]">პლატფორმის მთავარი ფუნქციები</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-3xl lg:text-[34px]">
            ყველაფერი, რაც გჭირდება სწორი გუნდის საპოვნელად
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300">
            SquadFinder აერთიანებს სამ მთავარ შესაძლებლობას, რომ შემთხვევითი თამაშები
            შეთანხმებულ გუნდურ გამოცდილებად იქცეს.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
          {CORE_FEATURES.map((feature) => {
            const Icon = FEATURE_ICONS[feature.id];
            const isMiddle = feature.id === 'search';

            return (
              <article
                key={feature.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A1124] p-6 transition-colors duration-150 hover:border-white/20 sm:p-8"
              >
                <div>
                  <div className="flex items-center justify-between gap-4">
                    <span
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${
                        isMiddle
                          ? 'border-[#A78BFA]/30 bg-[#7C3AED]/12 text-[#A78BFA]'
                          : 'border-[#38BDF8]/30 bg-[#2563EB]/12 text-[#38BDF8]'
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      {feature.index}
                    </span>
                  </div>

                  <h3 className="mt-6 text-xl font-semibold text-white">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-[15px]">
                    {feature.description}
                  </p>

                  <ul className="mt-6 space-y-2.5 border-t border-white/8 pt-5 text-sm text-slate-300">
                    {feature.points.map((point) => (
                      <li key={point} className="leading-snug">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-1">
                  <button
                    type="button"
                    onClick={() => handleAction(feature.actionType)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#38BDF8] transition-colors hover:text-white whitespace-nowrap shrink-0"
                  >
                    <span>{feature.actionLabel}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
