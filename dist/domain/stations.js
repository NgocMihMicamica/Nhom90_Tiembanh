import { RULES } from "../config/rules.js";

export class CustomerQueue {
  #slots = Array(RULES.counterSize).fill(null);
  get slots() { return [...this.#slots]; }
  get vacancy() { return this.#slots.indexOf(null); }
  get empty() { return this.#slots.every(guest => guest === null); }
  find(id) { return this.#slots.find(guest => guest?.id === id) ?? null; }

  admit(guest) {
    if (!guest || !Number.isInteger(guest.slot) || guest.slot < 0 ||
        guest.slot >= this.#slots.length || this.#slots[guest.slot] || this.find(guest.id)) return false;
    this.#slots[guest.slot] = guest;
    return true;
  }

  release(guest) {
    if (this.#slots[guest.slot] === guest) this.#slots[guest.slot] = null;
  }
}

export class DoughTray {
  #cake = null;
  get cake() { return this.#cake; }

  hold(cake) {
    if (this.#cake || cake?.state !== "raw") return false;
    this.#cake = cake;
    return true;
  }

  take() {
    const cake = this.#cake;
    this.#cake = null;
    return cake;
  }
}

export class ServingPlate {
  #cake = null;
  get cake() { return this.#cake; }

  place(cake) {
    if (!cake || this.#cake) return false;
    this.#cake = cake;
    return true;
  }

  cover(cake) {
    if (this.#cake?.state !== "baked" || cake?.state !== "baked") return false;
    this.#cake = cake;
    return true;
  }

  clear() {
    const cake = this.#cake;
    this.#cake = null;
    return cake;
  }
}

export class ServiceClock {
  #left;
  #elapsed = 0;
  constructor(duration) {
    if (!Number.isFinite(duration) || duration <= 0) throw new RangeError("Thời gian phục vụ không hợp lệ");
    this.#left = duration;
  }
  get left() { return this.#left; }
  get elapsed() { return this.#elapsed; }
  advance(seconds) {
    if (!Number.isFinite(seconds) || seconds <= 0) return;
    const step = Math.min(seconds, this.#left);
    this.#left -= step;
    this.#elapsed += step;
  }
}
