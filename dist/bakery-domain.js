import { BASES, CRITIC_ORDERS, DAYS, GUEST_LINES, RECIPES, TOPPINGS, TUTORIAL_ORDER, UPGRADES } from "./bakery-story.js";

const REGULAR_PATIENCE = 34;

export class BaseCake {
  #state = "raw";

  constructor(base) {
    this.base = base;
  }

  get state() { return this.#state; }
  get price() { return BASES[this.base].price; }
  get toppings() { return []; }

  startBaking() { this.#state = "baking"; }
  finishBaking() { this.#state = "baked"; }
  burn() { this.#state = "burnt"; }
  removeFromOven() {
    if (this.#state === "baking") this.#state = "raw";
  }
}

export class CakeDecorator {
  #cake;
  #topping;

  constructor(cake, topping) {
    this.#cake = cake;
    this.#topping = topping;
  }

  get state() { return this.#cake.state; }
  get base() { return this.#cake.base; }
  get price() { return this.#cake.price + TOPPINGS[this.#topping].price; }
  get toppings() { return [...this.#cake.toppings, this.#topping]; }
}

export class Order {
  constructor(base, toppings) {
    this.base = base;
    this.toppings = Object.freeze([...toppings]);
  }

  get price() {
    return this.toppings.reduce((total, id) => total + TOPPINGS[id].price, BASES[this.base].price);
  }

  differences(cake) {
    if (cake.state !== "baked" || cake.base !== this.base) return Infinity;
    const actual = cake.toppings;
    const missing = this.toppings.filter(id => !actual.includes(id)).length;
    const extra = actual.filter(id => !this.toppings.includes(id)).length;
    return Math.max(missing, extra);
  }
}

class Customer {
  #patience;

  constructor({ id, slot, order, line, kind, multiplier, decor }) {
    this.id = id;
    this.slot = slot;
    this.order = order;
    this.kind = kind;
    this.line = line;
    this.limit = REGULAR_PATIENCE * multiplier * (decor ? 1.15 : 1);
    this.#patience = this.limit;
  }

  get patience() { return this.#patience; }
  get fraction() { return this.#patience / this.limit; }

  tick(seconds) { this.#patience = Math.max(0, this.#patience - seconds); }
  giveTime(seconds) { this.#patience = Math.min(this.limit, this.#patience + seconds); }

  tip() {
    if (this.fraction > 0.75) return 10;
    if (this.fraction > 0.5) return 5;
    return 0;
  }

  evaluate(cake) {
    const differences = this.order.differences(cake);
    if (differences === 0) return { grade: "perfect", sale: this.order.price, tip: this.tip(), hearts: 0 };
    if (differences === 1) return { grade: "partial", sale: Math.round(this.order.price * 0.6), tip: 0, hearts: 0 };
    return { grade: "failed", sale: 0, tip: 0, hearts: -1 };
  }
}

export class RegularCustomer extends Customer {
  constructor(data) { super({ ...data, kind: "regular", multiplier: 1 }); }
}

export class VIPCustomer extends Customer {
  constructor(data) { super({ ...data, kind: "vip", multiplier: 1 / 1.3 }); }
  tip() { return super.tip() * 2; }
}

export class CriticCustomer extends Customer {
  #usedRetry = false;

  constructor(data) { super({ ...data, kind: "critic", multiplier: 1.5 }); }
  get usedRetry() { return this.#usedRetry; }

  evaluate(cake) {
    const differences = this.order.differences(cake);
    if (differences === 0) return { grade: "perfect", sale: this.order.price, tip: 30, hearts: 1 };
    if (Number.isFinite(differences) && !this.#usedRetry) {
      this.#usedRetry = true;
      this.giveTime(10);
      this.line = "Topping chưa đúng đơn. Tôi cho tiệm thêm một lần. Xem lại công thức nhé.";
      return { grade: "retry", sale: 0, tip: 0, hearts: 0 };
    }
    return { grade: "failed", sale: 0, tip: 0, hearts: -1 };
  }
}

const CUSTOMER_TYPES = { regular: RegularCustomer, vip: VIPCustomer, critic: CriticCustomer };

export class Oven {
  #cake = null;
  #elapsed = 0;

  constructor(level) {
    this.bakeTime = [5, 3.75, 2.75][level - 1];
    this.readyWindow = level === 3 ? 5 : 4;
  }

  get cake() { return this.#cake; }
  get elapsed() { return this.#elapsed; }
  get progress() { return Math.min(1, this.elapsed / (this.bakeTime + this.readyWindow)); }
  get readyMark() { return this.bakeTime / (this.bakeTime + this.readyWindow); }

  insert(cake) {
    if (this.#cake || cake.state !== "raw") return false;
    this.#cake = cake;
    this.#elapsed = 0;
    this.#cake.startBaking();
    return true;
  }

  tick(seconds) {
    if (!this.#cake || this.#cake.state === "burnt") return null;
    const previousState = this.#cake.state;
    this.#elapsed += seconds;
    if (this.#elapsed >= this.bakeTime + this.readyWindow) this.#cake.burn();
    else if (this.#elapsed >= this.bakeTime) this.#cake.finishBaking();
    return previousState !== this.#cake.state ? this.#cake.state : null;
  }

  takeOut() {
    const cake = this.#cake;
    if (cake) cake.removeFromOven();
    this.#cake = null;
    this.#elapsed = 0;
    return cake;
  }
}

export class DaySummary {
  constructor(stats, goal, hearts) {
    Object.assign(this, stats);
    this.goal = goal;
    this.hearts = hearts;
    this.net = stats.sales + stats.tips - stats.costs;
    this.passed = this.net >= goal && hearts > 0;
    this.stars = !this.passed ? 1 : this.net >= goal * 1.3 && hearts >= 4 ? 3 : 2;
    Object.freeze(this);
  }
}

export class EndingEvaluator {
  static evaluate({ summary, totalEarnedMoney, hearts, criticResults, day }) {
    if (!summary.passed) return "bad";
    if (day !== 5) return null;
    if (totalEarnedMoney >= 1150 && hearts >= 4 && criticResults[4] && criticResults[5]) return "true";
    return hearts === 1 ? "neutral" : "good";
  }
}

export const freshProgress = () => ({
  day: 1, money: 30, totalEarnedMoney: 0, hearts: 5, ovenCount: 1, ovenLevel: 1,
  decor: false, criticResults: {},
});

export class BakerySession {
  #progress;
  #phase = "intro";
  #guests = [null, null, null];
  #ovens;
  #stats = { sales: 0, tips: 0, costs: 0, served: 0, perfect: 0, failed: 0 };
  #emit;
  #nextGuest = 0;
  #normalIndex = 0;
  #elapsed = 0;
  #criticAppeared = false;
  #guestId = 0;
  #tutorial = null;
  #left;
  #pin = null;
  #dough = null;
  #plate = null;
  #summary = null;
  #ending = null;

  constructor(progress, onEvent = () => {}) {
    this.#progress = { ...progress, criticResults: { ...progress.criticResults } };
    this.#emit = onEvent;
    this.#left = this.rules.duration;
    this.#ovens = Array.from({ length: progress.ovenCount }, () => new Oven(progress.ovenLevel));
  }

  get day() { return this.#progress.day; }
  get rules() { return DAYS[this.day - 1]; }
  get money() { return this.#progress.money; }
  get hearts() { return this.#progress.hearts; }
  get phase() { return this.#phase; }
  get time() { return this.#left; }
  get guests() { return [...this.#guests]; }
  get ovens() { return [...this.#ovens]; }
  get dough() { return this.#dough; }
  get plate() { return this.#plate; }
  get tutorial() { return this.#tutorial; }
  get pinned() { return this.#guests.find(guest => guest?.id === this.#pin) ?? null; }
  get stats() { return { ...this.#stats }; }
  get net() { return this.#stats.sales + this.#stats.tips - this.#stats.costs; }
  get totalEarnedMoney() { return this.#progress.totalEarnedMoney; }
  get criticResults() { return { ...this.#progress.criticResults }; }
  get summary() { return this.#summary; }
  get ending() { return this.#ending; }
  get playable() { return ["tutorial", "serving", "last"].includes(this.phase); }
  get canDiscard() {
    return Boolean(this.#plate || this.#dough || this.#ovens.some(oven => oven.cake?.state === "burnt"));
  }

  open() {
    if (this.phase !== "intro") return;
    if (this.day === 1) {
      this.#phase = "tutorial";
      this.#tutorial = "guest";
      this.#spawn("regular", TUTORIAL_ORDER);
    } else {
      this.#phase = "serving";
      this.#arrivals();
    }
    this.#emit("open");
  }

  #spawn(kind, recipe) {
    const slot = this.#guests.indexOf(null);
    if (slot < 0) return false;
    const id = ++this.#guestId;
    const lines = GUEST_LINES[kind];
    const guest = new CUSTOMER_TYPES[kind]({
      id, slot, order: new Order(...recipe), line: lines[(id - 1) % lines.length], decor: this.#progress.decor,
    });
    this.#guests[slot] = guest;
    this.#emit("arrival", { guest });
    return true;
  }

  #arrivals() {
    if (this.phase !== "serving" || !this.#guests.includes(null)) return;
    const criticOrder = CRITIC_ORDERS[this.day];
    if (criticOrder && !this.#criticAppeared && this.#elapsed >= 16) {
      this.#criticAppeared = this.#spawn("critic", criticOrder);
      this.#nextGuest = Math.max(this.#nextGuest, this.#elapsed + this.rules.interval);
      return;
    }
    if (this.#elapsed < this.#nextGuest) return;
    const recipes = RECIPES[this.day - 1];
    const recipe = recipes[this.#normalIndex % recipes.length];
    if (this.#spawn(recipe[2] ? "vip" : "regular", recipe)) {
      this.#normalIndex += 1;
      this.#nextGuest = this.#elapsed + this.rules.interval;
    }
  }

  tick(seconds) {
    if (!this.playable || !Number.isFinite(seconds) || seconds <= 0) return;
    this.#ovens.forEach((oven, index) => {
      const change = oven.tick(seconds);
      if (change === "baked" || change === "burnt") this.#emit(change, { index });
    });
    if (this.phase === "tutorial") return;
    if (this.phase === "serving") {
      this.#left = Math.max(0, this.#left - seconds);
      this.#elapsed += seconds;
      if (this.#left === 0) {
        this.#phase = "last";
        this.#emit("closing");
      }
    }
    for (const guest of this.#guests) {
      if (!guest) continue;
      guest.tick(seconds);
      if (guest.patience === 0) {
        this.#stats.failed += 1;
        this.#changeHearts(-1);
        if (guest.kind === "critic") this.#progress.criticResults[this.day] = false;
        this.#remove(guest);
        this.#emit("timeout", { guest });
        if (this.hearts === 0) break;
      }
    }
    if (this.#maybeFinish()) return;
    this.#arrivals();
  }

  pin(id) {
    if (!this.playable) return false;
    const guest = this.#guests.find(item => item?.id === id);
    if (!guest) return false;
    this.#pin = guest.id;
    if (this.#tutorial === "guest") this.#tutorial = "base";
    this.#emit("pin", { guest });
    return true;
  }

  selectBase(base) {
    const item = Object.hasOwn(BASES, base) ? BASES[base] : null;
    if (!this.playable || !item || item.day > this.day) return false;
    if (this.#tutorial && (this.#tutorial !== "base" || base !== TUTORIAL_ORDER[0])) return false;
    if (this.#dough) return this.#blocked("Cốt đang chờ. Cho vào lò hoặc bỏ trước khi lấy cốt mới.");
    this.#dough = new BaseCake(base);
    const cost = this.money >= 5 ? 5 : 0;
    this.#progress.money -= cost;
    this.#stats.costs += cost;
    if (this.#tutorial) this.#tutorial = "oven";
    this.#emit("dough", { base, cost });
    return true;
  }

  useOven(index) {
    const oven = this.#ovens[index];
    if (!this.playable || !oven) return false;
    if (oven.cake) {
      if (this.#plate) return this.#blocked("Đĩa đang có bánh. Giao bánh hoặc vứt trước khi mở lò.");
      if (this.#tutorial && oven.cake.state === "baking") return this.#blocked("Đợi vạch vào vùng xanh rồi mở lò nhé.");
      this.#plate = oven.takeOut();
      if (this.#tutorial && this.#plate.state === "baked") this.#tutorial = "topping";
      this.#emit("unload", { index, state: this.#plate.state });
      return true;
    }
    if (this.#dough) {
      oven.insert(this.#dough);
      this.#dough = null;
    } else if (this.#plate?.state === "raw") {
      oven.insert(this.#plate);
      this.#plate = null;
    } else {
      return this.#blocked("Chọn một cốt bánh ở khay bên trái trước.");
    }
    if (this.#tutorial) this.#tutorial = "bake";
    this.#emit("baking", { index });
    return true;
  }

  decorate(topping) {
    const item = Object.hasOwn(TOPPINGS, topping) ? TOPPINGS[topping] : null;
    if (!this.playable || !item || item.day > this.day) return false;
    if (this.#tutorial && !["topping", "serve"].includes(this.#tutorial)) return false;
    if (!this.#plate || this.#plate.state !== "baked") return this.#blocked("Lấy bánh chín ra đĩa để thêm topping.");
    if (this.#plate.toppings.includes(topping)) return this.#blocked("Topping này đã có trên bánh.");
    if (this.#tutorial && topping !== "cream") return this.#blocked("Bác Hùng chỉ gọi kem tươi ở chiếc này.");
    this.#plate = new CakeDecorator(this.#plate, topping);
    if (this.#tutorial) this.#tutorial = "serve";
    this.#emit("topping", { topping });
    return true;
  }

  discard() {
    if (!this.playable) return false;
    if (this.#plate) this.#plate = null;
    else if (this.#dough) this.#dough = null;
    else {
      const oven = this.#ovens.find(item => item.cake?.state === "burnt");
      if (!oven) return false;
      oven.takeOut();
    }
    if (this.#tutorial) {
      this.#tutorial = this.#plate?.state === "baked" ? "topping" : this.#ovens.some(oven => oven.cake) ? "bake" : "base";
    }
    this.#emit("discard");
    return true;
  }

  serve(id) {
    if (!this.playable || !this.#plate) return false;
    const guest = this.#guests.find(item => item?.id === id);
    if (!guest) return false;
    if (this.#tutorial && this.#tutorial !== "serve") return false;
    const result = guest.evaluate(this.#plate);
    this.#plate = null;
    if (result.grade === "retry") {
      this.#pin = guest.id;
      this.#emit("retry", { guest });
      return true;
    }
    this.#remove(guest);
    this.#stats.sales += result.sale;
    this.#stats.tips += result.tip;
    const income = result.sale + result.tip;
    this.#progress.money += income;
    this.#progress.totalEarnedMoney += income;
    if (result.grade === "failed") this.#stats.failed += 1;
    else this.#stats.served += 1;
    if (result.grade === "perfect") this.#stats.perfect += 1;
    if (guest.kind === "critic") this.#progress.criticResults[this.day] = result.grade === "perfect";
    this.#changeHearts(result.hearts);
    this.#emit("served", { guest, result });
    if (this.#tutorial) {
      this.#tutorial = null;
      this.#phase = "serving";
      this.#nextGuest = 2.2;
      this.#emit("tutorial-complete");
    }
    this.#maybeFinish();
    return true;
  }

  #changeHearts(amount) { this.#progress.hearts = Math.max(0, Math.min(5, this.hearts + amount)); }

  #remove(guest) {
    this.#guests[guest.slot] = null;
    if (this.#pin === guest.id) this.#pin = null;
  }

  #maybeFinish() {
    if (this.hearts > 0 && (this.phase !== "last" || this.#guests.some(Boolean))) return false;
    this.#summary = new DaySummary(this.#stats, this.rules.goal, this.hearts);
    this.#ending = EndingEvaluator.evaluate(this);
    this.#phase = "summary";
    this.#emit("summary");
    return true;
  }

  #blocked(message) {
    this.#emit("blocked", { message });
    return false;
  }

  openShop() {
    if (this.phase !== "summary" || !this.#summary.passed || this.day >= 5) return false;
    this.#phase = "shop";
    return true;
  }

  upgradeStatus(id) {
    const state = this.#progress;
    if (id === "level2" && state.ovenLevel >= 2 || id === "level3" && state.ovenLevel === 3
      || id === "oven" && state.ovenCount === 2 || id === "decor" && state.decor) return "owned";
    if (id === "level3" && state.ovenLevel < 2) return "locked";
    const upgrade = UPGRADES.find(item => item.id === id);
    return upgrade && this.money >= upgrade.price ? "available" : "expensive";
  }

  buy(id) {
    if (this.phase !== "shop" || this.upgradeStatus(id) !== "available") return false;
    const upgrade = UPGRADES.find(item => item.id === id);
    this.#progress.money -= upgrade.price;
    if (id === "level2") this.#progress.ovenLevel = 2;
    if (id === "level3") this.#progress.ovenLevel = 3;
    if (id === "oven") this.#progress.ovenCount = 2;
    if (id === "decor") this.#progress.decor = true;
    this.#emit("purchase", { upgrade });
    return true;
  }

  nextDay() {
    if (this.phase !== "shop") return null;
    return {
      ...this.#progress,
      day: this.day + 1,
      hearts: Math.min(5, this.hearts + 1),
      criticResults: this.criticResults,
    };
  }
}
