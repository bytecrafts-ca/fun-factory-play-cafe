/** Shared types and helpers for the /admin hours editor. Safe for server and client. */

export type WeeklyEntry = {
  day: string;
  hours: string;
  closed?: boolean;
  promo?: string;
};

export type SpecialEntry = {
  date: string;
  hours: string;
  closed?: boolean;
  label?: string;
};

export type HoursFile = {
  weekly: WeeklyEntry[];
  specialHours: SpecialEntry[];
};

export type TimeRange = { open: string; close: string };

export const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/** "15:30" -> "3:30 pm" */
export function to12h(value: string): string {
  const [hStr, m] = value.split(":");
  const h = Number(hStr);
  const period = h >= 12 ? "pm" : "am";
  return `${h % 12 || 12}:${m} ${period}`;
}

/** "3:30 pm" -> "15:30" */
export function from12h(text: string): string | null {
  const match = text.trim().match(/^(\d{1,2}):(\d{2})\s*(am|pm)$/i);
  if (!match) return null;
  let h = Number(match[1]) % 12;
  if (match[3].toLowerCase() === "pm") h += 12;
  return `${String(h).padStart(2, "0")}:${match[2]}`;
}

export function rangesToText(ranges: TimeRange[]): string {
  return ranges.map((r) => `${to12h(r.open)} to ${to12h(r.close)}`).join(", ");
}

/** Reads stored text like "9:30 am to 1:30 pm, 4:00 pm to 8:30 pm" back into 24h ranges for the form. */
export function parseHoursText(text: string): TimeRange[] {
  if (/closed/i.test(text)) return [];
  const ranges: TimeRange[] = [];
  for (const part of text.split(",")) {
    const [a, b] = part.split(/\s+to\s+/i);
    const open = a ? from12h(a) : null;
    const close = b ? from12h(b) : null;
    if (open && close) ranges.push({ open, close });
  }
  return ranges;
}

export function validateRanges(ranges: TimeRange[]): string | null {
  for (const r of ranges) {
    if (!TIME_RE.test(r.open) || !TIME_RE.test(r.close)) {
      return "Each open and close time needs a value.";
    }
    if (r.close <= r.open) {
      return "Close time must be after open time.";
    }
  }
  return null;
}

export type BuildResult = { ok: true; data: HoursFile } | { ok: false; error: string };

function field(form: FormData, name: string): string {
  const value = form.get(name);
  return typeof value === "string" ? value : "";
}

function rangesFromSpecialRow(form: FormData, i: number): TimeRange[] {
  const ranges: TimeRange[] = [];
  for (const n of [1, 2]) {
    const open = field(form, `special.${i}.open${n}`);
    const close = field(form, `special.${i}.close${n}`);
    if (!open && !close) continue;
    ranges.push({ open, close });
  }
  return ranges;
}

/**
 * Turns the submitted form into the full hours file.
 * Past special dates are kept from `current` so the form only manages upcoming dates.
 */
export function buildHoursFromForm(
  form: FormData,
  current: HoursFile,
  todayStr: string,
): BuildResult {
  const weekly: WeeklyEntry[] = [];

  for (let i = 0; i < DAY_NAMES.length; i++) {
    const day = DAY_NAMES[i];
    const closed = field(form, `weekly.${i}.closed`) === "on";

    if (closed) {
      weekly.push({ day, hours: "Closed", closed: true });
      continue;
    }

    const ranges: TimeRange[] = [
      { open: field(form, `weekly.${i}.open`), close: field(form, `weekly.${i}.close`) },
    ];
    const rangeError = validateRanges(ranges);
    if (rangeError) return { ok: false, error: `${day}: ${rangeError}` };

    const promo = field(form, `weekly.${i}.promo`).trim().slice(0, 120);
    weekly.push({
      day,
      hours: rangesToText(ranges),
      ...(promo ? { promo } : {}),
    });
  }

  const count = Math.min(Number(field(form, "specialCount")) || 0, 200);
  const upcoming: SpecialEntry[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < count; i++) {
    const date = field(form, `special.${i}.date`).trim();
    if (!date) continue;

    if (!DATE_RE.test(date) || Number.isNaN(Date.parse(`${date}T12:00:00`))) {
      return { ok: false, error: `"${date}" is not a valid date.` };
    }
    if (seen.has(date)) {
      return { ok: false, error: `${date} is listed more than once.` };
    }
    seen.add(date);

    const label = field(form, `special.${i}.label`).trim().slice(0, 60);
    const labelPart = label ? { label } : {};

    if (field(form, `special.${i}.closed`) === "on") {
      upcoming.push({ date, hours: "Closed", closed: true, ...labelPart });
      continue;
    }

    const ranges = rangesFromSpecialRow(form, i);
    if (ranges.length === 0) {
      return { ok: false, error: `${date}: add hours or mark it closed.` };
    }
    const rangeError = validateRanges(ranges);
    if (rangeError) return { ok: false, error: `${date}: ${rangeError}` };

    upcoming.push({ date, hours: rangesToText(ranges), ...labelPart });
  }

  const past = current.specialHours.filter((e) => e.date < todayStr && !seen.has(e.date));
  const specialHours = [...past, ...upcoming].sort((a, b) => a.date.localeCompare(b.date));

  return { ok: true, data: { weekly, specialHours } };
}
