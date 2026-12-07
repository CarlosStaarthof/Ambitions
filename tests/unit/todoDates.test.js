import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normalizeOptionalDate } from "../../src/lib/time.js";
import {
  normalizeReminderWall, addReminder, editReminder,
  todoDateLabel, todoWhenLabel
} from "../../src/lib/reminderWall.js";
import { scheduledAt, plannedTodoAlerts } from "../../src/lib/todoTimes.js";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const clone = (v) => JSON.parse(JSON.stringify(v));
const AT = "2026-11-18T10:00:00.000Z";
const CAT = { id: "home", name: "Home", color: "#123456" };
const wallOf = (items = [], categories = [CAT]) => ({ categories, items });
const ITEM = (id, extra = {}) => ({
  id, categoryId: "home", text: `to-do ${id}`, createdAt: AT, updatedAt: AT, ...extra
});
const at = (h, m = 0, day = 18, month = 10, year = 2026) => new Date(year, month, day, h, m, 0, 0);

describe("normalizeOptionalDate", () => {
  // AC-1
  it("keeps a real calendar date and returns null for anything else", () => {
    expect(normalizeOptionalDate("2026-03-12")).toBe("2026-03-12");
    expect(normalizeOptionalDate("2028-02-29")).toBe("2028-02-29");
    for (const bad of ["", null, undefined, "2026-3-12", "2026-13-01", "2026-02-30", "2026-00-10", "nope", 42, [], {}]) {
      expect(normalizeOptionalDate(bad)).toBeNull();
    }
  });

  // AC-1 — idempotent, and time.js still imports only ./seed.
  it("is idempotent and time.js gains no import", () => {
    const once = normalizeOptionalDate("2026-03-12");
    expect(normalizeOptionalDate(once)).toBe(once);
    const src = read("../../src/lib/time.js");
    expect([...src.matchAll(/from "([^"]+)"/g)].map((m) => m[1])).toEqual(["./seed"]);
  });
});

describe("the wall's optional dates", () => {
  // AC-2
  it("keeps valid dates, drops invalid ones without dropping the item, and is idempotent", () => {
    const input = wallOf([
      ITEM("a", { startDate: "2026-03-12", endDate: "2026-02-30" }),
      ITEM("b"),
      ITEM("c", { startDate: "not-a-date", endDate: "2026-04-02" })
    ]);
    const before = clone(input);
    const once = normalizeReminderWall(input);
    expect(once.items.find((i) => i.id === "a")).toMatchObject({ startDate: "2026-03-12" });
    expect("endDate" in once.items.find((i) => i.id === "a")).toBe(false);
    expect("startDate" in once.items.find((i) => i.id === "b")).toBe(false);
    expect("endDate" in once.items.find((i) => i.id === "b")).toBe(false);
    expect(once.items.find((i) => i.id === "c")).toMatchObject({ endDate: "2026-04-02" });
    expect("startDate" in once.items.find((i) => i.id === "c")).toBe(false);
    expect(normalizeReminderWall(once)).toEqual(once);
    expect(input).toEqual(before);
  });

  // AC-3
  it("addReminder stores valid dates, omits invalid ones, and keeps its errors", () => {
    const empty = wallOf([]);
    const before = clone(empty);
    const dated = addReminder(empty, { id: "a", categoryId: "home", text: " run ", at: AT, startDate: "2026-03-12", endDate: "2026-03-14" });
    expect(dated.error).toBeUndefined();
    expect(dated.wall.items[0]).toEqual({ id: "a", categoryId: "home", text: "run", createdAt: AT, updatedAt: AT, startDate: "2026-03-12", endDate: "2026-03-14" });

    const undated = addReminder(empty, { id: "b", categoryId: "home", text: "tea", at: AT, startDate: "", endDate: "2026-13-01" });
    expect(undated.wall.items[0]).toEqual({ id: "b", categoryId: "home", text: "tea", createdAt: AT, updatedAt: AT });

    expect(addReminder(empty, { id: "c", categoryId: "home", text: " ", at: AT }).error).toBe("text-empty");
    expect(addReminder(empty, { id: "d", categoryId: "gone", text: "x", at: AT }).error).toBe("category-missing");
    expect(empty).toEqual(before);
  });

  // AC-4
  it("editReminder sets, changes and clears either date without losing the rest", () => {
    const wall = wallOf([ITEM("a", { startDate: "2026-03-12", endDate: "2026-03-14", startTime: "09:00", endTime: "10:00" })]);

    const set = editReminder(wall, "a", { categoryId: "home", text: "to-do a", at: "2026-11-18T11:00:00.000Z", startTime: "09:00", endTime: "10:00", startDate: "2026-04-01", endDate: "2026-04-02" });
    expect(set.error).toBeUndefined();
    expect(set.wall.items[0]).toMatchObject({ startDate: "2026-04-01", endDate: "2026-04-02", startTime: "09:00", endTime: "10:00", createdAt: AT, id: "a" });

    const cleared = editReminder(set.wall, "a", { categoryId: "home", text: "to-do a", at: "2026-11-18T12:00:00.000Z", startTime: "09:00", endTime: "10:00", startDate: "", endDate: "" });
    expect("startDate" in cleared.wall.items[0]).toBe(false);
    expect("endDate" in cleared.wall.items[0]).toBe(false);
    expect(cleared.wall.items[0]).toMatchObject({ id: "a", startTime: "09:00", endTime: "10:00", createdAt: AT });

    const archived = wallOf([ITEM("d", { doneAt: AT, startDate: "2026-03-12" })]);
    expect(editReminder(archived, "d", { categoryId: "home", text: "x", at: AT, startDate: "2026-04-01" }).error).toBe("reminder-archived");
    expect(editReminder(archived, "d", { categoryId: "home", text: "x", at: AT, startDate: "2026-04-01" }).wall.items[0].startDate).toBe("2026-03-12");
  });

  // AC-5
  it("labels the visible date range and never throws on malformed input", () => {
    expect(todoDateLabel(ITEM("a", { startDate: "2026-03-12", endDate: "2026-03-14" }))).toMatch(/^.+ – .+$/);
    expect(todoDateLabel(ITEM("b", { startDate: "2026-03-12" }))).toMatch(/^from .+/);
    expect(todoDateLabel(ITEM("c", { endDate: "2026-03-14" }))).toMatch(/^until .+/);
    expect(todoDateLabel(ITEM("d"))).toBe("");
    expect(todoDateLabel(ITEM("e", { startDate: "2026-02-30" }))).toBe("");
    expect(todoDateLabel(undefined)).toBe("");
  });

  // AC-5 — a single start/end day reads as one date, not a range.
  it("collapses the same start and end date into one label", () => {
    const label = todoDateLabel(ITEM("a", { startDate: "2026-03-12", endDate: "2026-03-12" }));
    expect(label).not.toContain("–");
    expect(label.startsWith("from ")).toBe(false);
  });

  // AC-6
  it("combines dates and times for the card label", () => {
    expect(todoWhenLabel(ITEM("a", { startDate: "2026-03-12", startTime: "09:00", endTime: "10:00" }))).toMatch(/, 09:00–10:00$/);
    expect(todoWhenLabel(ITEM("b", { startDate: "2026-03-12" }))).toBe(todoDateLabel(ITEM("b", { startDate: "2026-03-12" })));
    expect(todoWhenLabel(ITEM("c", { startTime: "09:00" }))).toBe("from 09:00");
    expect(todoWhenLabel(ITEM("d"))).toBe("");
  });
});

describe("dated start alerts", () => {
  // AC-7
  it("fires once at the start date and time, never rolling into the next day", () => {
    const item = ITEM("a", { startDate: "2026-03-12", startTime: "09:00" });
    expect(scheduledAt(item, at(8, 0, 12, 2, 2026))).toEqual(new Date(2026, 2, 12, 9, 0, 0, 0));
    expect(scheduledAt(item, at(9, 0, 12, 2, 2026))).toBeNull();
    expect(scheduledAt(item, at(10, 0, 12, 2, 2026))).toBeNull();
    expect(scheduledAt(item, at(8, 0, 13, 2, 2026))).toBeNull();
  });

  // AC-7 — a date without a time is information, not an alarm.
  it("schedules nothing for a date with no start time, and nothing for a past date", () => {
    expect(scheduledAt(ITEM("a", { startDate: "2026-03-12" }), at(8, 0, 1, 2, 2026))).toBeNull();
    expect(plannedTodoAlerts([ITEM("a", { startDate: "2026-03-12" })], at(8, 0, 1, 2, 2026))).toEqual([]);
  });

  // AC-7 — local parts survive a DST transition.
  it("keeps the local wall-clock time across a spring-forward day", () => {
    const d = scheduledAt(ITEM("a", { startDate: "2026-03-09", startTime: "09:00" }), new Date(2026, 2, 8, 8, 0, 0, 0));
    expect(d.getHours()).toBe(9);
    expect(d.getMinutes()).toBe(0);
  });

  // AC-8 — no date keeps feature 21's daily behaviour.
  it("falls back to the next occurrence when the to-do is undated", () => {
    const item = ITEM("a", { startTime: "09:00" });
    expect(scheduledAt(item, at(8, 0))).toEqual(at(9, 0));
    expect(scheduledAt(item, at(9, 0))).toEqual(at(9, 0, 19));
  });

  // AC-9
  it("plans one alert per open dated item, excluding done, untimed and past items", () => {
    const items = [
      ITEM("a", { startDate: "2026-11-18", startTime: "09:00", text: " call dentist " }),
      ITEM("b", { startDate: "2026-11-18", startTime: "09:00" }),
      ITEM("c", { startDate: "2026-11-18" }),
      ITEM("d", { startDate: "2026-11-18", startTime: "10:00", doneAt: AT }),
      ITEM("e", { startDate: "2026-11-17", startTime: "10:00" })
    ];
    const plan = plannedTodoAlerts(items, at(8, 0));
    expect(plan.map((p) => p.at)).toEqual([at(9, 0), at(9, 0)]);
    expect(plan.find((p) => p.body === "call dentist")).toBeTruthy();
    expect(plan.every((p) => p.sourceId === "todo" && p.title === "To-do starts now")).toBe(true);
  });

  // AC-10
  it("keeps ids stable per dated occurrence and refreshes them on a date, time or text edit", () => {
    const base = ITEM("a", { startDate: "2026-11-20", startTime: "09:00" });
    const today = plannedTodoAlerts([base], at(8, 0));
    const again = plannedTodoAlerts([base], at(8, 30));
    expect(today[0].id).toBe(again[0].id);

    const newDate = plannedTodoAlerts([{ ...base, startDate: "2026-11-21" }], at(8, 0))[0];
    const newTime = plannedTodoAlerts([{ ...base, startTime: "10:00" }], at(8, 0))[0];
    const newText = plannedTodoAlerts([{ ...base, text: "edited", updatedAt: "2026-11-18T08:30:00.000Z" }], at(8, 0))[0];
    for (const p of [newDate, newTime, newText]) {
      expect(p.id).not.toBe(today[0].id);
      expect(Number.isInteger(p.id)).toBe(true);
      expect(p.id).toBeGreaterThan(0);
      expect(p.id).toBeLessThanOrEqual(2147483647);
    }
  });
});

describe("wiring and the export", () => {
  // AC-11
  it("offers both date inputs in the form and edit card and shows the combined label", () => {
    const src = read("../../src/components/ReminderWallTab.jsx");
    expect((src.match(/type="date"/g) || []).length).toBe(4);
    expect(src).toMatch(/startDate: newStartDate, endDate: newEndDate/);
    expect(src).toMatch(/startDate: editStartDate, endDate: editEndDate/);
    expect(src).toMatch(/todoWhenLabel\(it\)/);

    const chart = read("../../src/components/TodoChartTab.jsx");
    expect(chart).toMatch(/todoWhenLabel\(it\)/);
  });

  // AC-12
  it("exports version 8 while versions 4 to 7 still import undated", () => {
    const payload = read("../../src/components/DataTab.jsx").split("\n").find((l) => l.includes("const payload ="));
    expect(payload).toMatch(/version:\s*8\b/);
    expect(payload).toMatch(/\breminderWall\b/);

    for (const old of [4, 5, 6, 7]) {
      const file = { version: old, tasks: [], weeks: {}, reminderWall: wallOf([ITEM("old")]) };
      const imported = normalizeReminderWall(file.reminderWall);
      expect("startDate" in imported.items[0]).toBe(false);
      expect("endDate" in imported.items[0]).toBe(false);
    }

    const roundTripped = normalizeReminderWall(wallOf([ITEM("a", { startDate: "2026-03-12", endDate: "2026-03-14" })]));
    expect(roundTripped.items[0]).toMatchObject({ startDate: "2026-03-12", endDate: "2026-03-14" });
  });

  // AC-13
  it("adds no store key, permission, exact alarm or AI surface", () => {
    const store = read("../../src/lib/useStore.js");
    const keys = new Set([...store.matchAll(/(?:loadKey|saveKey)\("([^"]+)"/g)].map((m) => m[1]));
    expect([...keys].sort()).toEqual(["categories", "questions", "reflections", "reminderWall", "settings", "tasks", "vision", "weeks"]);

    for (const p of ["../../src/lib/todoTimes.js", "../../src/lib/reminderWall.js", "../../src/components/ReminderWallTab.jsx", "../../src/components/TodoChartTab.jsx"]) {
      expect(read(p)).not.toMatch(/callAI|apiKey|providerKey|SCHEDULE_EXACT_ALARM|USE_EXACT_ALARM/);
    }
    const manifest = read("../../android/app/src/main/AndroidManifest.xml");
    expect(manifest).not.toMatch(/START_ALARM|WAKE_LOCK|FOREGROUND_SERVICE/);
  });
});
