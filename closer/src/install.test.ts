import { describe, expect, it } from "vitest";
import { inAppName, phoneBrowser } from "./utils/browser";
import { createCustomStore } from "./utils/custom";
import { installMode } from "./utils/install";
import { shouldOfferInstallCard } from "./utils/installCard";
import { clearSavedRounds, saveLastPlayed } from "./utils/resume";
import { createFavoritesStore, read, type RemovableStore } from "./utils/storage";
import { applyTransferCode, makeTransferCode, readTransferCode } from "./utils/transfer";

const UA = {
  safari: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
  iosChrome: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/130.0 Mobile/15E148 Safari/604.1",
  iosFirefox: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/132.0 Mobile/15E148 Safari/605.1.15",
  instagram: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0",
  facebookAndroid: "Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/480.0;]",
  tiktok: "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 musical_ly_2023",
  chrome: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36",
  samsung: "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0 Mobile Safari/537.36",
  androidFirefox: "Mozilla/5.0 (Android 14; Mobile; rv:132.0) Gecko/132.0 Firefox/132.0",
  desktop: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36",
};

function memory(): RemovableStore {
  const map = new Map<string, string>();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v), removeItem: (k) => void map.delete(k), get length() { return map.size; }, key: (i) => [...map.keys()][i] ?? null };
}

describe("which browser", () => {
  it("tells the phone browsers apart, so the steps match the buttons on screen", () => {
    expect(phoneBrowser(UA.safari)).toBe("ios-safari");
    expect(phoneBrowser(UA.iosChrome)).toBe("ios-chrome");
    expect(phoneBrowser(UA.iosFirefox)).toBe("ios-firefox");
    expect(phoneBrowser(UA.chrome)).toBe("android-chrome");
    expect(phoneBrowser(UA.samsung)).toBe("samsung");
    expect(phoneBrowser(UA.androidFirefox)).toBe("android-firefox");
    expect(phoneBrowser(UA.desktop)).toBe("other");
    expect(phoneBrowser("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/18.0 Safari/605.1.15", "MacIntel", 5)).toBe("ios-safari");
  });

  it("names the app around an in-app browser", () => {
    expect(inAppName(UA.instagram)).toBe("Instagram");
    expect(inAppName(UA.facebookAndroid)).toBe("Facebook");
    expect(inAppName(UA.tiktok)).toBe("TikTok");
    for (const ua of [UA.safari, UA.iosChrome, UA.chrome, UA.samsung, UA.desktop]) expect(inAppName(ua), ua).toBeNull();
    expect(phoneBrowser(UA.instagram)).toBe("in-app");
  });

  it("gives an in-app browser its own install mode, but an installed app or a real prompt still wins", () => {
    const env = { standalone: false, hasPrompt: false };
    expect(installMode({ ...env, userAgent: UA.instagram })).toBe("in-app");
    expect(installMode({ ...env, userAgent: UA.facebookAndroid })).toBe("in-app");
    expect(installMode({ ...env, userAgent: UA.safari })).toBe("ios");
    expect(installMode({ ...env, userAgent: UA.samsung })).toBe("android");
    expect(installMode({ ...env, standalone: true, userAgent: UA.instagram })).toBe("installed");
  });
});

describe("install card", () => {
  it("is on a phone's Home from the first visit, and elsewhere once someone has played", () => {
    const base = { mode: "ios" as const, started: false, dismissed: false };
    expect(shouldOfferInstallCard({ ...base, onHome: true })).toBe(true);
    expect(shouldOfferInstallCard({ ...base, onHome: false })).toBe(false);
    expect(shouldOfferInstallCard({ ...base, started: true })).toBe(true);
    expect(shouldOfferInstallCard({ ...base, mode: "in-app", onHome: true })).toBe(true);
    expect(shouldOfferInstallCard({ ...base, onHome: true, dismissed: true })).toBe(false);
    expect(shouldOfferInstallCard({ ...base, mode: "installed", onHome: true })).toBe(false);
  });

  it("keeps knowing someone has played after a new visit clears their rounds", () => {
    const store = memory();
    saveLastPlayed("play:love", store);
    clearSavedRounds(store);
    expect(read("closer.last", store)).toBeNull();
    expect(read("closer.playedOnce", store)).toBe(true);
  });
});

describe("transfer code", () => {
  const setup = () => {
    const store = memory();
    let t = 0;
    return { favorites: createFavoritesStore(store), custom: createCustomStore(store, () => new Date(1_700_000_000_000 + ++t * 1000)) };
  };

  it("carries favorites and own questions, including a favorite on an own question, to another browser", () => {
    const from = setup();
    const own = from.custom.add("What song always cheers you up?", 1);
    if (!own.ok) throw new Error(own.reason);
    from.custom.add("Who taught you the most about kindness?", 3);
    from.favorites.toggle("love-1");
    from.favorites.toggle("trivia-food-3");
    from.favorites.toggle(own.question.id);
    const code = makeTransferCode(from.favorites.get(), from.custom.get());
    expect(code).toMatch(/^CLOSER1\.[A-Za-z0-9_-]+$/);

    const to = setup();
    to.custom.add("A question already here?", 2);
    const result = applyTransferCode(`  ${code.slice(0, 20)}\n${code.slice(20)} `, to);
    expect(result).toEqual({ favorites: 3, questions: 2 });
    expect(to.custom.get().map((q) => q.text)).toEqual(["A question already here?", "What song always cheers you up?", "Who taught you the most about kindness?"]);
    const moved = to.custom.get().find((q) => q.text.startsWith("What song"))!;
    expect(to.favorites.has(moved.id)).toBe(true);
    expect(to.favorites.has("love-1") && to.favorites.has("trivia-food-3")).toBe(true);
    // Pasting again adds nothing, and nothing is removed.
    expect(applyTransferCode(code, to)).toEqual({ favorites: 0, questions: 0 });
    expect(to.favorites.get()).toHaveLength(3);
  });

  it("keeps accents and emoji intact", () => {
    const from = setup();
    from.custom.add("¿Cuál es tu recuerdo favorito? 🎉", 2);
    const read = readTransferCode(makeTransferCode([], from.custom.get()));
    expect(read?.m[0]?.[1]).toBe("¿Cuál es tu recuerdo favorito? 🎉");
  });

  it("rejects anything that isn't a code, without changing anything", () => {
    const to = setup();
    for (const junk of ["", "hello", "CLOSER1.", "CLOSER1.!!!", "CLOSER2.eyJmIjpbXX0", "CLOSER1." + btoa("not json")]) {
      expect(applyTransferCode(junk, to), junk).toBeNull();
    }
    expect(applyTransferCode("CLOSER1." + btoa(JSON.stringify({ f: [1, "love-2"], m: [["x", "Too", 9], "bad"] })), to)).toEqual({ favorites: 1, questions: 0 });
    expect(to.custom.get()).toHaveLength(0);
  });
});
