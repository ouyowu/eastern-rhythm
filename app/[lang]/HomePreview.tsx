// Value preview strip shown on the home page so visitors immediately see what they receive in 30 seconds.
import { Calendar, Compass, Palette, TrendingUp } from "lucide-react";

const PREVIEWS = [
  {
    icon: Palette,
    el: "wood",
    title: "Today's wear color & ritual",
    desc: "Daily color tone matched to your Day Master plus why it balances today's energy, alongside almanac dos and don'ts.",
  },
  {
    icon: Compass,
    el: "water",
    title: "Career & love blueprint",
    desc: "Plain-English archetype for your Day Master—how you work, build wealth, bond in relationships, and where you burn out.",
  },
  {
    icon: Calendar,
    el: "earth",
    title: "30-day best days finder",
    desc: "Filter the next 30 days for deals, new jobs, travel, or moving—and spot personal clash days to slow down.",
  },
  {
    icon: TrendingUp,
    el: "fire",
    title: "10-year turning points",
    desc: "See which upcoming years (2026–2035) activate alignment opportunities or major transition windows in your chart.",
  },
] as const;

export function HomePreview() {
  return (
    <section className="home-preview" aria-label="What is included">
      <div className="preview-head">
        <p className="eyebrow">What you get in 30 seconds</p>
        <h2>More than a chart—a daily and 10-year timing guide</h2>
      </div>
      <div className="preview-grid">
        {PREVIEWS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="surface-card preview-card" data-el={item.el}>
              <div className="preview-icon">
                <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
