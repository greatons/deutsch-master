'use client';
/**
 * Device storage for learning progress. Everything is saved in this browser / app only.
 * On Android the app keeps it in its private storage, which Android deletes when the app is uninstalled.
 */
import { newState, normaliseState, type LocalState } from './engine';

const KEY = 'dm-progress-v1';
let memory: LocalState | null = null;
const listeners = new Set<() => void>();

function deviceTimezone(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; }
}
function makeId(): string {
  try { return crypto.randomUUID(); } catch { return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`; }
}

export function loadState(): LocalState {
  if (memory) return memory;
  let raw: unknown = null;
  try { raw = JSON.parse(localStorage.getItem(KEY) ?? 'null'); } catch { raw = null; }
  memory = raw ? normaliseState(raw, new Date(), deviceTimezone(), makeId) : newState(new Date(), deviceTimezone(), makeId());
  if (!raw) saveState(memory);
  return memory;
}

export function saveState(s: LocalState) {
  memory = s;
  const write = (x: LocalState) => localStorage.setItem(KEY, JSON.stringify(x));
  try {
    write(s);
  } catch {
    // Storage full: trim history (oldest sessions and resolved mistakes) and try again.
    const trimmed: LocalState = { ...s, sessions: s.sessions.slice(0, 50), mistakes: s.mistakes.filter((m) => !m.resolved_at) };
    try { write(trimmed); memory = trimmed; } catch { /* keep in memory for this session */ }
  }
  listeners.forEach((l) => l());
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { memory = null; fn(); } };
  window.addEventListener('storage', onStorage);
  return () => { listeners.delete(fn); window.removeEventListener('storage', onStorage); };
}
