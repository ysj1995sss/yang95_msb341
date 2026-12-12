import { describe, expect, it } from "vitest";
import type { KeyValueStore } from "./utils/storage";
import { countDay, daysBetween, liveStreak, loadStreak, milestoneAt, nextMilestone, NO_STREAK, saveStreak } from "./utils/streak";

describe("Question of the Day streak", () => {
  it("counts days in a row, once per day, and keeps the best run", () => {
    let s = countDay(NO_STREAK, "2026-12-01");
    expect(s).toEqual({ current: 1, best: 1, last: "2026-12-01", total: 1 });
    s = countDay(s, "2026-12-01");
    expect(s.current).toBe(1);
    s = countDay(countDay(s, "2026-12-02"), "2026-12-03");
    expect([s.current, s.best, s.total]).toEqual([3, 3, 3]);
    s = countDay(s, "2026-12-05");
    expect([s.current, s.best, s.total]).toEqual([1, 3, 4]);
  });

  it("crosses month and year ends and leap days", () => {
    expect(daysBetween("2026-12-31", "2027-01-01")).toBe(1);
    expect(daysBetween("2028-02-28", "2028-02-29")).toBe(1);
    expect(daysBetween("2028-02-29", "2028-03-01")).toBe(1);
    expect(countDay({ current: 4, best: 4, last: "2026-12-31", total: 4 }, "2027-01-01").current).toBe(5);
  });

  it("stays alive until the end of the day after, then reads as zero", () => {
    const s = { current: 6, best: 6, last: "2026-12-08", total: 6 };
    expect(liveStreak(s, "2026-12-08")).toBe(6);
    expect(liveStreak(s, "2026-12-09")).toBe(6);
    expect(liveStreak(s, "2026-12-10")).toBe(0);
    expect(liveStreak(NO_STREAK, "2026-12-10")).toBe(0);
  });

  it("ignores a clock that goes backwards", () => {
    const s = { current: 2, best: 2, last: "2026-12-08", total: 2 };
    expect(countDay(s, "2026-12-01")).toBe(s);
  });

  it("marks 7, 30, 100 and 365 days, and names the next one to aim for", () => {
    expect([6, 7, 8, 30, 100, 365].map(milestoneAt)).toEqual([undefined, 7, undefined, 30, 100, 365]);
    expect([0, 7, 29, 99, 364, 400].map(nextMilestone)).toEqual([7, 30, 30, 100, 365, undefined]);
  });

  it("is kept on the device and survives bad data", () => {
    const map = new Map<string, string>();
    const store: KeyValueStore = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
    expect(loadStreak(store)).toEqual(NO_STREAK);
    saveStreak({ current: 3, best: 5, last: "2026-12-09", total: 9 }, store);
    expect(loadStreak(store)).toEqual({ current: 3, best: 5, last: "2026-12-09", total: 9 });
    map.set("closer.daily.streak", JSON.stringify({ current: -1, best: "x", last: "yesterday" }));
    expect(loadStreak(store)).toEqual(NO_STREAK);
    expect(loadStreak(null)).toEqual(NO_STREAK);
  });
});
