export class ShiftJournal {
  #entries = [];
  get entries() { return this.#entries.map(entry => ({ ...entry })); }

  record(event, data = {}) {
    if (event === "retry" || event === "timeout") {
      this.#entries.push({ guest: data.guest.kind, grade: event, income: 0 });
    } else if (event === "served") {
            this.#entries.push({
        guest: data.guest.kind,
        grade: data.result.grade,
        income: data.result.sale + data.result.tip,
        hearts: data.result.hearts
      });
    }
  }
}
