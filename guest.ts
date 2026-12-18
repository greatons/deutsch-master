'use client';
import { GUEST_QUIZ_LIMIT } from './config';

/** Counts guest quizzes per day (a UI limit only — guests have no saved data). */
const KEY = 'dm-guest-quizzes';

function read(): { date: string; count: number } {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (v && v.date === today) return v;
  } catch { /* ignore */ }
  return { date: today, count: 0 };
}

export function guestQuizzesLeft(): number {
  return Math.max(0, GUEST_QUIZ_LIMIT - read().count);
}

export function recordGuestQuiz() {
  const v = read();
  try { localStorage.setItem(KEY, JSON.stringify({ date: v.date, count: v.count + 1 })); } catch { /* ignore */ }
}
