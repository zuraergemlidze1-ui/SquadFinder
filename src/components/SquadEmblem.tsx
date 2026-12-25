import type { SquadEmblemId } from '../types/squad';

interface SquadEmblemProps {
  emblemId: SquadEmblemId;
  accentFrom: string;
  accentTo: string;
  size?: 'sm' | 'md' | 'lg';
  instanceKey?: string;
}

export function SquadEmblem({
  emblemId,
  accentFrom,
  accentTo,
  size = 'md',
  instanceKey = 'default',
}: SquadEmblemProps) {
  const gradId = `squad-emblem-${emblemId}-${instanceKey.replace(/\W/g, '')}-${size}`;
  const sizeClass =
    size === 'sm'
      ? 'h-10 w-10 rounded-xl'
      : size === 'lg'
        ? 'h-20 w-20 rounded-2xl'
        : 'h-14 w-14 rounded-xl';

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-white/15 bg-[#060C1D] ${sizeClass}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={accentFrom} />
            <stop offset="100%" stopColor={accentTo} />
          </linearGradient>
        </defs>
        <rect width="64" height="64" fill="#060C1D" />
        <circle cx="32" cy="14" r="28" fill={accentFrom} fillOpacity="0.2" />
        <circle cx="52" cy="54" r="22" fill={accentTo} fillOpacity="0.16" />

        {emblemId === 'vanguard' && (
          <>
            <path d="M32 10L51 17V33C51 43.5 42.5 50.5 32 54.5C21.5 50.5 13 43.5 13 33V17L32 10Z" stroke={`url(#${gradId})`} strokeWidth="2.6" fill="#0C152E" />
            <path d="M22 23L32 43L42 23H36.5L32 32.5L27.5 23H22Z" fill={`url(#${gradId})`} />
          </>
        )}

        {emblemId === 'phoenix' && (
          <>
            <path d="M32 12L42 28L53 23L45 41L32 52L19 41L11 23L22 28L32 12Z" fill="#0C152E" stroke={`url(#${gradId})`} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M32 22L38 35L32 43L26 35L32 22Z" fill={`url(#${gradId})`} />
          </>
        )}

        {emblemId === 'wolf' && (
          <>
            <path d="M16 14L27 24H37L48 14L51 35L32 52L13 35L16 14Z" fill="#0C152E" stroke={`url(#${gradId})`} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M21 31L28 34M43 31L36 34" stroke={`url(#${gradId})`} strokeWidth="3" strokeLinecap="round" />
            <path d="M28 41L32 45L36 41" stroke="#E2E8F0" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {emblemId === 'apex' && (
          <>
            <polygon points="32,10 53,48 42,48 32,29 22,48 11,48" fill={`url(#${gradId})`} />
            <polygon points="32,37 38,48 26,48" fill="#E2E8F0" fillOpacity="0.9" />
          </>
        )}

        {emblemId === 'nova' && (
          <>
            <circle cx="32" cy="32" r="20" fill="#0C152E" stroke={`url(#${gradId})`} strokeWidth="2.2" />
            <path d="M32 14L36.5 27.5L50 32L36.5 36.5L32 50L27.5 36.5L14 32L27.5 27.5L32 14Z" fill={`url(#${gradId})`} />
          </>
        )}

        {emblemId === 'titan' && (
          <>
            <path d="M32 10L51 20.5V43.5L32 54L13 43.5V20.5L32 10Z" fill="#0C152E" stroke={`url(#${gradId})`} strokeWidth="2.6" />
            <path d="M21 23H43V29H35V43H29V29H21V23Z" fill={`url(#${gradId})`} />
          </>
        )}

        {emblemId === 'prism' && (
          <>
            <polygon points="32,10 54,32 32,54 10,32" fill="#0C152E" stroke={`url(#${gradId})`} strokeWidth="2.4" />
            <polygon points="32,19 44,32 32,45 20,32" fill={`url(#${gradId})`} />
            <circle cx="32" cy="32" r="4.5" fill="#060C1D" />
          </>
        )}

        {emblemId === 'storm' && (
          <>
            <path d="M32 11L50 20L46 43L32 53L18 43L14 20L32 11Z" fill="#0C152E" stroke={`url(#${gradId})`} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M35 19L23 34H32L29 46L41 31H32L35 19Z" fill={`url(#${gradId})`} />
          </>
        )}
      </svg>
    </div>
  );
}
