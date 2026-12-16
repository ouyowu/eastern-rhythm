"use client";

import { useState } from "react";
import type { AnnualKind } from "@/engine/annual";

export interface AnnualViewItem {
  year: number;
  ganzhi: string;
  pinyin: string;
  stemElKey: string;
  stemElName: string;
  theme: string;
  kind: AnnualKind;
  summary: string;
  tags: string[];
}

const KIND_LABEL: Record<AnnualKind, string> = {
  turning: "Turning point",
  harmony: "Alignment year",
  steady: "Steady build",
};

export function AnnualTimeline({ items }: { items: AnnualViewItem[] }) {
  const [selected, setSelected] = useState(0);
  if (items.length === 0) return null;

  const active = items[selected] ?? items[0];

  return (
    <section className="surface-card annual-card">
      <div className="section-head compact">
        <div>
          <p className="eyebrow">10-year annual outlook</p>
          <h2>Key turning points &amp; opportunity years ({items[0].year}–{items[items.length - 1].year})</h2>
        </div>
        <span className="solar-meta">Natal clashes &amp; harmonies</span>
      </div>

      <div className="annual-grid" role="tablist" aria-label="Select year from 10-year outlook">
        {items.map((item, idx) => (
          <button
            key={item.year}
            type="button"
            role="tab"
            aria-selected={idx === selected}
            className={`annual-pill kind-${item.kind} ${idx === selected ? "is-active" : ""}`}
            data-el={item.stemElKey}
            onClick={() => setSelected(idx)}
          >
            <span className="annual-year">{item.year}</span>
            <b className="annual-gz">{item.ganzhi}</b>
            <span className={`annual-badge kind-${item.kind}`}>{KIND_LABEL[item.kind]}</span>
          </button>
        ))}
      </div>

      <div className="annual-detail" data-el={active.stemElKey} role="tabpanel">
        <div className="annual-detail-head">
          <div>
            <span className="annual-detail-year">
              {active.year} · {active.ganzhi} ({active.pinyin})
            </span>
            <h3>{active.theme}</h3>
          </div>
          <span className={`annual-badge lg kind-${active.kind}`}>{KIND_LABEL[active.kind]}</span>
        </div>

        <p className="annual-summary">{active.summary}</p>

        {active.tags.length > 0 && (
          <div className="chip-list">
            {active.tags.map((tag) => (
              <span key={tag} className="chip">
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
