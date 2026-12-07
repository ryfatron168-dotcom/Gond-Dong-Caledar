import { dateKey, getBaZiDate } from "../lib/bazi-calendar";
import { findDongGongRecord } from "../lib/dong-gong-loader";
import {
  getBaZiElementKey,
  getRatingFilterKey,
  type RatingFilterKey,
} from "../lib/dong-gong-rating";
import type { DongGongRecord } from "../lib/dong-gong-types";

type CalendarGridProps = {
  month: Date;
  selectedDate: Date;
  records: DongGongRecord[];
  savedDateKeys: ReadonlySet<string>;
  ratingFilter: RatingFilterKey;
  onSelectDate: (date: Date) => void;
};

export const weekdays = ["អាទិត្យ", "ចន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];

export function getVisibleCalendarDates(month: Date): Date[] {
  const firstDayOffset = new Date(month.getFullYear(), month.getMonth(), 1).getDay();
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const rows = Math.ceil((firstDayOffset + count) / 7);
  return Array.from(
    { length: rows * 7 },
    (_, index) =>
      new Date(month.getFullYear(), month.getMonth(), index - firstDayOffset + 1),
  );
}

export function CalendarGrid({
  month,
  selectedDate,
  records,
  savedDateKeys,
  ratingFilter,
  onSelectDate,
}: CalendarGridProps) {
  const dates = getVisibleCalendarDates(month);
  const rows = dates.length / 7;

  return (
    <section className="calendar-card" aria-label="ប្រតិទិនប្រចាំខែ">
      <div className="weekday-row" aria-hidden="true">
        {weekdays.map((weekday) => (
          <div className="weekday" key={weekday}>{weekday}</div>
        ))}
      </div>
      <div className="calendar-grid" style={{ "--calendar-rows": rows } as React.CSSProperties}>
        {dates.map((date) => {
          const bazi = getBaZiDate(date);
          const record = findDongGongRecord(records, bazi);
          const elementRating = record?.elements_rating[
            getBaZiElementKey(bazi.stemElementKhmer)
          ];
          const isSelected = dateKey(date) === dateKey(selectedDate);
          const isToday = dateKey(date) === dateKey(new Date());
          const isOutsideMonth = date.getMonth() !== month.getMonth();
          const isSaved = savedDateKeys.has(dateKey(date));
          const ratingFilterKey = getRatingFilterKey(elementRating?.emoji);
          const matchesFilter = ratingFilter === "all" || ratingFilterKey === ratingFilter;
          const isDimmedByFilter = ratingFilter !== "all" && !matchesFilter && !isSelected;
          return (
            <button
              className={`day-cell${isSelected ? " selected" : ""}${isToday ? " today" : ""}${isOutsideMonth ? " outside-month" : ""}${isSaved ? " saved" : ""}${ratingFilter !== "all" && matchesFilter ? " rating-match" : ""}${isDimmedByFilter ? " rating-dimmed" : ""}`}
              key={dateKey(date)}
              type="button"
              onClick={() => onSelectDate(date)}
              aria-pressed={isSelected}
              aria-label={`${isOutsideMonth ? "ថ្ងៃខែក្បែរ " : ""}${date.getDate()} ${bazi.displayNameKhmer}${isToday ? " ថ្ងៃនេះ" : ""}${elementRating ? ` ${elementRating.label_khmer}` : ""}${isSaved ? " បានរក្សាទុក" : ""}`}
            >
              <span className="date-number">{date.getDate()}</span>
              <span className="bazi-name">{bazi.displayNameKhmer}</span>
              <span className="bazi-chinese">{bazi.chineseName}</span>
              {/* <span className="bazi-chinese">{bazi.chineseName} · {bazi.branchPinyin}</span> */}
              <span className="rating-icon" aria-hidden="true">{elementRating?.emoji}</span>
              {isSaved && <span className="saved-day-marker" aria-hidden="true">🔖</span>}
            </button>
          );
        })}
      </div>
    </section>
  );
}
