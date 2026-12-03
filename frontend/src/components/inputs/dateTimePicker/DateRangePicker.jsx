import { useEffect, useMemo, useRef, useState } from "react";

/* ---------- date helpers (local time, no libraries) ---------- */

const pad = (n) => String(n).padStart(2, "0");

// Date -> "YYYY-MM-DD" (local, avoids the toISOString() UTC shift)
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// "YYYY-MM-DD" -> Date at local midnight
const fromISO = (iso) => new Date(`${iso}T00:00:00`);

const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

const formatNice = (iso) =>
  fromISO(iso).toLocaleDateString("en-ZA", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/* ---------- presets ---------- */

export const PRESETS = [
  { key: "today", label: "Today", range: (t) => [t, t] },
  { key: "last7", label: "Last 7 days", range: (t) => [addDays(t, -6), t] },
  { key: "last30", label: "Last 30 days", range: (t) => [addDays(t, -29), t] },
  { key: "last90", label: "Last 90 days", range: (t) => [addDays(t, -89), t] },
  {
    key: "lastMonth",
    label: "Last month",
    range: (t) => [
      new Date(t.getFullYear(), t.getMonth() - 1, 1),
      new Date(t.getFullYear(), t.getMonth(), 0), // day 0 = last day of prev month
    ],
  },
  {
    key: "thisMonth",
    label: "This month",
    range: (t) => [
      new Date(t.getFullYear(), t.getMonth(), 1),
      new Date(t.getFullYear(), t.getMonth() + 1, 0), // day 0 of next month = last day of this month
    ],
  },
];

// Helper so the parent can build an initial value: getPresetRange("last30")
export const getPresetRange = (key, today = new Date()) => {
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const preset = PRESETS.find((p) => p.key === key);
  const [from, to] = preset.range(t);
  return { preset: key, from: toISO(from), to: toISO(to) };
};

/* ---------- styles ---------- */

const dateInputClass = `
  w-full rounded-md border border-zinc-300 bg-white px-2 py-1.5 text-sm
  text-zinc-800 outline-none transition
  focus:border-red-600 focus:ring-2 focus:ring-red-600/15
  [&::-webkit-calendar-picker-indicator]:cursor-pointer
  [&::-webkit-calendar-picker-indicator]:opacity-50
  [&::-webkit-calendar-picker-indicator]:hover:opacity-100
`;

/* ---------- component ----------
 *
 * Props
 *   label    string
 *   value    { preset: string, from: "YYYY-MM-DD", to: "YYYY-MM-DD" }
 *            preset is a PRESETS key or "custom"
 *   onChange (value) => void
 */
export default function DateRangePicker({ label = "Date range", value, onChange }) {
  const [open, setOpen] = useState(false);
  const [showCustom, setShowCustom] = useState(value.preset === "custom");
  const [draft, setDraft] = useState({ from: value.from, to: value.to });
  const rootRef = useRef(null);

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const activeLabel = useMemo(() => {
    if (value.preset === "custom") return "Custom range";
    return PRESETS.find((p) => p.key === value.preset)?.label ?? "Custom range";
  }, [value.preset]);

  const selectPreset = (key) => {
    onChange(getPresetRange(key));
    setShowCustom(false);
    setOpen(false);
  };

  const openCustom = () => {
    setDraft({ from: value.from, to: value.to });
    setShowCustom(true);
  };

  const draftValid = draft.from && draft.to && draft.from <= draft.to;

  const applyCustom = () => {
    if (!draftValid) return;
    onChange({ preset: "custom", from: draft.from, to: draft.to });
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative w-full min-w-0">
      {/* trigger — same look as .calender-picker */}
      <div className={`group relative flex w-full min-w-0 flex-col rounded-md border bg-white p-2 text-sm ${open ? "border-red-600" : "border-zinc-300"}`}>
        <span className={`absolute -top-2.5 left-2 bg-white px-1 text-xs transition-colors ${open ? "text-red-600" : "text-zinc-500"}`}>{label}</span>

        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-2 text-left text-zinc-800 outline-none"
        >
          <span className="truncate">
            <span className="font-medium">{activeLabel}</span>
            <span className="ml-2 text-zinc-500">{value.from === value.to ? formatNice(value.from) : `${formatNice(value.from)} – ${formatNice(value.to)}`}</span>
          </span>
          <svg className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M5.5 7.5 10 12l4.5-4.5-1-1L10 10 6.5 6.5z" />
          </svg>
        </button>
      </div>

      {/* popover */}
      {open && (
        <div role="dialog" aria-label={label} className="absolute left-0 z-50 mt-2 w-full min-w-[16rem] max-w-sm rounded-md border border-zinc-200 bg-white p-1 shadow-lg">
          <ul className="flex flex-col">
            {PRESETS.map((p) => {
              const active = value.preset === p.key;
              return (
                <li key={p.key}>
                  <button
                    type="button"
                    onClick={() => selectPreset(p.key)}
                    className={`flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm transition-colors ${
                      active ? "bg-red-50 font-medium text-red-700" : "text-zinc-700 hover:bg-zinc-100"
                    }`}
                  >
                    {p.label}
                    {active && <span aria-hidden="true">✓</span>}
                  </button>
                </li>
              );
            })}

            <li className="mt-1 border-t border-zinc-100 pt-1">
              <button
                type="button"
                onClick={openCustom}
                className={`flex w-full items-center justify-between rounded px-3 py-2 text-left text-sm transition-colors ${
                  showCustom || value.preset === "custom" ? "bg-red-50 font-medium text-red-700" : "text-zinc-700 hover:bg-zinc-100"
                }`}
              >
                Custom range
                {value.preset === "custom" && <span aria-hidden="true">✓</span>}
              </button>
            </li>
          </ul>

          {showCustom && (
            <div className="mt-1 space-y-3 border-t border-zinc-100 p-3">
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 text-xs text-zinc-500">
                  From
                  <input type="date" className={dateInputClass} value={draft.from} max={draft.to || undefined} onChange={(e) => setDraft((d) => ({ ...d, from: e.target.value }))} />
                </label>
                <label className="flex flex-col gap-1 text-xs text-zinc-500">
                  To
                  <input type="date" className={dateInputClass} value={draft.to} min={draft.from || undefined} onChange={(e) => setDraft((d) => ({ ...d, to: e.target.value }))} />
                </label>
              </div>

              {!draftValid && draft.from && draft.to && <p className="text-xs text-red-600">The end date must be on or after the start date.</p>}

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowCustom(false)} className="rounded-md px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-100">
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!draftValid}
                  onClick={applyCustom}
                  className="rounded-md bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-zinc-300"
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------- usage ----------

import { useState } from "react";
import DateRangePicker, { getPresetRange } from "./DateRangePicker";

export default function Report() {
  const [range, setRange] = useState(getPresetRange("last30"));

  // range = { preset: "last30", from: "2026-10-27", to: "2026-11-25" }
  // use range.from / range.to in your API call or filter

  return <DateRangePicker label="Date range" value={range} onChange={setRange} />;
}
*/
