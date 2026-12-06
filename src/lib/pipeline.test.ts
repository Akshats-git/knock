import { expect, it } from "vitest";
import { dueLabel, followupDates, pipelineCsv } from "./pipeline";
import type { PipelineItem } from "./store";

it("shows reminders for the full local due date until they are marked sent", () => {
  const sent = new Date(2026, 11, 1, 18);
  const item: PipelineItem = { stage: "sent", notes: "", events: [], followups: followupDates(sent) };
  expect(dueLabel(item, new Date(2026, 11, 5, 8))?.overdue).toBe(true);
  expect(dueLabel(item, new Date(2026, 11, 9))?.which).toBe("day4");
  item.followupsSent = { day4: new Date(2026, 11, 9).toISOString() };
  expect(dueLabel(item, new Date(2026, 11, 10, 1))?.text).toBe("Day 9 follow-up due");
  item.followupsSent.day9 = new Date(2026, 11, 10).toISOString();
  expect(dueLabel(item)).toBeNull();
});

it("exports literal notes and preserves commas, quotes, and line breaks", () => {
  expect(pipelineCsv([["notes"], ['Called, "today"\nTomorrow'], ["=1+2"]]))
    .toBe('"notes"\r\n"Called, ""today""\nTomorrow"\r\n"\'=1+2"');
});
