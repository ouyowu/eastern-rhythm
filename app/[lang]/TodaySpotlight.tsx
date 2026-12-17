// Today, right under the cover: the colour to wear and the almanac's 宜 / 忌, set as stamped seals.

export interface TodaySpotlightProps {
  dateLabel: string;
  ganzhi: string;
  wearElKey: string;
  wearElName: string;
  wearColors: string;
  why: string;
  good: string[];
  avoid: string[];
  clash: boolean;
  allAvoid: boolean;
  labels: {
    good: string;
    avoid: string;
    clashDay: string;
    allAvoid: string;
  };
}

export function TodaySpotlight(props: TodaySpotlightProps) {
  return (
    <section className="spread today">
      <header className="spread-head">
        <h2>
          {props.dateLabel} · <span className="han">{props.ganzhi}</span>
        </h2>
        <p className="spread-lede">{props.why}</p>
      </header>

      <div className="almanac">
        <div className="almanac-cell">
          <div className="swatch" data-wear={props.wearElKey} aria-hidden="true" />
          <h3>Wear {props.wearColors}</h3>
          <p className="muted-note">{props.wearElName}</p>
          {props.clash && <p className="flag">{props.labels.clashDay}</p>}
        </div>

        <div className="almanac-cell">
          <span className="seal yi" aria-hidden="true">
            宜
          </span>
          <h3 className="sr-only">{props.labels.good}</h3>
          {props.allAvoid ? (
            <p className="muted-note">{props.labels.allAvoid}</p>
          ) : props.good.length > 0 ? (
            <ul className="almanac-list">
              {props.good.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          ) : (
            <p className="muted-note">—</p>
          )}
        </div>

        <div className="almanac-cell">
          <span className="seal ji" aria-hidden="true">
            忌
          </span>
          <h3 className="sr-only">{props.labels.avoid}</h3>
          {props.avoid.length > 0 ? (
            <ul className="almanac-list">
              {props.avoid.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
          ) : (
            <p className="muted-note">—</p>
          )}
        </div>
      </div>
    </section>
  );
}
