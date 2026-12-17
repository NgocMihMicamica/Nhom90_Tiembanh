export class SessionEvents {
  #listeners = new Set();

  subscribe(listener) {
    if (typeof listener !== "function") throw new TypeError("Cần một hàm nhận sự kiện");
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  publish(name, data = {}) {
    for (const listener of [...this.#listeners]) listener(name, data);
  }
}
