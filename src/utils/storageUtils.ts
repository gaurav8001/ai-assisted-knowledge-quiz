import type { MCQ } from '../types'

export const STORAGE_KEYS = {
  QUIZ_PROGRESS: 'quiz_progress',
  QUIZ_HISTORY: 'quiz_history',
  QUIZ_CACHE: 'quiz_cache'
} as const;

interface QuizProgress {
  currentQuestion: number;
  answers: number[];
  topic: string;
  timestamp: number;
  questions: MCQ[];
}

interface QuizHistoryItem {
  topic: string;
  score: number;
  total: number;
  timestamp: number;
}

export function saveProgress(progress: QuizProgress): void {
  localStorage.setItem(STORAGE_KEYS.QUIZ_PROGRESS, JSON.stringify(progress));
}

export function getProgress(): QuizProgress | null {
  const saved = localStorage.getItem(STORAGE_KEYS.QUIZ_PROGRESS);
  if (!saved) return null;
  
  try {
    const progress = JSON.parse(saved) as QuizProgress;
    // Only return progress if it's less than 24 hours old
    if (Date.now() - progress.timestamp < 24 * 60 * 60 * 1000) {
      return progress;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearProgress(): void {
  localStorage.removeItem(STORAGE_KEYS.QUIZ_PROGRESS);
}

export function saveToHistory(item: Omit<QuizHistoryItem, 'timestamp'>): void {
  const history = getHistory();
  const newItem = { ...item, timestamp: Date.now() };
  localStorage.setItem(
    STORAGE_KEYS.QUIZ_HISTORY, 
    JSON.stringify([newItem, ...history].slice(0, 10))
  );
}

export function getHistory(): QuizHistoryItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.QUIZ_HISTORY) || '[]');
  } catch {
    return [];
  }
}

export function cacheQuizData(topic: string, data: unknown): void {
  const cache = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUIZ_CACHE) || '{}');
  cache[topic] = {
    data,
    timestamp: Date.now()
  };
  localStorage.setItem(STORAGE_KEYS.QUIZ_CACHE, JSON.stringify(cache));
}

export function getCachedQuizData(topic: string): unknown | null {
  try {
    const cache = JSON.parse(localStorage.getItem(STORAGE_KEYS.QUIZ_CACHE) || '{}');
    const entry = cache[topic];
    if (!entry) return null;
    
    // Cache is valid for 1 hour
    if (Date.now() - entry.timestamp > 60 * 60 * 1000) {
      return null;
    }
    
    return entry.data;
  } catch {
    return null;
  }
}