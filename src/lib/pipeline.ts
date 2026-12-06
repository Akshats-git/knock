import type { PipelineItem } from "./store";

function calendarDay(date: Date): number {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
}

export function followupDates(sentAt: Date) {
  function after(days: number) {
    const date = new Date(sentAt);
    date.setDate(date.getDate() + days);
    return date.toISOString();
  }
  return { day4: after(4), day9: after(9) };
}

export function dueLabel(item: PipelineItem, today = new Date()) {
  if (item.stage !== "sent" || item.followupsSent?.day9) return null;
  for (const which of ["day4", "day9"] as const) {
    const due = item.followups?.[which];
    if (!due || item.followupsSent?.[which]) continue;
    const days = calendarDay(new Date(due)) - calendarDay(today);
    if (!Number.isFinite(days)) continue;
    const label = which === "day4" ? "Day 4" : "Day 9";
    const text = days <= 0 ? `${label} follow-up due` : `${label} follow-up in ${days} day${days === 1 ? "" : "s"}`;
    return { text, overdue: days <= 0, which };
  }
  return null;
}

export function pipelineCsv(rows: string[][]) {
  return rows.map(row => row.map(value => {
    // Notes and names should remain text when opened in a spreadsheet.
    const cell = /^\s*[=+@-]|^[\t\r\n]/.test(value) ? "'" + value : value;
    return '"' + cell.replace(/"/g, '""') + '"';
  }).join(",")).join("\r\n");
}
