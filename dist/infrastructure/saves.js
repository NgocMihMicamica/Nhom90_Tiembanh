import { CampaignProgress, EndingAlbum } from "../domain/campaign.js";
import { browserStorage, MemoryStorage } from "./storage.js";

const PREFIX = "goc-pho-bakery:v1:";

export class SaveSystem {
  #storage;
  #memory = new MemoryStorage();
  #pending = new Set();

  /** @param {import("./storage.js").StoragePort} storage */
  constructor(storage = browserStorage()) { this.#storage = storage; }

  #read(key) {
    const full = PREFIX + key;
    try {
      const raw = this.#pending.has(key) ? this.#memory.getItem(full) : this.#storage.getItem(full);
      if (raw === null) return null;
      const value = JSON.parse(raw);
      this.#memory.setItem(full, raw);
      return value;
    } catch {
      const cached = this.#memory.getItem(full);
      return cached === null ? null : JSON.parse(cached);
    }
  }

  #write(key, value) {
    const raw = JSON.stringify(value);
    const full = PREFIX + key;
    this.#memory.setItem(full, raw);
    try {
      this.#storage.setItem(full, raw);
      this.#pending.delete(key);
    } catch {
      this.#pending.add(key);
    }
  }

  get progress() {
    const data = this.#read("progress");
    if (!CampaignProgress.valid(data)) return null;
    return { ...data, decor: data.decor === true,
      criticResults: { 4: data.criticResults?.[4] === true, 5: data.criticResults?.[5] === true } };
  }

  saveMorning(progress) {
    if (!CampaignProgress.valid(progress)) return false;
    this.#write("progress", progress);
    return true;
  }
  finishRun() { this.#write("progress", null); }
  get album() { return new EndingAlbum(this.#read("album")).snapshot; }

  unlockEnding(id, score) {
    const album = new EndingAlbum(this.#read("album"));
    if (!album.unlock(id, score)) return false;
    this.#write("album", album.snapshot);
    return true;
  }

  get sound() { return this.#read("sound") !== false; }
  set sound(value) { this.#write("sound", value === true); }
}
