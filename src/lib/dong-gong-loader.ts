import { readAllRecords, replaceRecords } from "./db";
import { getLunarMonthBranch, type BaZiDate } from "./bazi-calendar";
import type { DongGongRecord, Rating } from "./dong-gong-types";

const DATA_URL = `${import.meta.env.BASE_URL}data/dong_gong_master_v6.json`;

function isRecord(value: unknown): value is DongGongRecord {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Partial<DongGongRecord>;
  const isRating = (rating: unknown): rating is Rating => {
    if (typeof rating !== "object" || rating === null) return false;
    const candidate = rating as Partial<Rating>;
    return (
      typeof candidate.emoji === "string" &&
      typeof candidate.status === "string" &&
      typeof candidate.label_khmer === "string" &&
      (candidate.status === "unavailable"
        ? candidate.score === null
        : typeof candidate.score === "number" && Number.isFinite(candidate.score))
    );
  };
  return (
    Number.isInteger(item.id) &&
    (item.id ?? 0) >= 1 &&
    (item.id ?? 0) <= 144 &&
    typeof item.month_branch?.month_number === "number" &&
    item.month_branch.month_number >= 1 &&
    item.month_branch.month_number <= 12 &&
    typeof item.month_branch.chinese === "string" &&
    typeof item.month_branch.khmer === "string" &&
    typeof item.month_branch.english === "string" &&
    typeof item.month_branch.pinyin === "string" &&
    typeof item.day_branch?.chinese === "string" &&
    typeof item.day_branch.khmer === "string" &&
    typeof item.day_branch.english === "string" &&
    typeof item.day_branch.pinyin === "string" &&
    typeof item.day_officer?.khmer === "string" &&
    typeof item.day_officer.english === "string" &&
    typeof item.day_officer.pinyin === "string" &&
    typeof item.day_officer.chinese === "string" &&
    isRating(item.elements_rating?.wood) &&
    isRating(item.elements_rating?.fire) &&
    isRating(item.elements_rating?.earth) &&
    isRating(item.elements_rating?.metal) &&
    isRating(item.elements_rating?.water) &&
    typeof item.original_book_text === "string"
  );
}

export function validateMasterData(value: unknown): DongGongRecord[] {
  if (!Array.isArray(value) || value.length !== 144 || !value.every(isRecord)) {
    throw new Error("ទិន្នន័យមេត្រូវមានកំណត់ត្រាត្រឹមត្រូវចំនួន ១៤៤។");
  }
  const ids = new Set(value.map((record) => record.id));
  const branches = new Set(["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]);
  if (value.some((record) => !branches.has(record.day_branch.chinese))) {
    throw new Error("ទិន្នន័យមេមានសាខាថ្ងៃមិនត្រឹមត្រូវ។");
  }
  if (
    value.some(
      (record) =>
        record.month_branch.chinese !==
        getLunarMonthBranch(record.month_branch.month_number).chinese,
    )
  ) {
    throw new Error("ទិន្នន័យមេមានសាខាខែមិនត្រូវនឹងលេខខែចន្ទគតិ។");
  }
  const pairs = new Set(
    value.map(
      (record) =>
        `${record.month_branch.month_number}:${record.day_branch.chinese}`,
    ),
  );
  if (ids.size !== 144 || pairs.size !== 144) {
    throw new Error("ទិន្នន័យមេមានលេខសម្គាល់ ឬគូខែ/សាខាថ្ងៃស្ទួន។");
  }
  return value;
}

export async function loadDongGongRecords(): Promise<DongGongRecord[]> {
  const cached = await readAllRecords();

  let response: Response;
  try {
    response = await fetch(DATA_URL, { cache: "no-store" });
  } catch (error) {
    if (cached.length === 144) return validateMasterData(cached);
    throw error;
  }
  if (response.status === 404) {
    throw new Error(
      "មិនទាន់មានទិន្នន័យដុងហ្គុងទេ។ សូមដាក់ឯកសារ dong_gong_master_v6.json ក្នុងថត public/data/។",
    );
  }
  if (!response.ok) {
    throw new Error(`មិនអាចអានទិន្នន័យប្រតិទិនបានទេ (HTTP ${response.status})។`);
  }

  let raw: unknown;
  try {
    raw = await response.json();
  } catch {
    throw new Error("ឯកសារទិន្នន័យដុងហ្គុងមិនមែនជា JSON ត្រឹមត្រូវទេ។");
  }
  const records = validateMasterData(raw);
  await replaceRecords(records);
  return records;
}

export function findDongGongRecord(
  records: DongGongRecord[],
  baziDate: Pick<BaZiDate, "lunarMonth" | "branchChinese">,
): DongGongRecord | undefined {
  const monthBranchChinese = getLunarMonthBranch(baziDate.lunarMonth).chinese;
  return records.find(
    (record) =>
      record.month_branch.chinese === monthBranchChinese &&
      record.day_branch.chinese === baziDate.branchChinese,
  );
}
