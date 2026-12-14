"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  getPartyBookingUrl,
  getPartyTimelines,
  partyTimelineNotes,
  PARTY_UNIFIED_TIMES_START,
  usesUnifiedPartyTimes,
  type PartyRoomTimeline,
  type PartyTimelineSlot,
} from "@/lib/site";

/** Pastel brand colors matching Fun Factory logo palette */
const rowStyles = [
  {
    bg: "bg-bubblegum",
    border: "border-bubblegum/60",
    badgeBg: "bg-white/70 text-charcoal",
    cellBorder: "border-charcoal/10",
    muted: "text-charcoal/70",
    pill: "bg-white/50",
  },
  {
    bg: "bg-mint",
    border: "border-mint/60",
    badgeBg: "bg-white/70 text-charcoal",
    cellBorder: "border-charcoal/10",
    muted: "text-charcoal/70",
    pill: "bg-white/50",
  },
  {
    bg: "bg-peach",
    border: "border-peach/60",
    badgeBg: "bg-white/70 text-charcoal",
    cellBorder: "border-charcoal/10",
    muted: "text-charcoal/70",
    pill: "bg-white/50",
  },
  {
    bg: "bg-sky",
    border: "border-sky/60",
    badgeBg: "bg-white/70 text-charcoal",
    cellBorder: "border-charcoal/10",
    muted: "text-charcoal/70",
    pill: "bg-white/50",
  },
  {
    bg: "bg-lavender",
    border: "border-lavender/60",
    badgeBg: "bg-white/70 text-charcoal",
    cellBorder: "border-charcoal/10",
    muted: "text-charcoal/70",
    pill: "bg-white/50",
  },
];

function SlotTable({
  title,
  slots,
}: {
  title: string;
  slots: readonly PartyTimelineSlot[];
}) {
  return (
    <>
      <div className="mt-8 hidden md:block">
        <div className="overflow-hidden rounded-2xl border border-charcoal/10 bg-white shadow-sm">
          <div className="border-b border-charcoal/10 bg-gradient-to-r from-lavender/30 via-cream to-peach/30 px-6 py-3.5 text-center">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-charcoal">{title}</h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] border-collapse text-charcoal">
              <thead>
                <tr className="border-b border-charcoal/10 bg-cream text-left text-xs font-bold uppercase tracking-wider text-charcoal">
                  <th scope="col" className="w-[26%] px-5 py-3">
                    Slot &amp; Duration
                  </th>
                  <th scope="col" className="w-[18.5%] px-4 py-3 text-center">
                    Party Begins
                  </th>
                  <th scope="col" className="w-[18.5%] px-4 py-3 text-center">
                    Pizza
                  </th>
                  <th scope="col" className="w-[18.5%] px-4 py-3 text-center">
                    Cake
                  </th>
                  <th scope="col" className="w-[18.5%] px-4 py-3 text-center">
                    Party Ends
                  </th>
                </tr>
              </thead>
              <tbody>
                {slots.map((item, index) => {
                  const style = rowStyles[index % rowStyles.length];
                  return (
                    <tr
                      key={item.slot}
                      className={`${style.bg} border-b border-charcoal/5 last:border-b-0 transition hover:brightness-[0.98]`}
                    >
                      <td className={`border-r ${style.cellBorder} px-5 py-4.5`}>
                        <span
                          className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${style.badgeBg}`}
                        >
                          {item.slot}
                        </span>
                        <p className="mt-1 text-sm font-bold tracking-tight text-charcoal">
                          {item.timeRange}
                        </p>
                        <p className={`text-[11px] ${style.muted}`}>2 hours private + 15 min setup/cleanup</p>
                      </td>

                      <td className={`border-r ${style.cellBorder} px-4 py-4.5 text-center`}>
                        <p className="text-base font-extrabold text-charcoal">{item.begins}</p>
                      </td>

                      <td className={`border-r ${style.cellBorder} px-4 py-4.5 text-center`}>
                        <p className="text-base font-extrabold text-charcoal">{item.pizza}</p>
                      </td>

                      <td className={`border-r ${style.cellBorder} px-4 py-4.5 text-center`}>
                        <p className="text-base font-extrabold text-charcoal">{item.cake}</p>
                      </td>

                      <td className="px-4 py-4.5 text-center">
                        <p className="text-base font-extrabold text-charcoal">{item.ends}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-3.5 md:hidden">
        {slots.map((item, index) => {
          const style = rowStyles[index % rowStyles.length];
          return (
            <div
              key={item.slot}
              className={`rounded-2xl border ${style.border} p-4.5 text-charcoal shadow-sm ${style.bg}`}
            >
              <div className={`flex items-center justify-between border-b ${style.cellBorder} pb-3`}>
                <span
                  className={`rounded-md px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider ${style.badgeBg}`}
                >
                  {item.slot}
                </span>
                <span className="text-sm font-bold text-charcoal">{item.timeRange}</span>
              </div>

              <div className="mt-3.5 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                <div className={`rounded-xl ${style.pill} p-2.5`}>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-charcoal/60">
                    Begins
                  </p>
                  <p className="text-sm font-extrabold text-charcoal">{item.begins}</p>
                </div>

                <div className={`rounded-xl ${style.pill} p-2.5`}>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-charcoal/60">
                    Pizza
                  </p>
                  <p className="text-sm font-extrabold text-charcoal">{item.pizza}</p>
                </div>

                <div className={`rounded-xl ${style.pill} p-2.5`}>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-charcoal/60">
                    Cake
                  </p>
                  <p className="text-sm font-extrabold text-charcoal">{item.cake}</p>
                </div>

                <div className={`rounded-xl ${style.pill} p-2.5`}>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-charcoal/60">
                    Ends
                  </p>
                  <p className="text-sm font-extrabold text-charcoal">{item.ends}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

export function PartyTimelines() {
  const unified = usesUnifiedPartyTimes();
  const timelines = getPartyTimelines();
  const [selectedRoomId, setSelectedRoomId] = useState<"small" | "large">("small");
  const currentRoom: PartyRoomTimeline =
    timelines.find((room) => room.id === selectedRoomId) ?? timelines[0];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="text-center">
        <span className="inline-block rounded-full bg-lavender/40 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-charcoal">
          Room Schedules
        </span>
        <h2 className="mt-3 text-2xl font-extrabold text-charcoal sm:text-3xl lg:text-4xl">
          Party Timelines
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          {partyTimelineNotes.durationRule} Use the schedule below for pizza, cake, and end times.
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-peach/50 bg-peach/15 px-5 py-4 text-center">
        <p className="text-sm font-semibold text-charcoal sm:text-base">
          {partyTimelineNotes.packageRooms}
        </p>
        <p className="mt-1 text-xs text-muted sm:text-sm">
          {unified
            ? "Both rooms share the same 5 daily time slots."
            : `Until ${PARTY_UNIFIED_TIMES_START}, Large Party Room slots start a little later. Starting that date, both rooms use the same times.`}
        </p>
      </div>

      {unified ? (
        <SlotTable title="PARTY ROOM TIMES · 5 DAILY TIME SLOTS" slots={timelines[0].slots} />
      ) : (
        <>
          <div className="mt-8 flex justify-center">
            <div
              role="tablist"
              aria-label="Party Rooms"
              className="inline-flex rounded-full border border-peach/70 bg-cream p-1.5"
            >
              {timelines.map((room) => {
                const active = room.id === selectedRoomId;
                return (
                  <button
                    key={room.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedRoomId(room.id)}
                    className={`rounded-full px-4 py-2 text-xs font-bold transition sm:px-6 sm:text-sm ${
                      active
                        ? "bg-charcoal text-white"
                        : "text-charcoal/80 hover:bg-peach/30 hover:text-charcoal"
                    }`}
                  >
                    {room.roomName}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-lavender/40 bg-lavender/10 px-5 py-4 text-center">
            <p className="text-sm font-semibold text-charcoal sm:text-base">
              <span className="font-extrabold">{currentRoom.roomName}:</span> {currentRoom.packageNames}
            </p>
            <p className="mt-1 text-xs text-muted sm:text-sm">
              {currentRoom.capacityText} · 5 available time slots daily
            </p>
          </div>

          <SlotTable
            title={`${currentRoom.roomName.toUpperCase()} · 5 DAILY TIME SLOTS`}
            slots={currentRoom.slots}
          />
        </>
      )}

      <div className="mt-8 space-y-3 rounded-2xl border border-charcoal/15 bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky text-xs font-bold text-charcoal">
            1
          </span>
          <p className="text-xs leading-relaxed text-charcoal sm:text-sm">
            <strong className="font-bold">Rooms &amp; packages:</strong> {partyTimelineNotes.packageRooms}
          </p>
        </div>

        <div className="flex items-start gap-3 border-t border-border pt-3">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint text-xs font-bold text-charcoal">
            2
          </span>
          <p className="text-xs leading-relaxed text-charcoal sm:text-sm">
            <strong className="font-bold">Booking length:</strong> {partyTimelineNotes.durationRule}
          </p>
        </div>

        <div className="flex items-start gap-3 border-t border-border pt-3">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-peach text-xs font-bold text-charcoal">
            i
          </span>
          <p className="text-xs leading-relaxed text-charcoal sm:text-sm">
            <strong className="font-bold">Pizza &amp; Cake Timing:</strong> {partyTimelineNotes.pizzaRule}
          </p>
        </div>

        <div className="flex items-start gap-3 border-t border-border pt-3">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sunshine text-xs font-bold text-charcoal">
            !
          </span>
          <p className="text-xs leading-relaxed text-charcoal sm:text-sm">
            <strong className="font-bold">Please Note:</strong> {partyTimelineNotes.vacateRoomBody}
          </p>
        </div>

        <div className="flex items-start gap-3 border-t border-border pt-3">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lavender text-xs font-bold text-charcoal">
            +
          </span>
          <p className="text-xs leading-relaxed text-charcoal sm:text-sm">
            <strong className="font-bold">Pancake Parties:</strong> {partyTimelineNotes.pancakeParties}
          </p>
        </div>

        <div className="flex items-start gap-3 border-t border-border pt-3">
          <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint text-xs font-bold text-charcoal">
            $
          </span>
          <p className="text-xs leading-relaxed text-charcoal sm:text-sm">
            <strong className="font-bold">{partyTimelineNotes.depositBold}</strong>
            {partyTimelineNotes.depositRest}
          </p>
        </div>
      </div>

      <div className="mt-8 text-center">
        <Button href={getPartyBookingUrl()} external variant="lavender" size="lg">
          Book Now
        </Button>
      </div>
    </div>
  );
}
