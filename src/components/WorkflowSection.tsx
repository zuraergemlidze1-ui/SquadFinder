import { MEDIA_ASSETS, WORKFLOW_STEPS } from '../data/conceptData';
import { ResilientImage } from './ResilientImage';

export function WorkflowSection() {
  return (
    <section id="how-it-works" className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-medium text-[#A78BFA]">როგორ მუშაობს</p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-3xl lg:text-[34px]">
              სამი ნაბიჯი შენს გუნდამდე
            </h2>

            <ol className="mt-8 divide-y divide-white/10 border-y border-white/10">
              {WORKFLOW_STEPS.map((step) => (
                <li key={step.index} className="py-6 first:pt-6 last:pb-6">
                  <div className="flex items-baseline gap-4">
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#38BDF8] shrink-0">
                      {step.index}
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{step.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] overflow-hidden rounded-2xl border border-white/12 bg-[#0A1124] sm:min-h-[380px]">
              <ResilientImage
                src={MEDIA_ASSETS.arenaStage}
                alt="კიბერსპორტული არენის სცენა ლურჯი და იასამნისფერი პროჟექტორებით"
                fallbackTitle="SquadFinder · კიბერსპორტული არენა"
                className="h-full w-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050914]/85 via-[#050914]/15 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                <p className="text-base font-semibold text-white sm:text-lg">
                  როცა თანაგუნდელები ერთ მიზანს იზიარებენ, ყოველი მატჩი იცვლება.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
