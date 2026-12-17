// What you get, set as a magazine contents page so visitors see what they receive in 30 seconds.

const PREVIEWS = [
  {
    title: "Today's wear color & ritual",
    desc: "Daily color tone matched to your Day Master plus why it balances today's energy, alongside almanac dos and don'ts.",
  },
  {
    title: "Career & love blueprint",
    desc: "Plain-English archetype for your Day Master—how you work, build wealth, bond in relationships, and where you burn out.",
  },
  {
    title: "30-day best days finder",
    desc: "Filter the next 30 days for deals, new jobs, travel, or moving—and spot personal clash days to slow down.",
  },
  {
    title: "10-year turning points",
    desc: "See which upcoming years (2026–2035) activate alignment opportunities or major transition windows in your chart.",
  },
] as const;

const NUMERALS = ["i", "ii", "iii", "iv"];

export function HomePreview() {
  return (
    <section className="contents" aria-label="What is included">
      <h2>More than a chart</h2>
      <ol className="toc">
        {PREVIEWS.map((item, i) => (
          <li key={item.title}>
            <span className="toc-n" aria-hidden="true">
              {NUMERALS[i]}
            </span>
            <div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
