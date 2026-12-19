import { RULES } from "../dist/config/rules.js";
import test from "node:test";
import assert from "node:assert/strict";
import { BaseCake, CakeDecorator, Order, Oven } from "../dist/domain/kitchen.js";
import { DayLedger, Wallet } from "../dist/domain/campaign.js";
import { CriticCustomer, FestivalCustomer, RegularCustomer, VIPCustomer } from "../dist/domain/customers.js";
import { CustomerQueue } from "../dist/domain/stations.js";
import { advance, bake, openDay } from "./support.mjs";

test("M01 • Đơn hướng dẫn lãi 40, ví 70, đồng hồ bắt đầu sau khi giao", () => {
  const game = openDay("opening");
  const guest = game.guests[0];
  game.pin(guest.id);
  bake(game, "sponge", ["cream"]);
  assert.equal(game.time, 60);
  game.serve(guest.id);
  assert.deepEqual([game.phase, game.money, game.net, game.totalEarnedMoney], ["serving", 70, 40, 45]);
});

test("M02 • Ví thiếu vốn được miễn, đủ 5 xu thu đúng một lần", () => {
  const ledger = new DayLedger(), poor = new Wallet(2, 0), exact = new Wallet(5, 0);
  assert.equal(ledger.chargeDough(poor), 0);
  assert.equal(ledger.chargeDough(exact), 5);
  assert.deepEqual([poor.balance, exact.balance, ledger.net], [2, 0, -5]);
});

test("M03 • Lò cấp 1 chín ở 5 giây, cháy ở 9 và cho vứt", () => {
  const g = openDay("market");
  g.selectBase("sponge"); g.useOven(0); g.tick(4.99);
  assert.equal(g.ovens[0].cake.state, "baking");
  g.tick(.01); assert.equal(g.ovens[0].cake.state, "baked");
  g.tick(4); assert.equal(g.ovens[0].cake.state, "burnt");
  assert.ok(g.discard());
  assert.deepEqual([g.ovens[0].cake, g.hearts], [null, 4]);
});

test("M04 • Đĩa bận giữ bánh trong lò, bánh sống lấy sớm nướng lại được", () => {
  const g = openDay("critic");
  g.selectBase("sponge"); g.useOven(0); g.useOven(0);
  assert.equal(g.plate.state, "raw");
  g.useOven(1); assert.equal(g.plate, null);
  g.selectBase("matcha"); g.useOven(0); g.tick(3.75); g.useOven(0);
  assert.equal(g.useOven(1), false);
  assert.equal(g.ovens[1].cake.base, "sponge");
});

test("M05 • Decorator giữ cốt và độ chín, cộng giá, chặn phủ trùng", () => {
  const g = openDay("critic");
  bake(g, "sponge", ["cream", "strawberry"]);
  assert.ok(g.plate instanceof CakeDecorator);
  assert.deepEqual([g.plate.base, g.plate.state, g.plate.price], ["sponge", "baked", 50]);
  assert.equal(g.decorate("cream"), false);
  assert.deepEqual(g.plate.toppings, ["cream", "strawberry"]);
  assert.ok(g.decorate("sauce"));
  assert.ok(g.decorate("sprinkles"));
  assert.deepEqual(g.plate.toppings, ["cream", "strawberry", "sauce", "sprinkles"]);
});

test("M06 • Đơn so thành phần độc lập thứ tự và khách nhận 60% khi sai một món", () => {
  const order = new Order("sponge", ["cream","strawberry"]);
  const g = openDay("critic"); bake(g, "sponge", ["strawberry","cream"]);
  assert.equal(order.differences(g.plate), 0);
  g.discard(); bake(g, "sponge", ["cream"]);
  const guest = new RegularCustomer({ id: 1, slot: 0, order });
  assert.deepEqual(guest.evaluate(g.plate), {grade:"partial", sale:30, tip:0, hearts:0});
  assert.equal(order.differences(new BaseCake("sponge")), Infinity);
});

test("M07 • VIP và khách lễ hội thay thế khách thường khi chấm đơn", () => {
  const g = openDay("festival");
  const visitor = g.guests[0];
  assert.ok(visitor instanceof FestivalCustomer);
  bake(g, visitor.order.base, visitor.order.toppings);
  const data = {id:2, slot:1, order:visitor.order};
  const tips = [new RegularCustomer(data), new VIPCustomer(data), visitor].map(v => v.evaluate(g.plate).tip);
  assert.deepEqual(tips, [10,20,15]);
});

test("M08 • Cô Mai cho đúng một lượt sửa, thưởng khi sửa đúng và trừ Tim nếu sai tiếp", () => {
  for (const correct of [true,false]) {
    const g = openDay("critic"); advance(g,16);
    const mai = g.guests.find(v => v?.kind === "critic");
    bake(g, "sponge", ["cream","strawberry"]); g.serve(mai.id);
    assert.ok(mai.usedRetry); assert.equal(g.pinned, mai); assert.equal(g.plate, null);
    bake(g, "sponge", correct ? mai.order.toppings : ["cream"]); g.serve(mai.id);
    assert.deepEqual([g.stats.sales,g.stats.tips,g.hearts,g.criticResults[4]], correct ? [70,30,5,true] : [0,0,3,false]);
  }
});

test("M09 • Ba vị trí độc lập, giải phóng đúng khách và không nhận trùng", () => {
  const queue = new CustomerQueue();
  const guests = [0,1,2].map(slot => ({slot,id:slot+1}));
  for (const guest of guests) assert.ok(queue.admit(guest));
  assert.equal(queue.vacancy,-1); assert.equal(queue.admit(guests[0]),false);
  queue.release({slot:0,id:1}); assert.equal(queue.find(1),guests[0]);
  queue.release(guests[1]); assert.equal(queue.vacancy,1);
});

test("M10 • Chặn cốt, công thức, cấp lò và bước thời gian không hợp lệ", () => {
  assert.throws(() => new BaseCake("unknown"), RangeError);
  assert.throws(() => new Order("sponge",["cream","cream"]), RangeError);
  assert.throws(() => new Oven(0), RangeError);
  const oven = new Oven(1); oven.insert(new BaseCake("sponge")); oven.tick(-2);
  assert.equal(oven.elapsed,0);
});

test("MQ02 • Kiểm tra tip tại ngưỡng kiên nhẫn", () => {
  for (const [fraction, expected] of [[0.5, 0], [0.5001, 5], [0.75, 5], [0.7501, 10]]) {
    const guest = new RegularCustomer({ id: 1, slot: 0, order: new Order("sponge", []) });
    guest.tick(guest.limit * (1 - fraction));
    assert.equal(guest.tip(), expected, String(fraction));
  }
});

test("MQ03 • Kiểm tra mốc chín và cháy ở lò cấp 2 và 3", () => {
  for (const level of [2, 3]) {
    const oven = new Oven(level);
    oven.insert(new BaseCake("sponge"));
    oven.tick(RULES.ovenTimes[level - 1] - 0.125);
    assert.equal(oven.cake.state, "baking", "Lò cấp " + level);
    oven.tick(0.125);
    assert.equal(oven.cake.state, "baked", "Lò cấp " + level);
    oven.tick(RULES.readyWindows[level - 1]);
    assert.equal(oven.cake.state, "burnt", "Lò cấp " + level);
  }
});

test("MQ04 • Kiểm tra lấy cốt hai lần chỉ trừ vốn một lần", () => {
  const game = openDay("critic");
  const money = game.money;
  const costs = game.stats.costs;
  assert.ok(game.selectBase("sponge"));
  const first = game.dough;
  assert.equal(game.selectBase("matcha"), false);
  assert.equal(game.dough, first);
  assert.equal(game.dough.base, "sponge");
  assert.equal(game.money, money - 5);
  assert.equal(game.stats.costs, costs + 5);
});

test("MQ05 • Kiểm tra giao bánh thay sai một topping", () => {
  const game = openDay("critic");
  const order = new Order("sponge", ["cream", "strawberry"]);
  bake(game, "sponge", ["cream", "sprinkles"]);
  const guest = new RegularCustomer({ id: 1, slot: 0, order });
  assert.equal(order.differences(game.plate), 1);
  assert.deepEqual(guest.evaluate(game.plate), {
    grade: "partial", sale: Math.round(order.price * 0.6), tip: 0, hearts: 0
  });
});

test("MQ06 • Kiểm tra Cô Mai nhận sai cốt lần đầu", () => {
  const game = openDay("critic");
  advance(game, 16);
  const mai = game.guests.find(g => g?.kind === "critic");
  const events = [];
  game.subscribe(name => events.push(name));
  bake(game, "matcha", mai.order.toppings);
  const hearts = game.hearts;
  assert.ok(game.serve(mai.id));
  assert.equal(game.guests.includes(mai), false);
  assert.equal(game.hearts, hearts - 1);
  assert.equal(game.stats.sales, 0);
  assert.equal(events.includes("retry"), false);
});

test("MQ07 • Kiểm tra giới hạn thời gian làm lại", () => {
  for (const wait of [2, 15]) {
    const mai = new CriticCustomer({ id: 1, slot: 0, order: new Order("sponge", ["cream"]) });
    const cake = new BaseCake("sponge");
    cake.startBaking();
    cake.finishBaking();
    mai.tick(wait);
    const before = mai.patience;
    assert.equal(mai.evaluate(cake).grade, "retry");
    assert.equal(mai.patience, Math.min(mai.limit, before + 10));
  }
});

test("MQ08 • Kiểm tra giao đúng khách sau khi đổi ghim", () => {
  const game = openDay("critic");
  advance(game, 16);
  const [a, b] = game.guests.filter(Boolean);
  assert.ok(game.pin(a.id));
  assert.ok(game.pin(b.id));
  bake(game, b.order.base, b.order.toppings);
  assert.ok(game.serve(b.id));
  assert.equal(game.guests[a.slot], a);
  assert.equal(game.pin(b.id), false);
});

test("MQ09 • Kiểm tra bánh trong lò khi khách rời quầy", () => {
  const game = openDay("market");
  const guest = game.guests.find(Boolean);
  advance(game, guest.patience - 1);
  game.selectBase("sponge");
  game.useOven(0);
  const cake = game.ovens[0].cake;
  const money = game.money;
  game.tick(1);
  assert.equal(game.guests.includes(guest), false);
  assert.equal(game.ovens[0].cake, cake);
  assert.equal(game.money, money);
  assert.equal(game.stats.sales, 0);
  game.tick(4);
  game.useOven(0);
  assert.equal(game.plate, cake);
  assert.equal(game.serve(guest.id), false);
});
