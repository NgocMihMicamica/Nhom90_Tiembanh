import { RULES } from "../config/rules.js";

export class Customer {
  #patience;

  constructor({ id, slot, order, line, kind, multiplier, decor }) {
    this.id = id;
    this.slot = slot;
    this.order = order;
    this.kind = kind;
    this.line = line;
    this.limit = RULES.regularPatience * multiplier * (decor ? RULES.decorFactor : 1);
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
    if (differences === 0) return { grade: "perfect", sale: this.order.price, tip: RULES.criticBonus, hearts: 1 };
    if (Number.isFinite(differences) && !this.#usedRetry) {
      this.#usedRetry = true;
      this.giveTime(RULES.retrySeconds);
      this.line = "Topping chưa đúng đơn. Tôi cho tiệm thêm một lần. Xem lại công thức nhé.";
      return { grade: "retry", sale: 0, tip: 0, hearts: 0 };
    }
    return { grade: "failed", sale: 0, tip: 0, hearts: -1 };
  }
}


// A regular visitor bringing an order from neighbours at the street festival.
export class FestivalCustomer extends RegularCustomer {
  constructor(data) {
    super(data);
    this.kind = "festival";
  }
  tip() { return super.tip() + RULES.festivalTipBonus; }
}
