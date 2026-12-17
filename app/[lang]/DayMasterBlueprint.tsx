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

// The cover story: the day master's archetype (title and tagline are on the cover above).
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
    <section className="spread blueprint" data-el={elKey}>
      <header className="spread-head">
        <p className="kicker">Cover story</p>
        <h2>
          {profile.polarity} {elName}, <span className="han">{profile.stem}</span>
        </h2>
      </header>

      <div className="blueprint-tabs" role="tablist" aria-label="Day master domains">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`tab ${tab === t.key ? "is-active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      <p className="blueprint-panel" role="tabpanel" key={tab}>
        {profile[tab]}
      </p>
    </section>
  );
}
