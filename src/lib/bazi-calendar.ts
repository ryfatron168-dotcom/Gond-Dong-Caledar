export type BaZiDate = {
  gregorian: Date;
  lunarYear: number;
  lunarMonth: number;
  lunarDay: number;
  lunarMonthName: string;
  isLeapMonth: boolean;
  stemIndex: number;
  branchIndex: number;
  cycleIndex: number;
  stemChinese: string;
  stemElementKhmer: string;
  stemPolarity: "+" | "-";
  branchKhmer: string;
  branchPinyin: string;
  branchChinese: string;
  chineseName: string;
  displayNameKhmer: string;
};

const khmerMonths = [
  "មករា",
  "កុម្ភៈ",
  "មីនា",
  "មេសា",
  "ឧសភា",
  "មិថុនា",
  "កក្កដា",
  "សីហា",
  "កញ្ញា",
  "តុលា",
  "វិច្ឆិកា",
  "ធ្នូ",
];

const khmerWeekdays = ["អាទិត្យ", "ចន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];
const khmerDigits = ["០", "១", "២", "៣", "៤", "៥", "៦", "៧", "៨", "៩"];

function toKhmerNumerals(value: number): string {
  return String(value).replace(/\d/g, (digit) => khmerDigits[Number(digit)]);
}

const stems = [
  { chinese: "甲", element: "ឈើ", polarity: "+" },
  { chinese: "乙", element: "ឈើ", polarity: "-" },
  { chinese: "丙", element: "ភ្លើង", polarity: "+" },
  { chinese: "丁", element: "ភ្លើង", polarity: "-" },
  { chinese: "戊", element: "ដី", polarity: "+" },
  { chinese: "己", element: "ដី", polarity: "-" },
  { chinese: "庚", element: "មាស", polarity: "+" },
  { chinese: "辛", element: "មាស", polarity: "-" },
  { chinese: "壬", element: "ទឹក", polarity: "+" },
  { chinese: "癸", element: "ទឹក", polarity: "-" },
] as const;

const branches = [
  { khmer: "ជូត", pinyin: "Zi", chinese: "子" },
  { khmer: "ឆ្លូវ", pinyin: "Chou", chinese: "丑" },
  { khmer: "ខាល", pinyin: "Yin", chinese: "寅" },
  { khmer: "ថោះ", pinyin: "Mao", chinese: "卯" },
  { khmer: "រោង", pinyin: "Chen", chinese: "辰" },
  { khmer: "ម្សាញ់", pinyin: "Si", chinese: "巳" },
  { khmer: "មមី", pinyin: "Wu", chinese: "午" },
  { khmer: "មមែ", pinyin: "Wei", chinese: "未" },
  { khmer: "វក", pinyin: "Shen", chinese: "申" },
  { khmer: "រកា", pinyin: "You", chinese: "酉" },
  { khmer: "ច", pinyin: "Xu", chinese: "戌" },
  { khmer: "កុរ", pinyin: "Hai", chinese: "亥" },
] as const;

const lunarFormatter = new Intl.DateTimeFormat("en-u-ca-chinese", {
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

const lunarMonthBranches = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0, 1] as const;

function getLunarParts(date: Date) {
  if (!Number.isFinite(date.getTime())) throw new RangeError("Invalid calendar date.");
  const parts = lunarFormatter.formatToParts(date);
  const monthPart = parts.find((part) => part.type === "month")?.value;
  const dayPart = parts.find((part) => part.type === "day")?.value;
  const yearPart =
    parts.find((part) => (part.type as string) === "relatedYear")?.value ??
    parts.find((part) => part.type === "year")?.value;
  const lunarMonth = Number.parseInt(monthPart ?? "", 10);
  const lunarDay = Number.parseInt(dayPart ?? "", 10);
  const lunarYear = Number.parseInt(yearPart ?? "", 10);
  if (
    !Number.isInteger(lunarMonth) ||
    lunarMonth < 1 ||
    lunarMonth > 12 ||
    !Number.isInteger(lunarDay) ||
    !Number.isInteger(lunarYear)
  ) {
    throw new Error("This browser does not support the Chinese lunar calendar.");
  }
  return {
    lunarYear,
    lunarMonth,
    lunarDay,
    lunarMonthName: monthPart ?? String(lunarMonth),
    isLeapMonth: /bis/i.test(monthPart ?? ""),
  };
}

function julianDayNumber(date: Date): number {
  const utcMidnight = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor(utcMidnight / 86_400_000) + 2_440_588;
}

export function getBaZiDate(date: Date): BaZiDate {
  const lunar = getLunarParts(date);
  const cycleIndex = ((julianDayNumber(date) + 49) % 60 + 60) % 60;
  const stemIndex = cycleIndex % 10;
  const branchIndex = cycleIndex % 12;
  const stem = stems[stemIndex];
  const branch = branches[branchIndex];

  return {
    gregorian: date,
    ...lunar,
    stemIndex,
    branchIndex,
    cycleIndex,
    stemChinese: stem.chinese,
    stemElementKhmer: stem.element,
    stemPolarity: stem.polarity,
    branchKhmer: branch.khmer,
    branchPinyin: branch.pinyin,
    branchChinese: branch.chinese,
    chineseName: `${stem.chinese}${branch.chinese}`,
    displayNameKhmer: `${stem.element}${stem.polarity} ${branch.khmer}`,
  };
}

export function getLunarMonthBranch(monthNumber: number) {
  if (!Number.isInteger(monthNumber) || monthNumber < 1 || monthNumber > 12) {
    throw new RangeError("Lunar month must be between 1 and 12.");
  }
  return branches[lunarMonthBranches[monthNumber - 1]];
}

export function getLunarBaZiPillarsKhmer(
  date: BaZiDate,
): { label: string; branch: string }[] {
  const yearCycleIndex = ((date.lunarYear - 4) % 60 + 60) % 60;
  const yearStemIndex = yearCycleIndex % 10;
  const yearBranchIndex = yearCycleIndex % 12;
  const monthStemIndex = (
    (yearStemIndex % 5) * 2 + 2 + date.lunarMonth - 1
  ) % 10;
  const monthBranchIndex = lunarMonthBranches[date.lunarMonth - 1];
  const pillar = (label: string, stemIndex: number, branchIndex: number) => ({
    label: `${label}${stems[stemIndex].element}${stems[stemIndex].polarity}`,
    branch: branches[branchIndex].khmer,
  });

  return [
    pillar("ថ្ងៃ", date.stemIndex, date.branchIndex),
    pillar("ខែ", monthStemIndex, monthBranchIndex),
    pillar("ឆ្នាំ", yearStemIndex, yearBranchIndex),
  ];
}

export function formatLunarBaZiPillarsKhmer(date: BaZiDate): string {
  return getLunarBaZiPillarsKhmer(date)
    .map(({ label, branch }) => `${label} ${branch}`)
    .join(" · ");
}

export function formatKhmerDate(date: Date): string {
  if (!Number.isFinite(date.getTime())) throw new RangeError("Invalid calendar date.");
  return `ថ្ងៃទី${date.getDate()} ខែ${khmerMonths[date.getMonth()]} ឆ្នាំ${date.getFullYear()}`;
}

export function formatKhmerDateWithWeekday(date: Date): string {
  if (!Number.isFinite(date.getTime())) throw new RangeError("Invalid calendar date.");
  return `ថ្ងៃ${khmerWeekdays[date.getDay()]} ទី${toKhmerNumerals(date.getDate())} ខែ${khmerMonths[date.getMonth()]} ឆ្នាំ${toKhmerNumerals(date.getFullYear())}`;
}

export function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function monthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function fromDateInput(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const result = new Date(year, month - 1, day);
  if (
    result.getFullYear() !== year ||
    result.getMonth() !== month - 1 ||
    result.getDate() !== day
  ) {
    return null;
  }
  return result;
}

export function withClampedDay(year: number, monthIndex: number, day: number): Date {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(monthIndex) ||
    monthIndex < 0 ||
    monthIndex > 11 ||
    !Number.isInteger(day) ||
    day < 1
  ) {
    throw new RangeError("Invalid calendar date parts.");
  }
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return new Date(year, monthIndex, Math.min(day, lastDay));
}

export const branchNames = branches;
