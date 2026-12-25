import { MEDIA_ASSETS } from '../data/conceptData';
import { ResilientImage } from './ResilientImage';

const SCHEDULE_SLOTS = [
  { day: 'სამუშაო დღეები', window: 'საღამოს სესია', label: 'მატჩები სამსახურის ან სწავლის შემდეგ' },
  { day: 'პარასკევი', window: 'გვიანი საღამო', label: 'უფრო ხანგრძლივი გუნდური თამაშები' },
  { day: 'შაბათ-კვირა', window: 'დღე და საღამო', label: 'პრაქტიკა და ტურნირების დრო' },
];

export function CriteriaBento() {
  return (
    <section id="criteria" className="py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#A78BFA]">შერჩევის სისტემა</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white [text-wrap:balance] sm:text-3xl lg:text-[34px]">
            ოთხი პარამეტრი, რომელიც ქმნის სწორ გუნდს
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-300">
            შემთხვევითი თანაგუნდელების ნაცვლად, პლატფორმა ეყრდნობა იმ ფაქტორებს, რომლებიც
            რეალურად განსაზღვრავს მატჩის ხარისხს.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-6">
          <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0A1124] lg:col-span-2">
            <div className="p-6 sm:p-8">
              <p className="font-mono text-xs tabular-nums text-[#38BDF8]">01.</p>
              <h3 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                საყვარელი თამაშები და როლები
              </h3>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                აირჩიე თამაშები, რომლებსაც რეგულარულად თამაშობ, და მიუთითე შენი ძირითადი
                პოზიციები — ლიდერისა და კოორდინატორის როლიდან Support ან Jungle პოზიციებამდე.
              </p>
              <p className="mt-4 text-xs font-medium text-slate-400 sm:text-sm">
                Counter-Strike 2 · Valorant · League of Legends · Dota 2 · Apex Legends
              </p>
            </div>
            <div className="relative h-56 w-full overflow-hidden border-t border-white/8 sm:h-64">
              <ResilientImage
                src={MEDIA_ASSETS.tacticalGear}
                alt="კიბერსპორტული მექანიკური კლავიატურა, მაუსი და ყურსასმენი მუქ ლურჯ ფონზე"
                fallbackTitle="თამაშები და სათამაშო აღჭურვილობა"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1124]/70 via-transparent to-transparent"
              />
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A1124] p-6 sm:p-8">
            <div>
              <p className="font-mono text-xs tabular-nums text-[#A78BFA]">02.</p>
              <h3 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                სათამაშო გამოცდილება
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                შეხვდი შენი დონის მოთამაშეებს — დამწყებიდან გამოცდილ ტურნირების მონაწილეებამდე.
              </p>
            </div>

            <div className="mt-8 space-y-3 border-t border-white/8 pt-5">
              <div className="flex items-baseline justify-between gap-4 border-b border-white/6 pb-3">
                <span className="text-sm font-medium text-slate-200">დამწყები</span>
                <span className="text-xs text-slate-400">საფუძვლების ათვისება</span>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-white/6 pb-3">
                <span className="text-sm font-medium text-slate-200">საშუალო</span>
                <span className="text-xs text-slate-400">სტაბილური რეიტინგი</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm font-medium text-slate-200">კონკურენტული</span>
                <span className="text-xs text-slate-400">ტურნირების გამოცდილება</span>
              </div>
            </div>
          </article>

          <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#0A1124]">
            <div className="relative h-52 w-full overflow-hidden border-b border-white/8">
              <ResilientImage
                src={MEDIA_ASSETS.teamComms}
                alt="ორი თანაგუნდელი განიხილავს მატჩის სტრატეგიას კიბერსპორტულ ბუთქემფში"
                fallbackTitle="სათამაშო სტილი და კომუნიკაცია"
                className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A1124]/80 via-transparent to-transparent"
              />
            </div>
            <div className="p-6 sm:p-8">
              <p className="font-mono text-xs tabular-nums text-[#38BDF8]">03.</p>
              <h3 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                სათამაშო სტილი
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                მშვიდი გასართობი საღამო, აგრესიული ტემპი თუ დისციპლინირებული ტაქტიკა — შეარჩიე
                ისეთი ატმოსფერო, როგორიც შენ გიხდება.
              </p>
            </div>
          </article>

          <article className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0A1124] p-6 sm:p-8 lg:col-span-2">
            <div>
              <p className="font-mono text-xs tabular-nums text-[#A78BFA]">04.</p>
              <h3 className="mt-2 text-xl font-semibold text-white sm:text-2xl">
                თავისუფალი დრო და გრაფიკი
              </h3>
              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                აღარ მოგიწევს საათობით ლოდინი სანამ გუნდი შეიკრიბება. მიუთითე შენი აქტიური
                საათები და იპოვე თანაგუნდელები, რომლებსაც იგივე განრიგი აქვთ.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/8 pt-6 sm:grid-cols-3">
              {SCHEDULE_SLOTS.map((slot) => (
                <div key={slot.day} className="flex flex-col gap-1 border-b border-white/6 pb-4 sm:border-b-0 sm:pb-0">
                  <span className="text-xs font-medium text-[#38BDF8]">{slot.day}</span>
                  <span className="text-base font-semibold text-white">
                    {slot.window}
                  </span>
                  <span className="text-xs text-slate-400">{slot.label}</span>
                </div>
              ))}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
