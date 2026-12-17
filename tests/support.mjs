import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { BakerySession } from "../dist/application/session.js";

export const mornings = JSON.parse(readFileSync(new URL("../dist/config/mornings.json", import.meta.url)));
export function openDay(key, edits = {}) {
  const session = new BakerySession({ ...mornings[key], ...edits });
  session.open();
  return session;
}
export function bake(session, base, toppings = [], oven = 0) {
  assert.ok(session.selectBase(base));
  assert.ok(session.useOven(oven));
  session.tick(session.ovens[oven].bakeTime);
  assert.ok(session.useOven(oven));
  for (const topping of toppings) assert.ok(session.decorate(topping));
}
export function advance(session, seconds) {
  for (let t = 0; t < seconds; t += .25) session.tick(Math.min(.25, seconds - t));
}
export function completeDay(session) {
  while (session.playable) {
    const guest = session.guests.find(Boolean);
    if (!guest) { session.tick(.25); continue; }
    session.pin(guest.id);
    bake(session, guest.order.base, guest.order.toppings);
    assert.ok(session.serve(guest.id));
  }
  return session.summary;
}
