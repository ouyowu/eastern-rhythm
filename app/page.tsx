// Skeleton: a plain form (GET) that renders the deterministic chart on the server. No LLM, no payment yet.
import { z } from "zod";
import { buildChart, type Chart } from "@/engine/chart";
import { CITIES } from "@/engine/cities";

const Query = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  unknownTime: z.literal("on").optional(),
  city: z.enum(CITIES.map((c) => c.id) as [string, ...string[]]),
  gender: z.enum(["male", "female"]),
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function compute(params: Record<string, string | string[] | undefined>): { chart?: Chart; error?: string } {
  if (!params.date) return {};
  const q = Query.safeParse(params);
  if (!q.success) return { error: "資料不完整，請檢查日期、時間與出生地。" };
  const { date, time, unknownTime, city, gender } = q.data;
  if (!unknownTime && !time) return { error: "請填出生時間，或勾選「不記得時辰」。" };
  const [year, month, day] = date.split("-").map(Number);
  if (year < 1901 || year > 2099) return { error: "目前支援 1901–2099 年。" };
  const c = CITIES.find((x) => x.id === city)!;
  const [hour, minute] = (time ?? "12:00").split(":").map(Number);
  return {
    chart: buildChart({
      date: { year, month, day },
      time: unknownTime ? null : { hour, minute },
      timeZone: c.timeZone,
      longitude: c.longitude,
      gender,
    }),
  };
}

const LABELS = { year: "年柱", month: "月柱", day: "日柱", hour: "時柱" } as const;

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const { chart, error } = compute(params);
  const v = (k: string) => (typeof params[k] === "string" ? (params[k] as string) : undefined);

  return (
    <main>
      <h1>30 秒看懂你的能量節律</h1>
      <p className="muted">天文真太陽時排盤 · 無需註冊即可查看簡版</p>

      <form method="get">
        <label>
          出生日期
          <input type="date" name="date" required defaultValue={v("date")} />
        </label>
        <label>
          出生時間
          <input type="time" name="time" defaultValue={v("time")} />
        </label>
        <label className="check">
          <input type="checkbox" name="unknownTime" defaultChecked={v("unknownTime") === "on"} />
          不記得時辰
        </label>
        <label>
          出生地
          <select name="city" defaultValue={v("city") ?? "taipei"}>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>{c.zhHant}</option>
            ))}
          </select>
        </label>
        <label>
          性別
          <select name="gender" defaultValue={v("gender") ?? "female"}>
            <option value="female">女</option>
            <option value="male">男</option>
          </select>
        </label>
        <button type="submit">生成我的命盤</button>
      </form>

      {error && <p className="error">{error}</p>}

      {chart && (
        <section className="card">
          <div className="pillars">
            {(["hour", "day", "month", "year"] as const).map((k) => (
              <div key={k}>
                <span className="muted">{LABELS[k]}</span>
                <b>{chart.pillars[k]?.ganzhi ?? "—"}</b>
                <span className="muted">{k === "day" ? "日主" : chart.pillars[k]?.stemTenGod ?? ""}</span>
              </div>
            ))}
          </div>
          <p className="muted">
            {chart.meta.trueSolarTime
              ? `真太陽時 ${chart.meta.trueSolarTime}（校正 ${chart.meta.solarCorrectionMinutes} 分鐘）`
              : "未提供時辰：不排時柱"}
            {chart.meta.ambiguous.length > 0 && "。出生當天交節氣，月柱可能有兩種，請盡量提供時間。"}
          </p>
          <p>
            日主 {chart.dayMaster.stem}{chart.dayMaster.element} · 五行：
            {Object.entries(chart.fiveElementCounts).map(([el, n]) => `${el}${n}`).join(" ")}
          </p>
          <p className="muted">
            大運：{chart.luckPillars.map((l) => `${l.ganzhi}(${l.startAge}歲)`).join(" ")}
            {chart.luckPillarsApproximate && "（起運歲數為估算）"}
          </p>
        </section>
      )}
    </main>
  );
}
