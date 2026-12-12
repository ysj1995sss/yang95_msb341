import { browserStore, read, write, type KeyValueStore } from "./storage";

// The Question of the Day streak: how many days in a row someone has opened today's question.
// Kept on this device only. Missing a day starts again at 1; the best run is remembered.

export interface Streak {
  /** Days in a row, ending on `last`. */
  current: number;
  best: number;
  /** The last day counted, "YYYY-MM-DD" in the person's own calendar. */
  last: string | null;
  /** Every day ever counted. */
  total: number;
}

export const NO_STREAK: Streak = { current: 0, best: 0, last: null, total: 0 };
export const MILESTONES = [7, 30, 100, 365] as const;

const KEY = "closer.daily.streak";

/** Whole days between two "YYYY-MM-DD" keys (b minus a). */
export function daysBetween(a: string, b: string): number {
  const at = (k: string) => { const [y, m, d] = k.split("-").map(Number) as [number, number, number]; return Date.UTC(y, m - 1, d) / 86_400_000; };
  return Math.round(at(b) - at(a));
}

/** Counts `today`. Counting the same day twice changes nothing; a gap of more than a day starts over. */
export function countDay(s: Streak, today: string): Streak {
  if (s.last === today) return s;
  const gap = s.last ? daysBetween(s.last, today) : Infinity;
  if (gap < 0) return s; // the clock went backwards: leave it alone
  const current = gap === 1 ? s.current + 1 : 1;
  return { current, best: Math.max(s.best, current), last: today, total: s.total + 1 };
}

/** The streak as it stands today: still alive if the last day counted was today or yesterday. */
export function liveStreak(s: Streak, today: string): number {
  if (!s.last) return 0;
  const gap = daysBetween(s.last, today);
  return gap === 0 || gap === 1 ? s.current : 0;
}

/** The milestone just reached on this exact count, if any. */
export const milestoneAt = (current: number): number | undefined => MILESTONES.find((m) => m === current);

/** The next milestone to aim for. */
export const nextMilestone = (current: number): number | undefined => MILESTONES.find((m) => m > current);

const valid = (v: unknown): v is Streak => {
  const s = v as Partial<Streak> | null;
  return !!s && [s.current, s.best, s.total].every((n) => typeof n === "number" && n >= 0) && (s.last === null || (typeof s.last === "string" && /^\d{4}-\d\d-\d\d$/.test(s.last)));
};

export function loadStreak(store: KeyValueStore | null = browserStore()): Streak {
  const s = read<unknown>(KEY, store);
  return valid(s) ? s : NO_STREAK;
}

export function saveStreak(s: Streak, store: KeyValueStore | null = browserStore()): void {
  write(KEY, s, store);
}
