import { RULES } from "../config/rules.js";
import { CampaignProgress } from "../domain/campaign.js";
import { MemoryStorage } from "../infrastructure/storage.js";
import { ShiftJournal } from "../application/journal.js";
import { BakerySession, freshProgress } from "../application/session.js";
import { BakeryAudio, SaveSystem } from "../bakery-services.js";
import { BASES, DAYS, ENDINGS, TOPPINGS, UPGRADES } from "../config/story.js";

const $ = id => document.getElementById(id);
const img = (id, cls = "") => `<img class="${cls}" src="./assets/bakery/${id}.webp" alt="" draggable="false">`;
const formatNumber = new Intl.NumberFormat("vi-VN");
const number = value => formatNumber.format(value);
const coin = value => `${number(value)} xu`;
const hearts = value => `<span class="hearts" aria-label="${value}/5 Tim">${'<span>♥</span>'.repeat(value)}${'<span class="empty">♡</span>'.repeat(5 - value)}</span>`;
const stars = value => `<span class="stars" aria-label="${value}/3 sao">${"★".repeat(value)}${"☆".repeat(3 - value)}</span>`;
const time = value => {
  const seconds = Math.ceil(value);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
};
const guestNames = { regular: "Bác Hùng", vip: "Khách VIP", critic: "Cô Mai", festival: "Khách lễ hội" };
const guestImages = { regular: "hung", vip: "vip", critic: "mai", festival: "hung" };
const guestKinds = { regular: "Khách quen", vip: "Tip gấp đôi", critic: "Đơn đặc biệt", festival: `Tip thêm ${RULES.festivalTipBonus} xu` };
const ovenStates = { empty: "Lò trống", baking: "Đang nướng", baked: "Đã chín · Lấy ra", burnt: "Bánh cháy" };
const demoKey = new URLSearchParams(location.search).get("demo");
let demoMorning = null;
const isDemo = ["critic", "festival"].includes(demoKey);
if (isDemo) {
  try {
    const response = await fetch(new URL("../config/mornings.json", import.meta.url));
    if (!response.ok) throw new Error("Ca mẫu chưa tải được");
    const mornings = await response.json();
    if (!CampaignProgress.valid(mornings[demoKey])) throw new Error("Mốc ca mẫu không hợp lệ");
    demoMorning = mornings[demoKey];
  } catch {
    document.querySelector(".intro").textContent = "Ca mẫu chưa tải được. Bạn có thể thử ngày 1 trong bộ nhớ riêng của ca mẫu.";
  }
}
const store = isDemo ? new SaveSystem(new MemoryStorage()) : new SaveSystem();
const audio = new BakeryAudio(store.sound);

let session = null;
let morning = null;
let journal = null;
let screen = null;
let lineIndex = 0;
let toastTimer;
let previousFrame = null;
let changed = false;

function btn(label, act, cls = "primary", id = "", disabled = false) {
  return `<button type="button" class="button ${cls}" data-act="${act}"${id === "" ? "" : ` data-id="${id}"`}${disabled ? " disabled" : ""}>${label}</button>`;
}

function trayOf(order, compact = false) {
  const base = BASES[order.base];
  const className = compact ? "recipe-inline" : "recipe-list";
  return `<div class="${className}"><span class="recipe-base">${img(`${order.base}-baked`)}${base.short}</span>${
    order.toppings.map(id => `<span class="recipe-topping">${img(id)}${TOPPINGS[id].short}</span>`).join("")
  }</div>`;
}

function notify(message, tone = "plain") {
  clearTimeout(toastTimer);
  $("toast").textContent = message;
  $("toast").dataset.tone = tone;
  $("toast").hidden = false;
  toastTimer = setTimeout(() => { $("toast").hidden = true; }, 3100);
}

function refreshMenu() {
  const saved = store.progress;
  $("continue").hidden = !saved;
  $("continue-day").textContent = saved ? `Ngày ${saved.day}` : "";
  $("new").classList.toggle("primary", !saved);
  $("new").classList.toggle("outline", Boolean(saved));
  $("new-label").textContent = demoMorning ? "Mở ca mẫu ngày " + demoMorning.day : saved ? "Chơi từ đầu" : "Mở cửa tiệm";
  $("gallery-count").textContent = `${store.album.unlocked.length}/4`;
  $("sound").setAttribute("aria-pressed", String(store.sound));
  $("sound-label").textContent = store.sound ? "Âm thanh" : "Tắt tiếng";
}

function showMenu() {
  closeDialog();
  session = null;
  previousFrame = null;
  $("menu").hidden = false;
  $("game").hidden = true;
  $("pause").hidden = true;
  $("journal").hidden = true;
  $("toast").hidden = true;
  refreshMenu();
  (store.progress ? $("continue") : $("new")).focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function startDay(progress) {
  morning = progress;
  store.saveMorning(morning);
  session = new BakerySession(morning);
  journal = new ShiftJournal();
  session.subscribe((event, data) => journal.record(event, data));
  session.subscribe(onEvent);
  lineIndex = 0;
  $("menu").hidden = true;
  $("game").hidden = false;
  $("game").dataset.day = session.day;
  $("pause").hidden = false;
  $("journal").hidden = false;
  $("toast").hidden = true;
  window.scrollTo(0, 0);
  renderGame();
  showStory();
}

function onEvent(event, payload = {}) {
  changed = true;
  const { guest, result, state } = payload;
  if (event === "arrival") {
    audio.play(guest.kind === "critic" ? "critic" : "door");
    if (guest.kind === "critic") notify("Chuông cửa reo. Cô Mai đã tới!", "gold");
  } else if (event === "baked") {
    audio.play("ready");
    notify(`Lò ${payload.index + 1} · Bánh chín rồi!`, "green");
  } else if (event === "burnt") {
    audio.play("burn");
    notify(`Lò ${payload.index + 1} · Bánh đã cháy. Bấm Vứt bánh để làm lại.`, "red");
  } else if (event === "unload" && state === "raw") {
    notify("Bánh còn sống. Bấm lò trống để nướng lại.", "gold");
  } else if (event === "timeout") {
    audio.play("miss");
    notify(`${guestNames[guest.kind]} đã rời quầy · −1 Tim`, "red");
  } else if (event === "retry") {
    audio.play("miss");
    notify("Cô Mai cho làm lại một lần. Đơn đã được ghim.", "gold");
  } else if (event === "served") {
    audio.play(result.grade === "failed" ? "miss" : "cash");
    const message = {
      perfect: guest.kind === "critic" ? "Cô Mai gật đầu · Đơn hoàn hảo" : "Đơn hoàn hảo",
      partial: "Tạm ổn · Nhận 60% giá đơn",
      failed: "Khách từ chối bánh sai · −1 Tim",
    }[result.grade];
    const income = result.sale + result.tip;
    notify(`${message}${income ? ` · +${coin(income)}` : ""}`, result.grade === "failed" ? "red" : "green");
  } else if (event === "discard") {
    audio.play("discard");
    notify("Đã vứt bánh. Uy tín giữ nguyên.");
  } else if (event === "closing") {
    notify("Đã hết giờ đón khách mới. Phục vụ nốt khách trên quầy.", "gold");
  } else if (event === "tutorial-complete") {
    notify("Mèo Bơ: Bánh đầu tiên xong rồi! Giờ mở cửa thật nhé.", "green");
  } else if (event === "blocked") {
    notify(payload.message, "gold");
  } else if (event === "purchase") {
    audio.play("cash");
    notify(`Đã mua ${payload.upgrade.name} · Dùng từ ngày mai.`, "green");
  } else if (event === "summary") {
    audio.play(session.summary.passed ? "done" : "miss");
    if (session.ending) {
      store.unlockEnding(session.ending, session.totalEarnedMoney);
      if (session.ending !== "bad") store.finishRun();
    }
    showSummary();
  }
}

function renderHUD() {
  const segments = DAYS.map((day, i) => {
    const cls = i + 1 === session.day ? "today" : i + 1 < session.day ? "past" : "";
    return `<span class="${cls}" ${cls === "today" ? 'aria-current="step"' : ""} title="Ngày ${i + 1} · ${day.name}">${i + 1}</span>`;
  }).join("");
  $("statusbar").innerHTML = `
    <section class="hud" aria-label="Tiến độ hôm nay">
      <div class="hud-day"><span class="eyebrow">Ngày ${session.day}/${DAYS.length}</span><h1>${session.rules.name}</h1><div class="day-dots">${segments}</div></div>
      <div class="hud-stat"><span class="hud-symbol clock-symbol" aria-hidden="true">◷</span><div><span class="eyebrow">Còn lại</span><strong id="day-time">${time(session.time)}</strong></div></div>
      <div class="hud-stat profit"><span class="hud-symbol" aria-hidden="true">↗</span><div><span class="eyebrow">Lợi nhuận ngày</span><strong class="${session.net >= session.rules.goal ? "met" : ""}">${number(session.net)} <small>/ ${coin(session.rules.goal)}</small></strong><div class="profit-track" aria-hidden="true"><i style="--ratio:${Math.max(0, Math.min(1, session.net / session.rules.goal))}"></i></div></div></div>
      <div class="hud-stat"><span class="hud-symbol gold-symbol" aria-hidden="true">●</span><div><span class="eyebrow">Trong ví</span><strong>${coin(session.money)}</strong></div></div>
      <div class="hud-stat hud-hearts"><div><span class="eyebrow">Uy tín</span>${hearts(session.hearts)}</div></div>
    </section>`;
}

function renderQueue() {
  const guests = session.guests;
  $("queue-count").textContent = session.phase === "last" ? "Phục vụ khách cuối" : `${guests.filter(Boolean).length}/3 khách`;
  $("queue").innerHTML = guests.map((guest, i) => {
    if (!guest) return `<div class="guest-slot empty-slot"><span class="seat" aria-hidden="true">✿</span><span>Chỗ trống</span></div>`;
    const id = guest.id;
    const selected = session.pinned?.id === id;
    const canServe = session.plate && (session.phase !== "tutorial" || session.tutorial === "serve");
    const target = session.tutorial === "guest" ? " guiding" : "";
    return `<article class="guest-slot guest-${guest.kind}${selected ? " pinned" : ""}" data-slot="${i}">
      <button type="button" class="guest-pin${target}" data-act="pin" data-id="${id}" aria-pressed="${selected}">
        <span class="guest-portrait">${img(guestImages[guest.kind])}</span>
        <span class="guest-info"><span class="guest-name">${guestNames[guest.kind]}</span><span class="guest-kind">${guest.usedRetry ? "Đang chờ làm lại" : guestKinds[guest.kind]}</span></span>
        <span class="pin-label" aria-hidden="true">${selected ? "✓ Ghim" : "Ghim"}</span>
      </button>
      <div class="guest-order">${trayOf(guest.order)}<strong>${coin(guest.order.price)}</strong></div>
      <div class="guest-bottom">
        <div class="patience" id="patience-${id}" role="progressbar" aria-label="Kiên nhẫn của ${guestNames[guest.kind]}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i></i></div>
        ${btn("Giao bánh", "serve", `deliver${session.tutorial === "serve" ? " guiding" : ""}`, id, !canServe)}
      </div>
    </article>`;
  }).join("");
}

function renderGuide() {
  const pin = session.pinned;
  const tutorial = session.tutorial;
  const burn = session.ovens.some(oven => oven.cake?.state === "burnt") || session.plate?.state === "burnt";
  const tutorialMessage = {
    guest: [1, "Bấm vào Bác Hùng để ghim đơn Bông lan + Kem tươi."],
    base: [2, "Chọn khay Bông lan rồi bấm Lò 1 để đưa bánh vào."],
    oven: [2, "Đưa cốt bánh đang cầm vào Lò 1."],
    bake: [3, burn ? "Mẻ này cháy rồi. Bấm Vứt bánh và lấy cốt mới." : "Đợi vạch vào vùng xanh. Nghe ting thì bấm lò để lấy bánh ra."],
    topping: [4, "Thêm Kem tươi, rồi bấm Giao bánh ở ô của Bác Hùng."],
    serve: [4, "Đúng rồi! Bấm Giao bánh ở ô Bác Hùng."],
  };
  const instruction = tutorialMessage[tutorial];
  $("guide").innerHTML = `
    <div class="guide-note">
      <span class="guide-avatar">${img("bo")}</span>
      <div><span class="eyebrow">${instruction ? `Mèo Bơ · Bước ${instruction[0]}/4` : pin ? guestNames[pin.kind] : "Bảng ghim đơn"}</span>
      <p>${instruction?.[1] ?? pin?.line ?? "Bấm một khách để ghim công thức trước khi làm bánh."}</p></div>
    </div>
    ${pin ? trayOf(pin.order, true) : ""}`;
}

function stationTitle(step, title, label = "") {
  return `<div class="station-title"><span class="station-step">${step}</span><h2>${title}</h2>${label ? `<span class="station-label">${label}</span>` : ""}</div>`;
}

function renderBases() {
  const items = Object.entries(BASES).map(([id, base]) => {
    const available = session.day >= base.day;
    const highlight = session.tutorial === "base" && id === "sponge";
    const muted = !available || (session.phase === "tutorial" && !highlight);
    return `<button type="button" class="ingredient base-${id}${highlight ? " guiding" : ""}" data-act="base" data-id="${id}"${muted ? " disabled" : ""}>
      ${img(`${id}-raw`)}<span>${base.name}</span><small>${available ? `Giá bánh ${base.price}` : `Ngày ${base.day}`}</small>
    </button>`;
  }).join("");
  $("bases").innerHTML = `${stationTitle("1", "Khay cốt bánh", session.money >= RULES.doughCost ? `Vốn ${RULES.doughCost} xu/cốt` : "Miễn vốn")}
    <div class="base-items">${items}</div>
    <div class="held${session.dough ? " filled" : ""}">${session.dough ? img(`${session.dough.base}-raw`) : '<span class="held-icon" aria-hidden="true">◌</span>'}
    <span>${session.dough ? `Đang cầm ${BASES[session.dough.base].name}. Bấm lò trống.` : "Chọn một cốt để bắt đầu."}</span></div>`;
}

function renderOvens() {
  $("ovens").innerHTML = `${stationTitle("2", "Lò nướng", `Lv.${morning.ovenLevel}`)}
    <div class="oven-items${session.ovens.length > 1 ? " twin" : ""}">${session.ovens.map((oven, index) => {
      const cake = oven.cake;
      const state = cake?.state ?? "empty";
      const guided = session.tutorial === "oven" || session.tutorial === "bake" && state === "baked";
      const disabled = session.phase === "tutorial" && !["oven", "bake"].includes(session.tutorial);
      const ovenArt = cake ? img(state === "burnt" ? "burnt" : `${cake.base}-${state === "baked" ? "baked" : "raw"}`) : "";
      return `<div class="oven-unit oven-${state}">
        <button type="button" class="oven-button${guided ? " guiding" : ""}" data-act="oven" data-id="${index}" aria-label="Lò ${index + 1}, ${ovenStates[state]}"${disabled ? " disabled" : ""}>
          <div class="oven-top"><span class="oven-knob"></span><span class="oven-knob"></span><span class="oven-light"></span></div>
          <div class="oven-door"><span class="oven-handle"></span>${ovenArt}${state === "burnt" ? '<span class="smoke" aria-hidden="true"></span>' : ""}</div>
        </button>
        <div class="oven-info"><strong>Lò ${index + 1}</strong><span>${ovenStates[state]}</span></div>
        <div class="oven-meter" id="oven-progress-${index}" role="progressbar" aria-label="Nhiệt lò ${index + 1}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" style="--ready:${oven.readyMark}"><i></i></div>
      </div>`;
    }).join("")}</div>
    <div class="oven-legend"><span><i></i>Đang nướng</span><span><i></i>Vùng chín</span><span><i></i>Cháy</span></div>`;
}

function renderFinish() {
  const cake = session.plate;
  const state = cake?.state;
  const label = cake ? BASES[cake.base].name : "";
  const names = cake?.toppings.map(id => TOPPINGS[id].name).join(", ") ?? "";
  const disableToppings = state !== "baked";
  const plateHint = cake ? (state === "raw" ? "Còn sống · Cho lại vào lò" : state === "burnt" ? "Bị cháy · Nên vứt bánh" : names || "Bánh chín · Thêm topping") : "Lấy bánh chín từ lò ra đĩa.";
  const toppingButtons = Object.entries(TOPPINGS).map(([id, item]) => {
    const active = cake?.toppings.includes(id);
    const highlight = id === "cream" && session.tutorial === "topping";
    const unlocked = item.day <= session.day;
    const inactive = disableToppings || active || !unlocked || session.phase === "tutorial" && !highlight;
    return `<button type="button" class="ingredient topping-button${highlight ? " guiding" : ""}${active ? " added" : ""}" data-act="topping" data-id="${id}" aria-label="${item.name}${active ? ", đã thêm" : ""}"${inactive ? " disabled" : ""}>
      ${img(id)}<span>${item.short}</span>${unlocked ? "" : `<small>Ngày ${item.day}</small>`}
    </button>`;
  }).join("");
  $("finish").innerHTML = `${stationTitle("3", "Trang trí & giao")}
    <div class="plate-row">
      <div class="plate${cake ? " plated" : ""}" aria-hidden="true">${cake
        ? `${img(state === "burnt" ? "burnt" : `${cake.base}-${state}`, "plate-cake")}${cake.toppings.map(id => img(id, `plate-topping layer-${id}`)).join("")}`
        : '<span>✿</span>'}</div>
      <div class="plate-copy"><strong>${label || "Đĩa trang trí"}</strong><span>${plateHint}</span></div>
      ${btn('<span aria-hidden="true">×</span> Vứt bánh', "discard", `trash${session.tutorial && (state === "burnt" || session.ovens.some(oven => oven.cake?.state === "burnt")) ? " guiding" : ""}`, "", !session.canDiscard)}
    </div>
    <div class="toppings">${toppingButtons}</div>`;
}

function renderGame() {
  if (!session) return;
  changed = false;
  const focused = $("game").contains(document.activeElement) ? document.activeElement : null;
  const action = focused?.dataset.act;
  const id = focused?.dataset.id;
  renderHUD();
  renderQueue();
  renderGuide();
  renderBases();
  renderOvens();
  renderFinish();
  updateMeters();
  if (screen) return;
  const keep = [...$("game").querySelectorAll("button")].find(button => button.dataset.act === action && button.dataset.id === id && !button.disabled);
  if (keep) keep.focus({ preventScroll: true });
  else if (session.tutorial && focused) $("game").querySelector("button.guiding:not(:disabled)")?.focus({ preventScroll: true });
}

function updateMeters() {
  const clock = $("day-time");
  if (!clock || !session) return;
  const label = time(session.time);
  if (clock.textContent !== label) clock.textContent = label;
  clock.classList.toggle("urgent", session.time <= 10 && session.phase === "serving");
  session.guests.forEach(guest => {
    if (!guest) return;
    const meter = $(`patience-${guest.id}`);
    if (!meter) return;
    meter.style.setProperty("--ratio", guest.fraction);
    meter.dataset.level = guest.fraction <= .25 ? "low" : guest.fraction <= .5 ? "mid" : "high";
    const percent = String(Math.ceil(guest.fraction * 100));
    if (meter.getAttribute("aria-valuenow") !== percent) meter.setAttribute("aria-valuenow", percent);
  });
  session.ovens.forEach((oven, index) => {
    const meter = $(`oven-progress-${index}`);
    if (!meter) return;
    meter.style.setProperty("--ratio", oven.cake?.state === "burnt" ? 1 : oven.progress * .94);
    const percent = String(Math.round(oven.progress * 100));
    if (meter.getAttribute("aria-valuenow") !== percent) meter.setAttribute("aria-valuenow", percent);
  });
}

function showDialog(kind, content) {
  screen = kind;
  const dialog = $("dialog");
  dialog.dataset.screen = kind;
  $("dialog-content").innerHTML = content;
  if (!dialog.open) dialog.showModal();
  const initial = dialog.querySelector("[data-initial]") ?? dialog.querySelector("button:not(:disabled)");
  initial?.focus({ preventScroll: true });
}

function closeDialog() {
  screen = null;
  previousFrame = null;
  if ($("dialog").open) $("dialog").close();
}

function heading(title, context = "") {
  return `${context ? `<p class="eyebrow dialog-context">${context}</p>` : ""}<h2 id="dialog-title">${title}</h2>`;
}

function showStory() {
  const [who, name, speech] = session.rules.dialogue[lineIndex];
  const isLast = lineIndex === session.rules.dialogue.length - 1;
  showDialog("story", `
    <div class="story-art story-${who}">${img(who)}<span>${name}</span></div>
    <div class="dialog-body">
      ${heading(session.rules.name, `Ngày ${session.day} / ${DAYS.length}`)}
      <p class="speech">“${speech}”</p>
      ${session.rules.unlock && isLast ? `<p class="unlock-note"><span aria-hidden="true">✦</span> Mở khóa: ${session.rules.unlock}.</p>` : ""}
      <div class="dialog-actions">${btn(isLast ? "Mở cửa ›" : "Tiếp ›", "story-next")}${btn("Về menu", "menu", "text")}</div>
    </div>`);
}

function showHelp() {
  showDialog("help", `
    <div class="dialog-body">
      ${heading("Cách chơi")}
      <ol class="help-steps">
        <li><strong>Ghim đơn.</strong> Bấm vào khách để xem cốt bánh và topping. Mỗi chiếc bánh có thể giao cho bất kỳ khách nào gọi đúng món.</li>
        <li><strong>Nướng đúng lúc.</strong> Chọn cốt, bấm lò, chờ vạch xanh và nghe ting rồi bấm lò lần nữa. Vùng xanh giữ trong 4 giây ở lò thường.</li>
        <li><strong>Thêm topping và giao.</strong> Bấm từng topping trong đơn rồi bấm Giao bánh ở khách tương ứng. Bánh làm sai có thể vứt trước khi giao để giữ Tim.</li>
        <li><strong>Giữ tiệm qua 5 ngày.</strong> Đạt lợi nhuận từng ngày, dùng tiền trong ví để mua nâng cấp. Khách bỏ đi hoặc từ chối bánh làm mất Tim.</li>
      </ol>
      <div class="dialog-actions">${btn("Đã hiểu", "dismiss")}</div>
    </div>`);
}

function showGallery() {
  const album = store.album;
  showDialog("gallery", `
    <div class="dialog-body">
      ${heading("Bộ sưu tập kết cục", `${album.unlocked.length}/4 đã mở · Kỷ lục ${coin(album.highScore)}`)}
      <div class="gallery-grid">${Object.entries(ENDINGS).map(([id, ending]) => {
        const unlocked = album.unlocked.includes(id);
        return `<article class="gallery-card${unlocked ? "" : " locked"}">
          ${unlocked ? img(`end-${id}`) : '<div class="gallery-locked"><span aria-hidden="true">✦</span> Chưa mở</div>'}
          <div><h3>${ending.name}</h3><p>${ending.hint}</p></div>
        </article>`;
      }).join("")}</div>
      <div class="dialog-actions">${btn("Về menu", "dismiss")}</div>
    </div>`);
}

function showJournal() {
  if (!journal || !session?.playable) return;
  const labels = { perfect: "Hoàn hảo", partial: "Lệch một topping", failed: "Khách từ chối", retry: "Chờ làm lại", timeout: "Hết kiên nhẫn" };
  const rows = journal.entries.slice().reverse().map(entry => {
    const delta = entry.hearts ?? 0;
    const heartLabel = delta ? ` (${delta > 0 ? "+" : ""}${delta} Tim)` : "";
    return `<li><div><strong>${guestNames[entry.guest]}</strong><span>${labels[entry.grade]}${heartLabel}</span></div><b>+${coin(entry.income)}</b></li>`;
  }).join("");
  showDialog("journal", `<div class="dialog-body">${heading("Sổ ca", `Ngày ${session.day} · Lãi ${coin(session.net)}`)}
    ${rows ? `<ol class="shift-log">${rows}</ol>` : "<p>Đơn đã giao và lượt khách rời quầy sẽ xuất hiện ở đây.</p>"}
    <div class="dialog-actions">${btn("Trở lại quầy", "resume")}</div></div>`);
}

function showPause() {
  if (!session?.playable || screen) return;
  showDialog("pause", `
    <div class="dialog-body">
      ${heading("Tạm dừng", `Ngày ${session.day} · ${session.rules.name}`)}
      <p>Đồng hồ, lò nướng và thời gian chờ của khách đang dừng.</p>
      <p class="muted">Nếu về menu, bạn có thể tiếp tục từ đầu ngày.</p>
      <div class="dialog-actions">${btn("Chơi tiếp", "resume")}${btn("Về menu", "menu", "outline")}</div>
    </div>`);
}

function showSummary() {
  const result = session.summary;
  const end = Boolean(session.ending);
  const next = end ? "Xem kết cục ›" : "Vào cửa hàng nâng cấp ›";
  const passed = result.passed;
  showDialog("summary", `
    <div class="dialog-body">
      ${heading(`Tổng kết ngày ${session.day}`, session.rules.name)}
      <div class="summary-verdict ${passed ? "passed" : "missed"}"><strong>${passed ? "Đạt chỉ tiêu" : result.hearts ? "Thiếu lợi nhuận" : "Hết uy tín"}</strong>${stars(result.stars)}</div>
      <div class="summary-orders">
        <div><strong>${result.served}</strong><span>Đã phục vụ</span></div>
        <div><strong>${result.perfect}</strong><span>Hoàn hảo</span></div>
        <div><strong>${result.failed}</strong><span>Thất bại</span></div>
      </div>
      <dl class="ledger">
        <div><dt>Tiền bán bánh</dt><dd>${coin(result.sales)}</dd></div>
        <div><dt>Tiền tip và thưởng</dt><dd>+${coin(result.tips)}</dd></div>
        <div><dt>Vốn nguyên liệu</dt><dd>−${coin(result.costs)}</dd></div>
        <div class="ledger-total"><dt>Lợi nhuận ngày</dt><dd>${coin(result.net)} <small>/ ${coin(result.goal)}</small></dd></div>
        <div><dt>Uy tín</dt><dd>${hearts(session.hearts)}</dd></div>
      </dl>
      <div class="dialog-actions">${btn(next, end ? "ending" : "shop")}</div>
    </div>`);
}

function showShop() {
  if (session.phase === "summary") session.openShop();
  showDialog("shop", `
    <div class="dialog-body">
      ${heading("Nâng cấp tiệm", `Ngày ${session.day} · Tiền trong ví ${coin(session.money)}`)}
      <p class="muted">Đầu ngày mai hồi 1 Tim, tối đa 5 Tim.</p>
      <div class="shop-grid">${UPGRADES.map(upgrade => {
        const status = session.upgradeStatus(upgrade.id);
        const label = { owned: "Đã mua", locked: "Cần Lv.2", expensive: coin(upgrade.price), available: `Mua · ${coin(upgrade.price)}` }[status];
        return `<article class="shop-card">
          <span class="shop-symbol" aria-hidden="true">${upgrade.symbol}</span><h3>${upgrade.name}</h3><p>${upgrade.description}</p>
          ${btn(label, "buy", status === "available" ? "outline" : "shop-inactive", upgrade.id, status !== "available")}
        </article>`;
      }).join("")}</div>
      <div class="dialog-actions">${btn(`Sang ngày ${session.day + 1} ›`, "next-day")}</div>
    </div>`);
}

function showEnding() {
  const id = session.ending;
  if (!id) return;
  const ending = ENDINGS[id];
  const failed = id === "bad";
  showDialog("ending", `
    <div class="ending-art">${img(`end-${id}`)}<span>${id === "true" ? "Kết cục đặc biệt" : "Kết cục"}</span></div>
    <div class="dialog-body">
      ${heading(ending.name)}
      <p>${ending.story}</p>
      <div class="ending-stats"><div><span class="eyebrow">Tổng doanh thu</span><strong>${coin(session.totalEarnedMoney)}</strong></div><div><span class="eyebrow">Uy tín</span>${hearts(session.hearts)}</div></div>
      <div class="dialog-actions ending-actions">${failed ? btn(`Thử lại ngày ${session.day}`, "retry") + btn("Chơi từ đầu", "restart", "outline") : btn("Về menu", "menu")}
        ${failed ? btn("Về menu", "menu", "text") : ""}</div>
    </div>`);
}

function showConfirm() {
  showDialog("confirm", `
    <div class="dialog-body">
      ${heading("Chơi lại từ ngày 1?")}
      <p>Lượt chơi hiện tại sẽ được thay thế. Các kết cục đã mở và kỷ lục vẫn được giữ.</p>
      <div class="dialog-actions">${btn("Quay lại", "dismiss", "outline")}${btn("Chơi từ đầu", "restart")}</div>
    </div>`);
}

const actions = {
  sound: () => { store.sound = !store.sound; audio.enabled = store.sound; refreshMenu(); },
  new: () => demoMorning ? startDay(demoMorning) : store.progress ? showConfirm() : startDay(freshProgress()),
  continue: () => { const saved = store.progress; if (saved) startDay(saved); },
  restart: () => startDay(freshProgress()),
  retry: () => startDay(morning),
  help: showHelp,
  gallery: showGallery,
  menu: showMenu,
  dismiss: closeDialog,
  resume: closeDialog,
  pause: showPause,
  journal: showJournal,
  "story-next": () => {
    lineIndex++;
    if (lineIndex < session.rules.dialogue.length) return showStory();
    closeDialog();
    session.open();
    renderGame();
  },
  pin: id => session.pin(Number(id)),
  serve: id => session.serve(Number(id)),
  base: id => session.selectBase(id),
  oven: id => session.useOven(Number(id)),
  topping: id => session.decorate(id),
  discard: () => session.discard(),
  shop: showShop,
  buy: id => { if (session.buy(id)) showShop(); },
  "next-day": () => {
    const progress = session.nextDay();
    if (progress) startDay(progress);
  },
  ending: showEnding,
};

document.addEventListener("click", event => {
  const button = event.target.closest("button[data-act]");
  if (!button || button.disabled) return;
  const { act, id } = button.dataset;
  if (!Object.hasOwn(actions, act)) return;
  audio.wake();
  if (act !== "sound") audio.play("tap");
  actions[act](id);
  if (changed) renderGame();
});

$("dialog").addEventListener("cancel", event => {
  event.preventDefault();
  if (["help", "gallery", "confirm", "pause", "journal"].includes(screen)) closeDialog();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !$("dialog").open) showPause();
});

document.addEventListener("visibilitychange", () => {
  previousFrame = null;
  if (document.hidden) showPause();
});

function frame(now) {
  if (session?.playable && !screen && !document.hidden) {
    if (previousFrame !== null) session.tick(Math.min(.25, (now - previousFrame) / 1000));
    previousFrame = now;
    if (changed) renderGame();
    else updateMeters();
  } else {
    previousFrame = null;
  }
  requestAnimationFrame(frame);
}

if (demoMorning) document.querySelector(".intro").textContent =
  "Ca mẫu ngày " + demoMorning.day + " dùng để trình diễn. Tiến trình của ca này chỉ lưu trong lần mở trang.";
refreshMenu();
requestAnimationFrame(frame);
