import { ArrowRight } from 'lucide-react';
import { GAME_DISCIPLINES, type GameDiscipline } from '../data/conceptData';

interface ConceptPreviewProps {
  activeGameId: GameDiscipline['id'];
  onSelectGame: (id: GameDiscipline['id']) => void;
  onRequestGameAccess: (gameName: string) => void;
}

export function ConceptPreview({
  activeGameId,
  onSelectGame,
  onRequestGameAccess,
}: ConceptPreviewProps) {
  const activeGame =
    GAME_DISCIPLINES.find((game) => game.id === activeGameId) ?? GAME_DISCIPLINES[0];

  return (
    <section id="games" className="border-y border-white/8 bg-[#070D1D] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#38BDF8]">ინტერფეისის კონცეფცია</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-3xl lg:text-[34px]">
              როგორ გამოჩნდება გუნდების შერჩევა
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              აირჩიე დისციპლინა და ნახე მაგალითი, თუ როგორ დაუკავშირდებიან ერთმანეთს მოთამაშეები
              საწყის ვერსიაში.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="თამაშების არჩევა"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-white/10 bg-[#050914] p-1"
          >
            {GAME_DISCIPLINES.map((game) => {
              const isSelected = game.id === activeGame.id;
              return (
                <button
                  key={game.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectGame(game.id)}
                  className={`min-h-[40px] rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-[#2563EB] text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  {game.shortName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A1124] p-6 sm:p-8 lg:col-span-4">
            <div>
              <p className="text-xs font-medium text-slate-400">
                {activeGame.genre} · {activeGame.teamSize}
              </p>
              <h3 className="mt-2 font-display-brand text-2xl font-bold tracking-tight text-white">
                {activeGame.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {activeGame.summary}
              </p>

              <div className="mt-6 border-t border-white/8 pt-5">
                <p className="text-xs font-medium text-slate-400">ძირითადი როლები</p>
                <p className="mt-2 font-mono text-sm leading-relaxed text-slate-200">
                  {activeGame.roles.join(' · ')}
                </p>
              </div>
            </div>

            <div className="mt-8 border-t border-white/8 pt-5">
              <p className="text-xs leading-relaxed text-slate-500">
                ქვემოთ ნაჩვენები ჩანაწერები საჩვენებელი კონცეფციის ნაწილია.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-8">
            {activeGame.sampleSquads.map((squad) => (
              <article
                key={squad.id}
                className="flex flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#0A1124] p-6 transition-colors duration-150 hover:border-white/20 sm:p-8"
              >
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    <span>{squad.experience}</span>
                    <span className="mx-2 text-slate-600" aria-hidden="true">
                      ·
                    </span>
                    <span>{squad.language}</span>
                  </p>
                  <h4 className="mt-2 text-lg font-semibold text-white sm:text-xl">
                    {squad.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{squad.note}</p>
                </div>

                <div className="grid grid-cols-1 gap-4 border-t border-white/8 pt-5 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-500">სათამაშო სტილი</p>
                    <p className="mt-1 text-sm font-medium text-slate-200">{squad.playstyle}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">თავისუფალი დრო</p>
                    <p className="mt-1 text-sm font-medium text-slate-200">
                      {squad.schedule}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">საჭირო პოზიცია</p>
                    <p className="mt-1 text-sm font-medium text-[#A78BFA]">{squad.neededRoles}</p>
                  </div>
                </div>

                <div className="flex justify-start sm:justify-end">
                  <button
                    type="button"
                    onClick={() => onRequestGameAccess(activeGame.name)}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-[#38BDF8] transition-colors hover:text-white whitespace-nowrap shrink-0"
                  >
                    <span>ამ თამაშისთვის ჩაწერა</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
