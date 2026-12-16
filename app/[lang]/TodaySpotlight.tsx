// Top-of-result card: Today's power color, plain-English explanation, and today's dos & don'ts.
import { AlertTriangle } from "lucide-react";

export interface TodaySpotlightProps {
  dateLabel: string;
  ganzhi: string;
  wearHanzi: string;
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
    <section className="surface-card spotlight-card" data-el={props.wearElKey}>
      <div className="spotlight-top">
        <div>
          <p className="eyebrow">Today&apos;s personal ritual</p>
          <h2>Wear {props.wearColors}</h2>
        </div>
        <span className="solar-meta">
          {props.dateLabel} · {props.ganzhi}
        </span>
      </div>

      <div className="spotlight-body">
        <div className="spotlight-orb-col" aria-hidden="true">
          <div className="color-orb lg" data-el={props.wearElKey}>
            <b>{props.wearHanzi}</b>
          </div>
          <span className="spotlight-el">{props.wearElName}</span>
        </div>

        <div className="spotlight-copy">
          <p className="spotlight-why">{props.why}</p>

          {props.clash && (
            <p className="domino-flag is-clash">
              <AlertTriangle size={16} strokeWidth={1.5} aria-hidden="true" />
              <span>{props.labels.clashDay}</span>
            </p>
          )}

          <div className="spotlight-almanac">
            {props.allAvoid ? (
              <p className="domino-flag">{props.labels.allAvoid}</p>
            ) : (
              props.good.length > 0 && (
                <div className="almanac-row">
                  <span className="almanac-label good">{props.labels.good}</span>
                  <div className="chip-list">
                    {props.good.map((a) => (
                      <span key={a} className="chip">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )
            )}
            {props.avoid.length > 0 && (
              <div className="almanac-row">
                <span className="almanac-label avoid">{props.labels.avoid}</span>
                <div className="chip-list">
                  {props.avoid.map((a) => (
                    <span key={a} className="chip">
                      {a}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
