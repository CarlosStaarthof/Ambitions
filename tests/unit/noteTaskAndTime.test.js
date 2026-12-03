import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { taskAtCell, noteDisplayRange, SLOTS_PER_DAY } from "../../src/lib/notes.js";

const TASKS = [
  { id: "sleep", name: "Sleep", categoryId: "sleep" },
  { id: "nap", name: "Nap", categoryId: "sleep" },
  { id: "work", name: "Work", categoryId: "work" },
  { id: "old", name: "Old job", categoryId: "work", retired: true }
];

const cells = {
  "0-40": "sleep", "0-41": "nap", "0-42": "sleep",
  "0-43": "work", "0-44": "old"
};

describe("taskAtCell", () => {
  // AC-1
  it("resolves the task painted at an index, retired included", () => {
    expect(taskAtCell(cells, TASKS, 41)).toEqual(TASKS[1]);
    expect(taskAtCell(cells, TASKS, 43)).toEqual(TASKS[2]);
    expect(taskAtCell(cells, TASKS, 44)).toEqual(TASKS[3]);
  });

  it("returns null for an empty, unknown or out-of-grid cell", () => {
    expect(taskAtCell(cells, TASKS, 0)).toBeNull();
    expect(taskAtCell({ "0-0": "ghost" }, TASKS, 0)).toBeNull();
    expect(taskAtCell(cells, TASKS, -1)).toBeNull();
    expect(taskAtCell(cells, TASKS, 7 * SLOTS_PER_DAY)).toBeNull();
    expect(taskAtCell(undefined, TASKS, 0)).toBeNull();
  });

  it("crosses into the right day", () => {
    expect(taskAtCell({ "1-0": "work" }, TASKS, SLOTS_PER_DAY)).toEqual(TASKS[2]);
  });
});

describe("noteDisplayRange", () => {
  // AC-2
  it("shows the current run under the pressed cell, not the stored anchor", () => {
    const note = { id: "n", start: 30, end: 48, text: "x" };
    // The note's stored range (30…48) was the old sleep run; the current sleep run is
    // 40…43 because 0-43 is now Work.
    expect(noteDisplayRange(cells, TASKS, note, 41)).toEqual({ start: 40, end: 43 });
    expect(noteDisplayRange(cells, TASKS, note, 41)).not.toEqual({ start: 30, end: 48 });
  });

  // AC-3
  it("falls back to the current run at the note start, then to the stored range", () => {
    const atStart = { id: "n", start: 40, end: 48, text: "x" };
    expect(noteDisplayRange(cells, TASKS, atStart, 5)).toEqual({ start: 40, end: 43 });

    const gone = { id: "n", start: 10, end: 12, text: "x" };
    expect(noteDisplayRange(cells, TASKS, gone, 5)).toEqual({ start: 10, end: 12 });
  });

  // AC-4
  it("returns null for a new note with no run and the run when there is one", () => {
    expect(noteDisplayRange(cells, TASKS, null, 0)).toBeNull();
    expect(noteDisplayRange(cells, TASKS, null, 41)).toEqual({ start: 40, end: 43 });
  });
});

describe("note dialog wiring (source contracts)", () => {
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const week = read("../../src/components/WeekTab.jsx");
  const notes = read("../../src/lib/notes.js");

  const openNoteAt = () => {
    const start = week.indexOf("function openNoteAt");
    return week.slice(start, week.indexOf("function handleCellPointerDown"));
  };

  // AC-5
  it("appends the task name to the new, view and edit titles", () => {
    expect(week).toMatch(/noteDlg\.taskName\s*\?\s*`\s*-\s*\$\{noteDlg\.taskName\}`/);
    expect(week).toContain('"New note"');
    expect(week).toContain('"Edit note"');
    expect(week).toContain('"Note"');
  });

  // AC-6
  it("resolves the task and the live range in openNoteAt", () => {
    expect(openNoteAt()).toMatch(/taskAtCell\(weekCells, tasks, index\)/);
    expect(openNoteAt()).toMatch(/noteDisplayRange\(weekCells, tasks, existing, index\)/);
    expect(openNoteAt()).toMatch(/const taskName = pressed \? pressed\.name : ""/);
  });

  // AC-7
  it("stores no task name in the note object and adds no storage surface", () => {
    expect(notes).not.toMatch(/taskId\s*:/);
    expect(openNoteAt()).not.toMatch(/taskName\s*:/);
    expect(week).not.toMatch(/localforage|saveKey|loadKey/);
  });
});
