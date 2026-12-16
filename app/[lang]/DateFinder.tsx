"use client";

import { useState } from "react";
import { AlertTriangle, Calendar } from "lucide-react";
import type { Activity } from "@/engine/daily";

export interface FinderDay {
  date: string;
  dateLabel: string;
  ganzhi: string;
  wearElKey: string;
  wearColors: string;
  goodKeys: Activity[];
  avoidKeys: Activity[];
  clash: boolean;
  allAvoid: boolean;
}

type FilterKey = "trade" | "newJob" | "travel" | "move" | "haircut" | "clash";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "trade", label: "Deals & contracts" },
  { key: "newJob", label: "Starting a job" },
  { key: "travel", label: "Travel" },
  { key: "move", label: "Moving house" },
  { key: "haircut", label: "Haircut & reset" },
  { key: "clash", label: "Slow-down days (personal clash)" },
];

export function DateFinder({ days }: { days: FinderDay[] }) {
  const [filter, setFilter] = useState<FilterKey>("trade");

  const matched =
    filter === "clash"
      ? days.filter((d) => d.clash)
      : days.filter((d) => !d.allAvoid && d.goodKeys.includes(filter));

  return (
    <section className="surface-card finder-card">
      <div className="section-head compact">
        <div>
          <p className="eyebrow">
            <Calendar size={16} strokeWidth={1.5} aria-hidden="true" />
            30-day best days finder
          </p>
          <h2>Pick the right day for your next move</h2>
        </div>
        <span className="solar-meta">Next 30 days · Personal clash checked</span>
      </div>

      <div className="finder-filters" role="tablist" aria-label="Filter upcoming 30 days by activity">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            role="tab"
            aria-selected={filter === f.key}
            className={`finder-chip ${filter === f.key ? "is-active" : ""} ${f.key === "clash" ? "is-warn" : ""}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {matched.length === 0 ? (
        <p className="muted-note">
          No days in the next 30 days match this filter. Try another window or check the 7-day deck above.
        </p>
      ) : (
        <ul className="finder-list">
          {matched.slice(0, 8).map((d) => (
            <li key={d.date} className={`finder-row ${d.clash ? "is-clash" : ""}`} data-el={d.wearElKey}>
              <div className="finder-date-col">
                <span className="finder-date">{d.dateLabel}</span>
                <span className="finder-gz">{d.ganzhi}</span>
              </div>
              <div className="finder-mid">
                <span className="finder-dot" aria-hidden="true" />
                <span className="finder-wear">Wear {d.wearColors}</span>
              </div>
              <div className="finder-status">
                {d.clash ? (
                  <span className="finder-tag warn">
                    <AlertTriangle size={14} strokeWidth={1.5} aria-hidden="true" />
                    Personal clash · Slow down
                  </span>
                ) : (
                  <span className="finder-tag good">Clear window</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
