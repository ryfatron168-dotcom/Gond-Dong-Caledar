import Dexie, { type EntityTable } from "dexie";
import type { DongGongRecord } from "./dong-gong-types";

export type SavedDate = {
  date: string;
  note: string;
};

class DongGongDatabase extends Dexie {
  records!: EntityTable<DongGongRecord, "id">;
  savedDates!: EntityTable<SavedDate, "date">;

  constructor() {
    super("dong-gong-calendar");
    this.version(1).stores({
      records: "id, month_branch.month_number, day_branch.chinese, [month_branch.month_number+day_branch.chinese]",
    });
    this.version(2).stores({
      records: "id, month_branch.month_number, day_branch.chinese, [month_branch.month_number+day_branch.chinese]",
      savedDates: "date",
    });
    this.version(3)
      .stores({
        records: "id, month_branch.month_number, day_branch.chinese, [month_branch.month_number+day_branch.chinese]",
        savedDates: "date",
      })
      .upgrade((transaction) => transaction.table("records").clear());
  }
}

export const db = new DongGongDatabase();

export async function readAllRecords(): Promise<DongGongRecord[]> {
  return db.records.toArray();
}

export async function replaceRecords(records: DongGongRecord[]): Promise<void> {
  await db.transaction("rw", db.records, async () => {
    await db.records.clear();
    await db.records.bulkPut(records);
  });
}

export async function readSavedDates(): Promise<SavedDate[]> {
  return db.savedDates.orderBy("date").reverse().toArray();
}

export async function saveDate(savedDate: SavedDate): Promise<void> {
  await db.savedDates.put(savedDate);
}

export async function deleteSavedDate(date: string): Promise<void> {
  await db.savedDates.delete(date);
}
