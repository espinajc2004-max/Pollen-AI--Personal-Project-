export const MAX_LENGTH = {
  name: 50,
  email: 30,
  password: 20,
} as const;

export const PASSWORD_MIN_LENGTH = 8;

export const PRACTICE = {
  questionCounts: [10, 15, 20, 30],
  maxFiles: 5,
  maxPages: 5,
  timeLimits: [0, 1, 2, 3, 4, 5],
  fileAccept: ".pdf,.docx,.pptx,.txt",
  fileMaxMB: 20,
  categoryMaxLength: 30,
} as const;

export const DOCUMENTS = {
  maxFiles: 20,
  maxTotalMB: 200,
} as const;

export const NOTES = {
  maxNotes: 200,
  titleMax: 255,
  contentMaxKB: 500,
} as const;

export const NOTE_SUMMARY = {
  maxPages: 30,
  maxScans: 5,
  maxTopics: 8,
} as const;

export const NOTEBOOKS = {
  maxNotebooks: 50,
  titleMax: 60,
  colors: [
    ["blue", "Blue"],
    ["indigo", "Indigo"],
    ["purple", "Purple"],
    ["pink", "Pink"],
    ["red", "Red"],
    ["orange", "Orange"],
    ["gold", "Gold"],
    ["green", "Green"],
    ["teal", "Teal"],
    ["gray", "Gray"],
  ],
} as const;
export const NOTEBOOK_CATEGORIES = {
  maxCategories: 20,
  nameMax: 40,
} as const;

export const NOTE_STYLES = {
  fonts: [
    ["var(--note-font-inter), sans-serif", "Inter"],
    ["var(--note-font-arimo), sans-serif", "Arimo (like Arial)"],
    ["var(--note-font-tinos), serif", "Tinos (like Times)"],
    ["var(--note-font-lora), serif", "Lora"],
    ["var(--note-font-caveat), cursive", "Caveat (handwriting)"],
    ["var(--font-geist-mono), monospace", "Mono"],
  ],
  sizes: [
    ["0.75rem", "12"],
    ["0.875rem", "14"],
    ["1rem", "16"],
    ["1.125rem", "18"],
    ["1.25rem", "20"],
    ["1.5rem", "24"],
    ["2rem", "32"],
    ["2.5rem", "40"],
  ],
  colors: [
    ["#6b6b6b", "Gray"],
    ["#1a6dbf", "Blue"],
    ["#14528f", "Navy"],
    ["#17803a", "Green"],
    ["#b9004a", "Red"],
  ],
  highlights: [
    ["#fff83f", "Yellow"],
    ["#e5f2ff", "Blue"],
    ["#e6f7ec", "Green"],
    ["#fee0ec", "Pink"],
    ["#e5e5e5", "Gray"],
  ],
} as const;

export const FLASHCARDS = {
  cardCounts: [5, 10, 15],
} as const;

export const SCHEDULE = {
  fileAccept: ".pdf,.png,.jpg,.jpeg,.webp,.txt",
  fileMaxMB: 20,
  maxPages: 2,
  maxClasses: 60,
  maxLength: { subject: 100, code: 30, room: 50, teacher: 100 },
} as const;

export const TODOS = {
  max: 100,
  description: 200,
  maxCategories: 20,
  categoryName: 30,
  maxHistory: 200,
  colors: ["blue", "purple", "pink", "green", "teal", "orange", "indigo", "red", "gold"],
} as const;

export const ACTIVITY = { weeks: 53 } as const;
