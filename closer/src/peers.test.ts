import { describe, expect, it } from "vitest";
import { gentleStart } from "./components/SessionView";
import { savedDates, toggleSavedDate } from "./utils/savedDates";

describe("peer feedback", () => {
  it("starts teams and families on Fun & Light, everyone else on the mix, and never changes a quiz", () => {
    const pool = [{ depth: 1 }, { depth: 3 }];
    expect(gentleStart("team", pool, false)).toBe(1);
    expect(gentleStart("family", pool, false)).toBe(1);
    expect(gentleStart("couple", pool, false)).toBe("mix");
    expect(gentleStart("everyone", pool, false)).toBe("mix");
    expect(gentleStart("team", pool, true)).toBe("mix");
    expect(gentleStart("team", [{ depth: 3 }], false)).toBe("mix");
  });

  it("saves and removes a date idea by its wording", () => {
    expect(toggleSavedDate("Build a blanket fort.")).toBe(true);
    expect(toggleSavedDate("Take a night walk.")).toBe(true);
    expect(savedDates.get()).toEqual(["Build a blanket fort.", "Take a night walk."]);
    expect(toggleSavedDate("Build a blanket fort.")).toBe(false);
    expect(savedDates.get()).toEqual(["Take a night walk."]);
  });
});
