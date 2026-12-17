/** @typedef {{getItem(key:string): string|null, setItem(key:string, value:string): void}} StoragePort */

export class MemoryStorage {
  #values = new Map();
  getItem(key) { return this.#values.get(key) ?? null; }
  setItem(key, value) { this.#values.set(key, String(value)); }
}

export function browserStorage() {
  try { return globalThis.localStorage ?? new MemoryStorage(); }
  catch { return new MemoryStorage(); }
}
