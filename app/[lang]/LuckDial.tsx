// 10-year cycles as a contents page: one ruled line per decade, the current one set in reverse.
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
  if (items.length === 0) return null;
  const now = items.findIndex((item, i) => {
    const next = items[i + 1];
    return currentYear >= item.startYear && (!next || currentYear < next.startYear);
  });

  return (
    <div>
      <ol className="decades">
        {items.map((item, i) => (
          <li key={`${item.ganzhi}-${item.startAge}`} className={i === now ? "is-now" : undefined}>
            <span className="decade-age">Age {item.startAge}</span>
            <b className="han" data-el={item.stemElKey}>
              {item.ganzhi}
            </b>
            <span className="decade-theme">
              {item.pinyin} · {item.stemElName}
              {item.theme ? ` — ${item.theme}` : ""}
            </span>
            <span className="decade-years">
              {item.startYear}–{item.startYear + 9}
            </span>
          </li>
        ))}
      </ol>
      {approxNote && <p className="muted-note">{approxNote}</p>}
    </div>
  );
}
