"use client";

import { useState } from "react";
import type { DayMasterProfile } from "@/engine/archetype";

type TabKey = "coreNature" | "career" | "love" | "blindSpot";

const TABS: { key: TabKey; label: string }[] = [
  { key: "coreNature", label: "Core nature" },
  { key: "career", label: "Career & money" },
  { key: "love", label: "Love & bonds" },
  { key: "blindSpot", label: "Blind spot" },
];

export function DayMasterBlueprint({
  profile,
  elKey,
  elName,
}: {
  profile: DayMasterProfile;
  elKey: string;
  elName: string;
}) {
  const [tab, setTab] = useState<TabKey>("coreNature");

  return (
    <section className="surface-card blueprint-card" data-el={elKey}>
      <div className="blueprint-head">
        <div className="blueprint-title-wrap">
          <p className="eyebrow">
            Day master archetype · {profile.polarity} {elName}
          </p>
          <h2>{profile.archetype}</h2>
          <p className="blueprint-tagline">{profile.tagline}</p>
        </div>
        <div className="blueprint-totem" data-el={elKey} aria-hidden="true">
          <b>{profile.stem}</b>
          <span>{elName}</span>
        </div>
      </div>

      <div className="blueprint-tabs" role="tablist" aria-label="Day master domains">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`bp-tab ${tab === t.key ? "is-active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="blueprint-panel" role="tabpanel">
        <p>{profile[tab]}</p>
      </div>
    </section>
  );
}
