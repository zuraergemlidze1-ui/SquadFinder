export type BotGame =
  | 'CS2'
  | 'Valorant'
  | 'League of Legends'
  | 'Dota 2'
  | 'Fortnite';

export type BotRankTier = 'დამწყები' | 'საშუალო' | 'მაღალი' | 'ელიტური';

export type BotRegion = 'EU Central' | 'EU West' | 'EU East' | 'საქართველო / CIS';

export type AvatarVariant =
  | 'visor'
  | 'hex'
  | 'shield'
  | 'crown'
  | 'delta'
  | 'prism'
  | 'blade'
  | 'orbit'
  | 'crest'
  | 'bolt'
  | 'raven'
  | 'pulse';

export interface DemoBot {
  id: string;
  username: string;
  avatarVariant: AvatarVariant;
  accentFrom: string;
  accentTo: string;
  game: BotGame;
  rank: string;
  rankTier: BotRankTier;
  role: string;
  region: BotRegion;
  preferredTime: string;
  playstyle: string;
  language: string;
  bio: string;
  initialOnline: boolean;
}

export interface MatchFilters {
  game: BotGame | 'ყველა';
  region: BotRegion | 'ყველა';
  rank: string;
  role: string;
  onlyOnline: boolean;
}

export interface MatchResult {
  bot: DemoBot;
  score: number;
  breakdown: {
    game: number;
    region: number;
    rank: number;
    role: number;
  };
  matchedCriteria: string[];
}

export const BOT_GAMES: BotGame[] = [
  'CS2',
  'Valorant',
  'League of Legends',
  'Dota 2',
  'Fortnite',
];

export const BOT_REGIONS: BotRegion[] = [
  'EU Central',
  'EU West',
  'EU East',
  'საქართველო / CIS',
];

export const BOT_RANK_TIERS: BotRankTier[] = [
  'დამწყები',
  'საშუალო',
  'მაღალი',
  'ელიტური',
];

export const GAME_ROLES_MAP: Record<BotGame, string[]> = {
  CS2: ['IGL', 'Entry', 'AWP', 'Support', 'Lurker'],
  Valorant: ['Duelist', 'Controller', 'Initiator', 'Sentinel'],
  'League of Legends': ['Top', 'Jungle', 'Mid', 'ADC', 'Support'],
  'Dota 2': ['Carry', 'Mid', 'Offlane', 'Support', 'Hard Support'],
  Fortnite: ['IGL', 'Fragger', 'Support', 'Builder'],
};

export const ALL_ROLES = Array.from(
  new Set(Object.values(GAME_ROLES_MAP).flat())
);

export const DEMO_BOTS: DemoBot[] = [
  {
    id: 'bot-01',
    username: 'KobaVortex',
    avatarVariant: 'visor',
    accentFrom: '#2563EB',
    accentTo: '#38BDF8',
    game: 'CS2',
    rank: 'FACEIT Lvl 8',
    rankTier: 'მაღალი',
    role: 'IGL',
    region: 'საქართველო / CIS',
    preferredTime: '20:30 – 23:30',
    playstyle: 'ტაქტიკური და მშვიდი',
    language: 'ქართული / EN',
    bio: 'სიმულირებული დემო-ბოტი. კოორდინირებული რაუნდები, ეკონომიკის კონტროლი და სტაბილური საღამოს თამაშები.',
    initialOnline: true,
  },
  {
    id: 'bot-02',
    username: 'NinoPulse',
    avatarVariant: 'prism',
    accentFrom: '#7C3AED',
    accentTo: '#A78BFA',
    game: 'Valorant',
    rank: 'Ascendant II',
    rankTier: 'მაღალი',
    role: 'Controller',
    region: 'EU Central',
    preferredTime: '19:30 – 22:30',
    playstyle: 'დისციპლინირებული და გუნდური',
    language: 'ქართული / EN',
    bio: 'სიმულირებული დემო-ბოტი. სმოკების ზუსტი დროული გამოყენება და გუნდისთვის კომფორტული კომუნიკაცია.',
    initialOnline: true,
  },
  {
    id: 'bot-03',
    username: 'DatoKestrel',
    avatarVariant: 'delta',
    accentFrom: '#0284C7',
    accentTo: '#6366F1',
    game: 'CS2',
    rank: 'FACEIT Lvl 6',
    rankTier: 'საშუალო',
    role: 'AWP',
    region: 'EU East',
    preferredTime: '21:00 – 00:00',
    playstyle: 'პოზიციური და დაკვირვებული',
    language: 'ქართული',
    bio: 'სიმულირებული დემო-ბოტი. კუთხეების კონტროლი, მშვიდი გადაწყვეტილებები და დუო სინერგია.',
    initialOnline: true,
  },
  {
    id: 'bot-04',
    username: 'SabaCipher',
    avatarVariant: 'hex',
    accentFrom: '#4F46E5',
    accentTo: '#38BDF8',
    game: 'League of Legends',
    rank: 'Diamond IV',
    rankTier: 'ელიტური',
    role: 'Jungle',
    region: 'EU West',
    preferredTime: '20:00 – 23:00',
    playstyle: 'მაკრო და ობიექტებზე ორიენტირებული',
    language: 'ქართული / EN',
    bio: 'სიმულირებული დემო-ბოტი. რუკის ტემპის მართვა და გუნდური Flex თამაშები საღამოს საათებში.',
    initialOnline: true,
  },
  {
    id: 'bot-05',
    username: 'TikaAegis',
    avatarVariant: 'shield',
    accentFrom: '#6D28D9',
    accentTo: '#38BDF8',
    game: 'Valorant',
    rank: 'Platinum III',
    rankTier: 'საშუალო',
    role: 'Sentinel',
    region: 'EU Central',
    preferredTime: '18:30 – 21:30',
    playstyle: 'თავდაცვითი და მეგობრული',
    language: 'ქართული',
    bio: 'სიმულირებული დემო-ბოტი. საიტის საიმედო დაცვა და დაბალანსებული რეიტინგული მატჩები.',
    initialOnline: false,
  },
  {
    id: 'bot-06',
    username: 'LukaNocturne',
    avatarVariant: 'raven',
    accentFrom: '#1D4ED8',
    accentTo: '#A78BFA',
    game: 'Dota 2',
    rank: 'Divine I',
    rankTier: 'ელიტური',
    role: 'Mid',
    region: 'EU East',
    preferredTime: '22:00 – 01:00',
    playstyle: 'აგრესიული ტემპი და ანალიზი',
    language: 'ქართული / EN',
    bio: 'სიმულირებული დემო-ბოტი. ადრეული როტაციები, გუნდური ბრძოლების ინიციაცია და ღამის სესიები.',
    initialOnline: true,
  },
  {
    id: 'bot-07',
    username: 'MariZenith',
    avatarVariant: 'orbit',
    accentFrom: '#9333EA',
    accentTo: '#60A5FA',
    game: 'Fortnite',
    rank: 'Champion',
    rankTier: 'მაღალი',
    role: 'IGL',
    region: 'EU Central',
    preferredTime: '17:30 – 20:30',
    playstyle: 'გეგმიანი და კომუნიკაბელური',
    language: 'ქართული / EN',
    bio: 'სიმულირებული დემო-ბოტი. ზონის როტაციები და დუო/სქუად თანამშრომლობა Arena რეჟიმში.',
    initialOnline: true,
  },
  {
    id: 'bot-08',
    username: 'GioStriker',
    avatarVariant: 'bolt',
    accentFrom: '#2563EB',
    accentTo: '#818CF8',
    game: 'CS2',
    rank: 'Gold Nova III',
    rankTier: 'დამწყები',
    role: 'Entry',
    region: 'საქართველო / CIS',
    preferredTime: '19:00 – 22:00',
    playstyle: 'სწრაფი და ენერგიული',
    language: 'ქართული',
    bio: 'სიმულირებული დემო-ბოტი. გუნდთან ერთად თამაში, გამოცდილების დაგროვება და პოზიტიური განწყობა.',
    initialOnline: false,
  },
  {
    id: 'bot-09',
    username: 'EleneSpark',
    avatarVariant: 'crest',
    accentFrom: '#7C3AED',
    accentTo: '#22D3EE',
    game: 'League of Legends',
    rank: 'Emerald II',
    rankTier: 'მაღალი',
    role: 'Support',
    region: 'EU West',
    preferredTime: '21:00 – 23:30',
    playstyle: 'გუნდური და კოორდინირებული',
    language: 'ქართული / EN',
    bio: 'სიმულირებული დემო-ბოტი. ხედვის კონტროლი, ADC-ის დაცვა და გუნდური შეტევების დაწყება.',
    initialOnline: false,
  },
  {
    id: 'bot-10',
    username: 'BekaPhantom',
    avatarVariant: 'blade',
    accentFrom: '#3B82F6',
    accentTo: '#7C3AED',
    game: 'Valorant',
    rank: 'Immortal I',
    rankTier: 'ელიტური',
    role: 'Duelist',
    region: 'EU Central',
    preferredTime: '21:30 – 01:00',
    playstyle: 'კონკურენტული და ზუსტი',
    language: 'ქართული / EN',
    bio: 'სიმულირებული დემო-ბოტი. სივრცის გახსნა, სწრაფი გაცვლები და სერიოზული გუნდური სესიები.',
    initialOnline: true,
  },
  {
    id: 'bot-11',
    username: 'SandroRift',
    avatarVariant: 'pulse',
    accentFrom: '#0EA5E9',
    accentTo: '#8B5CF6',
    game: 'Dota 2',
    rank: 'Legend IV',
    rankTier: 'საშუალო',
    role: 'Hard Support',
    region: 'EU East',
    preferredTime: '20:00 – 23:00',
    playstyle: 'მშვიდი და მხარდამჭერი',
    language: 'ქართული',
    bio: 'სიმულირებული დემო-ბოტი. გუნდის რესურსების დაცვა, ვარდინგი და დისციპლინირებული თამაში.',
    initialOnline: false,
  },
  {
    id: 'bot-12',
    username: 'AnaSkyline',
    avatarVariant: 'crown',
    accentFrom: '#6366F1',
    accentTo: '#C084FC',
    game: 'Fortnite',
    rank: 'Silver III',
    rankTier: 'დამწყები',
    role: 'Support',
    region: 'EU West',
    preferredTime: 'შაბ–კვ · 15:00 – 20:00',
    playstyle: 'მეგობრული და გასართობი',
    language: 'ქართული / EN',
    bio: 'სიმულირებული დემო-ბოტი. შაბათ-კვირის მშვიდი სქუად თამაშები და ახალი ტაქტიკების შესწავლა.',
    initialOnline: false,
  },
];

export function getExactRanksForGame(game: BotGame | 'ყველა'): string[] {
  const source =
    game === 'ყველა' ? DEMO_BOTS : DEMO_BOTS.filter((bot) => bot.game === game);
  return Array.from(new Set(source.map((bot) => bot.rank)));
}

export function getRolesForGame(game: BotGame | 'ყველა'): string[] {
  if (game === 'ყველა') {
    return ALL_ROLES;
  }
  return GAME_ROLES_MAP[game];
}

export function matchesAllFilters(
  bot: DemoBot,
  filters: MatchFilters,
  isOnline: boolean
): boolean {
  if (filters.game !== 'ყველა' && bot.game !== filters.game) {
    return false;
  }
  if (filters.region !== 'ყველა' && bot.region !== filters.region) {
    return false;
  }
  if (
    filters.rank !== 'ყველა' &&
    bot.rankTier !== filters.rank &&
    bot.rank !== filters.rank
  ) {
    return false;
  }
  if (filters.role !== 'ყველა' && bot.role !== filters.role) {
    return false;
  }
  if (filters.onlyOnline && !isOnline) {
    return false;
  }
  return true;
}

export function calculateBotMatch(bot: DemoBot, filters: MatchFilters): MatchResult {
  const matchedCriteria: string[] = [];

  // Game weight: 40
  let gameScore = 0;
  if (filters.game === 'ყველა') {
    gameScore = 28;
  } else if (bot.game === filters.game) {
    gameScore = 40;
    matchedCriteria.push('თამაში');
  } else {
    gameScore = 8;
  }

  // Region weight: 25
  let regionScore = 0;
  if (filters.region === 'ყველა') {
    regionScore = 18;
  } else if (bot.region === filters.region) {
    regionScore = 25;
    matchedCriteria.push('რეგიონი');
  } else {
    regionScore = 7;
  }

  // Rank weight: 20
  let rankScore = 0;
  if (filters.rank === 'ყველა') {
    rankScore = 15;
  } else if (bot.rank === filters.rank || bot.rankTier === filters.rank) {
    rankScore = 20;
    matchedCriteria.push('Rank');
  } else {
    const rankIndexBot = BOT_RANK_TIERS.indexOf(bot.rankTier);
    const rankIndexFilter = BOT_RANK_TIERS.indexOf(filters.rank as BotRankTier);
    if (rankIndexFilter !== -1 && Math.abs(rankIndexBot - rankIndexFilter) === 1) {
      rankScore = 12;
    } else {
      rankScore = 5;
    }
  }

  // Role weight: 15
  let roleScore = 0;
  if (filters.role === 'ყველა') {
    roleScore = 11;
  } else if (bot.role === filters.role) {
    roleScore = 15;
    matchedCriteria.push('როლი');
  } else {
    roleScore = 4;
  }

  // Deterministic subtle personal spread so unfiltered results remain distinct
  const idNum = Number.parseInt(bot.id.replace('bot-', ''), 10) || 1;
  const baselineOffset =
    filters.game === 'ყველა' &&
    filters.region === 'ყველა' &&
    filters.rank === 'ყველა' &&
    filters.role === 'ყველა'
      ? (idNum % 5) * 3 - 4
      : 0;

  const rawScore = gameScore + regionScore + rankScore + roleScore + baselineOffset;
  const score = Math.max(25, Math.min(99, Math.round(rawScore)));

  return {
    bot,
    score,
    breakdown: {
      game: Math.round((gameScore / 40) * 100),
      region: Math.round((regionScore / 25) * 100),
      rank: Math.round((rankScore / 20) * 100),
      role: Math.round((roleScore / 15) * 100),
    },
    matchedCriteria,
  };
}
