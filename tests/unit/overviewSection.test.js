import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const app = () => read("../../src/App.jsx");
const menu = () => read("../../src/components/AppMenu.jsx");

describe("Overview section (source-read)", () => {
  // AC-1
  it("adds Overview as the first menu entry with the dashboard icon", () => {
    const src = menu();
    const first = src.match(/\{ id: "([a-z]+)", label: "([^"]+)", icon: ([A-Za-z]+) \}/);
    expect(first).toBeTruthy();
    expect(first[1]).toBe("overview");
    expect(first[2]).toBe("Overview");
    expect(first[3]).toBe("LayoutDashboard");
    expect(src).toMatch(/import \{[^}]*LayoutDashboard[^}]*\} from "lucide-react"/);
  });

  // AC-2
  it("maps the overview section id to the Overview header label", () => {
    expect(app()).toMatch(/overview: "Overview"/);
  });

  // AC-3
  it("renders BalanceTab only under the overview section, with today's props", () => {
    const src = app();
    expect(src).toMatch(/\{section === "overview" && \(\s*<BalanceTab/);
    const el = src.split("\n").find((l) => l.includes("<BalanceTab"));
    expect(el).toBeTruthy();
    for (const p of [
      "tasks={store.tasks}",
      "categories={store.categories}",
      "weeks={store.weeks}",
      "weekStart={weekStart}",
      "questions={store.questions}",
      "reflections={store.reflections}",
      "setReflectionsP={store.setReflectionsP}",
      "online={online}",
      "aiEnabled={aiEnabled}",
      "ai={ai}"
    ]) {
      expect(el).toContain(p);
    }
  });

  // AC-4
  it("renders WeekTab directly under plan with no sub-tab bar and no balance", () => {
    const src = app();
    expect(src).toMatch(/\{section === "plan" && \(\s*<WeekTab/);
    expect(src).not.toContain("planSub");
    expect(src).not.toContain('["week", "Week"]');
    expect(src).not.toContain('["balance", "Balance"]');
  });

  // AC-5
  it("removes the plan week/balance sub-tab state entirely", () => {
    const src = app();
    expect(src).not.toMatch(/planSub|setPlanSub/);
    expect(src).not.toMatch(/\[\["week", "Week"\], \["balance", "Balance"\]\]/);
  });

  // AC-6
  it("keeps Plan & Balance as the default landing section", () => {
    expect(app()).toMatch(/const \[section, setSection\] = useState\("plan"\)/);
  });

  // AC-7
  it("touches no storage shape and leaves the export version untouched", () => {
    expect(app()).not.toMatch(/localforage|version:/);
    expect(read("../../src/components/DataTab.jsx")).toMatch(/version: 8/);
  });
});
