// Deterministic Day Master archetypes (10 Heavenly Stems) and plain-English wear-color explanations.
// Pure lookup tables — zero LLM hallucination, zero fatalistic or guaranteed claims.
import type { Relation } from "./daily";

export interface DayMasterProfile {
  stem: string;
  polarity: "Yang" | "Yin";
  archetype: string;
  tagline: string;
  coreNature: string;
  career: string;
  love: string;
  blindSpot: string;
}

export const DAY_MASTER_PROFILES: Record<string, DayMasterProfile> = {
  甲: {
    stem: "甲",
    polarity: "Yang",
    archetype: "The Towering Pine",
    tagline: "Upright, principled, and built for steady long-horizon growth.",
    coreNature:
      "You prefer clear direction over constant pivoting. Once your roots are set on a goal, you grow upward with quiet persistence and dislike cutting corners.",
    career:
      "You thrive when building something from the ground up—founding, leading product vision, or owning a clear domain. Micromanagement drains you faster than heavy workload.",
    love:
      "Steady, protective, and loyal. You show care through reliability and follow-through rather than dramatic gestures, and you need a partner who respects your independence.",
    blindSpot:
      "Stubbornness under pressure. When plans stall, you can keep pushing straight ahead instead of bending around an obstacle.",
  },
  乙: {
    stem: "乙",
    polarity: "Yin",
    archetype: "The Climbing Vine",
    tagline: "Adaptable, perceptive, and skilled at finding leverage where others see walls.",
    coreNature:
      "You read rooms quickly and adjust without losing your core intention. Soft on the surface, yet remarkably resilient when circumstances shift.",
    career:
      "Strong in strategy, partnerships, design, media, and negotiation. You multiply your output by aligning with the right networks and timing rather than brute force.",
    love:
      "Warm, attentive, and emotionally fluent. You value harmony and subtle understanding, and flourish with someone who gives you emotional safety to stay open.",
    blindSpot:
      "Over-accommodating to keep the peace. Saying yes too quickly can leave you resentful or stretched thin across other people's priorities.",
  },
  丙: {
    stem: "丙",
    polarity: "Yang",
    archetype: "The Morning Sun",
    tagline: "Radiant, generous, and naturally energizing to everyone in your orbit.",
    coreNature:
      "You bring warmth, clarity, and momentum into stale rooms. You process life openly and prefer direct, visible action over hidden politics.",
    career:
      "Made for visibility—creative direction, teaching, public speaking, brand building, or rallying teams around an ambitious mission. Routine back-office work dims your spark.",
    love:
      "Wholehearted and expressive. You love openly and bring enthusiasm to a relationship, thriving with someone who appreciates your warmth without trying to dim it.",
    blindSpot:
      "Burning bright and fast. Giving energy to everyone around you can leave little fuel for quiet recovery—schedule deliberate off-stage time.",
  },
  丁: {
    stem: "丁",
    polarity: "Yin",
    archetype: "The Hearth Flame",
    tagline: "Focused, intuitive, and drawn to depth, craft, and meaningful connection.",
    coreNature:
      "Unlike a bonfire, your light is concentrated and deliberate. You notice details others overlook and excel at illuminating complex problems one layer at a time.",
    career:
      "Excels in specialized craft, research, advisory, writing, psychology, or precision tech. You do your best work with autonomy and deep focus rather than loud group noise.",
    love:
      "Devoted, soulful, and perceptive. You look for depth over casual small talk and care deeply about loyalty, honesty, and shared inner worlds.",
    blindSpot:
      "Overthinking quiet signals. When stressed, your sharp intuition can spiral into reading too much into small pauses or unspoken moods.",
  },
  戊: {
    stem: "戊",
    polarity: "Yang",
    archetype: "The Mountain",
    tagline: "Grounded, dependable, and an anchor of calm when things get noisy.",
    coreNature:
      "People naturally lean on your composure. You think in systems and foundations, preferring durable results over short-lived trends.",
    career:
      "Built for operations, real estate, finance, infrastructure, or executive stewardship. Trust is your strongest compounding asset over a decade.",
    love:
      "Slow to open, deeply committed once in. You express love by creating stability and keeping promises, and you pair well with someone who brings fresh movement.",
    blindSpot:
      "Resistance to timely change. Staying in a comfortable groove too long can delay necessary pivots until external pressure forces your hand.",
  },
  己: {
    stem: "己",
    polarity: "Yin",
    archetype: "The Fertile Garden",
    tagline: "Resourceful, nurturing, and quietly capable of turning raw ideas into harvest.",
    coreNature:
      "You absorb information easily and make diverse people or pieces work together. Practical, observant, and far more strategic than your gentle demeanor suggests.",
    career:
      "Shines in product management, education, hospitality, community building, consulting, and cross-functional leadership where synthesis beats ego.",
    love:
      "Thoughtful, supportive, and grounded in everyday care. You notice what a partner needs before they ask, and thrive when appreciation flows both ways.",
    blindSpot:
      "Carrying everyone else's weight. Remember to protect your own boundaries so nurturing others doesn't quietly turn into self-neglect.",
  },
  庚: {
    stem: "庚",
    polarity: "Yang",
    archetype: "The Forged Blade",
    tagline: "Decisive, direct, and energized by clear standards and tough challenges.",
    coreNature:
      "You cut through ambiguity quickly. Fairness, competence, and action matter more to you than polite stalling, and pressure tends to sharpen your focus.",
    career:
      "Thrives in turnarounds, engineering, law, sales leadership, trading, or high-stakes execution where crisp judgment and courage are rewarded.",
    love:
      "Fiercely loyal and protective, with zero patience for games. You respect a partner who speaks plainly and stands on their own two feet.",
    blindSpot:
      "Sharp edges under stress. Directness is a strength, but pausing one beat before delivering blunt feedback prevents unnecessary friction.",
  },
  辛: {
    stem: "辛",
    polarity: "Yin",
    archetype: "The Cut Gem",
    tagline: "Refined, discerning, and attuned to aesthetics, quality, and nuance.",
    coreNature:
      "You have a natural radar for elegance and flaw. You value autonomy, clean presentation, and doing fewer things at an unmistakably high standard.",
    career:
      "Excels in brand, design, luxury, curation, analytics, precision craft, and advisory roles where taste and attention to detail command a premium.",
    love:
      "Selective, romantic, and sensitive to tone. You value thoughtful gestures and mutual respect, and open up fully when you feel genuinely admired.",
    blindSpot:
      "Perfectionism and self-critique. Waiting for flawless conditions can delay launching work that is already better than most alternatives.",
  },
  壬: {
    stem: "壬",
    polarity: "Yang",
    archetype: "The Open Ocean",
    tagline: "Expansive, curious, and driven by momentum, big ideas, and exploration.",
    coreNature:
      "You think in wide horizons and hate feeling boxed in. Resourceful under uncertainty, you gather patterns across industries and cultures effortlessly.",
    career:
      "Thrives in global business, entrepreneurship, media, strategy, investing, and cross-border ventures where scale and adaptability win.",
    love:
      "Adventurous, witty, and magnetic. You need mental stimulation and breathing room, and bond deepest with a partner who grows alongside you.",
    blindSpot:
      "Scattered focus. Having five exciting directions at once can dilute your momentum—picking one flagship channel multiplies your impact.",
  },
  癸: {
    stem: "癸",
    polarity: "Yin",
    archetype: "The Quiet Rain",
    tagline: "Intuitive, reflective, and quietly transformative over time.",
    coreNature:
      "You sense undercurrents before others notice a shift. Calm on the outside with a rich, inventive inner world, you solve problems by observation and timing.",
    career:
      "Natural fit for research, creative writing, software, strategy, coaching, design, and behind-the-scenes mastery where insight beats loud volume.",
    love:
      "Gentle, empathetic, and deeply perceptive. You value emotional authenticity over surface charm and thrive in calm, unhurried intimacy.",
    blindSpot:
      "Retreating into your head when overwhelmed. Turning private insights into small, visible daily actions keeps your ideas from staying unexpressed.",
  },
};

export function wearExplanation(relation: Relation, wearElementEn: string, dayElementEn: string): string {
  switch (relation) {
    case "same":
      return `Today carries your own element (${dayElementEn}). Wearing ${wearElementEn} tones reinforces focus and confidence.`;
    case "feedsMe":
      return `Today's ${dayElementEn} energy naturally nourishes your Day Master. Wearing ${wearElementEn} helps you absorb that support.`;
    case "iFeed":
      return `Today's ${dayElementEn} draws output from your chart. Wearing ${wearElementEn} replenishes your energy so you don't run dry.`;
    case "iControl":
      return `Today's ${dayElementEn} invites active effort and decision-making. Wearing ${wearElementEn} keeps you grounded and steady.`;
    case "controlsMe":
      return `Today's ${dayElementEn} brings external pressure or high standards. Wearing ${wearElementEn} bridges that pressure into usable support.`;
  }
}

/** Concise plain-English theme for each Ten God (used on 10-year Luck Pillars & annual cycles). */
export const TEN_GOD_THEME: Record<string, string> = {
  比肩: "Independence, peers & self-reliance",
  劫财: "Collaboration, competition & bold moves",
  食神: "Creative flow, craft & enjoyment",
  伤官: "Breakthrough expression & reinvention",
  偏财: "Opportunity, trade & dynamic income",
  正财: "Steady income, assets & discipline",
  七杀: "High-stakes challenge & rapid growth",
  正官: "Structure, recognition & responsibility",
  偏印: "Deep insight, intuition & niche study",
  正印: "Support, mentors & recharging roots",
};
