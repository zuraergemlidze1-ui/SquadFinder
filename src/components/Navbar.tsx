import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/conceptData';

interface NavbarProps {
  currentPage: 'home' | 'my-squad' | 'game';
  onNavigate: (href: string) => void;
  onOpenSignIn: () => void;
}

export function Navbar({ currentPage, onNavigate, onOpenSignIn }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    onNavigate(href);
  };

  const handleSignInClick = () => {
    setMobileOpen(false);
    onOpenSignIn();
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#050914]/92 backdrop-blur-md border-b border-white/10'
          : 'bg-[#050914]/70 backdrop-blur-sm border-b border-white/5'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          onClick={(event) => {
            event.preventDefault();
            handleLinkClick('#top');
          }}
          className="font-display-brand text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          SquadFinder
        </a>

        <nav aria-label="ძირითადი ნავიგაცია" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = item.href === '#my-squad' && currentPage === 'my-squad';
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(event) => {
                  event.preventDefault();
                  handleLinkClick(item.href);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`text-sm font-medium underline-offset-8 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#38BDF8] underline decoration-[#38BDF8]'
                    : 'text-slate-300 hover:text-white hover:underline decoration-[#38BDF8]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleSignInClick}
            className="hidden md:inline-flex items-center justify-center rounded-lg border border-white/15 bg-[#0A1124] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:border-[#38BDF8]/60 hover:bg-[#0E1730] whitespace-nowrap shrink-0"
          >
            შესვლა
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'მენიუს დახურვა' : 'მენიუს გახსნა'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/12 text-slate-200 transition-colors hover:border-white/25 hover:text-white md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="მობილური ნავიგაცია"
          className="border-t border-white/10 bg-[#070C1B] px-4 pb-5 pt-3 md:hidden"
        >
          <div className="flex flex-col">
            {NAV_ITEMS.map((item) => {
              const isActive = item.href === '#my-squad' && currentPage === 'my-squad';
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(event) => {
                    event.preventDefault();
                    handleLinkClick(item.href);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] items-center border-b border-white/5 text-base font-medium transition-colors ${
                    isActive ? 'text-[#38BDF8]' : 'text-slate-200 hover:text-[#38BDF8]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={handleSignInClick}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-lg border border-white/15 bg-[#0E1730] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#38BDF8]/60"
            >
              შესვლა
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
