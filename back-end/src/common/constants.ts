export const TEXT_MAX = 255;
export const LONG_TEXT_MAX = 2000;
export const DECIMALS = 2;

export const PAGE_SIZE = 10;
export const PAGE_SIZE_MAX = 100;

export const EMAIL_MAX = 30;
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 20;
export const USER_LIMITS = {
  name: 50,
  email: 254,
} as const;
export const USER_ROLES = ['admin', 'user'] as const;

export const FILE_TYPES =
  /^(application\/pdf|application\/vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|presentationml\.presentation)|text\/plain)$/;
export const SOURCE_LIMITS = { file: 255, quote: 1000 } as const;

export const PRACTICE = {
  questionCounts: [10, 15, 20, 30],
  maxFiles: 5,
  fileMaxMB: 20,
  maxPages: 5,
  timeLimits: [0, 1, 2, 3, 4, 5],
  categoryMaxLength: 30,
} as const;
export const PRACTICE_LIMITS = {
  title: 255,
  categoryName: PRACTICE.categoryMaxLength,
} as const;
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export const QUESTION_TYPES = ['true_false', 'identification', 'multiple_choice'] as const;
export const ANSWER_MODES = ['once', 'review'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export type QuestionType = (typeof QUESTION_TYPES)[number];
export type AnswerMode = (typeof ANSWER_MODES)[number];

export const DOCUMENTS = {
  maxFiles: 20,
  maxTotalMB: 200,
  nameMax: TEXT_MAX,
} as const;

export const NOTES = {
  maxNotes: 200,
  titleMax: TEXT_MAX,
  contentMaxKB: 500,
} as const;
export const NOTE_SUMMARY = {
  maxPages: 30,
  maxScans: 5,
  maxTopics: 8,
  overviewMax: LONG_TEXT_MAX,
} as const;

export const NOTEBOOKS = {
  maxNotebooks: 50,
  titleMax: 60,
  colors: ['blue', 'indigo', 'purple', 'pink', 'red', 'orange', 'gold', 'green', 'teal', 'gray'],
} as const;
export const NOTEBOOK_CATEGORIES = {
  maxCategories: 20,
  nameMax: 40,
} as const;

export const NOTE_STYLES = {
  fonts: [
    'var(--note-font-inter), sans-serif',
    'var(--note-font-arimo), sans-serif',
    'var(--note-font-tinos), serif',
    'var(--note-font-lora), serif',
    'var(--note-font-caveat), cursive',
    'var(--font-geist-mono), monospace',
  ],
  sizes: ['0.75rem', '0.875rem', '1rem', '1.125rem', '1.25rem', '1.5rem', '2rem', '2.5rem'],
  colors: ['#6b6b6b', '#1a6dbf', '#14528f', '#17803a', '#b9004a'],
  highlights: ['#fff83f', '#e5f2ff', '#e6f7ec', '#fee0ec', '#e5e5e5'],
  aligns: ['left', 'center', 'right', 'justify'],
} as const;

export const FLASHCARDS = {
  cardCounts: [5, 10, 15],
} as const;
export const FLASHCARD_LIMITS = {
  title: 255,
  front: TEXT_MAX,
  back: LONG_TEXT_MAX,
} as const;

export const SCHEDULE = {
  fileMaxMB: 20,
  maxPages: 2,
  maxClasses: 60,
} as const;
export const SCHEDULE_FILE_TYPES = /^(application\/pdf|image\/(png|jpeg|webp)|text\/plain)$/;
export const SCHEDULE_LIMITS = {
  subject: 100,
  code: 30,
  room: 50,
  teacher: 100,
} as const;
export const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const;
export type Day = (typeof DAYS)[number];
export const TODOS = {
  max: 100,
  description: 200,
  maxCategories: 20,
  categoryName: 30,
  maxHistory: 200,
  colors: ['blue', 'purple', 'pink', 'green', 'teal', 'orange', 'indigo', 'red', 'gold'],
} as const;
export type TodoColor = (typeof TODOS.colors)[number];

export const ACTIVITY = {
  kinds: ['note', 'quiz_made', 'quiz_taken', 'cards_made', 'cards_studied'],
  timeZone: 'Asia/Manila',
  days: 371,
} as const;
export type ActivityKind = (typeof ACTIVITY.kinds)[number];

export const CACHE = {
  ttl: 5 * 60_000,
  namespace: 'edu',
  connectTimeout: 5_000,
} as const;
