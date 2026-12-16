"use client";

import { useState } from "react";

export type LuckItem = {
  ganzhi: string;
  pinyin: string;
  startAge: number;
  startYear: number;
  stemElKey: string;
  stemElName: string;
  theme?: string;
};

export function LuckDial({
  items,
  approxNote,
  currentYear,
}: {
  items: LuckItem[];
  approxNote?: string;
  currentYear: number;
}) {
  const defaultIdx = Math.max(
    0,
    items.findIndex((item, i) => {
      const next = items[i + 1];
      return currentYear >= item.startYear && (!next || currentYear < next.startYear);
    }),
  );

  const [selected, setSelected] = useState(defaultIdx);
  if (items.length === 0) return null;

  const active = items[selected] ?? items[0];
  const count = items.length;

  // Map index to angle from -160deg (left) to -20deg (right) along upper semicircle
  const angleFor = (idx: number) => {
    if (count <= 1) return -90;
    return -162 + (idx / (count - 1)) * 144;
  };

  const activeAngle = angleFor(selected);
  const rad = (activeAngle * Math.PI) / 180;
  const cx = 160;
  const cy = 148;
  const rOuter = 112;
  const needleLen = 84;
  const nx = cx + Math.cos(rad) * needleLen;
  const ny = cy + Math.sin(rad) * needleLen;

  return (
    <div className="luck-dial">
      <div className="dial-visual" data-el={active.stemElKey}>
        <svg viewBox="0 0 320 176" className="dial-svg" role="group" aria-label="10-Year Energy Cycles Dial">
          {/* Outer arc track */}
          <path
            d="M 48 148 A 112 112 0 0 1 272 148"
            fill="none"
            className="dial-arc-bg"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M 66 148 A 94 94 0 0 1 254 148"
            fill="none"
            className="dial-arc-inner"
            strokeWidth="1.5"
            strokeDasharray="3 6"
          />

          {/* Interactive ticks */}
          {items.map((item, idx) => {
            const deg = angleFor(idx);
            const a = (deg * Math.PI) / 180;
            const tx = cx + Math.cos(a) * rOuter;
            const ty = cy + Math.sin(a) * rOuter;
            const lx = cx + Math.cos(a) * (rOuter + 24);
            const ly = cy + Math.sin(a) * (rOuter + 24);
            const isSel = idx === selected;

            return (
              <g
                key={`${item.ganzhi}-${item.startAge}`}
                className={`dial-tick ${isSel ? "is-active" : ""}`}
                data-el={item.stemElKey}
                onClick={() => setSelected(idx)}
                style={{ cursor: "pointer" }}
              >
                <circle cx={tx} cy={ty} r={isSel ? 8 : 5} className="dial-dot" />
                <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" className="dial-age">
                  {item.startAge}
                </text>
              </g>
            );
          })}

          {/* Animated needle */}
          <line
            x1={cx}
            y1={cy}
            x2={nx}
            y2={ny}
            className="dial-needle"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r="6" className="dial-hub" />
        </svg>

        <div className="dial-readout">
          <span className="dial-gz">{active.ganzhi}</span>
          <span className="dial-py">{active.pinyin} · {active.stemElName}</span>
          <span className="dial-span">
            Age {active.startAge}–{active.startAge + 9} ({active.startYear}–{active.startYear + 9})
          </span>
          {active.theme && <span className="dial-theme">{active.theme}</span>}
        </div>
      </div>

      {/* Keyboard-accessible cycle buttons */}
      <div className="dial-strip" role="tablist" aria-label="Select 10-year cycle">
        {items.map((item, idx) => (
          <button
            key={`${item.ganzhi}-${item.startAge}`}
            type="button"
            role="tab"
            aria-selected={idx === selected}
            className={`dial-chip ${idx === selected ? "is-active" : ""}`}
            data-el={item.stemElKey}
            onClick={() => setSelected(idx)}
          >
            <b>{item.ganzhi}</b>
            <span>Age {item.startAge}</span>
          </button>
        ))}
      </div>

      {approxNote && <p className="muted-note">{approxNote}</p>}
    </div>
  );
}
