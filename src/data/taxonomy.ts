export type ToneId = 'light' | 'story' | 'debate' | 'reflect' | 'imagine' | 'perspective';

export type VibeFilter = 'all' | ToneId;

export type CategoryId =
  | 'words'
  | 'money'
  | 'belief'
  | 'history'
  | 'power'
  | 'place'
  | 'identity'
  | 'arts'
  | 'connection'
  | 'science'
  | 'work'
  | 'play';

export type CategoryFilter = 'all' | CategoryId;

export type IconName =
  | 'message'
  | 'coins'
  | 'flame'
  | 'hourglass'
  | 'landmark'
  | 'compass'
  | 'fingerprint'
  | 'palette'
  | 'hearts'
  | 'flask'
  | 'briefcase'
  | 'dice'
  | 'laugh'
  | 'book'
  | 'scale'
  | 'brain'
  | 'rocket'
  | 'eye'
  | 'layers'
  | 'shuffle'
  | 'arrowUpRight';

export interface Tone {
  id: ToneId;
  label: string;
  description: string;
  icon: IconName;
}

export interface Category {
  id: CategoryId;
  label: string;
  blurb: string;
  icon: IconName;
  accent: string;
  soft: string;
  ink: string;
}

export const tones: Tone[] = [
  {
    id: 'light',
    label: 'Playful',
    description: 'Quick, funny, low stakes.',
    icon: 'laugh',
  },
  {
    id: 'story',
    label: 'Story',
    description: 'Personal tales and vivid memories.',
    icon: 'book',
  },
  {
    id: 'debate',
    label: 'Debate',
    description: 'Pick a side and make your case.',
    icon: 'scale',
  },
  {
    id: 'reflect',
    label: 'Reflect',
    description: 'Honest check-ins and fresh insight.',
    icon: 'brain',
  },
  {
    id: 'imagine',
    label: 'Imagine',
    description: 'Hypotheticals and creative what-ifs.',
    icon: 'rocket',
  },
  {
    id: 'perspective',
    label: 'Perspective',
    description: 'See the familiar from a new angle.',
    icon: 'eye',
  },
];

export const categories: Category[] = [
  {
    id: 'words',
    label: 'Words & Wit',
    blurb: 'Language, slang, persuasion, and the art of a good comeback.',
    icon: 'message',
    accent: '#E56542',
    soft: '#F8D9CC',
    ink: '#9E331C',
  },
  {
    id: 'money',
    label: 'Money & Worth',
    blurb: 'Value, ambition, risk, and what we call success.',
    icon: 'coins',
    accent: '#D5A033',
    soft: '#F5E5BB',
    ink: '#76520A',
  },
  {
    id: 'belief',
    label: 'Belief & Meaning',
    blurb: 'Rituals, ethics, faith, and the things we treat as sacred.',
    icon: 'flame',
    accent: '#8266C4',
    soft: '#E5DCF6',
    ink: '#503891',
  },
  {
    id: 'history',
    label: 'Then & Now',
    blurb: 'Memory, change, generations, and the stories we inherit.',
    icon: 'hourglass',
    accent: '#AB6C4A',
    soft: '#EFDCCF',
    ink: '#6E3D24',
  },
  {
    id: 'power',
    label: 'Power & Society',
    blurb: 'Leadership, rules, citizenship, and how systems shape us.',
    icon: 'landmark',
    accent: '#4371A8',
    soft: '#D8E4F2',
    ink: '#234A78',
  },
  {
    id: 'place',
    label: 'Place & Belonging',
    blurb: 'Home, travel, borders, and the feeling of fitting in.',
    icon: 'compass',
    accent: '#3E9A90',
    soft: '#D3EBE6',
    ink: '#1D625B',
  },
  {
    id: 'identity',
    label: 'Identity & Growth',
    blurb: 'Labels, self-image, adulthood, and becoming more yourself.',
    icon: 'fingerprint',
    accent: '#CC5E80',
    soft: '#F5D6E0',
    ink: '#8F2F50',
  },
  {
    id: 'arts',
    label: 'Arts & Taste',
    blurb: 'Books, music, screens, stages, and the critics inside us.',
    icon: 'palette',
    accent: '#B15DAE',
    soft: '#EED7EC',
    ink: '#763075',
  },
  {
    id: 'connection',
    label: 'Love & Connection',
    blurb: 'Friendship, family, romance, and the ties that hold.',
    icon: 'hearts',
    accent: '#DD5F68',
    soft: '#F8D8DA',
    ink: '#9B2F39',
  },
  {
    id: 'science',
    label: 'Science & Curiosity',
    blurb: 'Discovery, technology, nature, and how the world works.',
    icon: 'flask',
    accent: '#66A05B',
    soft: '#DDEBD5',
    ink: '#386A30',
  },
  {
    id: 'work',
    label: 'Work & Craft',
    blurb: 'Careers, collaboration, good bosses, and pride in the making.',
    icon: 'briefcase',
    accent: '#70808F',
    soft: '#E0E6EB',
    ink: '#41505E',
  },
  {
    id: 'play',
    label: 'Play & Possibility',
    blurb: 'What-ifs, dares, absurd plans, and useful nonsense.',
    icon: 'dice',
    accent: '#8B9C3D',
    soft: '#E8EDC8',
    ink: '#536018',
  },
];

export const categoryMap = Object.fromEntries(
  categories.map((category) => [category.id, category]),
) as Record<CategoryId, Category>;

export const toneMap = Object.fromEntries(tones.map((tone) => [tone.id, tone])) as Record<
  ToneId,
  Tone
>;

export function isCategoryId(value: string): value is CategoryId {
  return categories.some((category) => category.id === value);
}

export function isToneId(value: string): value is ToneId {
  return tones.some((tone) => tone.id === value);
}
