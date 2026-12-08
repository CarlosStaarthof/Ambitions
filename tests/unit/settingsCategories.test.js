import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const settings = () => read("../../src/components/SettingsTab.jsx");

describe("Settings organized into categories (source-read)", () => {
  // AC-1
  it("declares the four categories in order and defaults to AI", () => {
    const src = settings();
    const ids = [...src.matchAll(/\{ id: "([a-z]+)", label: "([^"]+)" \}/g)].map((m) => [
      m[1],
      m[2]
    ]);
    expect(ids).toEqual([
      ["ai", "AI"],
      ["notifications", "Notifications"],
      ["features", "Features"],
      ["data", "Your data"]
    ]);
    expect(src).toContain('useState("ai")');
    expect(src).toMatch(/const \[category, setCategory\] = useState\("ai"\)/);
  });

  // AC-2
  it("renders a button per category and highlights the active one by id", () => {
    const src = settings();
    expect(src).toContain("<CategoryBar value={category} onChange={setCategory} />");
    expect(src).toMatch(/CATEGORIES\.map\(\(c\) =>/);
    expect(src).toMatch(/value === c\.id/);
    expect(src).toMatch(/onChange\(c\.id\)/);
  });

  // AC-3
  it("shows the AI features card only on the AI category, and that is the default", () => {
    const src = settings();
    expect(src).toMatch(/\{category === "ai" && \(/);
    expect(src).toMatch(/AI features/);
    expect(src).toMatch(/const \[category, setCategory\] = useState\("ai"\)/);
  });

  // AC-4
  it("shows RemindersCard only on the Notifications category", () => {
    expect(settings()).toMatch(
      /\{category === "notifications" && <RemindersCard store=\{store\} \/>\}/
    );
  });

  // AC-5
  it("shows LongPressCard only on the Features category", () => {
    expect(settings()).toMatch(
      /\{category === "features" && <LongPressCard store=\{store\} \/>\}/
    );
  });

  // AC-6
  it("shows DataTab only on the Your data category with the same props", () => {
    const src = settings();
    expect(src).toMatch(/\{category === "data" && \(/);
    expect(src).toMatch(/<DataTab/);
    expect(src).toMatch(/setReminderWallP=\{store\.setReminderWallP\}/);
  });

  // AC-7
  it("changes no stored shape and leaves the export version untouched", () => {
    const src = settings();
    expect(src).not.toMatch(/localforage|setItem|version:/);
    expect(read("../../src/components/DataTab.jsx")).toMatch(/version: 8/);
  });
});
