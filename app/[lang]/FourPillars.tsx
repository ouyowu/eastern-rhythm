// The chart as a magazine spread: one column per pillar, stem over branch, the day master's column shaded.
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

export function FourPillars({ pillars, solarNote }: { pillars: PillarView[]; solarNote: string }) {
  return (
    <section className="spread">
      <header className="spread-head">
        <h2>{pillars.length === 4 ? "Your four pillars" : "Your three pillars"}</h2>
        <p className="spread-lede">{solarNote}</p>
      </header>

      <div className={`pillars cols-${pillars.length}`}>
        {pillars.map((p, idx) => (
          <div
            key={p.key}
            className={`pillar ${p.isDayMaster ? "is-day-master" : ""}`}
            style={{ animationDelay: `${idx * 90}ms` }}
          >
            <span className="pillar-label">{p.label}</span>
            <b className="pillar-char" data-el={p.stemElKey}>
              {p.stem}
            </b>
            <span className="pillar-el">{p.stemElName}</span>
            <b className="pillar-char" data-el={p.branchElKey}>
              {p.branch}
            </b>
            <span className="pillar-el">{p.branchElName}</span>
            <span className="pillar-role">{p.role}</span>
            <span className="pillar-pinyin">{p.pinyin}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
