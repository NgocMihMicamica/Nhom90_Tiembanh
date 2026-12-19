import { RULES } from "../config/rules.js";
import { DAYS } from "../config/story.js";

export class DaySummary {
  constructor(stats, goal, hearts) {
    Object.assign(this, stats);
    this.goal = goal;
    this.hearts = hearts;
    this.net = stats.sales + stats.tips - stats.costs;
    this.passed = this.net >= goal && hearts > 0;
    const earnsThreeStars = this.net >= goal * RULES.threeStarProfitFactor
      && hearts >= RULES.threeStarMinHearts;
    this.stars = !this.passed ? 1 : earnsThreeStars ? 3 : 2;
    Object.freeze(this);
  }
}

export class EndingEvaluator {
  static evaluate({ summary, totalEarnedMoney, hearts, criticResults, day }) {
    if (!summary.passed) return "bad";
    if (day !== DAYS.length) return null;
    if (totalEarnedMoney >= RULES.legendRevenue && hearts >= RULES.legendHearts && criticResults[4] && criticResults[5]) return "true";
    return hearts === 1 ? "neutral" : "good";
  }
}
