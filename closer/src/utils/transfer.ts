import type { Depth } from "../types";
import type { CustomQuestion, CustomStore } from "./custom";
import type { FavoritesStore } from "./storage";

// A transfer code carries someone's favorites and their own questions from one browser to another.
// On iPhone the app added to the home screen keeps its own storage, apart from Safari's, so this is
// how saved things come along. It is plain text the person copies and pastes; nothing is sent anywhere.

const PREFIX = "CLOSER1.";

interface Payload {
  /** Favorite ids. */
  f: string[];
  /** Own questions: [id, text, depth]. */
  m: [string, string, Depth][];
}

const toBase64Url = (text: string): string => {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  bytes.forEach((b) => { binary += String.fromCharCode(b); });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromBase64Url = (code: string): string => {
  const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0)));
};

export function makeTransferCode(favorites: readonly string[], custom: readonly CustomQuestion[]): string {
  const payload: Payload = { f: [...favorites], m: custom.map((q) => [q.id, q.text, q.depth]) };
  return PREFIX + toBase64Url(JSON.stringify(payload));
}

const isDepth = (d: unknown): d is Depth => d === 1 || d === 2 || d === 3 || d === 4;

/** The contents of a code, or null when it isn't one (pasted text often carries spaces or line breaks). */
export function readTransferCode(text: string): Payload | null {
  const code = text.replace(/\s+/g, "");
  if (!code.startsWith(PREFIX)) return null;
  try {
    const raw = JSON.parse(fromBase64Url(code.slice(PREFIX.length))) as Partial<Payload>;
    const f = Array.isArray(raw.f) ? raw.f.filter((x): x is string => typeof x === "string") : [];
    const m = Array.isArray(raw.m)
      ? raw.m.filter((x): x is [string, string, Depth] => Array.isArray(x) && typeof x[0] === "string" && typeof x[1] === "string" && isDepth(x[2]))
      : [];
    return { f, m };
  } catch {
    return null;
  }
}

export interface TransferResult { favorites: number; questions: number }

/** Adds what a code holds to this browser, never removing anything. A favorite on one of the person's
 *  own questions follows that question to its new id here. Returns how much was new. */
export function applyTransferCode(text: string, stores: { favorites: FavoritesStore; custom: CustomStore }): TransferResult | null {
  const payload = readTransferCode(text);
  if (!payload) return null;
  const renamed = new Map<string, string>();
  let questions = 0;
  for (const [oldId, words, depth] of payload.m) {
    const added = stores.custom.add(words, depth);
    if (added.ok) { renamed.set(oldId, added.question.id); questions++; continue; }
    const same = stores.custom.get().find((q) => q.text.trim().toLowerCase() === words.trim().toLowerCase());
    if (same) renamed.set(oldId, same.id);
  }
  let favorites = 0;
  for (const id of payload.f) {
    const here = renamed.get(id) ?? id;
    if (id.startsWith("mine-") && !renamed.has(id)) continue;
    if (!stores.favorites.has(here)) { stores.favorites.toggle(here); favorites++; }
  }
  return { favorites, questions };
}
