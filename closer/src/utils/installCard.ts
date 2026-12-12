import type { InstallMode } from "./install";
import type { Route } from "./router";
import { createSetting, isBoolean, type Setting } from "./settings";
import { browserStore, type KeyValueStore } from "./storage";
import { showsTabBar } from "./tabbar";

/** Whether the person has closed the install card, kept on the device so it never comes back. */
export const createInstallCardDismissed = (store: KeyValueStore | null = browserStore()): Setting<boolean> =>
  createSetting<boolean>("closer.installCard.dismissed", false, isBoolean, store);
export const installCardDismissed = createInstallCardDismissed();

/** The "Install Closer" card is on a phone's Home from the first visit, and on the other main pages once
 *  someone has played (they know what they'd be installing), until they close it or install. */
export const createPlayedOnce = (store: KeyValueStore | null = browserStore()): Setting<boolean> =>
  createSetting<boolean>("closer.playedOnce", false, isBoolean, store);
export const playedOnce = createPlayedOnce();

export function shouldOfferInstallCard(input: { mode: InstallMode; started: boolean; dismissed: boolean; onHome?: boolean }): boolean {
  if (input.dismissed || !(input.started || input.onHome)) return false;
  return input.mode === "prompt" || input.mode === "ios" || input.mode === "android" || input.mode === "in-app";
}

/** The pages the card may sit on: the main pages (the ones with the tab bar), except About, which
 *  has its own "Install Closer" section. */
export const installCardFitsPage = (route: Route): boolean => showsTabBar(route) && route.page !== "about";
