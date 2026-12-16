// Deterministic 10-year annual outlook (流年) against the natal chart.
// Only textbook interactions (六冲, 六合, 天干五合) are computed via lunar-javascript.
// Risky/clashing years are framed as turning points or slow-down windows, never fatalistic predictions.
import { LunarUtil, Solar } from "lunar-javascript";
import { BRANCHES, STEMS, type Chart, type Element } from "./chart";
import { TEN_GOD_THEME } from "./archetype";

export type AnnualKind = "turning" | "harmony" | "steady";

export interface AnnualInteraction {
  type: "冲" | "六合" | "五合";
  pillar: "year" | "month" | "day" | "hour";
  natalChar: string;
  yearChar: string;
}

export interface AnnualPoint {
  year: number;
  ganzhi: string;
  stem: string;
  branch: string;
  stemElement: Element;
  branchElement: Element;
  tenGod: string;
  theme: string;
  kind: AnnualKind;
  interactions: AnnualInteraction[];
  summary: string;
}

const PILLAR_DOMAIN: Record<AnnualInteraction["pillar"], string> = {
  year: "social circle and wider environment",
  month: "career path and daily work structure",
  day: "personal rhythm and close partnerships",
  hour: "long-term projects and personal legacy",
};

export function annualOutlook(chart: Chart, startYear: number, count = 10): AnnualPoint[] {
  const dm = chart.dayMaster.stem;
  const out: AnnualPoint[] = [];

  for (let i = 0; i < count; i++) {
    const year = startYear + i;
    // Mid-year (June 15) safely sits well past 立春 so lunar-javascript gives the exact solar year pillar.
    const lunar = Solar.fromYmdHms(year, 6, 15, 12, 0, 0).getLunar();
    const ganzhi: string = lunar.getYearInGanZhi();
    const stem = ganzhi[0];
    const branch = ganzhi[1];
    const stemElement = LunarUtil.WU_XING_GAN[stem] as Element;
    const branchElement = LunarUtil.WU_XING_ZHI[branch] as Element;
    const tenGod = LunarUtil.SHI_SHEN[dm + stem] ?? "";
    const theme = TEN_GOD_THEME[tenGod] ?? "Steady rhythm and adjustment";

    const interactions: AnnualInteraction[] = [];
    const bi = BRANCHES.indexOf(branch);
    const si = STEMS.indexOf(stem);

    for (const key of ["year", "month", "day", "hour"] as const) {
      const p = chart.pillars[key];
      if (!p) continue; // Unknown birth time → never inspect hour pillar
      if (LunarUtil.CHONG[bi] === p.branch) {
        interactions.push({ type: "冲", pillar: key, natalChar: p.branch, yearChar: branch });
      }
      if (LunarUtil.HE_ZHI_6[bi] === p.branch) {
        interactions.push({ type: "六合", pillar: key, natalChar: p.branch, yearChar: branch });
      }
    }
    if (LunarUtil.HE_GAN_5[si] === dm) {
      interactions.push({ type: "五合", pillar: "day", natalChar: dm, yearChar: stem });
    }

    const clashes = interactions.filter((x) => x.type === "冲");
    const harmonies = interactions.filter((x) => x.type === "六合" || x.type === "五合");

    let kind: AnnualKind = "steady";
    let summary: string;

    if (clashes.length > 0) {
      kind = "turning";
      const domains = [...new Set(clashes.map((c) => PILLAR_DOMAIN[c.pillar]))].join(" and ");
      summary = `Turning-point year activating your ${domains}. Keep extra buffer in big commitments, stay flexible, and treat friction as a prompt to upgrade rather than force outcomes.`;
    } else if (harmonies.length > 0) {
      kind = "harmony";
      const domains = [...new Set(harmonies.map((h) => PILLAR_DOMAIN[h.pillar]))].join(" and ");
      summary = `Alignment window supporting your ${domains}. Favorable year to deepen key partnerships, launch collaborations, and lean into ${theme.toLowerCase()}.`;
    } else {
      summary = `Steady building year colored by ${theme.toLowerCase()}. Good for consistent compounding without major natal friction.`;
    }

    out.push({
      year,
      ganzhi,
      stem,
      branch,
      stemElement,
      branchElement,
      tenGod,
      theme,
      kind,
      interactions,
      summary,
    });
  }

  return out;
}
