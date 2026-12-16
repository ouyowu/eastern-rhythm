"use client";

import type { MouseEvent } from "react";

export type PillarView = {
  key: "year" | "month" | "day" | "hour";
  label: string;
  stem: string;
  branch: string;
  stemElKey: string;
  branchElKey: string;
  stemElName: string;
  branchElName: string;
  pinyin: string;
  role: string;
  isDayMaster: boolean;
};

export function FourPillars({
  pillars,
  solarNote,
}: {
  pillars: PillarView[];
  solarNote: string;
}) {
  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -10;
    const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
  };

  const handleLeave = (e: MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };

  return (
    <section className="surface-card pillars-section">
      <div className="section-head">
        <div>
          <p className="eyebrow">Natal blueprint</p>
          <h2>{pillars.length === 4 ? "Your four pillars" : "Your three pillars"}</h2>
        </div>
        <p className="solar-meta">{solarNote}</p>
      </div>

      <div className={`pillars-grid cols-${pillars.length}`}>
        {pillars.map((p, idx) => (
          <div
            key={p.key}
            className={`pillar-card ${p.isDayMaster ? "is-day-master" : ""}`}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
          >
            <div className="pillar-top">
              <span className="pillar-label">{p.label}</span>
              {p.isDayMaster ? (
                <span className="dm-badge">{p.role}</span>
              ) : (
                <span className="tengod-tag">{p.role}</span>
              )}
            </div>

            <div className="flap-stack">
              <div
                className="flap-tile"
                data-el={p.stemElKey}
                style={{ animationDelay: `${idx * 110}ms` }}
              >
                <span className="flap-hinge" aria-hidden="true" />
                <b className="flap-char">{p.stem}</b>
                <span className="flap-el">{p.stemElName}</span>
              </div>

              <div
                className="flap-tile"
                data-el={p.branchElKey}
                style={{ animationDelay: `${idx * 110 + 90}ms` }}
              >
                <span className="flap-hinge" aria-hidden="true" />
                <b className="flap-char">{p.branch}</b>
                <span className="flap-el">{p.branchElName}</span>
              </div>
            </div>

            <div className="pillar-foot">
              <span className="pillar-pinyin">{p.pinyin}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
