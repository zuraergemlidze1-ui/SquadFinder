export interface GameLevel {
  id: number;
  slug: string;
  title: string;
  envName: string;
  missionShort: string;
  points: number;
  requiredCount: number;
  iconKey:
    | 'problem'
    | 'idea'
    | 'product'
    | 'market'
    | 'gtm'
    | 'business'
    | 'grant';
  accentHex: string;
  secondaryHex: string;
}

export interface LevelStationItem {
  id: string;
  levelId: number;
  index: number;
  label: string;
  subLabel?: string;
  description: string;
  position: { x: number; z: number };
  accentHex: string;
  secondaryHex: string;
  compatible?: boolean; // Used in Level 3 (Squad Center)
  demoGamer?: boolean; // Render full 3D character NPC
  metaLine?: string; // Short tag line (e.g. game / style / time)
  allocationKey?: AllocationKey; // Used in Level 7 (Final Arena)
}

export type AllocationKey = 'product' | 'design' | 'marketing' | 'infrastructure';

export interface ResourceAllocation {
  product: number;
  design: number;
  marketing: number;
  infrastructure: number;
}

export interface AllocationCategoryMeta {
  key: AllocationKey;
  label: string;
  accentHex: string;
  secondaryHex: string;
  position: { x: number; z: number };
}

export interface GameProgressState {
  completedLevelIds: number[];
  levelProgress: Record<number, string[]>; // interacted/collected/activated IDs per level 1..6
  level7Allocation: ResourceAllocation;
  level7Confirmed: boolean;
  score: number;
  lastPlayedLevelId: number | null;
}

export const LEVEL_POINTS = 100;

export const GAME_LEVELS: GameLevel[] = [
  {
    id: 1,
    slug: 'problem',
    title: 'პრობლემა',
    envName: 'Gaming Arena',
    missionShort: 'ესაუბრე სამ დემო გეიმერს (E).',
    points: LEVEL_POINTS,
    requiredCount: 3,
    iconKey: 'problem',
    accentHex: '#38BDF8',
    secondaryHex: '#2563EB',
  },
  {
    id: 2,
    slug: 'idea',
    title: 'იდეა',
    envName: 'Innovation Lab',
    missionShort: 'შეაგროვე სამი ელემენტი და შექმენი იდეა.',
    points: LEVEL_POINTS,
    requiredCount: 3,
    iconKey: 'idea',
    accentHex: '#60A5FA',
    secondaryHex: '#4F46E5',
  },
  {
    id: 3,
    slug: 'product',
    title: 'პროდუქტი',
    envName: 'Squad Center',
    missionShort: 'აირჩიე სამი თავსებადი დემო გეიმერი გუნდისთვის.',
    points: LEVEL_POINTS,
    requiredCount: 3,
    iconKey: 'product',
    accentHex: '#3B82F6',
    secondaryHex: '#7C3AED',
  },
  {
    id: 4,
    slug: 'market',
    title: 'ბაზარი',
    envName: 'Gaming City',
    missionShort: 'აღმოაჩინე სამი სამიზნე აუდიტორია ქალაქში.',
    points: LEVEL_POINTS,
    requiredCount: 3,
    iconKey: 'market',
    accentHex: '#818CF8',
    secondaryHex: '#6D28D9',
  },
  {
    id: 5,
    slug: 'go-to-market',
    title: 'ბაზარზე გასვლის სტრატეგია',
    envName: 'Marketing Hub',
    missionShort: 'გაააქტიურე სამი საკომუნიკაციო არხი ჰაბში.',
    points: LEVEL_POINTS,
    requiredCount: 3,
    iconKey: 'gtm',
    accentHex: '#A78BFA',
    secondaryHex: '#7C3AED',
  },
  {
    id: 6,
    slug: 'business-model',
    title: 'ბიზნესმოდელი',
    envName: 'Business Center',
    missionShort: 'გააერთიანე შემოსავლის სამი შესაძლო წყარო.',
    points: LEVEL_POINTS,
    requiredCount: 3,
    iconKey: 'business',
    accentHex: '#22D3EE',
    secondaryHex: '#6366F1',
  },
  {
    id: 7,
    slug: 'grant',
    title: 'გრანტი',
    envName: 'Final Arena',
    missionShort: 'გაანაწილე 100 ვირტუალური ერთეული ოთხ მიმართულებაზე.',
    points: LEVEL_POINTS,
    requiredCount: 4,
    iconKey: 'grant',
    accentHex: '#C084FC',
    secondaryHex: '#38BDF8',
  },
];

export const TOTAL_GAME_POINTS = GAME_LEVELS.reduce((sum, level) => sum + level.points, 0);

export const ALLOCATION_TOTAL = 100;

export const ALLOCATION_CATEGORIES: AllocationCategoryMeta[] = [
  {
    key: 'product',
    label: 'პროდუქტის განვითარება',
    accentHex: '#38BDF8',
    secondaryHex: '#2563EB',
    position: { x: -10.5, z: -5.5 },
  },
  {
    key: 'design',
    label: 'დიზაინი',
    accentHex: '#A78BFA',
    secondaryHex: '#7C3AED',
    position: { x: -4.2, z: -10.5 },
  },
  {
    key: 'marketing',
    label: 'მარკეტინგი',
    accentHex: '#60A5FA',
    secondaryHex: '#4F46E5',
    position: { x: 4.2, z: -10.5 },
  },
  {
    key: 'infrastructure',
    label: 'ინფრასტრუქტურა',
    accentHex: '#22D3EE',
    secondaryHex: '#0284C7',
    position: { x: 10.5, z: -5.5 },
  },
];

export const DEFAULT_ALLOCATION: ResourceAllocation = {
  product: 35,
  design: 20,
  marketing: 25,
  infrastructure: 20,
};

export const LEVEL_STATIONS: Record<number, LevelStationItem[]> = {
  1: [
    {
      id: 'l1-gamer-1',
      levelId: 1,
      index: 1,
      label: 'დემო გეიმერი 01',
      subLabel: 'დემო სცენარი 01',
      description: 'რთულია თანაგუნდელის პოვნა.',
      position: { x: -10, z: -4.5 },
      accentHex: '#38BDF8',
      secondaryHex: '#2563EB',
      demoGamer: true,
    },
    {
      id: 'l1-gamer-2',
      levelId: 1,
      index: 2,
      label: 'დემო გეიმერი 02',
      subLabel: 'დემო სცენარი 02',
      description: 'განსხვავებული სათამაშო სტილი.',
      position: { x: 0, z: -10.5 },
      accentHex: '#818CF8',
      secondaryHex: '#4F46E5',
      demoGamer: true,
    },
    {
      id: 'l1-gamer-3',
      levelId: 1,
      index: 3,
      label: 'დემო გეიმერი 03',
      subLabel: 'დემო სცენარი 03',
      description: 'შეუთავსებელი თავისუფალი დრო.',
      position: { x: 10, z: -4.5 },
      accentHex: '#A78BFA',
      secondaryHex: '#7C3AED',
      demoGamer: true,
    },
  ],
  2: [
    {
      id: 'l2-el-game',
      levelId: 2,
      index: 1,
      label: 'თამაში',
      subLabel: 'ელემენტი 01',
      description: 'ერთი თამაშის არჩევანი აერთიანებს შესაფერის მოთამაშეებს.',
      position: { x: -10.5, z: -4.0 },
      accentHex: '#38BDF8',
      secondaryHex: '#2563EB',
    },
    {
      id: 'l2-el-style',
      levelId: 2,
      index: 2,
      label: 'სათამაშო სტილი',
      subLabel: 'ელემენტი 02',
      description: 'მსგავსი სტილი ამცირებს კონფლიქტს თამაშის დროს.',
      position: { x: 0, z: -10.8 },
      accentHex: '#60A5FA',
      secondaryHex: '#4F46E5',
    },
    {
      id: 'l2-el-time',
      levelId: 2,
      index: 3,
      label: 'თავისუფალი დრო',
      subLabel: 'ელემენტი 03',
      description: 'საერთო გრაფიკი ქმნის სტაბილურ გუნდურ რიტმს.',
      position: { x: 10.5, z: -4.0 },
      accentHex: '#A78BFA',
      secondaryHex: '#7C3AED',
    },
  ],
  3: [
    {
      id: 'l3-mate-1',
      levelId: 3,
      index: 1,
      label: 'NikaCS_Demo',
      subLabel: 'თავსებადი დემო გეიმერი',
      metaLine: 'CS2 · ტაქტიკური · საღამო',
      description: 'თავსებადია გუნდის თამაშთან, სტილთან და დროსთან.',
      position: { x: -11.0, z: -4.0 },
      accentHex: '#38BDF8',
      secondaryHex: '#2563EB',
      compatible: true,
      demoGamer: true,
    },
    {
      id: 'l3-mate-2',
      levelId: 3,
      index: 2,
      label: 'LukaAim_Demo',
      subLabel: 'თავსებადი დემო გეიმერი',
      metaLine: 'CS2 · გუნდური · საღამო',
      description: 'თავსებადია გუნდის თამაშთან, სტილთან და დროსთან.',
      position: { x: -3.6, z: -10.5 },
      accentHex: '#60A5FA',
      secondaryHex: '#4F46E5',
      compatible: true,
      demoGamer: true,
    },
    {
      id: 'l3-mate-3',
      levelId: 3,
      index: 3,
      label: 'SandroIGL_Demo',
      subLabel: 'თავსებადი დემო გეიმერი',
      metaLine: 'CS2 · ლიდერი · საღამო',
      description: 'თავსებადია გუნდის თამაშთან, სტილთან და დროსთან.',
      position: { x: 3.6, z: -10.5 },
      accentHex: '#A78BFA',
      secondaryHex: '#7C3AED',
      compatible: true,
      demoGamer: true,
    },
    {
      id: 'l3-mate-4',
      levelId: 3,
      index: 4,
      label: 'MayaRush_Demo',
      subLabel: 'განსხვავებული პროფილი',
      metaLine: 'Fortnite · სოლო · დილა',
      description: 'სხვა თამაში და განრიგი აქვს — აირჩიე თავსებადი გეიმერი.',
      position: { x: 11.0, z: -4.0 },
      accentHex: '#F59E0B',
      secondaryHex: '#D97706',
      compatible: false,
      demoGamer: true,
    },
  ],
  4: [
    {
      id: 'l4-seg-beginner',
      levelId: 4,
      index: 1,
      label: 'დამწყები გეიმერები',
      subLabel: 'აუდიტორია 01',
      description: 'ეძებენ მშვიდ, მხარდამჭერ და მეგობრულ თანაგუნდელებს.',
      position: { x: -11.0, z: -3.5 },
      accentHex: '#38BDF8',
      secondaryHex: '#2563EB',
    },
    {
      id: 'l4-seg-experienced',
      levelId: 4,
      index: 2,
      label: 'გამოცდილი გეიმერები',
      subLabel: 'აუდიტორია 02',
      description: 'სჭირდებათ საერთო გრაფიკი და სტაბილური თამაში.',
      position: { x: 0, z: -11.0 },
      accentHex: '#818CF8',
      secondaryHex: '#4F46E5',
    },
    {
      id: 'l4-seg-competitive',
      levelId: 4,
      index: 3,
      label: 'კონკურენტული გეიმერები',
      subLabel: 'აუდიტორია 03',
      description: 'ეძებენ შეკრულ გუნდს ტურნირებისა და განვითარებისთვის.',
      position: { x: 11.0, z: -3.5 },
      accentHex: '#C084FC',
      secondaryHex: '#7C3AED',
    },
  ],
  5: [
    {
      id: 'l5-ch-discord',
      levelId: 5,
      index: 1,
      label: 'Discord',
      subLabel: 'არხი 01',
      description: 'სათამაშო სერვერები აერთიანებს პირველ აქტიურ გეიმერებს.',
      position: { x: -10.5, z: -4.2 },
      accentHex: '#818CF8',
      secondaryHex: '#4F46E5',
    },
    {
      id: 'l5-ch-social',
      levelId: 5,
      index: 2,
      label: 'სოციალური მედია',
      subLabel: 'არხი 02',
      description: 'მოკლე ვიდეოები და პოსტები ზრდის ცნობადობას.',
      position: { x: 0, z: -10.8 },
      accentHex: '#38BDF8',
      secondaryHex: '#2563EB',
    },
    {
      id: 'l5-ch-esports',
      levelId: 5,
      index: 3,
      label: 'Esports საზოგადოებები',
      subLabel: 'არხი 03',
      description: 'ადგილობრივი ტურნირები და კლუბები ამყარებს ნდობას.',
      position: { x: 10.5, z: -4.2 },
      accentHex: '#C084FC',
      secondaryHex: '#7C3AED',
    },
  ],
  6: [
    {
      id: 'l6-rev-free',
      levelId: 6,
      index: 1,
      label: 'Free',
      subLabel: 'შესაძლო მოდელი 01',
      description: 'ძირითადი Matchmaking უფასოა ყველა მოთამაშისთვის.',
      position: { x: -10.5, z: -4.2 },
      accentHex: '#22D3EE',
      secondaryHex: '#0284C7',
    },
    {
      id: 'l6-rev-premium',
      levelId: 6,
      index: 2,
      label: 'Premium',
      subLabel: 'შესაძლო მოდელი 02',
      description: 'დამატებითი შესაძლებლობები და გაფართოებული გუნდის ხელსაწყოები.',
      position: { x: 0, z: -10.8 },
      accentHex: '#6366F1',
      secondaryHex: '#4F46E5',
    },
    {
      id: 'l6-rev-partnerships',
      levelId: 6,
      index: 3,
      label: 'Partnerships',
      subLabel: 'შესაძლო მოდელი 03',
      description: 'თანამშრომლობა ტურნირებთან და გეიმინგ ბრენდებთან.',
      position: { x: 10.5, z: -4.2 },
      accentHex: '#A78BFA',
      secondaryHex: '#7C3AED',
    },
  ],
  7: ALLOCATION_CATEGORIES.map((cat, idx) => ({
    id: `l7-alloc-${cat.key}`,
    levelId: 7,
    index: idx + 1,
    label: cat.label,
    subLabel: 'ვირტუალური რესურსი',
    description: 'გაანაწილე ვირტუალური ერთეულები ბალანსის მისაღებად.',
    position: cat.position,
    accentHex: cat.accentHex,
    secondaryHex: cat.secondaryHex,
    allocationKey: cat.key,
  })),
};

export const LEVEL_1_SCENARIOS = LEVEL_STATIONS[1];

export const GAME_PROGRESS_STORAGE_KEY = 'squadfinder_game_progress_v1';

export const DEFAULT_GAME_PROGRESS: GameProgressState = {
  completedLevelIds: [],
  levelProgress: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] },
  level7Allocation: { ...DEFAULT_ALLOCATION },
  level7Confirmed: false,
  score: 0,
  lastPlayedLevelId: null,
};

export function isLevelUnlocked(
  levelId: number,
  completedLevelIds: number[]
): boolean {
  if (levelId <= 1) return true;
  if (levelId > GAME_LEVELS.length) return false;
  return completedLevelIds.includes(levelId - 1);
}

export function getMaxUnlockedLevelId(completedLevelIds: number[]): number {
  let max = 1;
  for (let id = 2; id <= GAME_LEVELS.length; id++) {
    if (completedLevelIds.includes(id - 1)) {
      max = id;
    } else {
      break;
    }
  }
  return max;
}

export function getAllocationSum(alloc: ResourceAllocation): number {
  return alloc.product + alloc.design + alloc.marketing + alloc.infrastructure;
}

export function isValidAllocation(alloc: ResourceAllocation): boolean {
  return (
    alloc.product > 0 &&
    alloc.design > 0 &&
    alloc.marketing > 0 &&
    alloc.infrastructure > 0 &&
    getAllocationSum(alloc) === ALLOCATION_TOTAL
  );
}

export function computeGameScore(completedLevelIds: number[]): number {
  const uniqueValid = new Set(
    completedLevelIds.filter((id) => id >= 1 && id <= GAME_LEVELS.length)
  );
  return uniqueValid.size * LEVEL_POINTS;
}

function getValidRequiredIdsForLevel(levelId: number): Set<string> {
  const list = LEVEL_STATIONS[levelId] ?? [];
  if (levelId === 3) {
    return new Set(list.filter((item) => item.compatible).map((item) => item.id));
  }
  return new Set(list.map((item) => item.id));
}

export function loadGameProgress(): GameProgressState {
  try {
    const raw = window.localStorage.getItem(GAME_PROGRESS_STORAGE_KEY);
    if (!raw) return DEFAULT_GAME_PROGRESS;

    const parsed = JSON.parse(raw) as Partial<GameProgressState> & {
      level1InteractedIds?: string[];
    };

    const levelProgress: Record<number, string[]> = {
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
      6: [],
    };

    // Migrate old level1InteractedIds field if present
    const legacyL1 = Array.isArray(parsed.level1InteractedIds)
      ? parsed.level1InteractedIds
      : [];

    for (let lvl = 1; lvl <= 6; lvl++) {
      const validIds = getValidRequiredIdsForLevel(lvl);
      const source =
        parsed.levelProgress && Array.isArray(parsed.levelProgress[lvl])
          ? parsed.levelProgress[lvl]
          : lvl === 1
            ? legacyL1
            : [];
      levelProgress[lvl] = Array.from(
        new Set(
          source.filter((id): id is string => typeof id === 'string' && validIds.has(id))
        )
      );
    }

    const rawAlloc = parsed.level7Allocation;
    const level7Allocation: ResourceAllocation =
      rawAlloc &&
      typeof rawAlloc.product === 'number' &&
      typeof rawAlloc.design === 'number' &&
      typeof rawAlloc.marketing === 'number' &&
      typeof rawAlloc.infrastructure === 'number'
        ? {
            product: Math.max(0, Math.min(100, Math.round(rawAlloc.product))),
            design: Math.max(0, Math.min(100, Math.round(rawAlloc.design))),
            marketing: Math.max(0, Math.min(100, Math.round(rawAlloc.marketing))),
            infrastructure: Math.max(
              0,
              Math.min(100, Math.round(rawAlloc.infrastructure))
            ),
          }
        : { ...DEFAULT_ALLOCATION };

    const level7Confirmed =
      Boolean(parsed.level7Confirmed) && isValidAllocation(level7Allocation);

    // Derive sequential completedLevelIds strictly from real completed missions
    const completedLevelIds: number[] = [];
    for (let lvl = 1; lvl <= 6; lvl++) {
      const required = GAME_LEVELS[lvl - 1].requiredCount;
      const done = levelProgress[lvl].length >= required;
      const prevUnlocked = lvl === 1 || completedLevelIds.includes(lvl - 1);
      if (done && prevUnlocked) {
        completedLevelIds.push(lvl);
      } else {
        break;
      }
    }

    if (completedLevelIds.includes(6) && level7Confirmed) {
      completedLevelIds.push(7);
    }

    const lastPlayedLevelId =
      typeof parsed.lastPlayedLevelId === 'number' &&
      parsed.lastPlayedLevelId >= 1 &&
      parsed.lastPlayedLevelId <= GAME_LEVELS.length &&
      isLevelUnlocked(parsed.lastPlayedLevelId, completedLevelIds)
        ? parsed.lastPlayedLevelId
        : null;

    return {
      completedLevelIds,
      levelProgress,
      level7Allocation,
      level7Confirmed,
      score: computeGameScore(completedLevelIds),
      lastPlayedLevelId,
    };
  } catch {
    return DEFAULT_GAME_PROGRESS;
  }
}

export function saveGameProgress(progress: GameProgressState): void {
  try {
    window.localStorage.setItem(GAME_PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage write errors in restricted contexts
  }
}
