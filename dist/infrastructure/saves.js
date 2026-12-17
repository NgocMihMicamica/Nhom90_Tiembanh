import { ENDINGS } from "../config/story.js";

const PREFIX = "goc-pho-bakery:v1:";

export class SaveSystem {
  #memory = new Map();

  #read(key) {
    try {
      const saved = localStorage.getItem(PREFIX + key);
      if (saved !== null) return JSON.parse(saved);
    } catch { /* The active tab still works when storage is unavailable. */ }
    return this.#memory.get(key) ?? null;
  }

  #write(key, value) {
    this.#memory.set(key, value);
    try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); }
    catch { /* Keep this tab's in-memory save. */ }
  }

  get progress() {
    const saved = this.#read("progress");
    if (!saved || !Number.isInteger(saved.day) || saved.day < 1 || saved.day > 5
      || !Number.isInteger(saved.money) || saved.money < 0
      || !Number.isInteger(saved.totalEarnedMoney) || saved.totalEarnedMoney < 0
      || ![1, 2, 3, 4, 5].includes(saved.hearts)
      || ![1, 2].includes(saved.ovenCount) || ![1, 2, 3].includes(saved.ovenLevel)) return null;
    return {
      ...saved,
      decor: saved.decor === true,
      criticResults: { 4: saved.criticResults?.[4] === true, 5: saved.criticResults?.[5] === true },
    };
  }

  saveMorning(progress) { this.#write("progress", progress); }
  finishRun() { this.#write("progress", null); }

  get album() {
    const album = this.#read("album");
    const unlocked = Array.isArray(album?.unlocked) ? album.unlocked.filter(id => Object.hasOwn(ENDINGS, id)) : [];
    const highScore = Number.isInteger(album?.highScore) ? Math.max(0, album.highScore) : 0;
    return { unlocked: [...new Set(unlocked)], highScore };
  }

  unlockEnding(id, score) {
    const album = this.album;
    if (!album.unlocked.includes(id)) album.unlocked.push(id);
    album.highScore = Math.max(album.highScore, score);
    this.#write("album", album);
  }

  get sound() { return this.#read("sound") !== false; }
  set sound(value) { this.#write("sound", value); }
}
