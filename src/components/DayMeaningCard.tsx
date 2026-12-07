import { useEffect, useState } from "react";
import {
  dateKey,
  formatKhmerDateWithWeekday,
  getBaZiDate,
  getLunarBaZiPillarsKhmer,
  getLunarMonthBranch,
} from "../lib/bazi-calendar";
import { getBaZiElementKey } from "../lib/dong-gong-rating";
import type { DongGongRecord } from "../lib/dong-gong-types";

type DayMeaningCardProps = {
  date: Date;
  record?: DongGongRecord;
  onClose: () => void;
  mobile?: boolean;
  open?: boolean;
  isSaved: boolean;
  savedNote: string;
  onSaveDate: (date: Date, note: string) => void;
  onDeleteSavedDate: (date: Date) => void;
};

const elements = [
  { key: "wood", icon: "🌲", khmer: "ឈើ" },
  { key: "fire", icon: "🔥", khmer: "ភ្លើង" },
  { key: "earth", icon: "⛰️", khmer: "ដី" },
  { key: "metal", icon: "🪙", khmer: "មាស" },
  { key: "water", icon: "💧", khmer: "ទឹក" },
] as const;

export function DayMeaningCard({
  date,
  record,
  onClose,
  mobile = false,
  open = true,
  isSaved,
  savedNote,
  onSaveDate,
  onDeleteSavedDate,
}: DayMeaningCardProps) {
  const [noteDraft, setNoteDraft] = useState(savedNote);
  const [pdfExportError, setPdfExportError] = useState("");
  const bazi = getBaZiDate(date);
  const baziPillars = getLunarBaZiPillarsKhmer(bazi);
  const monthBranch = getLunarMonthBranch(bazi.lunarMonth);
  const focusedElementKey = getBaZiElementKey(bazi.stemElementKhmer);
  const focusedRating = record?.elements_rating[focusedElementKey];

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (mobile && open && event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobile, onClose, open]);

  useEffect(() => {
    setNoteDraft(savedNote);
  }, [date, savedNote]);

  const exportMeaningAsPdf = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      setPdfExportError(
        "សូមអនុញ្ញាតឲ្យបើកផ្ទាំងថ្មី ឬបើកក្នុង Safari រួចសាកល្បងម្ដងទៀត។",
      );
      return;
    }

    setPdfExportError("");
    const printDocument = printWindow.document;
    printDocument.title = `Dong Gong - ${dateKey(date)}`;
    printDocument.documentElement.lang = "km";
    printDocument.documentElement.dataset.theme =
      document.documentElement.dataset.theme ?? "dark";

    const style = printDocument.createElement("style");
    const regularFontUrl = new URL(
      `${import.meta.env.BASE_URL}fonts/Battambang-Regular.woff2`,
      window.location.origin,
    ).href;
    const boldFontUrl = new URL(
      `${import.meta.env.BASE_URL}fonts/Battambang-Bold.woff2`,
      window.location.origin,
    ).href;
    style.textContent = `
      @font-face { font-family: "Battambang PDF"; src: url("${regularFontUrl}") format("woff2"); font-weight: 400; }
      @font-face { font-family: "Battambang PDF"; src: url("${boldFontUrl}") format("woff2"); font-weight: 700; }
      :root { color-scheme: light; --gold: #8a6413; --gold-bright: #76520c; --text: #292620; --muted: #756d62; --surface: #fffefa; --surface-raised: #f5efe6; --border: #e5ddcd; --selected-day: #f3ecd9; }
      * { box-sizing: border-box; }
      body { margin: 0; padding: 32px; color: var(--text); background: #fff; font: 14px "Battambang PDF", sans-serif; }
      main { max-width: 760px; margin: 0 auto; }
      header { padding-bottom: 18px; border-bottom: 1px solid var(--border); }
      .eyebrow { margin: 0 0 5px; color: var(--gold); font-size: 12px; font-weight: 700; }
      h1 { margin: 0; font-size: 25px; line-height: 1.5; }
      .secondary { margin: 4px 0 0; color: var(--muted); font-size: 12px; }
      .bazi-pillars-table { width: min(100%, 320px); margin: 4px 0 0; table-layout: fixed; border-collapse: collapse; color: var(--gold-bright); font-size: 19px; font-weight: 700; line-height: 1.5; }
      .bazi-pillars-table th, .bazi-pillars-table td { padding: 2px 6px; text-align: center; white-space: nowrap; }
      .bazi-pillars-table thead th { border-bottom: 1px solid var(--border); }
      .bazi-pillars-table th + th, .bazi-pillars-table td + td { border-left: 1px solid var(--border); }
      .officer, .rating, .section { margin-top: 18px; padding: 14px 16px; border: 1px solid var(--border); border-radius: 12px; background: var(--surface); }
      .officer strong, .rating strong { color: var(--gold-bright); }
      .label { display: block; margin-bottom: 4px; color: var(--muted); font-size: 12px; }
      h2 { margin: 0 0 9px; font-size: 16px; }
      .rating-value { font-size: 17px; font-weight: 700; }
      .original-text { white-space: pre-wrap; margin: 0; line-height: 2; }
      .elements { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 8px; }
      .element { min-width: 0; padding: 10px 6px; border: 1px solid var(--border); border-radius: 10px; background: var(--surface-raised); text-align: center; }
      .element.focused { border-color: var(--gold); background: var(--selected-day); }
      .element-icon { font-size: 20px; }
      .element-name, .element-rating, .element-score { display: block; margin-top: 3px; }
      .element-name { font-weight: 700; }
      .element-rating { color: var(--muted); font-size: 11px; }
      .element-score { color: var(--gold-bright); font-size: 11px; font-weight: 700; }
      .note { white-space: pre-wrap; margin: 0; line-height: 1.8; }
      .empty { color: var(--muted); }
      .pdf-footer { display: flex; justify-content: space-between; gap: 16px; margin-top: 28px; padding-top: 10px; border-top: 1px solid var(--border); color: var(--muted); font-size: 11px; }
      @page { size: A4; margin: 14mm; }
      @media print { body { padding: 0; } .section, .officer, .rating, .element { break-inside: avoid; } }
    `;
    printDocument.head.appendChild(style);

    const main = printDocument.createElement("main");
    const header = printDocument.createElement("header");
    const eyebrow = printDocument.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "日 · ដុងហ្គុង";
    header.appendChild(eyebrow);
    const heading = printDocument.createElement("h1");
    heading.textContent = formatKhmerDateWithWeekday(date);
    header.appendChild(heading);
    const baziPillarsTable = printDocument.createElement("table");
    baziPillarsTable.className = "bazi-pillars-table";
    baziPillarsTable.setAttribute("aria-label", "ថ្ងៃ ខែ និងឆ្នាំតាមវដ្តបាហ្ស៊ី");
    const baziPillarsHead = printDocument.createElement("thead");
    const baziPillarsHeadRow = printDocument.createElement("tr");
    baziPillars.forEach(({ label }) => {
      const cell = printDocument.createElement("th");
      cell.scope = "col";
      cell.textContent = label;
      baziPillarsHeadRow.appendChild(cell);
    });
    baziPillarsHead.appendChild(baziPillarsHeadRow);
    baziPillarsTable.appendChild(baziPillarsHead);
    const baziPillarsBody = printDocument.createElement("tbody");
    const baziPillarsBodyRow = printDocument.createElement("tr");
    baziPillars.forEach(({ branch }) => {
      const cell = printDocument.createElement("td");
      cell.textContent = branch;
      baziPillarsBodyRow.appendChild(cell);
    });
    baziPillarsBody.appendChild(baziPillarsBodyRow);
    baziPillarsTable.appendChild(baziPillarsBody);
    header.appendChild(baziPillarsTable);
    const lunarDetails = printDocument.createElement("p");
    lunarDetails.className = "secondary";
    lunarDetails.textContent = `ឆ្នាំ ${bazi.lunarYear} · ខែ ${bazi.lunarMonth} ${monthBranch.khmer} · ថ្ងៃ ${bazi.lunarDay}`;
    header.appendChild(lunarDetails);
    main.appendChild(header);

    const addSection = (title: string, content: Node) => {
      const section = printDocument.createElement("section");
      section.className = "section";
      const sectionTitle = printDocument.createElement("h2");
      sectionTitle.textContent = title;
      section.appendChild(sectionTitle);
      section.appendChild(content);
      main.appendChild(section);
    };

    if (record) {
      const officer = printDocument.createElement("p");
      officer.className = "officer";
      officer.textContent = `ទេវតាប្រចាំថ្ងៃ៖ ${record.day_officer.khmer} (${record.day_officer.pinyin} ${record.day_officer.chinese})`;
      main.appendChild(officer);

      const ratingSection = printDocument.createElement("section");
      ratingSection.className = "rating";
      const ratingLabel = printDocument.createElement("span");
      ratingLabel.className = "label";
      ratingLabel.textContent = "ការវាយតម្លៃសរុប";
      ratingSection.appendChild(ratingLabel);
      const ratingValue = printDocument.createElement("strong");
      ratingValue.className = "rating-value";
      ratingValue.textContent = focusedRating?.label_khmer ?? "—";
      ratingSection.appendChild(ratingValue);
      main.appendChild(ratingSection);

      const originalText = printDocument.createElement("p");
      originalText.className = "original-text";
      originalText.textContent = record.original_book_text;
      addSection("✦ អត្ថបទដើមសំខាន់", originalText);

      const elementsGrid = printDocument.createElement("div");
      elementsGrid.className = "elements";
      elements.forEach((element) => {
        const rating = record.elements_rating[element.key];
        const card = printDocument.createElement("div");
        card.className = `element${element.key === focusedElementKey ? " focused" : ""}`;
        const icon = printDocument.createElement("span");
        icon.className = "element-icon";
        icon.textContent = element.icon;
        card.appendChild(icon);
        const name = printDocument.createElement("span");
        name.className = "element-name";
        name.textContent = element.khmer;
        card.appendChild(name);
        const label = printDocument.createElement("span");
        label.className = "element-rating";
        label.textContent = rating.label_khmer;
        card.appendChild(label);
        const score = printDocument.createElement("span");
        score.className = "element-score";
        score.textContent = rating.score === null ? "—" : `${rating.score}/5`;
        card.appendChild(score);
        elementsGrid.appendChild(card);
      });
      addSection("ធាតុទាំងប្រាំ", elementsGrid);
    } else {
      const unavailable = printDocument.createElement("p");
      unavailable.className = "empty";
      unavailable.textContent = "មិនមានកំណត់ត្រាសម្រាប់ថ្ងៃនេះទេ។";
      addSection("អត្ថន័យថ្ងៃ", unavailable);
    }

    if (noteDraft.trim()) {
      const note = printDocument.createElement("p");
      note.className = "note";
      note.textContent = noteDraft.trim();
      addSection("ចំណាំ", note);
    }

    const footer = printDocument.createElement("footer");
    footer.className = "pdf-footer";
    const appName = printDocument.createElement("span");
    appName.textContent = "ប្រតិទិនដុងហ្គុង · Dong Gong Calendar";
    footer.appendChild(appName);
    const credit = printDocument.createElement("span");
    credit.textContent = "Credited By: RON RYFAT";
    footer.appendChild(credit);
    main.appendChild(footer);

    printDocument.body.appendChild(main);
    void (async () => {
      try {
        await Promise.all([
          printDocument.fonts.load('400 14px "Battambang PDF"', "ខ្មែរ"),
          printDocument.fonts.load('700 14px "Battambang PDF"', "ខ្មែរ"),
        ]);
        await printDocument.fonts.ready;
        if (
          !printDocument.fonts.check('400 14px "Battambang PDF"', "ខ្មែរ") ||
          !printDocument.fonts.check('700 14px "Battambang PDF"', "ខ្មែរ")
        ) {
          throw new Error("PDF fonts failed to load.");
        }

        await new Promise<void>((resolve) => {
          printWindow.requestAnimationFrame(() => {
            printWindow.requestAnimationFrame(() => resolve());
          });
        });
        printWindow.focus();
        printWindow.print();
      } catch (error) {
        console.error("PDF export preparation failed:", error);
        printWindow.close();
        setPdfExportError(
          "មិនអាចរៀបចំ PDF សម្រាប់បោះពុម្ពបានទេ។ សូមសាកល្បងម្ដងទៀត។",
        );
      }
    })();
  };

  if (mobile && !open) return null;

  return (
    <div
      className={mobile ? "meaning-overlay mobile-meaning-overlay" : undefined}
      onMouseDown={
        mobile
          ? (event) => {
              if (event.target === event.currentTarget) onClose();
            }
          : undefined
      }
    >
      <article
        className="meaning-card"
        role="dialog"
        aria-modal={mobile}
        aria-labelledby={mobile ? "mobile-meaning-title" : "meaning-title"}
      >
        <div className="meaning-header">
          <div>
            <p className="eyebrow">日 · ដុងហ្គុង</p>
            <h2 id={mobile ? "mobile-meaning-title" : "meaning-title"}>
              {formatKhmerDateWithWeekday(date)}
            </h2>
            <table
              className="bazi-pillars-table"
              aria-label="ថ្ងៃ ខែ និងឆ្នាំតាមវដ្តបាហ្ស៊ី"
            >
              <thead>
                <tr>
                  {baziPillars.map(({ label }) => (
                    <th key={label} scope="col">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {baziPillars.map(({ label, branch }) => (
                    <td key={label}>{branch}</td>
                  ))}
                </tr>
              </tbody>
            </table>
            <p className="secondary-line">
              {`ឆ្នាំ ${bazi.lunarYear} · ខែ ${bazi.lunarMonth} ${monthBranch.khmer} · ថ្ងៃ ${bazi.lunarDay}`}
            </p>
          </div>
          <div className="meaning-header-actions">
            <button
              type="button"
              className="pdf-export-button"
              onClick={exportMeaningAsPdf}
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                <path d="M8 1.75v8.5m0 0 3-3m-3 3-3-3M2.5 10.25v3h11v-3" />
              </svg>
              <span aria-hidden="true">PDF</span>
            </button>
            {mobile && (
              <button
                className="icon-button mobile-close"
                type="button"
                onClick={onClose}
                aria-label="បិទកាត"
              >
                ×
              </button>
            )}
          </div>
          {pdfExportError && (
            <span className="pdf-export-error" role="alert">
              {pdfExportError}
            </span>
          )}
        </div>
        {record ? (
          <>
            <div className="officer-row">
              <span>ទេវតាប្រចាំថ្ងៃ៖</span>
              <strong>{record.day_officer.khmer}</strong>
              <span className="secondary-tag">
                ({record.day_officer.pinyin} {record.day_officer.chinese})
              </span>
            </div>
            <div className="overall-rating">
              {/* <span className="rating-seal">
                {focusedRating?.emoji}
              </span> */}
              <div>
                <span className="secondary-tag">ការវាយតម្លៃសរុប</span>
                <strong>{focusedRating?.label_khmer}</strong>
              </div>
            </div>
            <section className="original-text">
              <h3>
                <span aria-hidden="true">✦</span> អត្ថបទដើមសំខាន់
              </h3>
              <p>{record.original_book_text}</p>
            </section>
            <section
              className="elements-section"
              aria-label="ការវាយតម្លៃធាតុទាំងប្រាំ"
            >
              <h3>ធាតុទាំងប្រាំ</h3>
              <div className="elements-grid">
                {elements.map((element) => {
                  const rating = record.elements_rating[element.key];
                  const isFocused = element.key === focusedElementKey;
                  return (
                    <div
                      className={`element-rating${isFocused ? " focused" : ""}`}
                      key={element.key}
                    >
                      <span className="element-icon" aria-hidden="true">
                        {element.icon}
                      </span>
                      <span className="element-name">{element.khmer}</span>
                      <strong>{rating.label_khmer}</strong>
                      <span
                        className="element-rating-score-badge"
                        aria-label={
                          rating.score === null
                            ? "មិនមានពិន្ទុ"
                            : `${rating.score} out of 5`
                        }
                      >
                        {rating.score === null ? "—" : `${rating.score}/5`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        ) : (
          <div className="record-unavailable">
            <span aria-hidden="true">◈</span>
            <p>មិនមានកំណត់ត្រាសម្រាប់ថ្ងៃនេះទេ។</p>
            <small>សូមផ្ទៀងផ្ទាត់ថាឯកសារទិន្នន័យមានគ្រប់ ១៤៤ កំណត់ត្រា។</small>
          </div>
        )}
        <section className="saved-date-editor" aria-label="រក្សាទុកថ្ងៃនេះ">
          <label
            htmlFor={`saved-note-${mobile ? "mobile" : "desktop"}-${dateKey(date)}`}
          >
            ចំណាំ
          </label>
          <textarea
            id={`saved-note-${mobile ? "mobile" : "desktop"}-${dateKey(date)}`}
            value={noteDraft}
            onChange={(event) => setNoteDraft(event.target.value)}
            placeholder="បន្ថែមចំណាំសម្រាប់ថ្ងៃនេះ…"
            rows={2}
          />
          <div className="saved-date-actions">
            <button
              type="button"
              className="today-button"
              onClick={() => onSaveDate(date, noteDraft)}
            >
              {isSaved ? "រក្សាចំណាំ" : "រក្សាទុក"}
            </button>
            {isSaved && (
              <button
                type="button"
                className="saved-date-remove"
                onClick={() => onDeleteSavedDate(date)}
              >
                លុប
              </button>
            )}
          </div>
        </section>
      </article>
    </div>
  );
}
