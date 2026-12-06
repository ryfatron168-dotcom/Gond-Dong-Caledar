figma.showUI(__html__, { width: 370, height: 245 });

const palettes = {
  dark: {
    background: "#121214",
    surface: "#1c1c20",
    raised: "#242328",
    soft: "#28262a",
    text: "#f5efe6",
    muted: "#aaa39a",
    gold: "#d4af37",
    bright: "#e5c158",
    border: "#514522",
    selected: "#35301f",
    outside: "#1c1c20",
  },
  light: {
    background: "#fdfbf7",
    surface: "#fffefa",
    raised: "#f5efe6",
    soft: "#fbf8f1",
    text: "#292620",
    muted: "#756d62",
    gold: "#8a6413",
    bright: "#76520c",
    border: "#e5ddcd",
    selected: "#f3ecd9",
    outside: "#fffefa",
  },
};

function color(hex) {
  const value = hex.replace("#", "");
  return {
    r: parseInt(value.slice(0, 2), 16) / 255,
    g: parseInt(value.slice(2, 4), 16) / 255,
    b: parseInt(value.slice(4, 6), 16) / 255,
  };
}

function solid(hex) {
  return { type: "SOLID", color: color(hex) };
}

function addFrame(parent, name, x, y, width, height, fill, radius, stroke) {
  const node = figma.createFrame();
  node.name = name;
  node.resize(width, height);
  node.x = x;
  node.y = y;
  node.fills = fill ? [solid(fill)] : [];
  node.cornerRadius = radius || 0;
  node.clipsContent = false;
  if (stroke) {
    node.strokes = [solid(stroke)];
    node.strokeWeight = 1;
  }
  parent.appendChild(node);
  return node;
}

function addText(parent, text, x, y, size, fill, font, width, bold) {
  const node = figma.createText();
  node.name = String(text).slice(0, 48) || "Text";
  node.fontName = bold ? font.bold : font.regular;
  node.characters = String(text);
  node.fontSize = size;
  node.fills = [solid(fill)];
  node.x = x;
  node.y = y;
  if (width) {
    node.textAutoResize = "HEIGHT";
    node.resize(width, size * 1.8);
  } else {
    node.textAutoResize = "WIDTH_AND_HEIGHT";
  }
  parent.appendChild(node);
  return node;
}

function textColorRating(emoji, palette) {
  return emoji ? palette.bright : palette.muted;
}

function drawCalendar(parent, x, y, width, snapshot, palette, font, compact) {
  const gap = compact ? 3 : 5;
  const headerHeight = compact ? 25 : 31;
  const cellHeight = compact ? 68 : 82;
  const cellWidth = (width - gap * 6) / 7;

  snapshot.weekdays.forEach((weekday, index) => {
    addText(
      parent,
      weekday,
      x + index * (cellWidth + gap),
      y,
      compact ? 9 : 12,
      palette.muted,
      font,
      cellWidth,
      true,
    );
  });

  const gridY = y + headerHeight;
  snapshot.days.forEach((day, index) => {
    const column = index % 7;
    const row = Math.floor(index / 7);
    const cellX = x + column * (cellWidth + gap);
    const cellY = gridY + row * (cellHeight + gap);
    const fill = day.selected
      ? palette.selected
      : snapshot.ratingFilter !== "all" && day.ratingMatchesFilter
        ? palette.selected
        : day.outsideMonth
        ? palette.outside
        : palette.soft;
    const cell = addFrame(
      parent,
      `Calendar day ${day.key}`,
      cellX,
      cellY,
      cellWidth,
      cellHeight,
      fill,
      compact ? 7 : 10,
      day.selected ? palette.gold : palette.border,
    );
    if (snapshot.ratingFilter !== "all" && !day.ratingMatchesFilter && !day.selected) {
      cell.opacity = 0.4;
    }
    addText(
      parent,
      day.day,
      cellX + 6,
      cellY + 5,
      compact ? 11 : 14,
      day.today ? palette.bright : palette.text,
      font,
      cellWidth - 12,
      true,
    );
    addText(
      parent,
      day.baziName,
      cellX + 6,
      cellY + (compact ? 23 : 29),
      compact ? 8 : 11,
      palette.text,
      font,
      cellWidth - (compact ? 8 : 12),
      true,
    );
    addText(
      parent,
      day.chineseName,
      cellX + 6,
      cellY + (compact ? 43 : 49),
      compact ? 7 : 9,
      palette.muted,
      font,
      cellWidth - 12,
      false,
    );
    if (day.ratingEmoji) {
      addText(
        parent,
        day.ratingEmoji,
        cellX + cellWidth - (compact ? 17 : 22),
        cellY + 5,
        compact ? 9 : 11,
        textColorRating(day.ratingEmoji, palette),
        font,
        18,
        false,
      );
    }
    if (day.saved) {
      addText(
        parent,
        "🔖",
        cellX + cellWidth - 16,
        cellY + cellHeight - 17,
        compact ? 8 : 9,
        palette.bright,
        font,
        16,
        false,
      );
    }
  });
  return gridY + Math.ceil(snapshot.days.length / 7) * (cellHeight + gap);
}

function drawRatingFilters(parent, x, y, width, snapshot, palette, font, compact) {
  const options = [
    { key: "all", label: "ទាំងអស់" },
    { key: "excellent", label: "⭐ ល្អណាស់" },
    { key: "good", label: "👍 ល្អ" },
    { key: "medium", label: "😎 មធ្យម" },
    { key: "poor", label: "👎 មិនសូវល្អ" },
    { key: "forbidden", label: "❌ ហាម" },
  ];
  addText(parent, "បន្លិចថ្ងៃតាមការវាយតម្លៃ", x, y, compact ? 9 : 11, palette.muted, font, width, true);
  const gap = 5;
  const rowHeight = compact ? 28 : 30;
  let currentX = x;
  let currentY = y + (compact ? 17 : 20);
  options.forEach((option) => {
    const buttonWidth = Math.min(width, Math.max(compact ? 48 : 58, option.label.length * (compact ? 5 : 6) + 18));
    if (currentX > x && currentX + buttonWidth > x + width) {
      currentX = x;
      currentY += rowHeight + gap;
    }
    const active = option.key === snapshot.ratingFilter;
    addFrame(parent, `Rating filter ${option.key}`, currentX, currentY, buttonWidth, rowHeight, active ? palette.selected : palette.surface, rowHeight / 2, active ? palette.gold : palette.border);
    addText(parent, option.label, currentX + 7, currentY + (compact ? 7 : 8), compact ? 8 : 9, active ? palette.bright : palette.text, font, buttonWidth - 14, true);
    currentX += buttonWidth + gap;
  });
  return currentY + rowHeight + (compact ? 15 : 17);
}

function drawDatePicker(parent, x, y, width, snapshot, palette, font, compact) {
  const height = compact ? 102 : 112;
  addFrame(parent, "Date picker", x, y, width, height, palette.surface, 12, palette.border);
  addText(parent, "ជ្រើសឆ្នាំ ខែ និងថ្ងៃ", x + 12, y + 8, compact ? 10 : 12, palette.muted, font, width - 24, true);
  const gap = 6;
  const fieldWidth = (width - 24 - gap * 2) / 3;
  ["ឆ្នាំ", "ខែ", "ថ្ងៃ"].forEach((label, index) => {
    const fieldX = x + 12 + index * (fieldWidth + gap);
    addFrame(parent, `Date ${label}`, fieldX, y + 30, fieldWidth, 30, palette.raised, 7, palette.border);
    addText(parent, label, fieldX + 7, y + 37, compact ? 9 : 10, palette.text, font, fieldWidth - 14, false);
  });
  addText(parent, `ឬជ្រើសកាលបរិច្ឆេទផ្ទាល់  ${snapshot.selectedDateISO}`, x + 12, y + 72, compact ? 8 : 10, palette.muted, font, width - 24, false);
  return y + height;
}

function drawSavedDates(parent, x, y, width, snapshot, palette, font, compact) {
  const dates = snapshot.savedDates || [];
  const visibleDates = dates.slice(0, compact ? 3 : 5);
  const rowHeight = compact ? 34 : 40;
  const height = 42 + Math.max(visibleDates.length, 1) * rowHeight + (dates.length > visibleDates.length ? 18 : 0);
  addFrame(parent, "Saved dates panel", x, y, width, height, palette.surface, 12, palette.border);
  addText(parent, `ថ្ងៃដែលបានរក្សាទុក (${dates.length})`, x + 12, y + 9, compact ? 10 : 12, palette.text, font, width - 24, true);
  if (!visibleDates.length) {
    addText(parent, "មិនទាន់មានថ្ងៃដែលបានរក្សាទុកទេ។", x + 12, y + 35, compact ? 9 : 11, palette.muted, font, width - 24, false);
  } else {
    visibleDates.forEach((savedDate, index) => {
      const rowY = y + 34 + index * rowHeight;
      addFrame(parent, `Saved date ${savedDate.date}`, x + 8, rowY, width - 16, rowHeight - 3, palette.raised, 7);
      addText(parent, savedDate.label, x + 14, rowY + 5, compact ? 8 : 10, palette.text, font, width - 42, true);
      if (savedDate.note) {
        addText(parent, savedDate.note, x + 14, rowY + (compact ? 18 : 21), compact ? 7 : 9, palette.muted, font, width - 48, false);
      }
      addText(parent, "លុប", x + width - 37, rowY + 7, compact ? 8 : 9, palette.bright, font, 28, false);
    });
  }
  if (dates.length > visibleDates.length) {
    addText(parent, `និង ${dates.length - visibleDates.length} ថ្ងៃទៀត`, x + 12, y + height - 19, compact ? 8 : 9, palette.muted, font, width - 24, false);
  }
  return y + height;
}

function drawNotice(parent, x, y, width, snapshot, palette, font, compact) {
  const hasDataError = snapshot.dataStatus && snapshot.dataStatus !== "ready";
  if (!hasDataError && !snapshot.savedDatesError) return y;
  const height = 54;
  addFrame(parent, "Data status notice", x, y, width, height, palette.raised, 10, palette.border);
  const heading = snapshot.savedDatesError
    ? "មានបញ្ហាថ្ងៃដែលបានរក្សាទុក"
    : snapshot.dataStatus === "loading"
      ? "កំពុងផ្ទុកទិន្នន័យ…"
      : snapshot.dataStatus === "missing"
        ? "ត្រូវការទិន្នន័យដុងហ្គុង"
        : "មានបញ្ហាទិន្នន័យ";
  addText(parent, heading, x + 12, y + 8, compact ? 10 : 12, palette.bright, font, width - 24, true);
  addText(parent, snapshot.savedDatesError || snapshot.dataError || "", x + 12, y + 29, compact ? 8 : 10, palette.muted, font, width - 24, false);
  return y + height;
}

function drawLegend(parent, x, y, width, palette, font, compact) {
  const labels = ["⭐ ល្អណាស់", "👍 ល្អ", "😎 មធ្យម", "👎 មិនសូវល្អ", "❌ ហាម"];
  const gap = compact ? 5 : 10;
  const itemWidth = (width - gap * (labels.length - 1)) / labels.length;
  labels.forEach((label, index) => {
    addText(parent, label, x + index * (itemWidth + gap), y, compact ? 7 : 9, palette.muted, font, itemWidth, false);
  });
}

function drawMeaning(parent, x, y, width, meaning, palette, font, compact) {
  const height = compact ? 830 : 900;
  addFrame(parent, "Day meaning", x, y, width, height, palette.surface, compact ? 20 : 22, palette.border);
  const inset = compact ? 16 : 24;
  const contentWidth = width - inset * 2;
  addText(parent, "日 · ដុងហ្គុង", x + inset, y + inset, compact ? 10 : 12, palette.gold, font, contentWidth, true);
  addText(parent, meaning.date, x + inset, y + inset + 23, compact ? 16 : 21, palette.text, font, contentWidth, true);
  addText(
    parent,
    meaning.pillars || `ខែ ${meaning.monthBranch}  |  ថ្ងៃ ${meaning.dayName}`,
    x + inset,
    y + inset + (compact ? 55 : 63),
    compact ? 13 : 17,
    palette.bright,
    font,
    contentWidth,
    true,
  );
  addText(parent, meaning.lunarDetails, x + inset, y + inset + (compact ? 82 : 94), compact ? 9 : 11, palette.muted, font, contentWidth, false);
  addText(parent, meaning.chineseName, x + inset, y + inset + (compact ? 102 : 116), compact ? 9 : 11, palette.muted, font, contentWidth, false);

  const saveY = y + (compact ? 145 : 160);
  const saveHeight = compact ? 104 : 118;
  addFrame(parent, "Save date and note", x + inset, saveY, contentWidth, saveHeight, palette.raised, 12, palette.border);
  addText(parent, "ចំណាំ (ស្រេចចិត្ត)", x + inset + 12, saveY + 9, compact ? 10 : 12, palette.muted, font, contentWidth - 24, true);
  addFrame(parent, "Note input", x + inset + 10, saveY + 32, contentWidth - 20, compact ? 38 : 44, palette.surface, 7, palette.border);
  addText(
    parent,
    meaning.note || "បន្ថែមចំណាំសម្រាប់ថ្ងៃនេះ…",
    x + inset + 18,
    saveY + 39,
    compact ? 10 : 13,
    meaning.note ? palette.text : palette.muted,
    font,
    contentWidth - 36,
    false,
  );
  addFrame(parent, meaning.saved ? "Save note button" : "Save date button", x + inset + 10, saveY + (compact ? 76 : 84), compact ? 126 : 160, 25, palette.selected, 12, palette.gold);
  addText(parent, meaning.saved ? "រក្សាទុកចំណាំ" : "រក្សាទុកថ្ងៃនេះ", x + inset + 18, saveY + (compact ? 81 : 89), compact ? 9 : 10, palette.bright, font, compact ? 112 : 144, true);
  if (meaning.saved) {
    addText(parent, "លុបថ្ងៃដែលបានរក្សាទុក", x + inset + (compact ? 144 : 184), saveY + (compact ? 81 : 89), compact ? 8 : 10, "#c77c6d", font, contentWidth - (compact ? 150 : 190), false);
  }

  const officerY = saveY + saveHeight + 15;
  if (meaning.officer) {
    addText(parent, `ទេវតាប្រចាំថ្ងៃ៖ ${meaning.officer}`, x + inset, officerY, compact ? 10 : 13, palette.text, font, contentWidth, true);
  }
  addFrame(parent, "Overall rating", x + inset, officerY + 28, contentWidth, 54, palette.raised, 10, palette.border);
  addText(parent, "ការវាយតម្លៃសរុប", x + inset + 12, officerY + 35, compact ? 9 : 11, palette.muted, font, contentWidth - 24, false);
  addText(parent, meaning.rating, x + inset + 12, officerY + 53, compact ? 12 : 15, palette.bright, font, contentWidth - 24, true);

  const originalY = officerY + 98;
  const originalHeight = compact ? 174 : 208;
  addFrame(parent, "Original book text", x + inset, originalY, contentWidth, originalHeight, palette.raised, 12, palette.gold);
  addText(parent, "✦  អត្ថបទដើមសំខាន់", x + inset + 14, originalY + 12, compact ? 12 : 14, palette.gold, font, contentWidth - 28, true);
  const originalText = meaning.originalText || "មិនមានកំណត់ត្រាសម្រាប់ថ្ងៃនេះទេ។";
  addText(parent, originalText, x + inset + 14, originalY + 43, compact ? 11 : 13, palette.text, font, contentWidth - 28, false);

  const elementsY = originalY + originalHeight + 17;
  addText(parent, "ធាតុទាំងប្រាំ", x + inset, elementsY, compact ? 12 : 14, palette.text, font, contentWidth, true);
  const elementGap = compact ? 4 : 6;
  const elementWidth = (contentWidth - elementGap * 4) / 5;
  meaning.elements.forEach((element, index) => {
    const elementX = x + inset + index * (elementWidth + elementGap);
    const focused = element.name === meaning.focusedElement;
    const cardY = elementsY + 26;
    addFrame(parent, `${element.name} rating`, elementX, cardY, elementWidth, compact ? 128 : 142, focused ? palette.selected : palette.raised, 9, focused ? palette.gold : palette.border);
    addText(parent, element.icon, elementX + 5, cardY + 8, compact ? 15 : 18, palette.text, font, elementWidth - 10, false);
    addText(parent, element.name, elementX + 5, cardY + 33, compact ? 9 : 11, palette.text, font, elementWidth - 10, true);
    addText(parent, element.rating, elementX + 5, cardY + 55, compact ? 8 : 9, palette.muted, font, elementWidth - 10, false);
    addFrame(parent, `${element.name} score`, elementX + 4, cardY + 92, elementWidth - 8, 24, palette.surface, 12, palette.border);
    addText(parent, `${element.score}/5`, elementX + 8, cardY + 98, compact ? 8 : 9, palette.bright, font, elementWidth - 16, true);
  });
}

function makeDesktop(snapshot, palette, font, x) {
  const frame = addFrame(figma.currentPage, "Dong Gong Calendar · Desktop", x, 0, 1440, 1500, palette.background, 0);
  addText(frame, "☯", 34, 15, 34, palette.gold, font, 42, true);
  addText(frame, "ប្រតិទិនដុងហ្គុង", 82, 16, 16, palette.text, font, 230, true);
  addText(frame, "Dong Gong · 通勝", 82, 41, 11, palette.muted, font, 230, false);
  addFrame(frame, "Header divider", 34, 66, 1372, 1, palette.border, 0);
  addFrame(frame, "Saved dates toggle", 1110, 17, 205, 38, palette.surface, 19, palette.border);
  addText(frame, "ថ្ងៃដែលបានរក្សាទុក", 1122, 28, 11, palette.text, font, 150, true);
  addText(frame, snapshot.savedDatesCount, 1285, 28, 11, palette.bright, font, 24, true);
  addFrame(frame, "Theme toggle", 1334, 17, 72, 38, palette.surface, 19, palette.border);
  addText(frame, snapshot.theme === "dark" ? "☼  ពន្លឺ" : "☾  ងងឹត", 1341, 28, 10, palette.bright, font, 60, true);

  addText(frame, "ហុងស៊ុយ · 风水择日", 34, 92, 12, palette.gold, font, 500, true);
  addText(frame, "ជ្រើសរើសថ្ងៃល្អ", 34, 114, 30, palette.text, font, 650, true);
  addText(frame, "ប្រតិទិនជ្រើសវេលាហុងស៊ុយ ដុងហ្គុង", 34, 158, 14, palette.muted, font, 650, false);
  const extraPanelHeight =
    60 +
    (snapshot.dateControlOpen ? 122 : 0) +
    (snapshot.savedDatesOpen ? 270 : 0) +
    (snapshot.dataStatus && snapshot.dataStatus !== "ready" ? 64 : 0);
  addFrame(frame, "Calendar panel", 34, 194, 754, 760 + extraPanelHeight, palette.surface, 20, palette.border);

  const leftX = 50;
  const innerWidth = 722;
  const toolbarY = 210;
  addFrame(frame, "Previous month", leftX, toolbarY, 34, 34, palette.raised, 17, palette.border);
  addText(frame, "‹", leftX + 11, toolbarY + 2, 24, palette.bright, font, 20, true);
  addText(frame, snapshot.monthTitle, leftX + 52, toolbarY + 6, 17, palette.text, font, 240, true);
  addFrame(frame, "Next month", leftX + 280, toolbarY, 34, 34, palette.raised, 17, palette.border);
  addText(frame, "›", leftX + 291, toolbarY + 2, 24, palette.bright, font, 20, true);
  addFrame(frame, "Today button", leftX + 477, toolbarY, 78, 34, palette.surface, 17, palette.border);
  addText(frame, "ថ្ងៃនេះ", leftX + 491, toolbarY + 8, 11, palette.bright, font, 52, true);
  addFrame(frame, "Go to date button", leftX + 562, toolbarY, 160, 34, palette.surface, 17, palette.border);
  addText(frame, "ទៅកាន់កាលបរិច្ឆេទ  ⌄", leftX + 574, toolbarY + 8, 10, palette.text, font, 140, true);

  let contentY = toolbarY + 46;
  if (snapshot.dateControlOpen) {
    contentY = drawDatePicker(frame, leftX, contentY, innerWidth, snapshot, palette, font, false) + 10;
  }
  if (snapshot.savedDatesOpen) {
    contentY = drawSavedDates(frame, leftX, contentY, innerWidth, snapshot, palette, font, false) + 10;
  }
  contentY = drawNotice(frame, leftX, contentY, innerWidth, snapshot, palette, font, false) + 8;
  contentY = drawRatingFilters(frame, leftX, contentY, innerWidth, snapshot, palette, font, false);
  const calendarBottom = drawCalendar(frame, leftX, contentY, innerWidth, snapshot, palette, font, false);
  const footerY = calendarBottom + 12;
  addText(frame, `ថ្ងៃដែលបានជ្រើស៖ ${snapshot.selectedDate}`, leftX, footerY, 10, palette.muted, font, innerWidth, false);
  drawLegend(frame, leftX, footerY + 24, innerWidth, palette, font, false);
  addFrame(frame, "Figma export button", leftX, footerY + 52, 176, 30, palette.surface, 15, palette.border);
  addText(frame, "នាំចេញសម្រាប់ Figma", leftX + 12, footerY + 59, 10, palette.bright, font, 155, true);
  addText(frame, "នាំចូល JSON ក្នុង Figma Desktop plugin", leftX + 188, footerY + 59, 9, palette.muted, font, 300, false);
  addText(frame, "ប្រើក្រៅបណ្ដាញបាន · Offline ready", leftX, footerY + 96, 9, palette.muted, font, 300, false);
  addText(frame, "Credited By: RON RYFAT", leftX + 500, footerY + 96, 9, palette.muted, font, 200, false);

  drawMeaning(frame, 812, 92, 594, snapshot.meaning, palette, font, false);
  return frame;
}

function makeMobile(snapshot, palette, font, x) {
  const mobileHeight = snapshot.mobileMeaningOpen ? 1880 : 1540;
  const frame = addFrame(figma.currentPage, "Dong Gong Calendar · Mobile", x, 0, 390, mobileHeight, palette.background, 0);
  addText(frame, "☯", 14, 12, 27, palette.gold, font, 30, true);
  addText(frame, "ប្រតិទិនដុងហ្គុង", 50, 13, 14, palette.text, font, 205, true);
  addFrame(frame, "Saved dates toggle", 248, 10, 100, 34, palette.surface, 17, palette.border);
  addText(frame, `រក្សាទុក ${snapshot.savedDatesCount}`, 256, 20, 9, palette.text, font, 84, true);
  addFrame(frame, "Theme toggle", 354, 10, 28, 34, palette.surface, 14, palette.border);
  addText(frame, snapshot.theme === "dark" ? "☼" : "☾", 360, 18, 16, palette.bright, font, 20, true);
  addFrame(frame, "Mobile header divider", 12, 55, 366, 1, palette.border, 0);
  addText(frame, "ហុងស៊ុយ · 风水择日", 16, 72, 10, palette.gold, font, 350, true);
  addText(frame, "ជ្រើសរើសថ្ងៃល្អ", 16, 91, 23, palette.text, font, 350, true);
  addText(frame, "ប្រតិទិនជ្រើសវេលាហុងស៊ុយ ដុងហ្គុង", 16, 123, 11, palette.muted, font, 350, false);
  const extraPanelHeight =
    54 +
    (snapshot.dateControlOpen ? 110 : 0) +
    (snapshot.savedDatesOpen ? 170 : 0) +
    (snapshot.dataStatus && snapshot.dataStatus !== "ready" ? 60 : 0);
  addFrame(frame, "Mobile calendar panel", 10, 151, 370, 745 + extraPanelHeight, palette.surface, 17, palette.border);
  addFrame(frame, "Previous month", 20, 161, 32, 32, palette.raised, 16, palette.border);
  addText(frame, "‹", 30, 163, 22, palette.bright, font, 18, true);
  addText(frame, snapshot.monthTitle, 60, 168, 15, palette.text, font, 200, true);
  addFrame(frame, "Next month", 240, 161, 32, 32, palette.raised, 16, palette.border);
  addText(frame, "›", 250, 163, 22, palette.bright, font, 18, true);
  addFrame(frame, "Today button", 280, 161, 56, 32, palette.surface, 16, palette.border);
  addText(frame, "ថ្ងៃនេះ", 288, 169, 9, palette.bright, font, 42, true);
  addFrame(frame, "Go to date button", 20, 203, 160, 32, palette.surface, 16, palette.border);
  addText(frame, "ទៅកាន់កាលបរិច្ឆេទ  ⌄", 29, 211, 9, palette.text, font, 142, true);

  let contentY = 244;
  if (snapshot.dateControlOpen) {
    contentY = drawDatePicker(frame, 20, contentY, 350, snapshot, palette, font, true) + 8;
  }
  if (snapshot.savedDatesOpen) {
    contentY = drawSavedDates(frame, 20, contentY, 350, snapshot, palette, font, true) + 8;
  }
  contentY = drawNotice(frame, 20, contentY, 350, snapshot, palette, font, true) + 6;
  contentY = drawRatingFilters(frame, 20, contentY, 350, snapshot, palette, font, true);
  const calendarBottom = drawCalendar(frame, 20, contentY, 350, snapshot, palette, font, true);
  const footerY = calendarBottom + 8;
  addText(frame, `ថ្ងៃដែលបានជ្រើស៖ ${snapshot.selectedDate}`, 20, footerY, 9, palette.muted, font, 350, false);
  drawLegend(frame, 20, footerY + 20, 350, palette, font, true);
  addFrame(frame, "Figma export button", 20, footerY + 44, 168, 28, palette.surface, 14, palette.border);
  addText(frame, "នាំចេញសម្រាប់ Figma", 30, footerY + 50, 9, palette.bright, font, 150, true);
  addText(frame, "ប្រើក្រៅបណ្ដាញបាន · Offline ready", 20, footerY + 82, 8, palette.muted, font, 350, false);
  addText(frame, "Credited By: RON RYFAT", 20, footerY + 98, 8, palette.muted, font, 350, false);

  if (snapshot.mobileMeaningOpen) {
    const sheet = addFrame(frame, "Mobile day meaning sheet", 0, footerY + 120, 390, 900, palette.surface, 20, palette.border);
    drawMeaning(sheet, 0, 0, 390, snapshot.meaning, palette, font, true);
  }
  return frame;
}

async function fontSettings() {
  const fonts = await figma.listAvailableFontsAsync();
  const candidates = ["Battambang", "Noto Sans Khmer", "Noto Sans Khmer UI", "Khmer OS", "Khmer UI"];
  const family = candidates.find((candidate) => fonts.some((font) => font.fontName.family === candidate));
  if (!family) {
    throw new Error("No Khmer font is available in Figma. Install Battambang or Noto Sans Khmer on this computer, restart Figma, then import again.");
  }
  const familyFonts = fonts.filter((font) => font.fontName.family === family);
  const regular = familyFonts.find((font) => /regular/i.test(font.fontName.style)) || familyFonts[0];
  const bold = familyFonts.find((font) => /bold/i.test(font.fontName.style)) || regular;
  await Promise.all([figma.loadFontAsync(regular.fontName), figma.loadFontAsync(bold.fontName)]);
  return { regular: regular.fontName, bold: bold.fontName };
}

function validateSnapshot(snapshot) {
  if (
    !snapshot ||
    snapshot.format !== "dong-gong-calendar-figma" ||
    snapshot.version !== 1 ||
    !Array.isArray(snapshot.days) ||
    !Array.isArray(snapshot.weekdays) ||
    !snapshot.meaning
  ) {
    throw new Error("This is not a supported Dong Gong Calendar export.");
  }
}

figma.ui.onmessage = async (message) => {
  if (!message || message.type !== "import") return;
  try {
    validateSnapshot(message.snapshot);
    const font = await fontSettings();
    const palette = palettes[message.snapshot.theme] || palettes.dark;
    const rightEdge = Math.max(0, ...figma.currentPage.children.map((node) => node.x + node.width));
    const startX = rightEdge + 100;
    const desktop = makeDesktop(message.snapshot, palette, font, startX);
    const mobile = makeMobile(message.snapshot, palette, font, startX + 1540);
    figma.currentPage.selection = [desktop, mobile];
    figma.viewport.scrollAndZoomIntoView([desktop, mobile]);
    figma.ui.postMessage({ type: "success", message: "Editable desktop and mobile frames added to the current page." });
    figma.notify("Dong Gong Calendar frames imported.");
  } catch (error) {
    const messageText = error instanceof Error ? error.message : "Could not create Figma layers.";
    figma.ui.postMessage({ type: "error", message: messageText });
    figma.notify(messageText, { error: true });
  }
};
