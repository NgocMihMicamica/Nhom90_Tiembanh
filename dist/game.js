(() => {
  "use strict";

  const INGREDIENTS = [
    { id: "pate", name: "Pâté", price: 5, tone: "peach" },
    { id: "egg", name: "Trứng", price: 5, tone: "yellow" },
    { id: "sausage", name: "Xúc xích", price: 6, tone: "peach" },
    { id: "cha", name: "Chả", price: 6, tone: "yellow" },
    { id: "herbs", name: "Rau mùi", price: 1, tone: "green" },
    { id: "pearls", name: "Trân châu", price: 3, tone: "pink" },
    { id: "lapxuong", name: "Lạp xưởng", price: 7, tone: "peach" },
    { id: "mayo", name: "Mayonnaise", price: 1, tone: "yellow" },
    { id: "chili", name: "Tương ớt", price: 1, tone: "pink" },
    { id: "ketchup", name: "Tương cà", price: 1, tone: "peach" },
  ];
  const BASE_PRICE = 8;
  const SHOP_COST = 20;
  const RUN_TIME = 420_000;
  const DAY_LIMITS = [0, 120_000, 240_000, 375_000];
  const FINAL_LIMIT = 400_000;
  const DEFAULT_PRICES = Object.fromEntries(INGREDIENTS.map(({ id, price }) => [id, price]));

  const ENDINGS = {
    vip: {
      name: "Ghế Nhựa VIP",
      icon: "✦",
      tone: "green",
      hint: "Một lời từ chối có thể đổi thành một cuộc hẹn.",
      story: "Chị Phiến ghi tên mình lên chiếc ghế nhựa trước quán. Từ mai chị có chỗ ngồi cố định, còn bạn có một khách ruột biết quay clip.",
    },
    slippers: {
      name: "Chị Để Dép Ở Đây",
      icon: "↺",
      tone: "pink",
      hint: "Có một vị khách quyết tâm ghé đủ ba ngày.",
      story: "Ba ngày chưa mua được bánh. Chị Phiến để đôi dép cạnh cửa rồi dặn: ‘Mai cứ mở bình thường. Chị có mặt.’",
    },
    sleep: {
      name: "Goblin Ngủ Bù",
      icon: "☾",
      tone: "yellow",
      hint: "Hết ca, chủ quán cũng cần được nghỉ.",
      story: "Bạn cất kẹp bánh, đếm tiền rồi lật biển ‘Mai bán tiếp’. Cuối cùng cũng tới lượt chủ quán ngồi ghế nhựa.",
    },
  };

  const VISITORS = {
    student: {
      id: "student", name: "Khách sinh viên", avatar: "student", tone: "green", budget: 20,
      order: { egg: 1, ketchup: 1 }, main: ["egg"],
      line: "Cho em ổ trứng với tương cà nha. Em còn phải chừa tiền đi xe.",
      praise: "Đúng vị em đặt, vẫn còn tiền đi xe. Mai ghé nữa!",
    },
    phien: {
      id: "phien", name: "Chị Phiến", avatar: "phien", tone: "pink", budget: 35, extraBudget: 5,
      order: { pate: 2, pearls: 3, mayo: 1 }, main: ["pate"],
      line: "Chị quay review nha. Pâté gấp đôi, ba phần trân châu và một phần mayo.",
      praise: "Chị đếm đủ ba phần trân châu rồi. Tiếng giòn này giữ nguyên trong clip!",
    },
    neighbor: {
      id: "neighbor", name: "Cô hàng xóm", avatar: "neighbor", tone: "peach", budget: 27,
      order: { cha: 2, herbs: 1 }, main: ["cha"], forbidden: ["chili"],
      line: "Cho cô hai phần chả, một phần rau mùi. Không tương ớt, cô mua hộ người nhà.",
      praise: "Bánh đúng lời cô dặn. Về tới nhà vẫn còn nóng!",
    },
    viewer: {
      id: "viewer", name: "Bạn xem clip", avatar: "viewer", tone: "yellow", budget: 31,
      order: { lapxuong: 1, pearls: 2, chili: 1 }, main: ["lapxuong"],
      line: "Cho mình lạp xưởng, hai phần trân châu, thêm tương ớt. Nghe lạ nên phải thử.",
      praise: "Tưởng gọi cho vui mà hợp thật. Mai gửi clip cho cả nhóm!",
    },
    studentReturn: {
      id: "student", name: "Khách sinh viên", avatar: "student", tone: "green", budget: 24,
      order: { sausage: 1, egg: 1, ketchup: 1 }, main: ["sausage", "egg"],
      line: "Em ghé trước giờ xe chạy. Hôm nay thêm xúc xích vào ổ trứng tương cà nha.",
      praise: "Vừa kịp xe, vừa có bánh nóng. Ca này được!",
    },
  };

  function normalizePrices(prices = {}) {
    return Object.fromEntries(INGREDIENTS.map(({ id, price }) => {
      const value = prices?.[id];
      return [id, Number.isInteger(value) && value >= 0 && value <= 99 ? value : price];
    }));
  }

  function orderTotal(basket, prices) {
    return INGREDIENTS.reduce((sum, { id }) => sum + (basket[id] || 0) * prices[id], BASE_PRICE);
  }

  function scoreOrder(visitor, basket, remaining, total) {
    const reasons = [];
    let stars = 5;
    if (visitor.main.some(id => !basket[id]) || visitor.forbidden?.some(id => basket[id])) {
      stars -= 2;
      reasons.push("Sai nhân chính hoặc có món khách dặn bỏ");
    }
    if (INGREDIENTS.some(({ id }) => (basket[id] || 0) !== (visitor.order[id] || 0))) {
      stars -= 1;
      reasons.push("Lệch số lượng hoặc sốt");
    }
    if (remaining <= 4_000) {
      stars -= 1;
      reasons.push("Giao sát giờ");
    }
    if (total > visitor.budget) {
      stars -= 1;
      reasons.push("Cao hơn ngân sách dự kiến");
    }
    return { stars: Math.max(1, stars), reasons };
  }

  class Game {
    constructor(prices) {
      this.prices = normalizePrices(prices);
      this.phase = "idle";
      this.day = 1;
      this.revenue = 0;
      this.basket = {};
      this.feed = [];
      this.reviews = [];
      this.history = [];
      this.phienRefusals = 0;
      this.phienReview = null;
      this.phienUpdatePosted = false;
    }

    get canEditPrices() {
      return this.phase === "idle" || this.phase === "dayEnd";
    }

    get average() {
      if (!this.reviews.length) return null;
      return this.reviews.reduce((sum, review) => sum + review.stars, 0) / this.reviews.length;
    }

    get total() {
      return orderTotal(this.basket, this.prices);
    }

    get dayDeadline() {
      return this.startedAt + DAY_LIMITS[this.day];
    }

    timeLeft(now) {
      if (this.phase === "idle") return RUN_TIME;
      if (this.phase === "ended") return 0;
      return Math.max(0, this.startedAt + RUN_TIME - now);
    }

    setPrices(prices, now) {
      this.tick(now);
      if (!this.canEditPrices) return false;
      this.prices = normalizePrices(prices);
      return true;
    }

    start(now) {
      if (this.phase !== "idle") return;
      this.startedAt = now;
      this.openDay(1, now);
    }

    openDay(day, now) {
      this.day = day;
      this.position = 0;
      if (day > 1 && this.phienReview && !this.phienUpdatePosted) {
        this.feed.push({
          kind: "update", visitor: VISITORS.phien, day,
          text: this.phienRefusals && this.phienReview.stars >= 4
            ? "Update: Chị tìm được chỗ ngồi quen rồi. Ai hỏi địa chỉ thì ghim clip này nha."
            : "Update: Chị đăng clip ăn bánh hôm qua rồi. Nghe đoạn cắn đầu tiên giòn ghê!",
        });
        this.phienUpdatePosted = true;
      }

      if (day === 1) this.visitors = [VISITORS.student, VISITORS.phien];
      if (day === 2) this.visitors = this.phienReview
        ? [VISITORS.neighbor, VISITORS.viewer]
        : [this.returningPhien(), VISITORS.neighbor];
      if (day === 3) this.visitors = [
        this.phienReview ? { ...VISITORS.viewer, line: "Mình thấy clip của Chị Phiến! Cho mình lạp xưởng, hai phần trân châu và tương ớt." } : this.returningPhien(),
        VISITORS.studentReturn,
      ];
      this.openOrder(now);
    }

    returningPhien() {
      let line = "Chị ghé lại nè. Vẫn pâté ×2, trân châu ×3, mayo ×1 như hôm qua nha.";
      if (this.phienRefusals === 1) line = "Hôm qua chưa bán thì hôm nay chị tới với tripod. Cho chị ổ cũ nha!";
      if (this.phienRefusals === 2) line = "Chị đem sẵn ghế nhựa rồi. Hôm nay tới lượt ổ pâté trân châu của chị chưa?";
      return { ...VISITORS.phien, line };
    }

    openOrder(now) {
      this.phase = "order";
      this.visit = `${this.day}-${this.position + 1}`;
      this.visitor = this.visitors[this.position];
      this.basket = {};
      this.patience = this.day === 1 && this.position === 0 ? 50_000 : 45_000;
      this.orderDeadline = Math.min(now + this.patience, this.dayDeadline);
    }

    changeQuantity(visit, id, amount, now) {
      this.tick(now);
      if (this.phase !== "order" || this.visit !== visit || !Object.hasOwn(DEFAULT_PRICES, id)) return;
      this.basket[id] = Math.max(0, Math.min(9, (this.basket[id] || 0) + amount));
    }

    clearBasket(visit, now) {
      this.tick(now);
      if (this.phase === "order" && this.visit === visit) this.basket = {};
    }

    serve(visit, now) {
      this.tick(now);
      if (this.phase !== "order" || this.visit !== visit) return null;
      const visitor = this.visitor;
      const total = this.total;
      if (total > visitor.budget + (visitor.extraBudget || 0)) {
        return { error: "Khách thấy giá quá cao. Bớt topping hoặc chọn Từ chối bán." };
      }

      const { stars, reasons } = scoreOrder(visitor, this.basket, this.orderDeadline - now, total);
      const review = {
        kind: "review", day: this.day, visitor, stars, total, reasons,
        text: stars === 5 ? visitor.praise : `${reasons.join(". ")}.`,
      };
      this.revenue += total;
      this.reviews.push(review);
      this.feed.push(review);
      if (visitor.id === "phien") this.phienReview = review;
      this.completeVisit(review, now);
      return review;
    }

    refuse(visit, now) {
      this.tick(now);
      if (this.phase !== "order" || this.visit !== visit) return;
      let text = "Khách gật đầu rồi đi tìm quán khác.";
      if (this.visitor.id === "phien") {
        this.phienRefusals++;
        text = this.day === 3 ? "‘Thôi chị để dép ở đây. Mai ghé tiếp.’" : "‘Chưa bán thì thôi. Mai chị quay lại!’";
        this.feed.push({ kind: "post", day: this.day, visitor: this.visitor, text });
      }
      this.completeVisit({ kind: "refused", visitor: this.visitor, day: this.day, text }, now);
    }

    completeVisit(entry, now) {
      this.last = entry;
      this.history.push(entry);
      this.phase = "feedback";
      this.feedbackDeadline = Math.min(now + 8_000, this.dayDeadline);
    }

    advanceOrder(now) {
      if (this.position + 1 < this.visitors.length && now < this.dayDeadline) {
        this.position++;
        this.openOrder(now);
        return;
      }
      this.basket = {};
      if (this.day < 3) this.phase = "dayEnd";
      else {
        this.phase = "final";
        this.finalDeadline = Math.min(now + 25_000, this.startedAt + FINAL_LIMIT);
      }
    }

    next(expectedPhase, visit, now) {
      this.tick(now);
      if (this.phase !== expectedPhase || this.visit !== visit) return;
      if (this.phase === "feedback") this.advanceOrder(now);
      else if (this.phase === "dayEnd") this.openDay(this.day + 1, now);
      else if (this.phase === "final") this.finish(now);
    }

    tick(now) {
      while (this.phase !== "idle" && this.phase !== "ended") {
        if (this.phase === "order" && now >= this.orderDeadline) {
          this.completeVisit({
            kind: "timeout", visitor: this.visitor, day: this.day, text: "Khách chờ hết giờ rồi rời quầy.",
          }, this.orderDeadline);
        } else if (this.phase === "feedback" && now >= this.feedbackDeadline) {
          this.advanceOrder(this.feedbackDeadline);
        } else if (this.phase === "dayEnd" && now >= this.dayDeadline) {
          this.openDay(this.day + 1, this.dayDeadline);
        } else if (this.phase === "final" && now >= this.finalDeadline) {
          this.finish(this.finalDeadline);
        } else break;
      }
    }

    finish(now) {
      const vip = this.phienRefusals > 0 && this.phienReview?.stars >= 4;
      this.ending = vip ? "vip" : this.phienRefusals === 3 ? "slippers" : "sleep";
      this.duration = Math.max(0, Math.min(now - this.startedAt, RUN_TIME));
      this.phase = "ended";
    }
  }

  globalThis.Goblin = { Game, INGREDIENTS, DEFAULT_PRICES, ENDINGS, BASE_PRICE, SHOP_COST, RUN_TIME };
})();
