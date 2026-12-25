import { NAV_ITEMS } from '../data/conceptData';

interface FooterProps {
  onNavigate: (href: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#040711] py-12 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <a
              href="#top"
              onClick={(event) => {
                event.preventDefault();
                onNavigate('#top');
              }}
              className="font-display-brand text-xl font-bold tracking-tight text-white"
            >
              SquadFinder
            </a>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
              იპოვე შენი გუნდი. ითამაშე შენი თამაში.
            </p>
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:gap-14">
            <nav aria-label="ქვედა მენიუ" className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-slate-300">ნავიგაცია</span>
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(event) => {
                    event.preventDefault();
                    onNavigate(item.href);
                  }}
                  className="text-sm text-slate-400 transition-colors hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="flex flex-col gap-2.5">
              <span className="text-xs font-semibold text-slate-300">კონტაქტი</span>
              <a
                href="mailto:hello@squadfinder.ge"
                className="text-sm text-slate-400 transition-colors hover:text-[#38BDF8]"
              >
                hello@squadfinder.ge
              </a>
              <span className="text-sm text-slate-500">თბილისი, საქართველო</span>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/8 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 SquadFinder. ყველა უფლება დაცულია.</p>
          <p>მთავარი გვერდის კონცეფცია — საწყისი სტრუქტურა</p>
        </div>
      </div>
    </footer>
  );
}
