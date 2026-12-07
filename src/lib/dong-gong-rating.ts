import type { DongGongRecord } from "./dong-gong-types";

type ElementKey = keyof DongGongRecord["elements_rating"];

export const ratingFilters = [
  { key: "all", label: "ទាំងអស់", emoji: null },
  { key: "excellent", label: "⭐ ល្អណាស់", emoji: "⭐" },
  { key: "good", label: "👍 ល្អ", emoji: "👍" },
  { key: "medium", label: "😎 មធ្យម", emoji: "😎" },
  { key: "poor", label: "👎 មិនសូវល្អ", emoji: "👎" },
  { key: "forbidden", label: "❌ ហាម", emoji: "❌" },
  { key: "unavailable", label: "មិនមានក្នុងសៀវភៅ", emoji: "—" },
] as const;

export type RatingFilterKey = (typeof ratingFilters)[number]["key"];

const elementKeysByKhmer: Record<string, ElementKey> = {
  "ឈើ": "wood",
  "ភ្លើង": "fire",
  "ដី": "earth",
  "មាស": "metal",
  "ទឹក": "water",
};

export function getBaZiElementKey(stemElementKhmer: string): ElementKey {
  const key = elementKeysByKhmer[stemElementKhmer];
  if (!key) {
    throw new RangeError(`Unsupported BaZi stem element: ${stemElementKhmer}`);
  }
  return key;
}

export function getRatingFilterKey(emoji: string | undefined): Exclude<RatingFilterKey, "all"> | null {
  const filter = ratingFilters.find((item) => item.emoji === emoji);
  return filter && filter.key !== "all" ? filter.key : null;
}
