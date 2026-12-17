// UI strings and chart terms for each language. Chart facts stay in Chinese characters inside the engine;
// this module only changes how they are shown.
import type { Element } from "@/engine/chart";
import type { City } from "@/engine/cities";

export const LANGS = ["zh-Hant", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (s: string): s is Lang => (LANGS as readonly string[]).includes(s);

/** Picks a language from an Accept-Language header: any Chinese → 繁體, otherwise English. */
export function langFromAcceptLanguage(header: string | null): Lang {
  const first = (header ?? "").split(",").map((p) => p.trim().toLowerCase())
    .find((p) => p.startsWith("zh") || p.startsWith("en"));
  return first?.startsWith("zh") ? "zh-Hant" : "en";
}

const UI = {
  "zh-Hant": {
    title: "30 秒看懂你的能量節律",
    trust: "天文真太陽時排盤 · 無需註冊即可查看簡版",
    insertTitle: "你的出生資料",
    coverDay: (gz: string, el: string) => `新加坡今日：${gz}・${el}日`,
    todayWear: (date: string, colors: string) => `今天 ${date}：穿${colors}。`,
    editDetails: "修改出生資料",
    birthDate: "出生日期",
    birthTime: "出生時間",
    unknownTime: "不記得時辰",
    birthPlace: "出生地",
    gender: "性別",
    female: "女",
    male: "男",
    submit: "生成我的命盤",
    pillars: { year: "年柱", month: "月柱", day: "日柱", hour: "時柱" },
    dayMasterTag: "日主",
    trueSolar: (t: string, m: number) => `真太陽時 ${t}（校正 ${m} 分鐘）`,
    noHour: "未提供時辰：不排時柱",
    ambiguous: "。出生當天交節氣，月柱可能有兩種，請盡量提供時間。",
    dayMaster: "日主",
    fiveElements: "五行：",
    luck: "大運：",
    age: (n: number) => `${n}歲`,
    luckApprox: "（起運歲數為估算）",
    errInvalid: "資料不完整，請檢查日期、時間與出生地。",
    errNoTime: "請填出生時間，或勾選「不記得時辰」。",
    errRange: "目前支援 1901-2099 年。",
    switchTo: "English",
    weekTitle: (s: string, e: string) => `${s} - ${e} 本週節律`,
    categories: { money: "工作與收入", emotion: "情緒／避坑", habit: "微習慣" },
    dailyTitle: "接下來 7 天：穿什麼顏色、適合做什麼",
    dailyNote: "顏色看當天天干五行和你日主的關係；宜忌取自傳統通書，人人相同；和你日支相沖的日子標為放慢日。",
    wear: "穿",
    good: "宜",
    avoid: "忌",
    allAvoid: "通書：諸事不宜，重要的事換一天",
    clashDay: "放慢日：和你的日支相沖",
    colors: { 木: "綠色、青色", 火: "紅色、紫色", 土: "黃色、咖啡色", 金: "白色、金色、銀色", 水: "黑色、深藍色" },
    activities: { travel: "出行", trade: "交易簽約", move: "搬家入宅", wedding: "嫁娶", renovate: "動土裝修", haircut: "理髮", pray: "祈福", newJob: "上任入職" },
    lockedTitle: "完整版還包括",
    lockedItems: ["另外兩張本週行動卡", "本週行事曆提醒（可匯入手機日曆）", "每週一早上 8 點推送下一週"],
    unlock: "解鎖完整版（即將開放）",
    calendar: "行事曆提醒",
    readingPending: "本週解讀稍後提供。",
    readingLoading: "正在生成本週解讀…",
    readingBusy: "目前請求太多，請稍後再試。",
    disclaimer: "內容僅供娛樂與自我反思參考，不構成醫療、法律或投資建議。",
    emailIntro: "這是你下週的能量節律。",
    emailUnsubscribe: "取消訂閱",
    emailWhy: "你收到這封信，是因為你在 Eastern Rhythm 訂閱了每週節律。",
    emailWhyDaily: "你收到這封信，是因為你在 Eastern Rhythm 訂閱時勾選了每日郵件。取消訂閱會停止所有郵件。",
    emailOpen: "打開 Eastern Rhythm",
    subTitle: "每週一早上 8 點，把下一週的節律寄給你",
    subEmail: "電子郵件",
    subDaily: "另外每天早上 7 點寄當天穿什麼顏色和宜忌",
    dailySubject: (date: string) => `${date} 穿什麼顏色、宜忌`,
    subButton: "免費訂閱",
    subPrivacy: "我們會保存你的出生資料，用來每週計算；取消訂閱時會一併刪除。",
    subAgree: ["我已年滿 18 歲，並同意", "隱私政策", "與", "使用條款"],
    subAgreeMissing: "請先確認年齡並同意隱私政策與使用條款。",
    privacy: "隱私政策",
    terms: "使用條款",
    home: "回首頁",
    emailPrivacy: "隱私政策",
    subCheckInbox: "請到信箱點確認連結，才會開始寄送。沒收到的話，看看垃圾郵件匣。",
    subFailed: "確認信沒寄出去，請 10 分鐘後再試一次。",
    subBadEmail: "電子郵件格式不對。",
    confirmTitle: "確認訂閱",
    confirmButton: "確認，開始每週寄送",
    confirmDone: "訂閱成功。第一封會在你所在地的週一早上 8 點寄出。",
    linkInvalid: "這個連結已失效。",
    unsubTitle: "取消訂閱",
    unsubButton: "取消訂閱並刪除我的資料",
    unsubDone: "已取消訂閱，你的資料已刪除。",
    confirmEmailSubject: "請確認你的每週節律訂閱",
    confirmEmailBody: "點下面的按鈕確認訂閱。如果不是你本人申請，忽略這封信即可，資料會在 7 天後自動刪除。",
  },
  en: {
    title: "Decode your Eastern Energy Rhythm in 30 seconds",
    trust: "Astronomical true solar time · No sign-up for the free summary",
    insertTitle: "Your birth details",
    coverDay: (gz: string, el: string) => `Today in Singapore: ${gz} · ${el} day`,
    todayWear: (date: string, colors: string) => `Today, ${date}: wear ${colors}.`,
    editDetails: "Change birth details",
    birthDate: "Date of birth",
    birthTime: "Time of birth",
    unknownTime: "I don't know my birth time",
    birthPlace: "Place of birth",
    gender: "Gender",
    female: "Female",
    male: "Male",
    submit: "Generate my chart",
    pillars: { year: "Year", month: "Month", day: "Day", hour: "Hour" },
    dayMasterTag: "Day Master",
    trueSolar: (t: string, m: number) => `True solar time ${t} (${m > 0 ? "+" : ""}${m} min)`,
    noHour: "No birth time given: hour pillar left out",
    ambiguous: ". A solar term begins on your birth date, so the month pillar has two possibilities. Add your birth time if you can.",
    dayMaster: "Day Master",
    fiveElements: "Five elements: ",
    luck: "10-year cycles: ",
    age: (n: number) => `age ${n}`,
    luckApprox: " (start ages estimated)",
    errInvalid: "Some details are missing. Please check the date, time and place.",
    errNoTime: "Enter a birth time, or tick “I don't know my birth time”.",
    errRange: "Years 1901-2099 are supported.",
    switchTo: "繁體中文",
    weekTitle: (s: string, e: string) => `Your rhythm, ${s} - ${e}`,
    categories: { money: "Money & work", emotion: "Emotions", habit: "Small habit" },
    dailyTitle: "The next 7 days: what to wear, what suits the day",
    dailyNote: "Colours follow how each day's element meets your day master. Dos and don'ts come from the traditional almanac and are the same for everyone. Days that clash with your day branch are marked as slow-down days.",
    wear: "Wear",
    good: "Good for",
    avoid: "Avoid",
    allAvoid: "Almanac: nothing important today, move big plans",
    clashDay: "Slow-down day: clashes with your day branch",
    colors: { 木: "green", 火: "red or purple", 土: "yellow or brown", 金: "white, gold or silver", 水: "black or navy" },
    activities: { travel: "Travel", trade: "Deals & contracts", move: "Moving house", wedding: "Weddings", renovate: "Building work", haircut: "Haircut", pray: "Prayer", newJob: "Starting a job" },
    lockedTitle: "The full version adds",
    lockedItems: ["Two more action cards for this week", "Calendar reminders you can add to your phone", "A new reading every Monday at 8 am"],
    unlock: "Unlock the full version (coming soon)",
    calendar: "Calendar reminders",
    readingPending: "This week's reading is coming soon.",
    readingLoading: "Writing this week's reading…",
    readingBusy: "Too many requests right now. Please try again later.",
    disclaimer: "For entertainment and self-reflection only. Not medical, legal or financial advice.",
    emailIntro: "Here is your energy rhythm for the week ahead.",
    emailUnsubscribe: "Unsubscribe",
    emailWhy: "You are receiving this because you subscribed to the weekly rhythm on Eastern Rhythm.",
    emailWhyDaily: "You are receiving this because you chose the daily email when subscribing on Eastern Rhythm. Unsubscribing stops all emails.",
    emailOpen: "Open Eastern Rhythm",
    subTitle: "Get next week's rhythm every Monday at 8 am",
    subEmail: "Email",
    subDaily: "Also email me each day at 7 am: the colour to wear and the day's dos and don'ts",
    dailySubject: (date: string) => `${date}: what to wear, what suits the day`,
    subButton: "Subscribe for free",
    subPrivacy: "We keep your birth details to compute each week; unsubscribing deletes them.",
    subAgree: ["I am 18 or over and agree to the ", "Privacy Policy", " and ", "Terms of Use"],
    subAgreeMissing: "Please confirm your age and agree to the Privacy Policy and Terms of Use.",
    privacy: "Privacy",
    terms: "Terms",
    home: "Home",
    emailPrivacy: "Privacy Policy",
    subCheckInbox: "Check your inbox and click the confirmation link to start. Nothing there? Look in spam.",
    subFailed: "We couldn't send the confirmation email. Please try again in 10 minutes.",
    subBadEmail: "That email address doesn't look right.",
    confirmTitle: "Confirm your subscription",
    confirmButton: "Confirm and start weekly emails",
    confirmDone: "You're subscribed. The first email arrives on Monday at 8 am your time.",
    linkInvalid: "This link is no longer valid.",
    unsubTitle: "Unsubscribe",
    unsubButton: "Unsubscribe and delete my data",
    unsubDone: "You're unsubscribed and your data has been deleted.",
    confirmEmailSubject: "Please confirm your weekly rhythm subscription",
    confirmEmailBody: "Tap the button below to confirm. If this wasn't you, ignore this email; the details are deleted after 7 days.",
  },
};
export type Messages = (typeof UI)["en"];
export const messages = (lang: Lang): Messages => UI[lang];

// lunar-javascript returns simplified ten-god names.
const TEN_GODS: Record<string, Record<Lang, string>> = {
  比肩: { "zh-Hant": "比肩", en: "Companion" },
  劫财: { "zh-Hant": "劫財", en: "Rob Wealth" },
  食神: { "zh-Hant": "食神", en: "Eating God" },
  伤官: { "zh-Hant": "傷官", en: "Hurting Officer" },
  偏财: { "zh-Hant": "偏財", en: "Indirect Wealth" },
  正财: { "zh-Hant": "正財", en: "Direct Wealth" },
  七杀: { "zh-Hant": "七殺", en: "Seven Killings" },
  正官: { "zh-Hant": "正官", en: "Direct Officer" },
  偏印: { "zh-Hant": "偏印", en: "Indirect Resource" },
  正印: { "zh-Hant": "正印", en: "Direct Resource" },
};
export const tenGod = (term: string, lang: Lang) => TEN_GODS[term]?.[lang] ?? term;
export const TEN_GOD_TERMS = Object.keys(TEN_GODS);

const ELEMENT_EN: Record<Element, string> = { 木: "Wood", 火: "Fire", 土: "Earth", 金: "Metal", 水: "Water" };
export const element = (el: Element, lang: Lang) => (lang === "en" ? ELEMENT_EN[el] : el);

const STEM_PINYIN: Record<string, string> = {
  甲: "Jia", 乙: "Yi", 丙: "Bing", 丁: "Ding", 戊: "Wu", 己: "Ji", 庚: "Geng", 辛: "Xin", 壬: "Ren", 癸: "Gui",
};
const BRANCH_PINYIN: Record<string, string> = {
  子: "Zi", 丑: "Chou", 寅: "Yin", 卯: "Mao", 辰: "Chen", 巳: "Si",
  午: "Wu", 未: "Wei", 申: "Shen", 酉: "You", 戌: "Xu", 亥: "Hai",
};
/** Romanised pillar for English pages, e.g. 癸酉 → "Gui You". */
export const pinyin = (ganzhi: string) => `${STEM_PINYIN[ganzhi[0]]} ${BRANCH_PINYIN[ganzhi[1]]}`;

export const cityName = (c: City, lang: Lang) => (lang === "en" ? c.en : c.zhHant);

/** "2026-12-07" → "12/7（週一）" or "Dec 7 (Mon)", the same form readings use. */
export function shortDate(date: string, lang: Lang): string {
  const d = new Date(`${date}T00:00:00Z`);
  const wd = d.getUTCDay();
  return lang === "en"
    ? `${d.toLocaleString("en-US", { month: "short", timeZone: "UTC" })} ${d.getUTCDate()} (${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][wd]})`
    : `${d.getUTCMonth() + 1}/${d.getUTCDate()}（週${"日一二三四五六"[wd]}）`;
}
