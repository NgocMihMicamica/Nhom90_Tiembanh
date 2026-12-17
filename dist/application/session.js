import { SessionEvents } from "../domain/events.js";
import { CampaignProgress, DayLedger } from "../domain/campaign.js";
import { CustomerQueue, DoughTray, ServingPlate, ServiceClock } from "../domain/stations.js";
import { RULES } from "../config/rules.js";
import { BASES, CRITIC_ORDERS, DAYS, GUEST_LINES, RECIPES, TOPPINGS, TUTORIAL_ORDER } from "../config/story.js";
import { BaseCake, CakeDecorator, Order, Oven } from "../domain/kitchen.js";
import { RegularCustomer, VIPCustomer, CriticCustomer, FestivalCustomer } from "../domain/customers.js";
import { DaySummary, EndingEvaluator } from "../domain/results.js";

const CUSTOMER_TYPES = { regular: RegularCustomer, vip: VIPCustomer, critic: CriticCustomer, festival: FestivalCustomer };

export const freshProgress = () => CampaignProgress.initial();

export class BakerySession {
  #progress;
  #phase = "intro";
  #queue = new CustomerQueue();
  #ovens;
  #ledger = new DayLedger();
  #events = new SessionEvents();
  #nextGuest = 0;
  #normalIndex = 0;
  #criticAppeared = false;
  #guestId = 0;
  #tutorial = null;
  #clock;
  #pin = null;
  #tray = new DoughTray();
  #plate = new ServingPlate();
  #summary = null;
  #ending = null;

  constructor(progress, onEvent) {
    this.#progress = new CampaignProgress(progress);
    if (onEvent) this.subscribe(onEvent);
    this.#clock = new ServiceClock(this.rules.duration);
    this.#ovens = Array.from({ length: progress.ovenCount }, () => new Oven(progress.ovenLevel));
  }

  subscribe(listener) { return this.#events.subscribe(listener); }
  #emit(event, data) { this.#events.publish(event, data); }

  get day() { return this.#progress.day; }
  get rules() { return DAYS[this.day - 1]; }
  get money() { return this.#progress.wallet.balance; }
  get hearts() { return this.#progress.reputation.hearts; }
  get phase() { return this.#phase; }
  get time() { return this.#clock.left; }
  get guests() { return this.#queue.slots; }
  get ovens() { return [...this.#ovens]; }
  get dough() { return this.#tray.cake; }
  get plate() { return this.#plate.cake; }
  get tutorial() { return this.#tutorial; }
  get pinned() { return this.#queue.find(this.#pin); }
  get stats() { return this.#ledger.snapshot; }
  get net() { return this.#ledger.net; }
  get totalEarnedMoney() { return this.#progress.wallet.revenue; }
  get criticResults() { return this.#progress.critics; }
  get summary() { return this.#summary; }
  get ending() { return this.#ending; }
  get playable() { return ["tutorial", "serving", "last"].includes(this.phase); }
  get canDiscard() {
    return Boolean(this.#plate.cake || this.#tray.cake || this.#ovens.some(oven => oven.cake?.state === "burnt"));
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
    const slot = this.#queue.vacancy;
    if (slot < 0) return false;
    const id = ++this.#guestId;
    const lines = GUEST_LINES[kind];
    const guest = new CUSTOMER_TYPES[kind]({
      id, slot, order: new Order(...recipe), line: lines[(id - 1) % lines.length], decor: this.#progress.equipment.decor,
    });
    this.#queue.admit(guest);
    this.#emit("arrival", { guest });
    return true;
  }

  #arrivals() {
    if (this.phase !== "serving" || this.#queue.vacancy < 0) return;
    const criticOrder = CRITIC_ORDERS[this.day];
    if (criticOrder && !this.#criticAppeared && this.#clock.elapsed >= RULES.criticAt) {
      this.#criticAppeared = this.#spawn("critic", criticOrder);
      this.#nextGuest = Math.max(this.#nextGuest, this.#clock.elapsed + this.rules.interval);
      return;
    }
    if (this.#clock.elapsed < this.#nextGuest) return;
    const recipes = RECIPES[this.day - 1];
    const recipe = recipes[this.#normalIndex % recipes.length];
    if (this.#spawn(recipe[2] === true ? "vip" : recipe[2] || "regular", recipe)) {
      this.#normalIndex += 1;
      this.#nextGuest = this.#clock.elapsed + this.rules.interval;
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
      this.#clock.advance(seconds);
      if (this.#clock.left === 0) {
        this.#phase = "last";
        this.#emit("closing");
      }
    }
    for (const guest of this.#queue.slots) {
      if (!guest) continue;
      guest.tick(seconds);
      if (guest.patience === 0) {
        this.#ledger.timeout();
        this.#changeHearts(-1);
        if (guest.kind === "critic") this.#progress.recordCritic(false);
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
    const guest = this.#queue.find(id);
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
    if (this.#tray.cake) return this.#blocked("Cốt đang chờ. Cho vào lò hoặc bỏ trước khi lấy cốt mới.");
    this.#tray.hold(new BaseCake(base));
    const cost = this.#ledger.chargeDough(this.#progress.wallet);
    if (this.#tutorial) this.#tutorial = "oven";
    this.#emit("dough", { base, cost });
    return true;
  }

  useOven(index) {
    const oven = this.#ovens[index];
    if (!this.playable || !oven) return false;
    if (oven.cake) {
      if (this.#plate.cake) return this.#blocked("Đĩa đang có bánh. Giao bánh hoặc vứt trước khi mở lò.");
      if (this.#tutorial && oven.cake.state === "baking") return this.#blocked("Đợi vạch vào vùng xanh rồi mở lò nhé.");
      this.#plate.place(oven.takeOut());
      if (this.#tutorial && this.#plate.cake.state === "baked") this.#tutorial = "topping";
      this.#emit("unload", { index, state: this.#plate.cake.state });
      return true;
    }
    if (this.#tray.cake) {
      oven.insert(this.#tray.take());
    } else if (this.#plate.cake?.state === "raw") {
      oven.insert(this.#plate.clear());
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
    if (!this.#plate.cake || this.#plate.cake.state !== "baked") return this.#blocked("Lấy bánh chín ra đĩa để thêm topping.");
    if (this.#plate.cake.toppings.includes(topping)) return this.#blocked("Topping này đã có trên bánh.");
    if (this.#tutorial && topping !== "cream") return this.#blocked("Bác Hùng chỉ gọi kem tươi ở chiếc này.");
    this.#plate.cover(new CakeDecorator(this.#plate.cake, topping));
    if (this.#tutorial) this.#tutorial = "serve";
    this.#emit("topping", { topping });
    return true;
  }

  discard() {
    if (!this.playable) return false;
    if (this.#plate.cake) this.#plate.clear();
    else if (this.#tray.cake) this.#tray.take();
    else {
      const oven = this.#ovens.find(item => item.cake?.state === "burnt");
      if (!oven) return false;
      oven.takeOut();
    }
    if (this.#tutorial) {
      this.#tutorial = this.#plate.cake?.state === "baked" ? "topping" : this.#ovens.some(oven => oven.cake) ? "bake" : "base";
    }
    this.#emit("discard");
    return true;
  }

  serve(id) {
    if (!this.playable || !this.#plate.cake) return false;
    const guest = this.#queue.find(id);
    if (!guest) return false;
    if (this.#tutorial && this.#tutorial !== "serve") return false;
    const result = guest.evaluate(this.#plate.cake);
    this.#plate.clear();
    if (result.grade === "retry") {
      this.#pin = guest.id;
      this.#emit("retry", { guest });
      return true;
    }
    this.#remove(guest);
    this.#ledger.record(result);
    this.#progress.wallet.earn(result.sale + result.tip);
    if (guest.kind === "critic") this.#progress.recordCritic(result.grade === "perfect");
    this.#changeHearts(result.hearts);
    this.#emit("served", { guest, result });
    if (this.#tutorial) {
      this.#tutorial = null;
      this.#phase = "serving";
      this.#nextGuest = RULES.firstArrival;
      this.#emit("tutorial-complete");
    }
    this.#maybeFinish();
    return true;
  }

  #changeHearts(amount) { this.#progress.reputation.change(amount); }

  #remove(guest) {
    this.#queue.release(guest);
    if (this.#pin === guest.id) this.#pin = null;
  }

  #maybeFinish() {
    if (this.hearts > 0 && (this.phase !== "last" || !this.#queue.empty)) return false;
    this.#summary = new DaySummary(this.#ledger.snapshot, this.rules.goal, this.hearts);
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
    if (this.phase !== "summary" || !this.#summary.passed || this.day >= DAYS.length) return false;
    this.#phase = "shop";
    return true;
  }

  upgradeStatus(id) { return this.#progress.upgradeStatus(id); }

  buy(id) {
    if (this.phase !== "shop") return false;
    const upgrade = this.#progress.buy(id);
    if (!upgrade) return false;
    this.#emit("purchase", { upgrade });
    return true;
  }

  nextDay() {
    return this.phase === "shop" ? this.#progress.nextMorning() : null;
  }
}
