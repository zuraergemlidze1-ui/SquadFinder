export interface NavItem {
  label: string;
  href: string;
}

export interface CoreHighlight {
  title: string;
  detail: string;
}

export interface CoreFeature {
  index: string;
  id: 'profile' | 'search' | 'team';
  title: string;
  description: string;
  points: string[];
  actionLabel: string;
  actionType: 'signin' | 'games' | 'waitlist';
}

export interface GameDiscipline {
  id: 'cs2' | 'valorant' | 'lol' | 'dota2';
  name: string;
  shortName: string;
  genre: string;
  teamSize: string;
  summary: string;
  roles: string[];
  sampleSquads: SampleSquad[];
}

export interface SampleSquad {
  id: string;
  title: string;
  experience: string;
  playstyle: string;
  schedule: string;
  neededRoles: string;
  language: string;
  note: string;
}

export interface WorkflowStep {
  index: string;
  title: string;
  description: string;
}

export const MEDIA_ASSETS = {
  heroArena: '/src/assets/images/hero_esports_arena_1798178930604.jpg',
  tacticalGear: '/src/assets/images/bento_tactical_games_1798178931454.jpg',
  teamComms: '/src/assets/images/bento_team_comms_1798178929660.jpg',
  arenaStage: '/src/assets/images/workflow_arena_stage_1798178932478.jpg',
} as const;

export const NAV_ITEMS: NavItem[] = [
  { label: 'ძებნა', href: '#matchmaking' },
  { label: 'ფუნქციები', href: '#features' },
  { label: 'კრიტერიუმები', href: '#criteria' },
  { label: 'ჩემი გუნდი', href: '#my-squad' },
  { label: 'შეგვიერთდი', href: '#waitlist' },
];

export const HERO_HIGHLIGHTS: CoreHighlight[] = [
  {
    title: 'საერთო თამაშები',
    detail: 'თანაგუნდელები შენს საყვარელ დისციპლინებში',
  },
  {
    title: 'მსგავსი გამოცდილება',
    detail: 'შენს დონეზე მორგებული მატჩები',
  },
  {
    title: 'შეთანხმებული სტილი',
    detail: 'მშვიდი თამაში ან კონკურენტული გუნდი',
  },
  {
    title: 'საერთო გრაფიკი',
    detail: 'თავისუფალი საათების რეალური დამთხვევა',
  },
];

export const CORE_FEATURES: CoreFeature[] = [
  {
    index: '01.',
    id: 'profile',
    title: 'მოთამაშის პროფილი',
    description:
      'შექმენი შენი სათამაშო პროფილი, სადაც სხვები მკაფიოდ დაინახავენ, რას თამაშობ, რა გამოცდილება გაქვს და როგორი თანაგუნდელი ხარ.',
    points: ['საყვარელი თამაშები და როლები', 'სათამაშო სტილი და კომუნიკაციის ენა', 'თავისუფალი დღეები და საათები'],
    actionLabel: 'პროფილის დაწყება',
    actionType: 'signin',
  },
  {
    index: '02.',
    id: 'search',
    title: 'თანაგუნდელების ძებნა',
    description:
      'აღარ მოგიწევს შემთხვევით მოთამაშეებზე დაყრდნობა. იპოვე პარტნიორები, რომლებიც შენს ტემპს, გამოცდილებასა და სათამაშო საათებს ემთხვევიან.',
    points: ['შერჩევა დონისა და როლის მიხედვით', 'კომფორტული კომუნიკაციის გარემო', 'მზადყოფნა რეგულარული თამაშისთვის'],
    actionLabel: 'მაგალითების ნახვა',
    actionType: 'games',
  },
  {
    index: '03.',
    id: 'team',
    title: 'გუნდის შექმნა',
    description:
      'ჩამოაყალიბე სტაბილური შემადგენლობა ყოველდღიური მატჩებისთვის ან ტურნირებისთვის და შეკრიბე მოთამაშეები ერთი საერთო მიზნის გარშემო.',
    points: ['დასამატებელი პოზიციების განსაზღვრა', 'საერთო სავარჯიშო განრიგი', 'შეთანხმებული გუნდური მიდგომა'],
    actionLabel: 'გუნდის შექმნა',
    actionType: 'waitlist',
  },
];

export const GAME_DISCIPLINES: GameDiscipline[] = [
  {
    id: 'cs2',
    name: 'Counter-Strike 2',
    shortName: 'CS2',
    genre: 'ტაქტიკური შუტერი',
    teamSize: 'გუნდური ფორმატი',
    summary:
      'პოზიციური თამაში, ზუსტი კომუნიკაცია და რუკების ცოდნა — თანაგუნდელები, რომლებიც ერთ რიტმში მოქმედებენ.',
    roles: ['IGL', 'Entry', 'AWP', 'Support', 'Lurker'],
    sampleSquads: [
      {
        id: 'cs2-1',
        title: 'საღამოს სტაბილური Premier შემადგენლობა',
        experience: 'საშუალო – მაღალი გამოცდილება',
        playstyle: 'ტაქტიკური · გუნდური',
        schedule: 'საღამოს საათები (თბილისი)',
        neededRoles: 'Support, Anchor',
        language: 'ქართული',
        note: 'ვეძებთ ორ თანაგუნდელს მშვიდი და კოორდინირებული საღამოს მატჩებისთვის.',
      },
      {
        id: 'cs2-2',
        title: 'შაბათ-კვირის ტურნირების გუნდი',
        experience: 'გამოცდილი მოთამაშეები',
        playstyle: 'სტრატეგიული · კონკურენტული',
        schedule: 'შაბათ-კვირა · საღამო',
        neededRoles: 'IGL, Entry',
        language: 'ქართული / ინგლისური',
        note: 'გუნდის მიზანია რეგულარული პრაქტიკა და ონლაინ შეჯიბრებებში მონაწილეობა.',
      },
    ],
  },
  {
    id: 'valorant',
    name: 'Valorant',
    shortName: 'Valorant',
    genre: 'ტაქტიკური Hero შუტერი',
    teamSize: 'გუნდური ფორმატი',
    summary: 'აგენტების როლების ბალანსი და ზუსტი სინქრონიზაცია ყოველ რაუნდში.',
    roles: ['Duelist', 'Controller', 'Initiator', 'Sentinel'],
    sampleSquads: [
      {
        id: 'val-1',
        title: 'რეიტინგული ტრიო დამატებითი როლებით',
        experience: 'საშუალო – მაღალი გამოცდილება',
        playstyle: 'დისციპლინირებული · პოზიტიური',
        schedule: 'სამუშაო დღეები · გვიანი საღამო',
        neededRoles: 'Controller, Sentinel',
        language: 'ქართული',
        note: 'გვჭირდება მოთამაშეები, რომლებიც კომუნიკაციას მშვიდად და გუნდის სასარგებლოდ იყენებენ.',
      },
      {
        id: 'val-2',
        title: 'მშვიდი საღამოს მატჩები',
        experience: 'დამწყები – საშუალო გამოცდილება',
        playstyle: 'მეგობრული · გასართობი',
        schedule: 'საღამოს საათები',
        neededRoles: 'Initiator, Flex',
        language: 'ქართული',
        note: 'სასიამოვნო გარემო და გამოცდილების თანდათანობითი დაგროვება ერთად თამაშით.',
      },
    ],
  },
  {
    id: 'lol',
    name: 'League of Legends',
    shortName: 'LoL',
    genre: 'MOBA',
    teamSize: 'გუნდური ფორმატი',
    summary: 'ხაზების სინერგია, ობიექტების კონტროლი და შეთანხმებული არჩევანი გუნდურ მატჩებში.',
    roles: ['Top', 'Jungle', 'Mid', 'ADC', 'Support'],
    sampleSquads: [
      {
        id: 'lol-1',
        title: 'Flex გუნდი ახალი სეზონისთვის',
        experience: 'საშუალო – მაღალი გამოცდილება',
        playstyle: 'მაკრო · კოორდინირებული',
        schedule: 'კვირაში რამდენიმე საღამო',
        neededRoles: 'Jungle, Support',
        language: 'ქართული / ინგლისური',
        note: 'ვაყალიბებთ ძირითად შემადგენლობას გუნდური რეიტინგული თამაშებისთვის.',
      },
      {
        id: 'lol-2',
        title: 'ბოტ-ლეინის დუო პარტნიორი',
        experience: 'საშუალო გამოცდილება',
        playstyle: 'აქტიური · სწრაფი ტემპი',
        schedule: 'გვიანი საღამო',
        neededRoles: 'Support',
        language: 'ქართული',
        note: 'ვეძებ საიმედო Support-ს სტაბილური დუო მატჩებისთვის.',
      },
    ],
  },
  {
    id: 'dota2',
    name: 'Dota 2',
    shortName: 'Dota 2',
    genre: 'MOBA',
    teamSize: 'გუნდური ფორმატი',
    summary: 'გუნდური ბრძოლები, რუკის ტემპი და თანაგუნდელები, რომლებთანაც სტრატეგიაზე შეთანხმება მარტივია.',
    roles: ['Pos 1', 'Pos 2', 'Pos 3', 'Pos 4', 'Pos 5'],
    sampleSquads: [
      {
        id: 'dota-1',
        title: 'ღამის რეიტინგული ჯგუფი',
        experience: 'საშუალო გამოცდილება',
        playstyle: 'დაკვირვებული · მშვიდი',
        schedule: 'გვიანი საღამო',
        neededRoles: 'Pos 3, Pos 4',
        language: 'ქართული',
        note: 'უპირატესობა ენიჭება მოთამაშეებს, რომლებიც შეთანხმებულ დროს უერთდებიან თამაშს.',
      },
      {
        id: 'dota-2',
        title: 'გუნდური ვარჯიშები და Battle Cup',
        experience: 'გამოცდილი მოთამაშეები',
        playstyle: 'კონკურენტული · ანალიტიკური',
        schedule: 'შაბათი და შერჩეული საღამოები',
        neededRoles: 'Pos 5 (Captain)',
        language: 'ქართული / ინგლისური',
        note: 'ვკრებთ მოწესრიგებულ შემადგენლობას რეგულარული თამაშებისთვის.',
      },
    ],
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    index: '01.',
    title: 'შექმენი შენი პროფილი',
    description:
      'მიუთითე საყვარელი თამაშები, რეალური გამოცდილება, ძირითადი როლები და სასურველი კომუნიკაციის ენა.',
  },
  {
    index: '02.',
    title: 'მოძებნე შესაფერისი თანაგუნდელები',
    description:
      'დააფიქსირე, მშვიდ გასართობ მატჩებს ეძებ თუ კონკურენტულ გუნდს, და შეარჩიე შენს გრაფიკზე მორგებული მოთამაშეები.',
  },
  {
    index: '03.',
    title: 'შექმენი გუნდი და დაიწყე თამაში',
    description:
      'გაერთიანდი მოთამაშეებთან, რომელთა მიზანიც და რიტმიც შენსას ემთხვევა, და ერთად გადადით თამაშში.',
  },
];

export const PLAYSTYLE_OPTIONS = [
  'კონკურენტული და ტაქტიკური',
  'ბალანსირებული რეიტინგული',
  'მშვიდი და მეგობრული',
  'ტურნირებზე ორიენტირებული',
];
