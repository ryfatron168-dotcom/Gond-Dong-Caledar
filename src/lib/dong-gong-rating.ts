import type { DongGongRecord } from "./dong-gong-types";

type ElementKey = keyof DongGongRecord["elements_rating"];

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
