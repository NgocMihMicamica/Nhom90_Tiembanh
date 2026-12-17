import { BASES, TOPPINGS } from "../config/story.js";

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
