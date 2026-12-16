"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, AlertTriangle } from "lucide-react";

export type DailyCardItem = {
  date: string;
  dateLabel: string;
  ganzhi: string;
  wearHanzi: string;
  wearElKey: string;
  wearElName: string;
  wearColors: string;
  good: string[];
  avoid: string[];
  clash: boolean;
  allAvoid: boolean;
};

export function DailyDeckClient({
  title,
  note,
  labels,
  days,
}: {
  title: string;
  note: string;
  labels: {
    wear: string;
    good: string;
    avoid: string;
    clashDay: string;
    allAvoid: string;
  };
  days: DailyCardItem[];
}) {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPlaying(false);
      return;
    }
    if (!playing || days.length <= 1) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % days.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, [playing, days.length]);

  const step = (dir: -1 | 1) => {
    setPlaying(false);
    setActive((prev) => (prev + dir + days.length) % days.length);
  };

  return (
    <section className="surface-card daily-section">
      <div className="section-head">
        <div>
          <p className="eyebrow">Daily color and timing</p>
          <h2>{title}</h2>
        </div>

        <div className="deck-controls" aria-label="7-day carousel controls">
          <button
            type="button"
            className="icon-btn"
            onClick={() => step(-1)}
            aria-label="Previous day"
          >
            <ChevronLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause auto-rotation" : "Play auto-rotation"}
            aria-pressed={playing}
          >
            {playing ? (
              <Pause size={16} strokeWidth={1.5} aria-hidden="true" />
            ) : (
              <Play size={16} strokeWidth={1.5} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => step(1)}
            aria-label="Next day"
          >
            <ChevronRight size={16} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Domino Run interactive fanned 3D stage */}
      <div className="domino-stage">
        <ol className="domino-track">
          {days.map((d, idx) => {
            const offset = idx - active;
            const abs = Math.abs(offset);
            const isCenter = offset === 0;
            return (
              <li
                key={d.date}
                className={`domino-card ${isCenter ? "is-center" : ""}`}
                data-el={d.wearElKey}
                style={{
                  ["--offset" as string]: offset,
                  ["--abs" as string]: abs,
                  zIndex: 20 - abs,
                }}
                onClick={() => {
                  setPlaying(false);
                  setActive(idx);
                }}
              >
                <div className="domino-top">
                  <span className="domino-date">{d.dateLabel}</span>
                  <span className="domino-gz">{d.ganzhi}</span>
                </div>

                {/* Glossy 3D studio-lit color orb */}
                <div className="orb-wrap" aria-hidden="true">
                  <div className="color-orb" data-el={d.wearElKey}>
                    <span className="orb-spec" />
                    <b>{d.wearHanzi}</b>
                  </div>
                </div>

                <div className="domino-wear">
                  <span className="wear-kicker">
                    {labels.wear} · {d.wearElName}
                  </span>
                  <strong>{d.wearColors}</strong>
                </div>

                {d.clash && (
                  <p className="domino-flag is-clash">
                    <AlertTriangle size={16} strokeWidth={1.5} aria-hidden="true" />
                    <span>{labels.clashDay}</span>
                  </p>
                )}

                {d.allAvoid ? (
                  <p className="domino-flag">{labels.allAvoid}</p>
                ) : (
                  d.good.length > 0 && (
                    <div className="almanac-row">
                      <span className="almanac-label good">{labels.good}</span>
                      <div className="chip-list">
                        {d.good.map((a) => (
                          <span key={a} className="chip good">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )
                )}

                {d.avoid.length > 0 && (
                  <div className="almanac-row">
                    <span className="almanac-label avoid">{labels.avoid}</span>
                    <div className="chip-list">
                      {d.avoid.map((a) => (
                        <span key={a} className="chip avoid">
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {/* Day quick-select dots */}
      <div className="domino-dots" role="tablist" aria-label="Choose day">
        {days.map((d, idx) => (
          <button
            key={d.date}
            type="button"
            role="tab"
            aria-selected={idx === active}
            className={`day-pill ${idx === active ? "is-active" : ""}`}
            data-el={d.wearElKey}
            onClick={() => {
              setPlaying(false);
              setActive(idx);
            }}
          >
            <span className="day-pill-dot" aria-hidden="true" />
            <span>{d.dateLabel}</span>
          </button>
        ))}
      </div>

      <p className="muted-note">{note}</p>
    </section>
  );
}
