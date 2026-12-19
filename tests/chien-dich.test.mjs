import test from "node:test";
import assert from "node:assert/strict";
import { BakerySession } from "../dist/application/session.js";
import { ShiftJournal } from "../dist/application/journal.js";
import { CampaignProgress } from "../dist/domain/campaign.js";
import { DaySummary, EndingEvaluator } from "../dist/domain/results.js";
import { SaveSystem } from "../dist/infrastructure/saves.js";
import { MemoryStorage } from "../dist/infrastructure/storage.js";
import { advance, bake, completeDay, mornings, openDay } from "./support.mjs";
import { UPGRADES } from "../dist/config/story.js";

test("G01 • Mở ngày và khôi phục đúng số lò, cấp lò, ví và Tim", () => {
  const storage = new MemoryStorage(), first = new SaveSystem(storage);
  assert.ok(first.saveMorning(mornings.critic));
  const loaded = new SaveSystem(storage).progress;
  const run = new BakerySession(loaded);
  assert.deepEqual([run.phase,run.ovens.length,run.ovens[0].bakeTime,run.money,run.hearts], ["intro",2,3.75,240,4]);
});

test("G02 • Từ chối JSON hỏng, giá trị ngoài khoảng, bản cũ thiếu trường tùy chọn", () => {
  const storage = new MemoryStorage(), store = new SaveSystem(storage);
  storage.setItem("goc-pho-bakery:v1:progress","{bad json");
  assert.equal(store.progress,null);
  for (const change of [{day:6},{hearts:0},{money:-1},{ovenCount:3},{ovenLevel:1.2}]) {
    assert.equal(store.saveMorning({...mornings.opening,...change}),false);
  }
  const {decor,criticResults,...legacy} = mornings.market;
  assert.ok(store.saveMorning(legacy));
  assert.deepEqual([store.progress.decor,store.progress.criticResults], [false,{4:false,5:false}]);
});

test("G03 • Khi đĩa lưu đầy, phiên giữ bản mới cho cả đọc và xóa tiến trình", () => {
  const storage = new MemoryStorage(), store = new SaveSystem(storage);
  store.saveMorning(mornings.opening);
  storage.setItem = () => { throw Error("quota"); };
  store.saveMorning(mornings.market); assert.equal(store.progress.day,2);
  store.finishRun(); assert.equal(store.progress,null);
});

test("G04 • Chỉ cửa hàng sau ngày đạt mới cho mua, cấp 3 cần cấp 2", () => {
  const run = openDay("market");
  assert.equal(run.buy("level2"),false);
  assert.ok(completeDay(run).passed);
  assert.ok(run.openShop()); assert.equal(run.buy("level3"),false);
  const before = run.money;
  assert.ok(run.buy("level2")); assert.equal(run.money,before-80);
  assert.equal(run.buy("level2"),false);
  const next = run.nextDay();
  assert.equal(next.ovenLevel,2); assert.equal(next.hearts,5);
  assert.equal(run.ovens[0].bakeTime,5);
});

test("G05 • Hết giờ ngừng nhận khách, quầy trống mới tổng kết", () => {
  const run = openDay("market");
  let lastObserved = false;
  run.subscribe(name => { if (name === "closing") lastObserved = true; });
  while (run.time > 0) {
    const guest = run.guests.find(Boolean);
    if (guest && run.time <= 24) break;
    if (guest) { bake(run,guest.order.base,guest.order.toppings); run.serve(guest.id); }
    else run.tick(.25);
  }
  const pending = run.guests.filter(Boolean);
  assert.ok(pending.length);
  run.tick(run.time);
  assert.ok(lastObserved); assert.equal(run.phase,"last");
  const before = run.guests.filter(Boolean).map(guest => guest.id);
  advance(run,1); assert.deepEqual(run.guests.filter(Boolean).map(guest => guest.id),before);
  advance(run,60); assert.equal(run.phase,"summary");
});

test("G06 • Sổ ca đăng ký cùng màn hình, ghi tiền, có thể ngừng nhận", () => {
  const run = new BakerySession(mornings.opening), journal = new ShiftJournal(), events = [];
  const cancel = run.subscribe((name,data) => journal.record(name,data));
  run.subscribe(name => events.push(name)); run.open();
  const guest = run.guests[0]; run.pin(guest.id);
  bake(run,"sponge",["cream"]); run.serve(guest.id);
  assert.deepEqual(journal.entries, [{ guest: "regular", grade: "perfect", income: 45, hearts: 0 }]);
  cancel(); advance(run,60);
  assert.equal(journal.entries.length,1); assert.ok(events.includes("closing"));
});

test("G07 • Đúng biên 1.150 xu và hai lượt phê bình mở Huyền thoại", () => {
  const state = {day:5,hearts:4,totalEarnedMoney:1150,criticResults:{4:true,5:true},summary:{passed:true}};
  assert.equal(EndingEvaluator.evaluate(state),"true");
  assert.equal(EndingEvaluator.evaluate({...state,totalEarnedMoney:1149}),"good");
  assert.equal(EndingEvaluator.evaluate({...state,criticResults:{4:true}}),"good");
  assert.equal(EndingEvaluator.evaluate({...state,hearts:1}),"neutral");
});

test("G08 • Hụt lãi hoặc hết Tim đóng cửa; ngày giữa đạt tiếp tục chiến dịch", () => {
  const summary = (sales,hearts) => new DaySummary({sales,tips:10,costs:5},80,hearts);
  assert.equal(summary(74,5).net,79);
  // For an 80-coin goal, three stars require at least 104 net and four hearts.
  for (const [sales, hearts, stars] of [[98, 4, 2], [99, 3, 2], [99, 4, 3]]) {
    assert.equal(summary(sales, hearts).stars, stars);
  }
  for (const result of [summary(74,5),summary(75,0)]) assert.equal(EndingEvaluator.evaluate({summary:result}),"bad");
  assert.equal(EndingEvaluator.evaluate({summary:summary(75,1),day:1}),null);
});

test("G09 • Album hợp nhất kết cục, giữ kỷ lục và tồn tại qua lần chơi mới", () => {
  const storage = new MemoryStorage(), first = new SaveSystem(storage);
  first.saveMorning(mornings.festival);
  for (const key of ["bad","neutral","good","true","good"]) assert.ok(first.unlockEnding(key,1090));
  first.unlockEnding("true",1180); assert.equal(first.unlockEnding("unknown",9000),false);
  first.finishRun();
  const second = new SaveSystem(storage);
  assert.deepEqual(second.album,{unlocked:["bad","neutral","good","true"],highScore:1180});
  assert.equal(second.progress,null);
});

test("G10 • Chơi liên tục năm ngày, lưu từng sáng và đạt một kết cục", () => {
  let morning = CampaignProgress.initial();
  const store = new SaveSystem(new MemoryStorage());
  for (let day=1; day<=5; day++) {
    store.saveMorning(morning);
    const run = new BakerySession(store.progress); run.open();
    assert.ok(completeDay(run).passed);
    if (day === 5) {
      assert.equal(run.ending,"true"); store.unlockEnding(run.ending,run.totalEarnedMoney);
      store.finishRun(); assert.equal(store.progress,null);
    } else {
      assert.equal(run.ending,null); assert.ok(run.openShop());
      if (day===1) run.buy("level2");
      morning=run.nextDay(); assert.equal(morning.day,day+1);
    }
  }
  assert.deepEqual(store.album.unlocked,["true"]);
});

test("GC02 • Khi đọc lỗi, dùng mốc đã nhớ hoặc trả null", () => {
  const storage = new MemoryStorage();
  new SaveSystem(storage).saveMorning(mornings.market);
  const reader = new SaveSystem(storage);
  const lastGood = reader.progress;
  assert.equal(lastGood.day, 2);
  storage.getItem = () => { throw new Error("Lỗi đọc giả lập"); };
  assert.deepEqual(reader.progress, lastGood);
  assert.equal(new SaveSystem(storage).progress, null);
});

test("GC03 • Lưu được mốc mới sau khi bộ nhớ hết đầy", () => {
  const storage = new MemoryStorage();
  const store = new SaveSystem(storage);
  const write = storage.setItem.bind(storage);
  storage.setItem = () => { throw new Error("quota"); };
  store.saveMorning(mornings.opening);
  assert.equal(store.progress.day, mornings.opening.day);
  assert.equal(new SaveSystem(storage).progress, null);

  storage.setItem = write;
  store.saveMorning(mornings.market);
  const restored = new SaveSystem(storage).progress;
  assert.equal(restored.day, mornings.market.day);
  assert.equal(restored.money, mornings.market.money);
});

test("GC04 • Sang ngày hồi một Tim và tối đa năm Tim", () => {
  for (const [before, after] of [[3, 4], [5, 5]]) {
    const morning = { ...mornings.market, hearts: before };
    const next = new CampaignProgress(morning).nextMorning();
    assert.equal(next.hearts, after);
    assert.equal(next.totalEarnedMoney, morning.totalEarnedMoney);
  }
});

test("GC05 • Trang trí chỉ mua được một lần khi đủ xu", () => {
  const price = UPGRADES.find(item => item.id === "decor").price;
  const setup = money => new CampaignProgress({ ...mornings.market, money, decor: false });
  const poor = setup(price - 1);
  assert.equal(poor.buy("decor"), null);
  assert.equal(poor.wallet.balance, price - 1);
  const exact = setup(price);
  assert.ok(exact.buy("decor"));
  assert.equal(exact.wallet.balance, 0);
  assert.equal(exact.buy("decor"), null);
  assert.equal(exact.nextMorning().decor, true);
});

test("GC06 • Đọc album cũ có mã trùng và mã lạ", () => {
  const storage = new MemoryStorage();
  storage.setItem("goc-pho-bakery:v1:album", JSON.stringify({
    unlocked: ["good", "good", "unknown"], highScore: 1180
  }));
  assert.deepEqual(new SaveSystem(storage).album, {
    unlocked: ["good"], highScore: 1180
  });
});

test("GC07 • Sổ ca ghi mức phạt và thưởng Tim khi giao bánh", () => {
  const journal = new ShiftJournal();
  const guest = { kind: "critic" };
  journal.record("served", { guest, result: { grade: "failed", sale: 0, tip: 0, hearts: -1 } });
  journal.record("served", { guest, result: { grade: "perfect", sale: 70, tip: 30, hearts: 1 } });
  assert.deepEqual(journal.entries.map(entry => entry.hearts), [-1, 1]);
});

test("GC09 • Ca chính và hai ca mẫu lưu độc lập", () => {
  const main = new SaveSystem(new MemoryStorage());
  const critic = new SaveSystem(new MemoryStorage());
  const festival = new SaveSystem(new MemoryStorage());
  main.saveMorning(mornings.opening);
  critic.saveMorning(mornings.critic);
  festival.saveMorning(mornings.festival);
  const before = [main.progress, main.album, festival.progress, festival.album];
  critic.saveMorning({ ...mornings.critic, money: 17 });
  critic.unlockEnding("good", 900);
  assert.equal(critic.progress.money, 17);
  assert.deepEqual(critic.album.unlocked, ["good"]);
  assert.deepEqual([main.progress, main.album, festival.progress, festival.album], before);
});