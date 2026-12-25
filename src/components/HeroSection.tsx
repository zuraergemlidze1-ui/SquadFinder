import { ArrowRight } from 'lucide-react';
import { HERO_HIGHLIGHTS, MEDIA_ASSETS } from '../data/conceptData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onStartPlaying: () => void;
  onContinueAsGuest: () => void;
}

export function HeroSection({
  onStartPlaying,
  onContinueAsGuest,
}: HeroSectionProps) {
  return (
    <section id="top" className="relative overflow-hidden border-b border-white/8">
      <div className="mx-auto max-w-6xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pb-20 lg:pt-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="mb-4 text-sm font-medium tracking-wide text-[#38BDF8]">
              Gaming და Esports პლატფორმა
            </p>

            <h1
              className="font-bold tracking-tight text-white leading-[1.12] [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              იპოვე შენი გუნდი.{' '}
              <span className="bg-gradient-to-r from-[#38BDF8] via-[#60A5FA] to-[#A78BFA] bg-clip-text text-transparent">
                ითამაშე შენი თამაში.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-[17px]">
              მარტო თამაშისას ხშირად გხვდებიან შემთხვევითი თანაგუნდელები, რომლებთანაც არც
              სათამაშო სტილი ემთხვევა, არც გამოცდილება და არც თავისუფალი დრო.
            </p>

            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-400 sm:text-[15px]">
              SquadFinder ამ პრობლემას აგვარებს — გაკავშირებს ისეთ გეიმერებთან, ვისთანაც
              კომუნიკაცია მარტივია და თითოეული მატჩი ნამდვილ გუნდურ თამაშად იქცევა.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <button
                type="button"
                onClick={onStartPlaying}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] whitespace-nowrap shrink-0"
              >
                <span>თამაშის დაწყება</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onContinueAsGuest}
                className="inline-flex min-h-[46px] items-center justify-center rounded-lg border border-white/15 bg-[#0A1124] px-6 py-3 text-sm font-semibold text-slate-100 transition-colors duration-150 hover:border-[#A78BFA]/70 hover:bg-[#111A35] whitespace-nowrap shrink-0"
              >
                სტუმრად გაგრძელება
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-2xl border border-white/12 bg-[#0A1124] sm:min-h-[360px]">
              <ResilientImage
                src={MEDIA_ASSETS.heroArena}
                alt="პროფესიონალური კიბერსპორტული გუნდი სავარჯიშო დარბაზში მუქ ლურჯ და იასამნისფერ განათებაში"
                fallbackTitle="SquadFinder · კიბერსპორტული გუნდი"
                loading="eager"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050914]/85 via-[#050914]/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-2 px-5 py-4 sm:px-6">
                <p className="text-xs font-medium tracking-wide text-slate-200 sm:text-sm">
                  თანაგუნდელების შერჩევა საერთო კრიტერიუმებით
                </p>
                <p className="font-mono text-xs text-[#38BDF8]">
                  CS2 · Valorant · LoL · Dota 2 · Fortnite
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-6 border-t border-white/10 pt-8 sm:mt-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {HERO_HIGHLIGHTS.map((item) => (
            <div key={item.title} className="flex flex-col gap-1.5">
              <span className="text-base font-semibold text-white">{item.title}</span>
              <span className="text-xs leading-snug text-slate-400 sm:text-sm">
                {item.detail}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
