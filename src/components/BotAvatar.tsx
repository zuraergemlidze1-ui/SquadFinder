import type { AvatarVariant } from '../data/demoBots';

interface BotAvatarProps {
  username: string;
  variant: AvatarVariant;
  accentFrom: string;
  accentTo: string;
  size?: 'sm' | 'lg';
}

export function BotAvatar({
  username,
  variant,
  accentFrom,
  accentTo,
  size = 'sm',
}: BotAvatarProps) {
  const gradientId = `grad-${variant}-${username.replace(/\W/g, '')}-${size}`;
  const dimensions = size === 'lg' ? 'h-20 w-20 rounded-2xl' : 'h-12 w-12 rounded-xl';

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-white/15 bg-[#070D1D] ${dimensions}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" className="h-full w-full" fill="none">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={accentFrom} stopOpacity="0.95" />
            <stop offset="100%" stopColor={accentTo} stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" fill="#070D1D" />
        <circle cx="32" cy="18" r="26" fill={accentFrom} fillOpacity="0.18" />
        <circle cx="54" cy="56" r="20" fill={accentTo} fillOpacity="0.14" />

        {variant === 'visor' && (
          <>
            <path d="M14 26L32 14L50 26V42L32 52L14 42V26Z" stroke={`url(#${gradientId})`} strokeWidth="2.5" fill="#0D1630" />
            <path d="M19 31H45L41 37H23L19 31Z" fill={`url(#${gradientId})`} />
            <path d="M27 44H37" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {variant === 'prism' && (
          <>
            <polygon points="32,12 52,32 32,52 12,32" fill="#0D1630" stroke={`url(#${gradientId})`} strokeWidth="2.5" />
            <polygon points="32,20 43,32 32,44 21,32" fill={`url(#${gradientId})`} fillOpacity="0.9" />
            <circle cx="32" cy="32" r="4" fill="#070D1D" />
          </>
        )}

        {variant === 'delta' && (
          <>
            <path d="M32 13L52 47H12L32 13Z" fill="#0D1630" stroke={`url(#${gradientId})`} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M32 25L41 42H23L32 25Z" fill={`url(#${gradientId})`} />
            <circle cx="32" cy="38" r="2.2" fill="#070D1D" />
          </>
        )}

        {variant === 'hex' && (
          <>
            <path d="M32 11L50 21.5V42.5L32 53L14 42.5V21.5L32 11Z" fill="#0D1630" stroke={`url(#${gradientId})`} strokeWidth="2.5" />
            <path d="M32 21L41 26V38L32 43L23 38V26L32 21Z" stroke="#E2E8F0" strokeOpacity="0.55" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="5" fill={`url(#${gradientId})`} />
          </>
        )}

        {variant === 'shield' && (
          <>
            <path d="M32 12L49 18V33C49 42.5 41.5 49.5 32 53C22.5 49.5 15 42.5 15 33V18L32 12Z" fill="#0D1630" stroke={`url(#${gradientId})`} strokeWidth="2.5" />
            <path d="M32 19L41 22.5V32C41 37.5 37 42.2 32 44.5C27 42.2 23 37.5 23 32V22.5L32 19Z" fill={`url(#${gradientId})`} fillOpacity="0.88" />
            <path d="M32 23V40" stroke="#070D1D" strokeWidth="2.5" strokeLinecap="round" />
          </>
        )}

        {variant === 'raven' && (
          <>
            <path d="M13 38L24 19L32 26L40 19L51 38L32 50L13 38Z" fill="#0D1630" stroke={`url(#${gradientId})`} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M23 33L28 36M41 33L36 36" stroke={`url(#${gradientId})`} strokeWidth="3" strokeLinecap="round" />
            <path d="M32 39L28 43H36L32 39Z" fill="#E2E8F0" />
          </>
        )}

        {variant === 'orbit' && (
          <>
            <circle cx="32" cy="32" r="15" stroke={`url(#${gradientId})`} strokeWidth="2.5" fill="#0D1630" />
            <ellipse cx="32" cy="32" rx="22" ry="8" transform="rotate(-24 32 32)" stroke={`url(#${gradientId})`} strokeWidth="2" />
            <circle cx="32" cy="32" r="6" fill={`url(#${gradientId})`} />
          </>
        )}

        {variant === 'bolt' && (
          <>
            <rect x="13" y="13" width="38" height="38" rx="10" fill="#0D1630" stroke={`url(#${gradientId})`} strokeWidth="2.2" />
            <path d="M35 17L21 35H32L29 47L43 29H32L35 17Z" fill={`url(#${gradientId})`} />
          </>
        )}

        {variant === 'crest' && (
          <>
            <path d="M18 16H46L50 32L32 51L14 32L18 16Z" fill="#0D1630" stroke={`url(#${gradientId})`} strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="32" cy="30" r="8" fill={`url(#${gradientId})`} />
            <path d="M24 41H40" stroke="#E2E8F0" strokeOpacity="0.8" strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {variant === 'blade' && (
          <>
            <path d="M20 48L44 16L48 20L24 52L16 52L20 48Z" fill={`url(#${gradientId})`} />
            <path d="M16 18L46 46" stroke={`url(#${gradientId})`} strokeWidth="4" strokeLinecap="round" />
            <circle cx="32" cy="32" r="5" fill="#070D1D" stroke="#E2E8F0" strokeWidth="2" />
          </>
        )}

        {variant === 'pulse' && (
          <>
            <circle cx="32" cy="32" r="19" fill="#0D1630" stroke={`url(#${gradientId})`} strokeWidth="2.4" />
            <path d="M16 32H23L27 22L33 42L37 28L41 32H48" stroke={`url(#${gradientId})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}

        {variant === 'crown' && (
          <>
            <rect x="12" y="12" width="40" height="40" rx="12" fill="#0D1630" stroke={`url(#${gradientId})`} strokeWidth="2.2" />
            <path d="M18 42L21 24L32 32L43 24L46 42H18Z" fill={`url(#${gradientId})`} />
            <circle cx="32" cy="21" r="2.8" fill="#E2E8F0" />
          </>
        )}
      </svg>
    </div>
  );
}
