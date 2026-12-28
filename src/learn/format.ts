// Small display helpers shared by the explainer pages.
import { pinyin } from "@/i18n";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");

export interface Moment {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

export const stemPinyin = (stem: string) => pinyin(`${stem}子`).split(" ")[0];
export const branchPinyin = (branch: string) => pinyin(`甲${branch}`).split(" ")[1];
export const dayMonth = (d: { month: number; day: number }) => `${d.day} ${MONTHS[d.month - 1]}`;
export const clock = (d: { hour: number; minute: number }) => `${pad(d.hour)}:${pad(d.minute)}`;
