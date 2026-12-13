// Privacy policy and terms, in both languages. Plain language, and only what the code actually does:
// check this file whenever data handling changes (what is stored, for how long, who receives it).
// Not legal advice; have it reviewed before launch.
import type { Lang } from "@/i18n";

export interface LegalInfo {
  operator: string;
  contact: string;
  law: string;
}
export interface LegalDoc {
  title: string;
  updated: string;
  sections: { h: string; p: string[] }[];
}
export type LegalKind = "privacy" | "terms";

export const LAST_UPDATED = "2026-12-04";
export const MIN_AGE = 18;

const privacy = (i: LegalInfo): Record<Lang, LegalDoc> => ({
  "zh-Hant": {
    title: "隱私政策",
    updated: `最後更新：${LAST_UPDATED}`,
    sections: [
      { h: "誰在處理你的資料", p: [`Eastern Rhythm 由 ${i.operator} 個人經營。任何隱私問題，請寫信到 ${i.contact}。`] },
      {
        h: "查看命盤時",
        p: [
          "你填的出生日期、時間（可不填）、出生城市和性別，只用來在伺服器上計算命盤；性別決定大運的順逆。我們不要求註冊，也不保存這些資料。",
          "這些資料會出現在網址裡，所以會留在你的瀏覽器紀錄中，也會在我們的網站主機（Vercel）的請求紀錄裡保留一段時間。我們已設定瀏覽器不把網址傳給其他網站。",
          "本週解讀由 AI 撰寫。AI 服務商只會收到計算好的命盤符號（例如干支、十神、五行數量和本週每天的干支），不會收到你的姓名、電子郵件、出生日期、時間或地點。同一張命盤、同一週、同一種語言的解讀會保存 14 天，供重複查看；保存時只用命盤資料的雜湊值做索引。",
          "為了防止濫用，我們會把你的 IP 位址做雜湊處理後計數，用來限制每小時新生成的解讀數量。這些紀錄在 2 天後刪除。",
        ],
      },
      {
        h: "訂閱郵件時",
        p: [
          "我們會保存你的電子郵件、語言、所在時區和出生資料（含出生城市），用來每週計算並寄出下一週的節律。",
          "如果你另外勾選每日郵件，我們用同一筆資料每天早上計算並寄出當天的穿衣顏色和宜忌。這部分由程式按固定規則計算，不經過 AI。我們會記住最後寄出的日期，以免重複寄送。",
          "我們採用兩步確認：你點了確認信裡的按鈕才會開始寄送。7 天內沒有確認的申請會自動刪除。",
          "每封郵件都有取消訂閱連結。取消訂閱時，我們會立刻刪除你的整筆資料，不另外保留。",
          "我們不開啟郵件的開信或點擊追蹤。",
        ],
      },
      {
        h: "我們不做的事",
        p: ["不使用 Cookie、不放廣告、不使用分析追蹤工具。不出售、不出租你的資料，也不拿來做廣告。"],
      },
      {
        h: "誰會接觸到資料",
        p: [
          "只有幫我們提供服務的廠商，而且只接觸到各自需要的部分：Vercel（網站主機）、Neon（資料庫）、Resend（寄信）、Anthropic（AI 撰寫解讀，只收到命盤符號）。這些廠商主要在美國處理資料。",
          "除非法律要求，我們不會把資料交給其他人。",
        ],
      },
      {
        h: "處理資料的依據",
        p: [
          "訂閱郵件的依據是你的同意，你隨時可以取消。計算命盤是為了提供你要求的服務。防止濫用的計數基於維護服務安全的正當利益。",
        ],
      },
      {
        h: "你的權利",
        p: [
          `你可以要求查看、更正、匯出或刪除你的資料，也可以反對我們處理。寫信到 ${i.contact} 即可，我們會在 30 天內回覆。若你在歐盟、英國或其他有資料保護主管機關的地區，也可以向當地機關投訴。`,
          "加州居民：我們不出售或分享個人資料。",
        ],
      },
      { h: "年齡", p: [`本服務只提供給年滿 ${MIN_AGE} 歲的人。如果你發現未成年人提供了資料，請告訴我們，我們會刪除。`] },
      { h: "政策變更", p: ["內容有變動時，我們會更新本頁的日期；重大變更會在郵件裡通知訂閱者。"] },
    ],
  },
  en: {
    title: "Privacy Policy",
    updated: `Last updated: ${LAST_UPDATED}`,
    sections: [
      { h: "Who handles your data", p: [`Eastern Rhythm is run by ${i.operator} as an individual. For any privacy question, email ${i.contact}.`] },
      {
        h: "When you look up a chart",
        p: [
          "Your date of birth, time of birth (optional), birth city and gender are used only to calculate your chart on our server; gender sets the direction of the 10-year cycles. There is no sign-up, and we do not save these details.",
          "These details appear in the page address (URL), so they stay in your browser history and, for a limited time, in our web host's (Vercel's) request logs. We tell browsers not to pass the address on to other sites.",
          "The weekly reading is written by AI. The AI provider receives only the calculated chart symbols (such as the pillars, ten gods, five-element counts and the day pillars of the week), never your name, email, birth date, time or place. Each reading for the same chart, week and language is kept for 14 days so it can be shown again; it is stored under a hash of the chart data.",
          "To prevent abuse we count new readings per IP address, using a hash of the address. These counts are deleted after 2 days.",
        ],
      },
      {
        h: "When you subscribe to the emails",
        p: [
          "We keep your email address, language, time zone and birth details (including birth city) to calculate and send each week's rhythm.",
          "If you also tick the daily email, we use the same record to calculate and send each morning's colour and almanac notes. These are worked out by fixed rules in our code, with no AI. We keep the date of the last one sent so it is not sent twice.",
          "Sign-up is double opt-in: nothing is sent until you press the button in the confirmation email. Requests not confirmed within 7 days are deleted automatically.",
          "Every email has an unsubscribe link. When you unsubscribe, we delete your whole record straight away and keep no copy.",
          "We do not use open or click tracking in our emails.",
        ],
      },
      {
        h: "What we don't do",
        p: ["No cookies, no ads, no analytics trackers. We never sell or rent your data or use it for advertising."],
      },
      {
        h: "Who else sees data",
        p: [
          "Only the companies that run parts of the service for us, each seeing just what it needs: Vercel (hosting), Neon (database), Resend (email delivery), and Anthropic (AI writing of readings; chart symbols only). They process data mainly in the United States.",
          "We do not give data to anyone else unless the law requires it.",
        ],
      },
      {
        h: "Legal basis",
        p: [
          "The weekly and daily emails are based on your consent, which you can withdraw at any time by unsubscribing. Calculating your chart is needed to provide the service you ask for. Abuse-prevention counts rely on our legitimate interest in keeping the service secure.",
        ],
      },
      {
        h: "Your rights",
        p: [
          `You can ask to see, correct, export or delete your data, or object to how we use it. Email ${i.contact} and we will reply within 30 days. If you are in the EU, the UK or another place with a data protection authority, you can also complain to that authority.`,
          "California residents: we do not sell or share personal information.",
        ],
      },
      { h: "Age", p: [`The service is only for people aged ${MIN_AGE} or over. If you believe a minor has given us their details, tell us and we will delete them.`] },
      { h: "Changes", p: ["When this policy changes we update the date above; subscribers are told by email about significant changes."] },
    ],
  },
});

const terms = (i: LegalInfo): Record<Lang, LegalDoc> => ({
  "zh-Hant": {
    title: "使用條款",
    updated: `最後更新：${LAST_UPDATED}`,
    sections: [
      { h: "關於本服務", p: [`Eastern Rhythm（以下稱「本服務」）由 ${i.operator} 個人經營。使用本服務，即表示你同意以下條款。`] },
      { h: "年齡", p: [`你必須年滿 ${MIN_AGE} 歲才能使用本服務或訂閱郵件。`] },
      {
        h: "僅供娛樂與自我反思",
        p: [
          "命盤依傳統八字規則計算，解讀和建議僅供娛樂與自我反思參考，不能預測未來，也不構成醫療、心理、法律、財務或投資建議。重要決定請諮詢合格的專業人士。",
          "解讀由 AI 撰寫，並由程式核對日期、干支與命盤是否一致，但文字仍可能有錯或不適合你的情況。請自行判斷是否採用。",
        ],
      },
      { h: "費用", p: ["目前本服務與每週、每日郵件免費。日後若推出付費內容，會另行說明價格和條款，你同意之前不會收費。"] },
      {
        h: "使用規範",
        p: ["請勿以自動程式大量請求、抓取內容、干擾服務運作，或用他人的電子郵件訂閱。我們可以限制或停止濫用者使用。"],
      },
      { h: "內容權利", p: ["網站的文字、設計和程式屬於經營者。你收到的解讀可供個人使用和分享。"] },
      {
        h: "服務變動",
        p: ["我們可能隨時修改、暫停或停止本服務的全部或部分功能。你也可以隨時取消訂閱。"],
      },
      {
        h: "免責與責任限制",
        p: [
          "本服務按「現況」提供，不保證不中斷、無錯誤或符合特定目的。在法律允許的最大範圍內，經營者不對因使用或無法使用本服務而產生的任何間接或附帶損失負責；就免費服務而言，經營者的總責任以零元為限。法律不允許排除的責任不受影響。",
        ],
      },
      { h: "準據法", p: [`本條款適用 ${i.law} 法律。這不影響你所在地消費者保護法給你的強制性權利。`] },
      { h: "條款變更與聯絡", p: [`條款有變動時，我們會更新本頁的日期。有任何問題，請寫信到 ${i.contact}。`] },
    ],
  },
  en: {
    title: "Terms of Use",
    updated: `Last updated: ${LAST_UPDATED}`,
    sections: [
      { h: "About the service", p: [`Eastern Rhythm ("the service") is run by ${i.operator} as an individual. By using the service you agree to these terms.`] },
      { h: "Age", p: [`You must be ${MIN_AGE} or over to use the service or subscribe to the email.`] },
      {
        h: "For entertainment and self-reflection only",
        p: [
          "Charts are calculated with traditional BaZi rules. Readings and suggestions are for entertainment and self-reflection; they cannot predict the future and are not medical, psychological, legal, financial or investment advice. Ask a qualified professional before important decisions.",
          "Readings are written by AI and checked by our code against your chart's dates and pillars, but the text can still be wrong or not fit your situation. Use your own judgement.",
        ],
      },
      { h: "Price", p: ["The service and the weekly and daily emails are free for now. If paid content is added later, its price and terms will be shown first, and nothing is charged without your agreement."] },
      {
        h: "Acceptable use",
        p: ["Do not send automated bulk requests, scrape content, disrupt the service, or subscribe someone else's email address. We may limit or stop access for anyone who misuses the service."],
      },
      { h: "Content", p: ["The site's text, design and code belong to the operator. You may use and share the readings you receive for personal purposes."] },
      { h: "Changes to the service", p: ["We may change, pause or stop all or part of the service at any time. You can unsubscribe at any time."] },
      {
        h: "No warranty and limitation of liability",
        p: [
          "The service is provided \"as is\", without any promise that it will be uninterrupted, error-free or fit for a particular purpose. To the fullest extent the law allows, the operator is not liable for indirect or incidental loss from using or being unable to use the service, and the operator's total liability for the free service is zero. Liability that cannot be excluded by law is not affected.",
        ],
      },
      { h: "Governing law", p: [`These terms are governed by the laws of ${i.law}. This does not take away mandatory rights you have under the consumer protection laws where you live.`] },
      { h: "Changes and contact", p: [`When these terms change we update the date above. Questions: ${i.contact}.`] },
    ],
  },
});

export const legalDoc = (kind: LegalKind, lang: Lang, info: LegalInfo): LegalDoc => (kind === "privacy" ? privacy : terms)(info)[lang];
