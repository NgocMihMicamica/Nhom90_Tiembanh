(() => {
  "use strict";

  const { Game, INGREDIENTS, DEFAULT_PRICES, ENDINGS, BASE_PRICE, SHOP_COST, RUN_TIME, ESPORTS_IDS, DRAW_SIZE, makeGuestDraw } = Goblin;
  const CC_BY_3 = "https://creativecommons.org/licenses/by/3.0/";
  const PHOTO_SOURCES = [
    ["Chị Phiến", "Hoa Học Trò · Báo Tiền Phong", "https://hoahoctro.tienphong.vn/du-khong-phai-vai-chinh-chi-phien-van-gay-chu-y-o-cinetour-bau-vat-troi-cho-post1821844.tpo"],
    ["Khách sinh viên", "Pexels", "https://www.pexels.com/photo/portrait-of-a-young-man-in-hue-vietnam-35136574/"],
    ["Cô hàng xóm", "Pexels", "https://www.pexels.com/photo/portrait-photo-of-an-old-woman-3024605/"],
    ["Bạn xem clip", "Pexels", "https://www.pexels.com/photo/casual-portrait-of-smiling-woman-outdoors-28942228/"],
    ["Faker", "Fomos Esports", "https://commons.wikimedia.org/wiki/File:Faker_2020_interview.jpg", CC_BY_3],
    ["Deft", "iGangseo TV", "https://commons.wikimedia.org/wiki/File:Deft_at_Worlds_2023_Swiss_(cropped).jpg", CC_BY_3],
    ["Lai Bâng", "Znews", "https://znews.vn/lai-bang-va-adc-ai-moi-la-than-rung-so-1-lien-quan-mobile-post1086718.html"],
    ["ADC", "Webthethao", "https://webthethao.vn/esports/nguoi-di-rung-so-1-lien-quan-adc-team-flash-la-ai-123028.htm"],
  ];
  const PHASE_LABELS = ["Mở bán", "Khách quay lại", "Ngày chốt"];
  const STORAGE = "tiem-goblin-v1";
  const GUEST_DRAW_STORAGE = "tiem-goblin-guest-draw";
  const initialWallTime = Date.now();
  const initialMonotonicTime = performance.now();
  const clock = () => Math.max(Date.now(), initialWallTime + performance.now() - initialMonotonicTime);
  const select = selector => document.querySelector(selector);
  const byId = id => document.getElementById(id);
  const integer = new Intl.NumberFormat("vi-VN");
  const decimal = new Intl.NumberFormat("vi-VN", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const money = amount => `${integer.format(amount * 1000)} ₫`;
  const ratingText = average => average === null ? "—" : decimal.format(average);

  function readSave() {
    try { return JSON.parse(localStorage.getItem(STORAGE)) || {}; }
    catch { return {}; }
  }

  const save = readSave();
  const unlocked = new Set(Array.isArray(save.endings) ? save.endings.filter(id => Object.hasOwn(ENDINGS, id)) : []);
  let game = new Game(save.prices);
  let guestDraw = [];
  let currentView = "";
  let feedLength = -1;
  let isPriceEditor = false;
  let toastTimeout;

  const ingredientGrid = byId("ingredient-grid");
  const story = byId("story");
  const priceDialog = byId("price-dialog");
  const albumDialog = byId("album-dialog");
  const helpDialog = byId("help-dialog");
  const toast = byId("toast");
  const serveButtons = [...document.querySelectorAll("[data-serve]")];
  const refuseButtons = [...document.querySelectorAll("[data-refuse]")];

  function persist() {
    try { localStorage.setItem(STORAGE, JSON.stringify({ prices: game.prices, endings: [...unlocked] })); }
    catch { /* The game can run without browser storage. */ }
  }

  function drawGuest() {
    try {
      const savedDraw = JSON.parse(localStorage.getItem(GUEST_DRAW_STORAGE));
      if (Array.isArray(savedDraw) && savedDraw.length < DRAW_SIZE && savedDraw.every(id => id === null || ESPORTS_IDS.includes(id))) {
        guestDraw = savedDraw;
      }
    } catch { /* The remaining draws stay available in this tab. */ }
    if (!guestDraw.length) guestDraw = makeGuestDraw();
    const guest = guestDraw.shift();
    try { localStorage.setItem(GUEST_DRAW_STORAGE, JSON.stringify(guestDraw)); }
    catch { /* The remaining draws stay available in this tab. */ }
    return guest;
  }

  function formatTime(ms) {
    const seconds = Math.ceil(ms / 1000);
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  }

  function showToast(message) {
    clearTimeout(toastTimeout);
    toast.textContent = message;
    toast.hidden = false;
    toastTimeout = setTimeout(() => { toast.hidden = true; }, 3300);
  }

  function stars(count) {
    return `<span class="stars" role="img" aria-label="${count} trên 5 sao">${"★".repeat(count)}<span>${"★".repeat(5 - count)}</span></span>`;
  }

  function reviewReasons(entry) {
    return entry.reasons?.length ? `<p class="review-reasons">${entry.reasons.join(" · ")}</p>` : "";
  }

  function avatar(id, tone, extra = "") {
    return `<span class="avatar tone-${tone} ${extra}"><img src="./assets/${id}.webp" alt="" width="72" height="72"></span>`;
  }

  function updateAlbumCount() {
    document.querySelectorAll(".album-count").forEach(count => { count.textContent = `${unlocked.size}/3`; });
  }

  function openAlbum() {
    byId("album-progress").textContent = `Đã mở ${unlocked.size} / 3 ending`;
    byId("album-list").innerHTML = Object.entries(ENDINGS).map(([id, ending]) => {
      const found = unlocked.has(id);
      return `<article class="album-item tone-${found ? ending.tone : "paper"}">
        <span class="album-icon" aria-hidden="true">${found ? ending.icon : "?"}</span>
        <div><h3>${found ? ending.name : "Ending chưa mở"}</h3><p>${found ? ending.story : ending.hint}</p></div>
      </article>`;
    }).join("");
    albumDialog.showModal();
  }

  function openPrices() {
    refresh();
    isPriceEditor = game.canEditPrices;
    byId("price-help").textContent = isPriceEditor
      ? `Giá mỗi phần tính bằng nghìn đồng. Ổ bánh giá ${BASE_PRICE}k.`
      : "Bạn có thể sửa giá trước khi mở quán hoặc giữa hai ngày.";
    byId("price-inputs").innerHTML = INGREDIENTS.map(({ id, name, tone }) => `<label class="price-line tone-${tone}">
      <img src="./assets/${id}.webp" alt="" width="34" height="34"><span>${name}</span>
      <span class="price-field"><input name="${id}" type="number" inputmode="numeric" min="0" max="99" step="1" value="${game.prices[id]}" aria-label="Giá ${name}, nghìn đồng" required ${isPriceEditor ? "" : "readonly"}><span>k</span></span>
    </label>`).join("");
    byId("price-editor-actions").hidden = !isPriceEditor;
    updatePriceWarnings();
    priceDialog.showModal();
  }

  function updatePriceWarnings() {
    for (const field of byId("price-inputs").querySelectorAll("input")) {
      field.closest(".price-line").classList.toggle("price-high", Number(field.value) >= 2 * DEFAULT_PRICES[field.name]);
    }
  }

  byId("price-form").addEventListener("submit", event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const prices = Object.fromEntries(INGREDIENTS.map(({ id }) => [id, Number(fields.get(id))]));
    if (!isPriceEditor || !game.setPrices(prices, clock())) {
      priceDialog.close();
      refresh();
      return;
    }
    persist();
    priceDialog.close();
    renderBasket();
    showToast("Đã lưu bảng giá.");
  });
  byId("price-inputs").addEventListener("input", updatePriceWarnings);
  byId("default-prices").addEventListener("click", () => {
    for (const field of byId("price-inputs").querySelectorAll("input")) field.value = DEFAULT_PRICES[field.name];
    updatePriceWarnings();
  });

  function orderChips(visitor) {
    return INGREDIENTS.filter(({ id }) => visitor.order[id] || visitor.forbidden?.includes(id)).map(({ id, name, tone }) => {
      const forbidden = visitor.forbidden?.includes(id);
      return `<span class="order-chip tone-${forbidden ? "paper" : tone}">${forbidden ? `Không ${name.toLowerCase()}` : `${name} <b>×${visitor.order[id]}</b>`}</span>`;
    }).join("");
  }

  function renderStory() {
    if (game.phase === "idle") {
      story.innerHTML = `<div class="story-row intro-row">
        ${avatar("sandwich", "yellow")}
        <div class="story-copy"><h2>Mở ca bán</h2><p>Ba ngày trong 7 phút. Khách trong hẻm và tuyển thủ luân phiên ghé quán.</p></div>
        <button type="button" class="button primary story-cta" data-story-action="start"><span aria-hidden="true">▶</span> Mở quán</button>
      </div>`;
      return;
    }

    if (game.phase === "order") {
      const visitor = game.visitor;
      const gameTag = visitor.game
        ? `<span class="game-tag ${visitor.game === "LoL" ? "game-tag-lol" : "game-tag-aov"}">${visitor.game}</span>`
        : "";
      story.innerHTML = `<div class="story-row order-row">
        ${avatar(visitor.avatar, visitor.tone, "guest-photo")}
        <div class="story-copy"><h2 class="guest-name">${visitor.name}${gameTag}</h2><p>“${visitor.line}”</p>
        <div class="order-chips" aria-label="Đơn khách gọi">${orderChips(visitor)}</div></div>
        <div class="guest-clock"><span>KHÁCH ${game.position + 1}/2</span><strong id="guest-time"></strong><span class="guest-track"><i id="guest-bar"></i></span></div>
      </div>`;
      byId("dock-order").innerHTML = orderChips(visitor);
      return;
    }

    if (game.phase === "feedback") {
      const last = game.last;
      const label = last.kind === "review" ? "Đã giao bánh" : last.kind === "refused" ? "Đã từ chối bán" : "Khách đã rời quầy";
      story.innerHTML = `<div class="story-row feedback-row">
        ${avatar(last.visitor.avatar, last.visitor.tone, "guest-photo")}
        <div class="story-copy"><div class="feedback-title"><h2>${label}</h2>${last.stars ? stars(last.stars) : ""}</div><p>“${last.text}”</p>${reviewReasons(last)}</div>
        <button type="button" class="button secondary story-cta" data-story-action="next">${game.position === 0 ? "Mời khách tiếp" : "Kết ngày"} <span aria-hidden="true">→</span></button>
      </div>`;
      return;
    }

    if (game.phase === "dayEnd") {
      const sales = game.reviews.filter(review => review.day === game.day);
      const revenue = sales.reduce((sum, review) => sum + review.total, 0);
      story.innerHTML = `<div class="story-row">
        ${avatar("sandwich", "yellow")}
        <div class="story-copy"><h2>Hết ngày ${game.day}</h2><p>Bán ${sales.length} ổ · Thu ${money(revenue)}. Bạn có thể chỉnh giá trước ngày mới.</p></div>
        <div class="transition-actions"><button type="button" class="button secondary" data-story-action="prices">Chỉnh giá</button>
        <button type="button" class="button primary story-cta" data-story-action="next">Sang ngày ${game.day + 1} <span aria-hidden="true">→</span></button></div>
      </div>`;
      return;
    }

    story.innerHTML = `<div class="story-row">
      ${avatar("sandwich", "yellow")}
      <div class="story-copy"><h2>Chốt ca bán</h2><p>Ba ngày đã hết. Xem lựa chọn của bạn đưa quán tới đâu.</p></div>
      <button type="button" class="button primary story-cta" data-story-action="next">Xem ending <span aria-hidden="true">→</span></button>
    </div>`;
  }

  ingredientGrid.innerHTML = INGREDIENTS.map(({ id, name, tone }) => `<div class="ingredient tone-${tone}" data-ingredient="${id}">
    <button class="ingredient-main" type="button" data-delta="1" aria-label="Thêm một phần ${name}" disabled>
      <img src="./assets/${id}.webp" alt="" width="54" height="54"><span class="ingredient-name">${name}</span><span class="ingredient-price"></span>
    </button>
    <div class="stepper"><button type="button" data-delta="-1" aria-label="Bớt một phần ${name}" disabled>−</button>
    <output class="quantity" aria-label="Số phần ${name}">0</output><button type="button" data-delta="1" aria-label="Thêm ${name}" disabled>+</button></div>
  </div>`).join("");

  function renderBasket() {
    const ordering = game.phase === "order";
    const basket = ordering ? game.basket : {};
    let hasToppings = false;
    let rows = `<div><span>Bánh mì <small>×1</small></span><strong>${money(BASE_PRICE)}</strong></div>`;
    for (const { id, name } of INGREDIENTS) {
      const tile = ingredientGrid.querySelector(`[data-ingredient="${id}"]`);
      const count = basket[id] || 0;
      tile.querySelector(".quantity").textContent = count;
      tile.querySelector(".ingredient-price").textContent = `${game.prices[id]}k / phần`;
      tile.classList.toggle("selected", count > 0);
      tile.querySelector('[data-delta="-1"]').disabled = !ordering || count === 0;
      tile.querySelectorAll('[data-delta="1"]').forEach(button => { button.disabled = !ordering || count >= 9; });
      if (!count) continue;
      hasToppings = true;
      rows += `<div><span>${name} <small>×${count}</small></span><strong>${money(count * game.prices[id])}</strong></div>`;
    }

    const total = ordering ? game.total : BASE_PRICE;
    const note = byId("budget-note");
    const unaffordable = ordering && total > game.visitor.budget + (game.visitor.extraBudget || 0);
    note.hidden = !ordering;
    note.classList.toggle("over-budget", unaffordable);
    note.textContent = ordering ? (unaffordable
      ? `Khách chê giá cao · Ngân sách ${money(game.visitor.budget)}`
      : `Ngân sách khách ${money(game.visitor.budget)}`) : "";
    byId("clear-basket").hidden = !hasToppings;
    byId("kitchen-hint").hidden = hasToppings;
    byId("receipt-rows").innerHTML = rows;
    document.querySelectorAll(".live-total").forEach(label => { label.textContent = money(total); });
    [...serveButtons, ...refuseButtons].forEach(button => {
      button.disabled = !ordering;
      button.dataset.visit = ordering ? game.visit : "";
    });
  }

  function renderFeed() {
    if (feedLength === game.feed.length) return;
    feedLength = game.feed.length;
    const feed = byId("review-feed");
    if (!feedLength) {
      feed.innerHTML = `<div class="feed-empty"><span class="empty-stars" aria-hidden="true">☆ ☆ ☆ ☆ ☆</span><strong>Chưa có review</strong><p>Giao ổ đầu tiên để nhận sao.</p></div>`;
      return;
    }
    feed.innerHTML = [...game.feed].reverse().map(entry => `<article class="feed-entry">
      <div class="feed-top">${avatar(entry.visitor.avatar, entry.visitor.tone, "feed-avatar")}
      <div><h3>${entry.visitor.name}</h3><span>Ngày ${entry.day}${entry.kind !== "review" ? " · Cập nhật" : ""}</span></div>
      ${entry.stars ? stars(entry.stars) : ""}</div><p>“${entry.text}”</p>${reviewReasons(entry)}
    </article>`).join("");
    feed.scrollTop = 0;
  }

  function renderResult() {
    unlocked.add(game.ending);
    persist();
    updateAlbumCount();
    const ending = ENDINGS[game.ending];
    const leadName = game.lead.name;
    const leadVisits = game.history.filter(entry => entry.visitor.id === game.lead.id);
    const milestones = leadVisits.map(entry => {
      if (entry.kind === "review") return `${leadName} ăn và chấm ${entry.stars} sao`;
      if (entry.kind === "refused") return `Bạn từ chối bán cho ${leadName}`;
      return `${leadName} chờ hết giờ`;
    });
    const profit = game.revenue - SHOP_COST;
    byId("result-view").innerHTML = `<div class="result-art"><img src="./assets/quay-banh-mi.webp" alt="" width="1680" height="622"></div>
      <div class="result-body">
        <div class="ending-seal tone-${ending.tone}" aria-hidden="true">${ending.icon}</div>
        <span class="result-kicker">ENDING · ${formatTime(game.duration)}</span>
        <h2 id="ending-name" tabindex="-1">${ending.name}</h2><p class="ending-story">${game.endingStory}</p>
        <div class="result-metrics"><div><span>ĐÃ BÁN</span><strong>${game.reviews.length} ổ</strong></div><div><span>TIỀN LỜI</span><strong>${money(profit)}</strong></div><div><span>ĐIỂM QUÁN</span><strong>★ ${ratingText(game.average)}</strong></div></div>
        ${milestones.length ? `<ol class="milestones" aria-label="Các lần ${leadName} ghé">${milestones.map((line, index) => `<li><span>Ngày ${leadVisits[index].day}</span>${line}</li>`).join("")}</ol>` : ""}
        <div class="result-actions"><button type="button" class="button primary" data-replay>Chơi lại <span aria-hidden="true">↺</span></button><button type="button" class="button secondary" data-open-album>Xem album <span class="album-count">${unlocked.size}/3</span></button></div>
      </div>`;
    byId("result-view").hidden = false;
    byId("play-view").hidden = true;
    window.scrollTo(0, 0);
    byId("ending-name").focus({ preventScroll: true });
  }

  function renderPhase() {
    byId("day-label").textContent = `NGÀY ${game.day} / 3`;
    byId("phase-label").textContent = ({ idle: "Chuẩn bị", dayEnd: "Nghỉ giữa ngày", final: "Chốt ca", ended: "Đã đóng quán" })[game.phase] || PHASE_LABELS[game.day - 1];
    document.querySelectorAll(".day-steps i").forEach((step, index) => {
      step.classList.toggle("active", index === game.day - 1);
      step.classList.toggle("done", index < game.day - 1 || game.phase === "ended");
    });
    byId("revenue").textContent = money(game.revenue);
    byId("hud-rating").textContent = ratingText(game.average);
    byId("mobile-dock").hidden = game.phase !== "order";
    document.body.classList.toggle("ordering", game.phase === "order");
    select(".scene-card").dataset.day = game.day;
    byId("scene-route").textContent = game.lead ? `Tuyến ${game.lead.name}` : "Ca bán ngẫu nhiên";
    if (priceDialog.open && isPriceEditor && !game.canEditPrices) {
      priceDialog.close();
      showToast("Đã sang ngày mới. Quán dùng bảng giá đã lưu.");
    }
    if (game.phase === "ended") {
      document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
      renderResult();
      return;
    }
    byId("result-view").hidden = true;
    byId("play-view").hidden = false;
    renderStory();
    renderBasket();
  }

  function refresh() {
    const now = clock();
    game.tick(now);
    const view = `${game.phase}/${game.visit || ""}`;
    if (view !== currentView) {
      currentView = view;
      renderPhase();
    }
    renderFeed();
    const remaining = game.timeLeft(now);
    const time = byId("run-time");
    const timeText = formatTime(remaining);
    if (time.textContent !== timeText) time.textContent = timeText;
    byId("run-bar").style.width = `${100 * remaining / RUN_TIME}%`;
    select(".time-metric").classList.toggle("urgent", game.phase !== "ended" && remaining <= 30_000);
    if (game.phase === "order") {
      const left = Math.max(0, game.orderDeadline - now);
      const guest = byId("guest-time");
      const guestText = `${Math.ceil(left / 1000)} giây`;
      if (guest.textContent !== guestText) guest.textContent = guestText;
      byId("guest-bar").style.width = `${100 * left / game.patience}%`;
      guest.parentElement.classList.toggle("urgent", left <= 10_000);
    }
  }

  function returnToStory() {
    if (matchMedia("(max-width: 720px)").matches) select(".scene-card").scrollIntoView({ block: "start" });
    select("#story .story-cta")?.focus({ preventScroll: true });
  }

  ingredientGrid.addEventListener("click", event => {
    const button = event.target.closest("[data-delta]");
    if (!button) return;
    game.changeQuantity(game.visit, button.closest("[data-ingredient]").dataset.ingredient, Number(button.dataset.delta), clock());
    refresh();
    renderBasket();
  });

  byId("clear-basket").addEventListener("click", () => {
    game.clearBasket(game.visit, clock());
    refresh();
    renderBasket();
  });

  serveButtons.forEach(button => button.addEventListener("click", () => {
    const result = game.serve(button.dataset.visit, clock());
    refresh();
    if (result?.error) showToast(result.error);
    if (result?.kind === "review") {
      toast.hidden = true;
      returnToStory();
    }
  }));
  refuseButtons.forEach(button => button.addEventListener("click", () => {
    game.refuse(button.dataset.visit, clock());
    refresh();
    if (game.phase === "feedback") {
      toast.hidden = true;
      returnToStory();
    }
  }));

  story.addEventListener("click", event => {
    const button = event.target.closest("[data-story-action]");
    if (!button) return;
    if (button.dataset.storyAction === "prices") {
      openPrices();
      return;
    }
    if (button.dataset.storyAction === "start" && game.phase === "idle") {
      const guest = drawGuest();
      game.start(clock(), guest);
    }
    if (button.dataset.storyAction === "next") game.next(game.phase, game.visit, clock());
    refresh();
  });

  byId("open-prices").addEventListener("click", openPrices);
  byId("open-help").addEventListener("click", () => helpDialog.showModal());
  document.addEventListener("click", event => {
    if (event.target.closest("[data-open-album]")) openAlbum();
    if (event.target.closest("[data-close]")) event.target.closest("dialog").close();
    if (event.target.closest("[data-replay]")) {
      game = new Game(game.prices);
      toast.hidden = true;
      refresh();
      window.scrollTo(0, 0);
      select("#story .story-cta")?.focus({ preventScroll: true });
    }
  });

  byId("photo-credits").innerHTML = PHOTO_SOURCES.map(([role, source, url, license]) => {
    const licenseLink = license ? ` · <a href="${license}" target="_blank" rel="noreferrer">CC BY 3.0</a> · Ảnh cắt khung` : "";
    return `<li>${role} · <a href="${url}" target="_blank" rel="noreferrer">${source}</a>${licenseLink}</li>`;
  }).join("");
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", refresh);
  updateAlbumCount();
  refresh();
  setInterval(refresh, 150);
})();
