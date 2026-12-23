"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { fill } from "@/content/copy";
import type { SiteCopy } from "@/content/copy";

/** Tunisia is one hour ahead of UTC all year. Hours to choose from there; the team confirms each call. */
const TUNIS_UTC = 1;
const HOURS = [9, 10, 11, 12, 14, 15, 16];
const DAYS = 10;
/** The values are English: the sales team reads them (olived-backend enquiry-details.ts asks for a phone unless it is a video call). */
const VIAS = ["Video call", "Phone", "WhatsApp"] as const;

const noop = () => () => {};
const today = () => new Date().toISOString().slice(0, 10);
const zone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const twoDigits = (n: number) => String(n).padStart(2, "0");

/** The next working days in Tunisia, Monday to Friday, from tomorrow on. */
function workingDays(from: string): string[] {
  const out: string[] = [];
  const d = new Date(`${from}T00:00:00Z`);
  while (out.length < DAYS) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (d.getUTCDay() % 6 !== 0) out.push(d.toISOString().slice(0, 10));
  }
  return out;
}

/**
 * The day, the hour, the way to talk and the subject of a call, as radio buttons of the form around it
 * (LeadForm kind "call"). Hours are shown in the buyer's own time zone, with Tunisia's under them.
 */
export function CallPicker({ l, locale, topics }: { l: SiteCopy["bookCall"]; locale: string; topics: { value: string; label: string }[] }) {
  const id = useId();
  const from = useSyncExternalStore(noop, today, () => "");
  const timeZone = useSyncExternalStore(noop, zone, () => "UTC");
  const [chosen, setChosen] = useState("");
  const days = from ? workingDays(from) : [];
  const day = chosen || days[0];
  const weekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" });
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "UTC" });
  const english = new Intl.DateTimeFormat("en-GB", { dateStyle: "full", timeZone: "UTC" });
  const clock = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone });
  const ownDay = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone });
  const ownClock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", weekday: "short", timeZone });
  const viaNames = [l.vias.video, l.vias.phone, VIAS[2]];

  return (
    <div className="call-picker">
      <fieldset>
        <legend className="form-label">{l.day}</legend>
        <div className="call-days">
          {days.map((d) => {
            const at = new Date(`${d}T00:00:00Z`);
            return (
              <label key={d} className="call-day">
                <input type="radio" name="callDay" value={english.format(at)} checked={d === day} onChange={() => setChosen(d)} />
                <span><small>{weekday.format(at)}</small>{date.format(at)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="form-label">{l.time}</legend>
        <div className="call-times">
          {day && HOURS.map((h) => {
            const at = new Date(`${day}T${twoDigits(h - TUNIS_UTC)}:00:00Z`);
            const other = ownDay.format(at) !== weekday.format(new Date(`${day}T00:00:00Z`));
            return (
              <label key={h} className="call-day">
                <input type="radio" name="callTime" value={`${twoDigits(h)}:00 in Tunisia (${ownClock.format(at)} in ${timeZone})`} />
                <span>{other ? `${ownDay.format(at)} ` : ""}<b dir="ltr">{clock.format(at)}</b><small>{fill(l.tunis, { time: `${twoDigits(h)}:00` })}</small></span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="form-label">{l.via}</legend>
        <div className="call-vias">
          {VIAS.map((v, i) => (
            <label key={v} className="tool-choice">
              <input type="radio" name="callVia" value={v} defaultChecked={i === 0} />
              <span>{viaNames[i]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="ux-sample-field">
        <label htmlFor={`${id}-topic`}>{l.topic}</label>
        <select id={`${id}-topic`} name="callTopic">
          {topics.map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}
        </select>
      </div>
    </div>
  );
}
