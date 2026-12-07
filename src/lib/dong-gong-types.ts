export type Rating = {
  emoji: string;
  status: string;
  score: number | null;
  label_khmer: string;
};

export type DongGongRecord = {
  id: number;
  month_branch: {
    month_number: number;
    khmer: string;
    english: string;
    pinyin: string;
    chinese: string;
  };
  day_branch: {
    khmer: string;
    english: string;
    pinyin: string;
    chinese: string;
  };
  day_officer: {
    khmer: string;
    english: string;
    pinyin: string;
    chinese: string;
  };
  elements_rating: {
    wood: Rating;
    fire: Rating;
    earth: Rating;
    metal: Rating;
    water: Rating;
  };
  original_book_text: string;
};

export type DataStatus = "loading" | "ready" | "missing" | "invalid" | "error";
