import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Button } from "@/components/ui/Button";
import { ADMIN_COOKIE, isValidAdminSession } from "@/lib/admin-auth";
import { DAY_NAMES, parseHoursText, type HoursFile } from "@/lib/hours-admin";
import {
  getPublicSpecialHoursCutoff,
  getTorontoCalendarDate,
  PUBLIC_SPECIAL_HOURS_DAYS,
} from "@/lib/site";
import hoursData from "@/data/hours.json";
import { loginAdmin, logoutAdmin, saveHours } from "./actions";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const inputClass =
  "mt-1 w-full rounded-[var(--radius-btn)] border border-peach/60 bg-white px-3 py-2 text-charcoal focus:border-sky focus:outline-none focus:ring-2 focus:ring-sky/30";
const labelClass = "block text-xs font-semibold uppercase tracking-wide text-muted";

/** Blank rows so Zak/Bob can schedule about 3 to 4 weeks of specials at once. */
const EXTRA_SPECIAL_ROWS = 12;

function LoginForm({ error }: { error?: string }) {
  return (
    <div className="card mx-auto max-w-sm space-y-5 p-6 sm:p-8">
      <h1 className="text-2xl font-bold text-charcoal">Hours admin</h1>
      <form action={loginAdmin} className="space-y-4">
        <div>
          <label htmlFor="password" className={labelClass}>
            Password
          </label>
          <input id="password" name="password" type="password" required className={inputClass} autoComplete="current-password" />
        </div>
        {error && (
          <p role="alert" className="text-sm font-semibold text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" size="md" className="w-full">
          Sign in
        </Button>
      </form>
    </div>
  );
}

function HoursEditor({ saved, error }: { saved?: boolean; error?: string }) {
  const data = hoursData as HoursFile;
  const today = getTorontoCalendarDate();
  const publicCutoff = getPublicSpecialHoursCutoff();
  const upcoming = data.specialHours
    .filter((entry) => entry.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  const scheduledLater = upcoming.filter((entry) => entry.date > publicCutoff).length;

  const specialRows: Array<{
    date: string;
    label: string;
    closed: boolean;
    ranges: { open: string; close: string }[];
  }> = upcoming.map((entry) => {
    const ranges = parseHoursText(entry.hours);
    return {
      date: entry.date,
      label: entry.label ?? "",
      closed: !!entry.closed,
      ranges,
    };
  });
  for (let i = 0; i < EXTRA_SPECIAL_ROWS; i++) {
    specialRows.push({ date: "", label: "", closed: false, ranges: [] });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-charcoal">Hours admin</h1>
          <p className="mt-1 text-sm text-muted">
            Save and the site updates in about 1 to 3 minutes. Today is {today}.
          </p>
        </div>
        <form action={logoutAdmin}>
          <Button type="submit" variant="outline" size="sm">
            Sign out
          </Button>
        </form>
      </div>

      <div className="rounded-lg border border-sky/40 bg-sky/10 p-4 text-sm text-charcoal">
        <p className="font-semibold">2-week public window</p>
        <p className="mt-1 text-muted">
          You can post special hours for the next 3 to 4 weeks here. The website only shows the next{" "}
          {PUBLIC_SPECIAL_HOURS_DAYS} days (through {publicCutoff}). Dates further out stay saved and
          appear automatically once they enter that window.
          {scheduledLater > 0
            ? ` ${scheduledLater} saved ${scheduledLater === 1 ? "date is" : "dates are"} waiting to go public.`
            : ""}
        </p>
      </div>

      {saved && (
        <p role="status" className="rounded-lg border border-mint bg-mint/15 p-3 text-sm font-semibold text-charcoal">
          Saved. The site will show the new hours after the next deploy (1 to 3 minutes).
        </p>
      )}
      {error && (
        <p role="alert" className="rounded-lg border border-bubblegum bg-bubblegum/15 p-3 text-sm font-semibold text-charcoal">
          {error}
        </p>
      )}

      <form action={saveHours} className="space-y-10">
        <section className="card space-y-4 p-6">
          <h2 className="text-lg font-bold text-charcoal">Regular weekly hours</h2>
          <p className="text-sm text-muted">Tick Closed for a day off. Promo is optional and shows under that day.</p>
          <div className="space-y-4">
            {data.weekly.map((entry, i) => {
              const ranges = parseHoursText(entry.hours);
              const first = ranges[0];
              return (
                <div key={entry.day} className="grid gap-3 border-b border-peach/40 pb-4 sm:grid-cols-[120px_1fr] sm:items-start">
                  <div className="pt-2 font-semibold text-charcoal">{DAY_NAMES[i]}</div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <label className="flex items-center gap-2 pt-6 text-sm text-charcoal">
                      <input type="checkbox" name={`weekly.${i}.closed`} defaultChecked={!!entry.closed} />
                      Closed
                    </label>
                    <div>
                      <label htmlFor={`weekly-${i}-open`} className={labelClass}>Opens</label>
                      <input id={`weekly-${i}-open`} name={`weekly.${i}.open`} type="time" defaultValue={first ? first.open : ""} className={inputClass} />
                    </div>
                    <div>
                      <label htmlFor={`weekly-${i}-close`} className={labelClass}>Closes</label>
                      <input id={`weekly-${i}-close`} name={`weekly.${i}.close`} type="time" defaultValue={first ? first.close : ""} className={inputClass} />
                    </div>
                    <div className="sm:col-span-3">
                      <label htmlFor={`weekly-${i}-promo`} className={labelClass}>Promo line (optional)</label>
                      <input id={`weekly-${i}-promo`} name={`weekly.${i}.promo`} type="text" maxLength={120} defaultValue={entry.promo ?? ""} placeholder="50% off admissions after 3:00 pm" className={inputClass} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="text-lg font-bold text-charcoal">Special hours (holidays and changes)</h2>
          <p className="text-sm text-muted">
            Add a date, then hours or Closed. Post 3 to 4 weeks ahead if you want. The public site only shows the next{" "}
            {PUBLIC_SPECIAL_HOURS_DAYS} days. To remove a date, clear the date field. Past dates are kept automatically.
            Use a second range only for split days like 9:30 to 12:30 and 4:00 to 8:30.
          </p>
          <input type="hidden" name="specialCount" value={specialRows.length} />
          <div className="space-y-4">
            {specialRows.map((row, i) => {
              const visibility =
                row.date && row.date >= today
                  ? row.date <= publicCutoff
                    ? "On website now"
                    : "Saved. Shows when inside the 2-week window"
                  : null;
              return (
              <div key={`${row.date}-${i}`} className="grid gap-3 rounded-lg border border-peach/40 p-4 sm:grid-cols-6">
                <div className="sm:col-span-2">
                  <label htmlFor={`special-${i}-date`} className={labelClass}>Date</label>
                  <input id={`special-${i}-date`} name={`special.${i}.date`} type="date" defaultValue={row.date} className={inputClass} />
                  {visibility && (
                    <p className={`mt-1 text-xs font-medium ${row.date <= publicCutoff ? "text-emerald-700" : "text-muted"}`}>
                      {visibility}
                    </p>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`special-${i}-label`} className={labelClass}>Label (optional)</label>
                  <input id={`special-${i}-label`} name={`special.${i}.label`} type="text" maxLength={60} defaultValue={row.label} placeholder="Holiday" className={inputClass} />
                </div>
                <label className="flex items-center gap-2 pt-6 text-sm text-charcoal sm:col-span-2">
                  <input type="checkbox" name={`special.${i}.closed`} defaultChecked={row.closed} />
                  Closed
                </label>
                <div>
                  <label htmlFor={`special-${i}-open1`} className={labelClass}>Opens</label>
                  <input id={`special-${i}-open1`} name={`special.${i}.open1`} type="time" defaultValue={row.ranges[0]?.open ?? ""} className={inputClass} />
                </div>
                <div>
                  <label htmlFor={`special-${i}-close1`} className={labelClass}>Closes</label>
                  <input id={`special-${i}-close1`} name={`special.${i}.close1`} type="time" defaultValue={row.ranges[0]?.close ?? ""} className={inputClass} />
                </div>
                <div>
                  <label htmlFor={`special-${i}-open2`} className={labelClass}>Opens (2nd)</label>
                  <input id={`special-${i}-open2`} name={`special.${i}.open2`} type="time" defaultValue={row.ranges[1]?.open ?? ""} className={inputClass} />
                </div>
                <div>
                  <label htmlFor={`special-${i}-close2`} className={labelClass}>Closes (2nd)</label>
                  <input id={`special-${i}-close2`} name={`special.${i}.close2`} type="time" defaultValue={row.ranges[1]?.close ?? ""} className={inputClass} />
                </div>
              </div>
              );
            })}
          </div>
        </section>

        <div className="sticky bottom-4 flex justify-end">
          <Button type="submit" variant="primary" size="lg">
            Save and publish
          </Button>
        </div>
      </form>
    </div>
  );
}

type SearchParams = Promise<{ saved?: string; error?: string }>;

export default async function AdminPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const jar = await cookies();
  const authed = isValidAdminSession(jar.get(ADMIN_COOKIE)?.value);

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      {authed ? (
        <HoursEditor saved={params.saved === "1"} error={params.error} />
      ) : (
        <LoginForm error={params.error} />
      )}
    </section>
  );
}
