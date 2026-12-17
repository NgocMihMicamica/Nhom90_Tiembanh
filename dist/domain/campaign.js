import { RULES } from "../config/rules.js";
import { DAYS, ENDINGS, UPGRADES } from "../config/story.js";

const coins = value => Number.isSafeInteger(value) && value >= 0;

export class Wallet {
  #balance;
  #revenue;
  constructor(balance, revenue) {
    if (!coins(balance) || !coins(revenue)) throw new RangeError("Số xu không hợp lệ");
    this.#balance = balance;
    this.#revenue = revenue;
  }
  get balance() { return this.#balance; }
  get revenue() { return this.#revenue; }
  spend(amount) {
    if (!coins(amount) || amount > this.#balance) return false;
    this.#balance -= amount;
    return true;
  }
  earn(amount) {
    if (!coins(amount)) throw new RangeError("Doanh thu không hợp lệ");
    this.#balance += amount;
    this.#revenue += amount;
  }
}

export class Reputation {
  #hearts;
  constructor(hearts) {
    if (!Number.isInteger(hearts) || hearts < 0 || hearts > RULES.maxHearts) throw new RangeError("Số Tim không hợp lệ");
    this.#hearts = hearts;
  }
  get hearts() { return this.#hearts; }
  change(amount) {
    if (!Number.isInteger(amount)) throw new RangeError("Thay đổi Tim không hợp lệ");
    this.#hearts = Math.max(0, Math.min(RULES.maxHearts, this.#hearts + amount));
  }
}

export class DayLedger {
  #sales = 0;
  #tips = 0;
  #costs = 0;
  #served = 0;
  #perfect = 0;
  #failed = 0;
  get net() { return this.#sales + this.#tips - this.#costs; }
  get snapshot() {
    return { sales: this.#sales, tips: this.#tips, costs: this.#costs,
      served: this.#served, perfect: this.#perfect, failed: this.#failed };
  }
  chargeDough(wallet) {
    const cost = wallet.spend(RULES.doughCost) ? RULES.doughCost : 0;
    this.#costs += cost;
    return cost;
  }
  timeout() { this.#failed++; }
  record(result) {
    this.#sales += result.sale;
    this.#tips += result.tip;
    if (result.grade === "failed") this.#failed++;
    else this.#served++;
    if (result.grade === "perfect") this.#perfect++;
  }
}

export class CampaignProgress {
  #day;
  #equipment;
  #critics;
  constructor(data) {
    if (!CampaignProgress.valid(data)) throw new RangeError("Bản đầu ngày không hợp lệ");
    this.#day = data.day;
    this.wallet = new Wallet(data.money, data.totalEarnedMoney);
    this.reputation = new Reputation(data.hearts);
    this.#equipment = { ovenLevel: data.ovenLevel, ovenCount: data.ovenCount, decor: data.decor === true };
    this.#critics = { ...data.criticResults };
    Object.freeze(this);
  }
  static valid(data) {
    return !!data && Number.isInteger(data.day) && data.day >= 1 && data.day <= DAYS.length &&
      coins(data.money) && coins(data.totalEarnedMoney) && Number.isInteger(data.hearts) &&
      data.hearts >= 1 && data.hearts <= RULES.maxHearts && [1, 2].includes(data.ovenCount) &&
      Number.isInteger(data.ovenLevel) && data.ovenLevel >= 1 && data.ovenLevel <= RULES.ovenTimes.length;
  }
  static initial() {
    return { day: 1, money: RULES.openingMoney, totalEarnedMoney: 0, hearts: RULES.maxHearts,
      ovenCount: 1, ovenLevel: 1, decor: false, criticResults: {} };
  }
  get day() { return this.#day; }
  get equipment() { return { ...this.#equipment }; }
  get critics() { return { ...this.#critics }; }
  recordCritic(success) { this.#critics[this.day] = success === true; }
  upgradeStatus(id) {
    const item = UPGRADES.find(upgrade => upgrade.id === id);
    if (!item) return "locked";
    const { ovenLevel, ovenCount, decor } = this.#equipment;
    if ((id === "level2" && ovenLevel >= 2) || (id === "level3" && ovenLevel === 3) ||
        (id === "oven" && ovenCount === 2) || (id === "decor" && decor)) return "owned";
    if (id === "level3" && ovenLevel < 2) return "locked";
    return this.wallet.balance >= item.price ? "available" : "expensive";
  }
  buy(id) {
    if (this.upgradeStatus(id) !== "available") return null;
    const item = UPGRADES.find(upgrade => upgrade.id === id);
    if (!this.wallet.spend(item.price)) return null;
    if (id === "oven") this.#equipment.ovenCount = 2;
    else if (id === "decor") this.#equipment.decor = true;
    else this.#equipment.ovenLevel = id === "level2" ? 2 : 3;
    return item;
  }
  nextMorning() {
    if (this.day >= DAYS.length || this.reputation.hearts === 0) return null;
    return { day: this.day + 1, money: this.wallet.balance, totalEarnedMoney: this.wallet.revenue,
      hearts: Math.min(RULES.maxHearts, this.reputation.hearts + 1), ...this.equipment, criticResults: this.critics };
  }
}

export class EndingAlbum {
  #unlocked;
  #highScore;
  constructor(saved) {
    const ids = Array.isArray(saved?.unlocked) ? saved.unlocked : [];
    this.#unlocked = new Set(ids.filter(id => Object.hasOwn(ENDINGS, id)));
    this.#highScore = coins(saved?.highScore) ? saved.highScore : 0;
  }
  unlock(id, score) {
    if (!Object.hasOwn(ENDINGS, id) || !coins(score)) return false;
    this.#unlocked.add(id);
    this.#highScore = Math.max(this.#highScore, score);
    return true;
  }
  get snapshot() { return { unlocked: [...this.#unlocked], highScore: this.#highScore }; }
}
