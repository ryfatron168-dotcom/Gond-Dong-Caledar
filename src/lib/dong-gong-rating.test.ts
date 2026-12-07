import { describe, expect, it } from "vitest";
import { getRatingFilterKey } from "./dong-gong-rating";

describe("getRatingFilterKey", () => {
  it.each([
    ["⭐", "excellent"],
    ["👍", "good"],
    ["😎", "medium"],
    ["👎", "poor"],
    ["❌", "forbidden"],
    ["—", "unavailable"],
  ] as const)("maps %s to %s", (emoji, expected) => {
    expect(getRatingFilterKey(emoji)).toBe(expected);
  });

  it("returns null for missing or unknown ratings", () => {
    expect(getRatingFilterKey(undefined)).toBeNull();
    expect(getRatingFilterKey("❔")).toBeNull();
  });
});
