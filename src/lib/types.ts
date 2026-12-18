export type Article = 'der' | 'die' | 'das';
export type Gender = 'masculine' | 'feminine' | 'neuter';
export type CefrLevel = 'A1' | 'A2';

export const CATEGORIES = [
  'family', 'people', 'home', 'furniture', 'food', 'drinks', 'animals', 'nature',
  'school', 'work', 'travel', 'transportation', 'shopping', 'clothing', 'body',
  'health', 'technology', 'time', 'weather', 'city', 'emotions', 'everyday',
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  family: 'Family', people: 'People', home: 'Home', furniture: 'Furniture', food: 'Food',
  drinks: 'Drinks', animals: 'Animals', nature: 'Nature', school: 'School', work: 'Work',
  travel: 'Travel', transportation: 'Transportation', shopping: 'Shopping', clothing: 'Clothing',
  body: 'Body', health: 'Health', technology: 'Technology', time: 'Time', weather: 'Weather',
  city: 'City', emotions: 'Emotions', everyday: 'Everyday objects',
};

export interface VocabItem {
  id: number;
  word: string;
  article: Article;
  gender: Gender;
  plural: string | null;
  english: string;
  example_de: string;
  example_en: string;
  category: Category;
  level: CefrLevel;
  pronunciation?: string | null;
  audio_url?: string | null;
  is_weak?: boolean;
}

export type QuestionType =
  | 'article' | 'de_en' | 'en_de' | 'gender' | 'case_id' | 'fill_article'
  | 'definite' | 'indefinite' | 'correction' | 'grammar_mc' | 'flashcard';

export interface BankQuestion {
  id: string;
  lesson_id: string | null;
  type: 'correction' | 'grammar_mc' | 'fill_article' | 'case_id';
  prompt: string;
  sentence?: string | null;
  translation?: string | null;
  options: string[];
  answer: string;
  explanation: string;
  category: string;
  difficulty?: number;
}

export interface QuizQuestion {
  key: string;
  type: QuestionType;
  prompt: string;
  sentence?: string;
  translation?: string;
  options: string[];
  answer: string;
  explanation: string;
  category: string;
  vocabId?: number;
  questionId?: string;
  /** Article of the target noun, used for colour-coding feedback. */
  article?: Article | 'plural';
}

export interface LessonExample {
  de: string;
  en: string;
  breakdown?: string[];
}

export interface LessonSection {
  heading: string;
  body: string;
  table?: { head: string[]; rows: string[][] };
}

export interface LessonContent {
  intro: string;
  sections: LessonSection[];
  examples: LessonExample[];
  tips: string[];
  mistakes: string[];
}

export interface LessonPractice {
  /** Which generated question types to include. */
  types: QuestionType[];
  /** Vocabulary filter for generated questions. */
  gender?: Gender[];
  categories?: Category[];
  plural?: boolean;
  cases?: CaseName[];
  count: number;
}

export interface Lesson {
  id: string;
  unit_id: string;
  position: number;
  title: string;
  summary: string;
  content: LessonContent;
  practice: LessonPractice;
  xp_reward: number;
}

export interface Unit {
  id: string;
  level: CefrLevel;
  position: number;
  title: string;
  description: string;
  icon: string;
  lessons?: Lesson[];
}

export type CaseName = 'nominativ' | 'akkusativ' | 'dativ' | 'genitiv';

export interface MasteryRow {
  vocab_id: number;
  ease: number;
  interval_days: number;
  repetitions: number;
  mastery: number;
  correct_count: number;
  incorrect_count: number;
  due_at: string;
  last_reviewed: string | null;
  mastered_at: string | null;
}

export interface GrammarStat {
  category: string;
  correct: number;
  total: number;
}

export interface MistakeRow {
  id: number;
  question_key: string;
  question_type: QuestionType;
  vocab_id: number | null;
  question_id: string | null;
  prompt: string;
  sentence: string | null;
  translation: string | null;
  correct_answer: string;
  selected_answer: string;
  options: string[];
  category: string;
  explanation: string | null;
  frequency: number;
  correct_streak: number;
  first_seen: string;
  last_seen: string;
  resolved_at: string | null;
}

export interface AnsweredQuestion {
  question: QuizQuestion;
  selected: string;
  correct: boolean;
  timeMs: number;
}

export type QuizMode =
  | 'practice' | 'lesson' | 'article' | 'translation' | 'gender' | 'cases' | 'definite'
  | 'indefinite' | 'correction' | 'grammar' | 'flashcards' | 'mixed' | 'mistakes'
  | 'timed' | 'mastery' | 'review' | 'daily';
