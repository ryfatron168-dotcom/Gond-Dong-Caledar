import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarGrid, getVisibleCalendarDates, weekdays } from "../components/CalendarGrid";
import { DayMeaningCard } from "../components/DayMeaningCard";
import {
  dateKey,
  fromDateInput,
  formatKhmerDate,
  formatKhmerDateWithWeekday,
  getBaZiDate,
  getLunarMonthBranch,
  withClampedDay,
} from "../lib/bazi-calendar";
import { deleteSavedDate, readSavedDates, saveDate, type SavedDate } from "../lib/db";
import { findDongGongRecord, loadDongGongRecords } from "../lib/dong-gong-loader";
import {
  getBaZiElementKey,
  getRatingFilterKey,
  ratingFilters,
  type RatingFilterKey,
} from "../lib/dong-gong-rating";
import type { DataStatus, DongGongRecord } from "../lib/dong-gong-types";

const monthNames = [
  "មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា",
  "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ",
];

const elementDetails = [
  { key: "wood", icon: "🌲", name: "ឈើ" },
  { key: "fire", icon: "🔥", name: "ភ្លើង" },
  { key: "earth", icon: "⛰️", name: "ដី" },
  { key: "metal", icon: "🪙", name: "មាស" },
  { key: "water", icon: "💧", name: "ទឹក" },
] as const;

function monthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

function moveMonth(date: Date, delta: number) {
  return new Date(date.getFullYear(), date.getMonth() + delta, 1);
}

export default function App() {
  const today = useMemo(() => new Date(), []);
  const [selectedDate, setSelectedDate] = useState(today);
  const [draftDate, setDraftDate] = useState(today);
  const [viewMonth, setViewMonth] = useState(monthStart(today));
  const [records, setRecords] = useState<DongGongRecord[]>([]);
  const [savedDates, setSavedDates] = useState<SavedDate[]>([]);
  const [savedDatesOpen, setSavedDatesOpen] = useState(false);
  const [savedDatesError, setSavedDatesError] = useState("");
  const [dataStatus, setDataStatus] = useState<DataStatus>("loading");
  const [dataError, setDataError] = useState("");
  const [dateControlOpen, setDateControlOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mobileMeaningOpen, setMobileMeaningOpen] = useState(false);
  const [ratingFilter, setRatingFilter] = useState<RatingFilterKey>("all");

  useEffect(() => {
    const storedTheme = localStorage.getItem("dong-gong-theme");
    if (storedTheme === "light" || storedTheme === "dark") setTheme(storedTheme);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("dong-gong-theme", theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    loadDongGongRecords()
      .then((loaded) => {
        if (!active) return;
        setRecords(loaded);
        setDataStatus("ready");
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message = error instanceof Error ? error.message : "មិនអាចផ្ទុកទិន្នន័យបានទេ។";
        setDataError(message);
        setDataStatus(
          message.includes("មិនទាន់មានទិន្នន័យ")
            ? "missing"
            : message.includes("ទិន្នន័យ") || message.includes("JSON")
              ? "invalid"
              : "error",
        );
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    readSavedDates()
      .then((loaded) => {
        if (active) setSavedDates(loaded);
      })
      .catch((error: unknown) => {
        if (active) {
          setSavedDatesError(
            error instanceof Error ? error.message : "មិនអាចផ្ទុកថ្ងៃដែលបានរក្សាទុកបានទេ។",
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const selectedBazi = useMemo(() => getBaZiDate(selectedDate), [selectedDate]);
  const selectedRecord = useMemo(
    () => findDongGongRecord(records, selectedBazi),
    [records, selectedBazi],
  );

  const selectDate = useCallback((date: Date) => {
    setSelectedDate(date);
    setViewMonth(monthStart(date));
    setMobileMeaningOpen(true);
    setDateControlOpen(false);
  }, []);

  const setDateFromControl = (value: string) => {
    const date = fromDateInput(value);
    if (!date) return;
    selectDate(date);
  };
  const handleSaveDate = async (date: Date, note: string) => {
    const savedDate = { date: dateKey(date), note: note.trim() };
    try {
      await saveDate(savedDate);
      setSavedDates((current) => [
        savedDate,
        ...current.filter((item) => item.date !== savedDate.date),
      ].sort((a, b) => b.date.localeCompare(a.date)));
      setSavedDatesError("");
    } catch (error) {
      setSavedDatesError(
        error instanceof Error ? error.message : "មិនអាចរក្សាទុកថ្ងៃនេះបានទេ។",
      );
    }
  };
  const handleDeleteSavedDate = async (date: Date) => {
    const key = dateKey(date);
    try {
      await deleteSavedDate(key);
      setSavedDates((current) => current.filter((item) => item.date !== key));
      setSavedDatesError("");
    } catch (error) {
      setSavedDatesError(
        error instanceof Error ? error.message : "មិនអាចលុបថ្ងៃដែលបានរក្សាទុកបានទេ។",
      );
    }
  };
  const savedDateKeys = useMemo(
    () => new Set(savedDates.map((savedDate) => savedDate.date)),
    [savedDates],
  );
  const selectedSavedDate = savedDates.find((savedDate) => savedDate.date === dateKey(selectedDate));
  const updateDraftDate = (year: number, monthIndex: number, day: number) => {
    setDraftDate(withClampedDay(year, monthIndex, day));
  };
  const firstYear = Math.min(1900, draftDate.getFullYear());
  const lastYear = Math.max(2100, draftDate.getFullYear());
  const years = Array.from(
    { length: lastYear - firstYear + 1 },
    (_, index) => firstYear + index,
  );
  const daysInDraftMonth = new Date(
    draftDate.getFullYear(),
    draftDate.getMonth() + 1,
    0,
  ).getDate();

  const exportForFigma = () => {
    const snapshot = {
      format: "dong-gong-calendar-figma",
      version: 1,
      theme,
      monthTitle: `${monthNames[viewMonth.getMonth()]} ${viewMonth.getFullYear()}`,
      selectedDate: formatKhmerDateWithWeekday(selectedDate),
      selectedDateISO: dateKey(selectedDate),
      savedDatesCount: savedDates.length,
      savedDatesOpen,
      dateControlOpen,
      mobileMeaningOpen,
      dataStatus,
      dataError,
      savedDatesError,
      ratingFilter,
      ratingFilterLabel: ratingFilters.find((filter) => filter.key === ratingFilter)?.label ?? "ទាំងអស់",
      savedDates: savedDates.map((savedDate) => {
        const date = fromDateInput(savedDate.date);
        return {
          date: savedDate.date,
          label: date ? formatKhmerDateWithWeekday(date) : savedDate.date,
          note: savedDate.note,
        };
      }),
      weekdays,
      days: getVisibleCalendarDates(viewMonth).map((date) => {
        const bazi = getBaZiDate(date);
        const record = findDongGongRecord(records, bazi);
        const rating = record?.elements_rating[
          getBaZiElementKey(bazi.stemElementKhmer)
        ];
        const ratingFilterKey = getRatingFilterKey(rating?.emoji);
        return {
          key: dateKey(date),
          day: date.getDate(),
          baziName: bazi.displayNameKhmer,
          chineseName: `${bazi.chineseName} · ${bazi.branchPinyin}`,
          ratingEmoji: rating?.emoji ?? "",
          ratingLabel: rating?.label_khmer ?? "",
          ratingFilterKey,
          ratingMatchesFilter: ratingFilter === "all" || ratingFilterKey === ratingFilter,
          selected: dateKey(date) === dateKey(selectedDate),
          today: dateKey(date) === dateKey(today),
          outsideMonth: date.getMonth() !== viewMonth.getMonth(),
          saved: savedDateKeys.has(dateKey(date)),
        };
      }),
      meaning: {
        date: formatKhmerDateWithWeekday(selectedDate),
        monthBranch: getLunarMonthBranch(selectedBazi.lunarMonth).khmer,
        dayName: selectedBazi.displayNameKhmer,
        focusedElement: selectedBazi.stemElementKhmer,
        lunarDetails: `ឆ្នាំ ${selectedBazi.lunarYear} · ខែ ${selectedBazi.lunarMonth} · ថ្ងៃ ${selectedBazi.lunarDay}`,
        chineseName: `${selectedBazi.chineseName} (${selectedBazi.branchPinyin})`,
        officer: selectedRecord
          ? `${selectedRecord.day_officer.khmer} (${selectedRecord.day_officer.pinyin} ${selectedRecord.day_officer.chinese})`
          : "",
        rating: selectedRecord
          ? selectedRecord.elements_rating[
            getBaZiElementKey(selectedBazi.stemElementKhmer)
          ].label_khmer
          : "មិនមានកំណត់ត្រា",
        originalText: selectedRecord?.original_book_text ?? "",
        note: selectedSavedDate?.note ?? "",
        saved: Boolean(selectedSavedDate),
        elements: elementDetails.map((element) => {
          const rating = selectedRecord?.elements_rating[element.key];
          return {
            ...element,
            rating: rating?.label_khmer ?? "—",
            score: rating?.score ?? 0,
          };
        }),
      },
    };
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dong-gong-calendar-figma-${dateKey(selectedDate)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">☯</span>
          <div>
            <p className="brand-khmer">ប្រតិទិនដុងហ្គុង</p>
            <p className="brand-caption">Dong Gong · 通勝</p>
          </div>
        </div>
        <div className="topbar-actions">
          <button
            className="saved-dates-toggle"
            type="button"
            aria-expanded={savedDatesOpen}
            onClick={() => setSavedDatesOpen((open) => !open)}
          >
            ថ្ងៃដែលបានរក្សាទុក
            <span className="saved-dates-count">{savedDates.length}</span>
            <span className={`saved-dates-chevron${savedDatesOpen ? " expanded" : ""}`} aria-hidden="true">
              <svg viewBox="0 0 16 16" focusable="false">
                <path d="m4 6 4 4 4-4" />
              </svg>
            </span>
          </button>
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "ប្ដូរទៅពន្លឺ" : "ប្ដូរទៅងងឹត"}
            title={theme === "dark" ? "របៀបពន្លឺ" : "របៀបងងឹត"}
          >
            <span aria-hidden="true">{theme === "dark" ? "☼" : "☾"}</span>
            <span className="toggle-label">{theme === "dark" ? "ពន្លឺ" : "ងងឹត"}</span>
          </button>
        </div>
      </header>

      <div className="content-layout">
        <section className="calendar-column">
          <div className="intro">
            <p className="eyebrow">ហុងស៊ុយ · 风水择日</p>
            <h1>ជ្រើសរើសថ្ងៃល្អ</h1>
            <p>ប្រតិទិនជ្រើសវេលាហុងស៊ុយ ដុងហ្គុង</p>
          </div>

          <div className="calendar-toolbar">
            <div className="month-navigation">
              <button
                type="button"
                className="icon-button"
                aria-label="ខែមុន"
                onClick={() => setViewMonth((date) => moveMonth(date, -1))}
              >‹</button>
              <h2>{monthNames[viewMonth.getMonth()]} {viewMonth.getFullYear()}</h2>
              <button
                type="button"
                className="icon-button"
                aria-label="ខែបន្ទាប់"
                onClick={() => setViewMonth((date) => moveMonth(date, 1))}
              >›</button>
            </div>
            <div className="calendar-actions">
              <button className="today-button" type="button" onClick={() => selectDate(today)}>
                ថ្ងៃនេះ
              </button>
              <button
                className="date-control-button"
                type="button"
                aria-expanded={dateControlOpen}
                onClick={() => {
                  if (!dateControlOpen) setDraftDate(selectedDate);
                  setDateControlOpen((open) => !open);
                }}
              >
                ទៅកាន់កាលបរិច្ឆេទ
                <span className={`date-control-chevron${dateControlOpen ? " expanded" : ""}`} aria-hidden="true">
                  <svg viewBox="0 0 16 16" focusable="false">
                    <path d="m4 6 4 4 4-4" />
                  </svg>
                </span>
              </button>
            </div>
          </div>
          {dateControlOpen && (
            <div className="date-picker-row">
              <div className="date-selectors" aria-label="ជ្រើសឆ្នាំ ខែ និងថ្ងៃ">
                <label className="date-select">
                  <span>ឆ្នាំ</span>
                  <select
                    value={draftDate.getFullYear()}
                    onChange={(event) =>
                      updateDraftDate(
                        Number(event.target.value),
                        draftDate.getMonth(),
                        draftDate.getDate(),
                      )
                    }
                  >
                    {years.map((year) => <option key={year} value={year}>{year}</option>)}
                  </select>
                </label>
                <label className="date-select">
                  <span>ខែ</span>
                  <select
                    value={draftDate.getMonth()}
                    onChange={(event) =>
                      updateDraftDate(
                        draftDate.getFullYear(),
                        Number(event.target.value),
                        draftDate.getDate(),
                      )
                    }
                  >
                    {monthNames.map((month, index) => (
                      <option key={month} value={index}>{month}</option>
                    ))}
                  </select>
                </label>
                <label className="date-select">
                  <span>ថ្ងៃ</span>
                  <select
                    value={draftDate.getDate()}
                    onChange={(event) =>
                      updateDraftDate(
                        draftDate.getFullYear(),
                        draftDate.getMonth(),
                        Number(event.target.value),
                      )
                    }
                  >
                    {Array.from({ length: daysInDraftMonth }, (_, index) => index + 1).map((day) => (
                      <option key={day} value={day}>{day}</option>
                    ))}
                  </select>
                </label>
                <button className="today-button apply-date-button" type="button" onClick={() => selectDate(draftDate)}>
                  ទៅកាន់
                </button>
              </div>
              <div className="date-picker-direct">
                <label htmlFor="goto-date">ឬជ្រើសកាលបរិច្ឆេទផ្ទាល់</label>
                <input
                  id="goto-date"
                  type="date"
                  value={dateKey(draftDate)}
                  onChange={(event) => setDateFromControl(event.target.value)}
                />
              </div>
            </div>
          )}

          {savedDatesError && <p className="saved-dates-error" role="alert">{savedDatesError}</p>}
          {savedDatesOpen && (
            <section className="saved-dates-panel" aria-label="ថ្ងៃដែលបានរក្សាទុក">
              <h2>ថ្ងៃដែលបានរក្សាទុក</h2>
              {savedDates.length === 0 ? (
                <p className="saved-dates-empty">មិនទាន់មានថ្ងៃដែលបានរក្សាទុកទេ។</p>
              ) : (
                <ul>
                  {savedDates.map((savedDate) => {
                    const date = fromDateInput(savedDate.date);
                    if (!date) return null;
                    return (
                      <li key={savedDate.date}>
                        <button
                          className="saved-date-link"
                          type="button"
                          onClick={() => selectDate(date)}
                        >
                          <strong>{formatKhmerDate(date)}</strong>
                          {savedDate.note && <span>{savedDate.note}</span>}
                        </button>
                        <button
                          className="saved-date-remove"
                          type="button"
                          onClick={() => void handleDeleteSavedDate(date)}
                          aria-label={`លុប ${formatKhmerDate(date)}`}
                        >លុប</button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}

          {dataStatus !== "ready" && (
            <div className={`data-notice ${dataStatus}`} role="status">
              <strong>
                {dataStatus === "loading" ? "កំពុងផ្ទុកទិន្នន័យ…" :
                  dataStatus === "missing" ? "ត្រូវការទិន្នន័យដុងហ្គុង" :
                  "មានបញ្ហាទិន្នន័យ"}
              </strong>
              <span>{dataError}</span>
            </div>
          )}

          <fieldset className="rating-filter">
            <legend>បន្លិចថ្ងៃតាមការវាយតម្លៃ</legend>
            <div className="rating-filter-options">
              {ratingFilters.map((filter) => (
                <button
                  key={filter.key}
                  className={`rating-filter-option${ratingFilter === filter.key ? " active" : ""}`}
                  type="button"
                  aria-pressed={ratingFilter === filter.key}
                  onClick={() => setRatingFilter(filter.key)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <span className="rating-filter-hint">ថ្ងៃដែលត្រូវគ្នានឹងត្រូវបានបន្លិច</span>
          </fieldset>

          <CalendarGrid
            month={viewMonth}
            selectedDate={selectedDate}
            records={records}
            savedDateKeys={savedDateKeys}
            ratingFilter={ratingFilter}
            onSelectDate={selectDate}
          />
          <div className="calendar-footnote">
            <div className="rating-legend">
              <span>⭐ ល្អណាស់</span><span>👍 ល្អ</span><span>😎 មធ្យម</span><span>👎 មិនសូវល្អ</span><span>❌ ហាម</span>
            </div>
            <p>ថ្ងៃដែលបានជ្រើស៖ {formatKhmerDate(selectedDate)}</p>
          </div>
          <div className="calendar-export-row">
            <button type="button" className="figma-export-button" onClick={exportForFigma}>
              នាំចេញសម្រាប់ Figma
            </button>
            <span>នាំចូល JSON ក្នុង Figma Desktop plugin</span>
          </div>
        </section>
        <aside className="desktop-meaning">
          <DayMeaningCard
            date={selectedDate}
            record={selectedRecord}
            onClose={() => undefined}
            isSaved={Boolean(selectedSavedDate)}
            savedNote={selectedSavedDate?.note ?? ""}
            onSaveDate={handleSaveDate}
            onDeleteSavedDate={handleDeleteSavedDate}
          />
        </aside>
      </div>
      <DayMeaningCard
        date={selectedDate}
        record={selectedRecord}
        onClose={() => setMobileMeaningOpen(false)}
        mobile
        open={mobileMeaningOpen}
        isSaved={Boolean(selectedSavedDate)}
        savedNote={selectedSavedDate?.note ?? ""}
        onSaveDate={handleSaveDate}
        onDeleteSavedDate={handleDeleteSavedDate}
      />
      <footer className="app-footer">
        <span>ប្រើក្រៅបណ្ដាញបាន · Offline ready</span>
        <span>Credited By: RON RYFAT</span>
        {/* <span>子 · 丑 · 寅 · 卯 · 辰 · 巳 · 午 · 未 · 申 · 酉 · 戌 · 亥</span> */}
      </footer>
    </main>
  );
}
