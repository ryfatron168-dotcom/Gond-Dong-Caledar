import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import masterRecords from "../../public/data/dong_gong_master_v6.json";
import { loadDongGongRecords } from "./dong-gong-loader";

const database = vi.hoisted(() => ({
  readAllRecords: vi.fn(),
  replaceRecords: vi.fn(),
}));

vi.mock("./db", () => database);

const fetchMock = vi.fn();

describe("loadDongGongRecords", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    database.readAllRecords.mockResolvedValue(masterRecords);
    database.replaceRecords.mockResolvedValue(undefined);
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("refreshes cached records from the current JSON response", async () => {
    const updatedRecords = masterRecords.map((record) => ({
      ...record,
      original_book_text: "updated",
    }));
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify(updatedRecords), { status: 200 }),
    );

    await expect(loadDongGongRecords()).resolves.toEqual(updatedRecords);
    expect(database.replaceRecords).toHaveBeenCalledWith(updatedRecords);
  });

  it("uses validated cached records when the network is unavailable", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    await expect(loadDongGongRecords()).resolves.toEqual(masterRecords);
    expect(database.replaceRecords).not.toHaveBeenCalled();
  });
});
