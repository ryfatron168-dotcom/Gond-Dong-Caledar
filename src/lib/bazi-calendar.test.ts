import { describe, expect, it } from "vitest";
import {
  dateKey,
  fromDateInput,
  formatKhmerDate,
  formatKhmerDateWithWeekday,
  formatLunarBaZiPillarsKhmer,
  getBaZiDate,
  getLunarBaZiPillarsKhmer,
  getLunarMonthBranch,
  withClampedDay,
} from "./bazi-calendar";
import masterRecords from "../../public/data/dong_gong_master_v6.json";
import {
  findDongGongRecord,
  validateMasterData,
} from "./dong-gong-loader";
import { getBaZiElementKey } from "./dong-gong-rating";
import { getVisibleCalendarDates } from "../components/CalendarGrid";

describe("BaZi calendar", () => {
  it("converts Gregorian dates to Chinese lunar dates locally", () => {
    const newYear = getBaZiDate(new Date(2024, 1, 10));
    expect(newYear.lunarYear).toBe(2024);
    expect(newYear.lunarMonth).toBe(1);
    expect(newYear.lunarDay).toBe(1);
  });

  it("uses the established Jia-Zi day-cycle anchor", () => {
    const anchor = getBaZiDate(new Date(2000, 0, 7));
    expect(anchor.cycleIndex).toBe(0);
    expect(anchor.chineseName).toBe("甲子");
  });

  it("maps lunar month one to the Tiger month branch", () => {
    expect(getLunarMonthBranch(1)).toMatchObject({ khmer: "ខាល", chinese: "寅" });
    expect(() => getLunarMonthBranch(13)).toThrow(RangeError);
  });

  it("parses valid local date input without timezone shifts", () => {
    const date = fromDateInput("2024-02-10");
    expect(date && dateKey(date)).toBe("2024-02-10");
    expect(fromDateInput("2024-02-30")).toBeNull();
  });

  it("formats Gregorian dates in Khmer with Arabic numerals", () => {
    expect(formatKhmerDate(new Date(2026, 11, 5))).toBe(
      "ថ្ងៃទី5 ខែធ្នូ ឆ្នាំ2026",
    );
  });

  it("formats meaning-card dates with the Khmer weekday and numerals", () => {
    expect(formatKhmerDateWithWeekday(new Date(2026, 11, 7))).toBe(
      "ថ្ងៃចន្ទ ទី៧ ខែធ្នូ ឆ្នាំ២០២៦",
    );
  });

  it("formats day, lunar month, and lunar year pillars in Khmer", () => {
    expect(formatLunarBaZiPillarsKhmer(getBaZiDate(new Date(2024, 1, 10)))).toBe(
      "ថ្ងៃឈើ+ រោង · ខែភ្លើង+ ខាល · ឆ្នាំឈើ+ រោង",
    );
  });

  it("provides BaZi pillar labels and branches as three table columns", () => {
    expect(getLunarBaZiPillarsKhmer(getBaZiDate(new Date(2024, 1, 10)))).toEqual([
      { label: "ថ្ងៃឈើ+", branch: "រោង" },
      { label: "ខែភ្លើង+", branch: "ខាល" },
      { label: "ឆ្នាំឈើ+", branch: "រោង" },
    ]);
  });

  it("keeps the selected day valid when changing year or month", () => {
    expect(withClampedDay(2024, 1, 31).getDate()).toBe(29);
    expect(withClampedDay(2023, 1, 31).getDate()).toBe(28);
  });

  it("fills calendar weeks with selectable dates from adjacent months", () => {
    const dates = getVisibleCalendarDates(new Date(2026, 11, 1));
    expect(dates).toHaveLength(35);
    expect(dateKey(dates[0])).toBe("2026-11-29");
    expect(dateKey(dates[2])).toBe("2026-12-01");
    expect(dateKey(dates[34])).toBe("2027-01-02");
  });

  it("validates and resolves all supplied master records", () => {
    const records = validateMasterData(masterRecords);
    expect(records).toHaveLength(144);
    const newYear = getBaZiDate(new Date(2024, 1, 10));
    const record = findDongGongRecord(records, newYear);
    expect(record?.day_branch.chinese).toBe(newYear.branchChinese);
    expect(record?.month_branch.chinese).toBe(
      getLunarMonthBranch(newYear.lunarMonth).chinese,
    );
    expect(records.find((item) => item.id === 4)?.elements_rating).toMatchObject({
      wood: { status: "unavailable", score: null },
      fire: { status: "unavailable", score: null },
      earth: { status: "unavailable", score: null },
      metal: { status: "unavailable", score: null },
      water: { status: "unavailable", score: null },
    });
    const invalidUnavailableScore = records.map((item) =>
      item.id === 4
        ? {
            ...item,
            elements_rating: {
              ...item.elements_rating,
              wood: { ...item.elements_rating.wood, score: 2 },
            },
          }
        : item,
    );
    expect(() => validateMasterData(invalidUnavailableScore)).toThrow();
    const firstTigerDayRecord = findDongGongRecord(records, {
      lunarMonth: 1,
      branchChinese: "寅",
    });
    expect(firstTigerDayRecord?.day_officer.pinyin).toBe("Jian");
    expect(() => validateMasterData(records.slice(1))).toThrow();

    const inconsistentMonthBranch = records.map((item, index) =>
      index === 0
        ? { ...item, month_branch: { ...item.month_branch, chinese: "丑" } }
        : item,
    );
    expect(() => validateMasterData(inconsistentMonthBranch)).toThrow();
  });

  it("uses the BaZi stem element rating for the December 18, 2026 summary", () => {
    const records = validateMasterData(masterRecords);
    const baziDate = getBaZiDate(new Date(2026, 11, 18));
    const record = findDongGongRecord(records, baziDate);

    expect(baziDate.stemElementKhmer).toBe("ភ្លើង");
    expect(getBaZiElementKey(baziDate.stemElementKhmer)).toBe("fire");
    expect(record?.elements_rating.fire).toMatchObject({
      emoji: "👍",
      status: "good",
      score: 4,
    });
  });
});
