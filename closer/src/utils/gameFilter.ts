import type { GameMood } from "../data/games";
import type { KeyValueStore } from "./storage";
import { read, write } from "./storage";

// The quick filter at the top of the Games page: how many people are playing, and what they're in
// the mood for. Kept for the visit (sessionStorage), so going back to the Games page shows the same list.

/** "any", or a head count as text ("9"). */
export type PlayerChoice = string;
export type MoodChoice = "any" | GameMood;

export interface GameFilter {
  players: PlayerChoice;
  mood: MoodChoice;
}

export interface Filterable {
  min: number;
  max: number;
  moods: readonly GameMood[];
}

export const NO_FILTER: GameFilter = { players: "any", mood: "any" };

export const MAX_PLAYERS = 30;

/** The head count in a choice, or null for "any" (or anything that isn't a sensible number). */
export function playerCount(choice: PlayerChoice): number | null {
  if (!/^\d{1,2}$/.test(choice)) return null;
  const n = Number(choice);
  return n >= 1 && n <= MAX_PLAYERS ? n : null;
}

/** Whether a game takes exactly this many people. */
export function fitsPlayers(game: Filterable, choice: PlayerChoice): boolean {
  const n = playerCount(choice);
  return n === null || (game.min <= n && n <= game.max);
}

export function fitsFilter(game: Filterable, filter: GameFilter): boolean {
  return fitsPlayers(game, filter.players) && (filter.mood === "any" || game.moods.includes(filter.mood));
}

export const isFiltered = (filter: GameFilter): boolean => playerCount(filter.players) !== null || filter.mood !== "any";

const KEY = "closer.gamesFilter";
const moodIds = new Set<string>(["any", "quick", "silly", "competitive", "know", "date", "creative"]);

export function loadGameFilter(store: KeyValueStore | null): GameFilter {
  const saved = read<Partial<GameFilter>>(KEY, store);
  return {
    players: typeof saved?.players === "string" && playerCount(saved.players) !== null ? saved.players : "any",
    mood: typeof saved?.mood === "string" && moodIds.has(saved.mood) ? saved.mood : "any",
  };
}

export function saveGameFilter(filter: GameFilter, store: KeyValueStore | null): void {
  write(KEY, filter, store);
}
