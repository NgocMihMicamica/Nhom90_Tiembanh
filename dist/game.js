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
      story: "Một khách từng bị từ chối quay lại, ăn món hợp vị và giữ ghế làm khách ruột của quán.",
    },
    slippers: {
      name: "Mai Đấu Lại",
      icon: "↺",
      tone: "pink",
      hint: "Có một vị khách quyết tâm ghé đủ ba ngày.",
      story: "Ba ngày chưa mua được bánh, vị khách để dép giữ chỗ rồi hẹn ngày mai quay lại.",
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
      line: "Cho em ổ trứng với tương cà nha. Em phải chừa mấy nghìn đi xe về.",
      praise: "Đúng đơn rồi, em vẫn còn tiền xe. Cảm ơn ạ!",
      critique: "Em ăn được ạ. Lần sau quán để ý giúp em phần em ghi bên dưới nhé.",
      refusal: "Dạ, em chạy ra đầu hẻm mua tạm. Sắp tới giờ xe rồi.",
      timeout: "Xe em tới rồi. Em đi trước ạ!",
      expensive: "Nếu lấy ổ này thì em hết tiền xe mất. Quán tính lại giúp em được không?",
    },
    studentReturn: {
      budget: 24,
      order: { sausage: 1, egg: 1, ketchup: 1 }, main: ["sausage", "egg"],
      line: "Hôm nay em lấy ổ cũ, thêm xúc xích nhé. Vẫn tương cà ạ.",
      praise: "Có thêm xúc xích mà vẫn kịp xe. May quá, em chưa ăn gì từ sáng!",
    },
    neighbor: {
      id: "neighbor", name: "Cô hàng xóm", avatar: "neighbor", tone: "peach", budget: 27,
      order: { cha: 2, herbs: 1 }, main: ["cha"], forbidden: ["chili"],
      line: "Cháu cho cô hai phần chả, một phần rau mùi. Đừng cho tương ớt nhé, cô mua hộ người nhà.",
      praise: "Mở ra đúng hai phần chả, không có tương ớt. Cảm ơn cháu nhớ lời cô dặn.",
      critique: "Cô ghi lại chỗ chưa vừa ý rồi. Bữa sau cháu xem kỹ đơn giùm cô nhé.",
      refusal: "Ừ, vậy để cô ghé hàng khác. Cô còn phải mang bánh về nhà.",
      timeout: "Cô phải về trước. Bữa khác cô ghé nhé, cháu.",
      expensive: "Ổ này cao hơn tiền cô đem theo. Cháu bớt một món được không?",
    },
    viewer: {
      id: "viewer", name: "Bạn xem clip", avatar: "viewer", tone: "yellow", budget: 31,
      order: { lapxuong: 1, pearls: 2, chili: 1 }, main: ["lapxuong"],
      line: "Lướt clip thấy bánh mì trân châu. Cho mình lạp xưởng, hai phần trân châu với tương ớt, thử coi!",
      praise: "Ủa, trân châu với lạp xưởng hợp thiệt. Phải gửi vô nhóm cho tụi nó thử!",
      critique: "Lên clip nhìn ngon ghê, tới lượt mình thì hơi hụt hẫng. Mình ghi lý do bên dưới nha.",
      refusal: "Vậy hôm nay chỉ coi clip thôi. Mình đi kiếm món khác thử vậy.",
      timeout: "Sắp hết giờ nghỉ rồi. Mình chạy trước nha!",
      expensive: "Ủa, giá này quá ngân sách của mình rồi. Bớt topping được không?",
    },
    phien: {
      id: "phien", name: "Chị Phiến", avatar: "phien", tone: "pink", budget: 35, extraBudget: 5,
      order: { pate: 2, pearls: 3, mayo: 1 }, main: ["pate"],
      line: "Khoan, để chị bật máy! Hai phần pâté, ba phần trân châu, một phần mayo nha em.",
      praise: "Ba phần trân châu đủ hết. Cắn nghe giòn vậy là chị giữ nguyên đoạn này!",
      critique: "Chị quay thật ăn thật nha em. Có chỗ chị muốn em chỉnh, chị ghi ở dưới nè.",
      timeout: "Ủa, chị quay xong cả clip đứng đợi rồi. Bữa sau chị ghé nha!",
      expensive: "Khoan em, ổ này vượt tiền chị tính rồi. Bớt phần nào cho chị dễ chốt coi.",
    },
    deft: {
      id: "deft", name: "Deft", game: "LoL", avatar: "deft", tone: "green", budget: 20,
      order: { egg: 1, ketchup: 1 }, main: ["egg"],
      line: "Một ổ trứng với tương cà cho mình nhé. Trước giờ tập mình hay gọi món quen.",
      praise: "Đúng món mình gọi rồi. Bánh vẫn ấm, cảm ơn bạn nhé.",
      critique: "Mình mong ổ bánh giống món quen hơn một chút. Mình có ghi phần cần chỉnh ở dưới.",
      refusal: "Ừ, mình tìm chỗ khác ăn tạm. Cảm ơn bạn nhé.",
      timeout: "Mình phải vào tập rồi. Mình đi trước nhé.",
      expensive: "Mình tính chi ít hơn một chút. Bạn bớt giúp mình một phần được không?",
    },
    faker: {
      id: "faker", name: "Faker", game: "LoL", avatar: "faker", tone: "pink", budget: 35, extraBudget: 5,
      order: { pate: 2, pearls: 3, mayo: 1 }, main: ["pate"],
      line: "Pâté hai phần, trân châu ba phần, mayo một phần. Mình muốn thử đúng tỉ lệ này.",
      praise: "Ba phần trân châu mà vẫn rõ vị pâté. Tỉ lệ này ổn.",
      critique: "Mình ghi lại điểm cần chỉnh. Lần sau có thể thử lại với đúng điều kiện ban đầu.",
      timeout: "Hết thời gian rồi. Lần sau mình đến sớm hơn.",
      expensive: "Giá này vượt mức mình dự tính. Mình xem lại số phần nhé.",
    },
    "lai-bang": {
      id: "lai-bang", name: "Lai Bâng", game: "Liên Quân", avatar: "lai-bang", tone: "peach", budget: 27,
      order: { cha: 2, herbs: 1 }, main: ["cha"], forbidden: ["chili"],
      line: "Hai phần chả, một rau mùi, bỏ tương ớt nha. Anh em đang giục vào trận rồi!",
      praise: "Đủ chả, không lẫn cay. Chuẩn bài, kịp vào trận với anh em luôn!",
      critique: "Nhịp này hơi lệch rồi. Mình ghi chỗ cần sửa, pha sau làm chuẩn nha!",
      refusal: "Rồi, quán chưa nhận đơn thì mình đổi đường nha. Hẹn bữa khác!",
      timeout: "Anh em vào trận rồi. Mình chạy trước nha!",
      expensive: "Kèo này cao hơn tiền mình đem. Bớt topping rồi chốt nhanh nha?",
    },
    adc: {
      id: "adc", name: "ADC", game: "Liên Quân", avatar: "adc", tone: "yellow", budget: 31,
      order: { lapxuong: 1, pearls: 2, chili: 1 }, main: ["lapxuong"],
      line: "Cho mình lạp xưởng, hai phần trân châu và một tương ớt. Kèo này nghe khó, cứ thử xem.",
      praise: "Tưởng trân châu sẽ lấn vị lạp xưởng. Ai dè hai món đi chung được. Kèo này có lời.",
      critique: "Kèo lạ thì được. Mình ghi chỗ bị lệch, lần sau cứ chốt đúng đơn ban đầu là ổn.",
      refusal: "Kèo này chưa chốt được rồi. Mình sang hàng khác xem sao.",
      timeout: "Chờ thêm thì trễ mất. Mình rút nhé.",
      expensive: "Tổng này vượt tiền mình tính. Đổi bớt một phần rồi tính lại kèo nhé.",
    },
  };

  const REGULAR_VISITORS = [VISITORS.student, VISITORS.neighbor, VISITORS.viewer];
  const ESPORTS_IDS = ["faker", "deft", "lai-bang", "adc"];
  const DRAW_SIZE = 10;
  const LEAD_STORIES = {
    phien: {
      returns: [
        "Hôm qua chị chờ hụt. Hôm nay chị nói nhanh nè, đúng ổ hôm qua cho chị nha!",
        "Ủa, em tưởng chị quên hả? Chị mang tripod luôn rồi. Cho chị đúng ổ cũ!",
        "Hôm nay chị mang cả ghế. Tới lượt ổ trân châu thì hú chị nha em!",
      ],
      refusals: [
        "Ủa, mới bật máy đã hết lượt chị hả? Được, mai chị ghé!",
        "Hai bữa rồi nha em. Mai chị tự mang ghế, khỏi sợ hết chỗ.",
        "Chị để dép ở đây nha. Mai chị tới, khỏi hỏi chị có quay lại không!",
      ],
      update: "Chị lên clip rồi nha. Nhớ nghe đoạn cắn bánh, đừng chỉ ngó trân châu.",
      vipUpdate: "Mai chừa cho chị ghế đó nha. Giờ chỗ đặt tripod chị thuộc lòng rồi.",
      criticalUpdate: "Chị ghim chỗ cần sửa trong review rồi nha. Bữa nào làm ổ khác cho chị coi!",
      endings: {
        vip: "Chị Phiến ghi tên mình lên chiếc ghế nhựa trước quán. Từ mai chị có chỗ ngồi cố định, còn bạn có một khách ruột biết quay clip.",
        slippers: "Ba ngày chưa mua được bánh, Chị Phiến để dép cạnh cửa rồi dặn: ‘Mai cứ mở bình thường. Chị có mặt.’",
      },
    },
    faker: {
      returns: [
        "Hôm qua mình chưa kịp gọi. Hôm nay cho mình đúng tỉ lệ cũ nhé.",
        "Mình thử lại đơn hôm qua nhé. Giữ nguyên số phần là được.",
        "Hôm nay mình đến sớm hơn một chút. Vẫn ổ pâté trân châu hôm trước nhé.",
      ],
      refusals: [
        "Hiểu rồi. Mai mình ghé sớm hơn.",
        "Vậy mình thử lại ngày mai. Mình sẽ gọi cùng một đơn.",
        "Vậy hôm nay mình dừng ở đây. Mai mình lại xếp hàng.",
      ],
      update: "Lần sau mình muốn gọi lại đúng công thức đó.",
      vipUpdate: "Mình giữ ghế này nhé. Lần sau cứ làm đúng tỉ lệ cũ là được.",
      criticalUpdate: "Mình đã ghi phần cần chỉnh vào review. Lần sau muốn thử lại cùng công thức.",
      endings: {
        vip: "Faker ghi tên mình lên chiếc ghế nhựa trước quán. Từ mai, sau giờ tập, anh có chỗ ngồi quen và bạn có một khách ruột gọi đúng một combo.",
        slippers: "Ba ngày chưa mua được bánh, Faker để đôi dép cạnh cửa để giữ chỗ rồi hẹn: ‘Mai mình lại xếp hàng. Cho mình lượt đầu nhé.’",
      },
    },
  };

  function shuffle(items, random) {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const other = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[other]] = [shuffled[other], shuffled[i]];
    }
    return shuffled;
  }

  function makeGuestDraw(random = Math.random) {
    const draws = Array(DRAW_SIZE).fill(null);
    const players = shuffle(ESPORTS_IDS, random);
    const offsets = Array.from({ length: DRAW_SIZE - players.length }, (_, index) => index + 1);
    const slots = shuffle(offsets, random).slice(0, players.length).sort((a, b) => a - b);
    // Start with a regular run and reserve a regular run between esports draws.
    slots.forEach((slot, index) => { draws[slot + index] = players[index]; });
    return draws;
  }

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
    constructor(prices, random = Math.random) {
      this.prices = normalizePrices(prices);
      this.random = random;
      this.phase = "idle";
      this.day = 1;
      this.revenue = 0;
      this.basket = {};
      this.feed = [];
      this.reviews = [];
      this.history = [];
      this.leadRefusals = 0;
      this.leadReview = null;
      this.leadUpdatePosted = false;
      this.regularQueue = [];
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

    start(now, player = null) {
      if (this.phase !== "idle") return;
      this.lead = player === "faker" ? VISITORS.faker : VISITORS.phien;
      this.story = LEAD_STORIES[this.lead.id];
      this.cameo = player !== "faker" && ESPORTS_IDS.includes(player) ? VISITORS[player] : null;
      this.cameoDay = this.cameo ? (this.random() < 0.5 ? 2 : 3) : null;
      this.startedAt = now;
      this.openDay(1, now);
    }

    openDay(day, now) {
      this.day = day;
      this.position = 0;
      if (day > 1 && this.leadReview && !this.leadUpdatePosted) {
        const update = this.leadReview.stars < 4 ? this.story.criticalUpdate
          : this.leadRefusals ? this.story.vipUpdate : this.story.update;
        this.feed.push({
          kind: "update", visitor: this.lead, day, text: update,
        });
        this.leadUpdatePosted = true;
      }

      this.visitors = [];
      if (day === 1) this.visitors.push(this.nextRegularVisitor(), this.lead);
      else {
        if (!this.leadReview) this.visitors.push(this.returningLead());
        if (day === this.cameoDay) this.visitors.push(this.cameo);
        while (this.visitors.length < 2) this.visitors.push(this.nextRegularVisitor());
        if (this.leadReview && day === this.cameoDay && this.random() < 0.5) this.visitors.reverse();
      }
      this.openOrder(now);
    }

    nextRegularVisitor() {
      if (!this.regularQueue.length) {
        this.regularQueue = shuffle(REGULAR_VISITORS, this.random);
        if (this.regularQueue[0].id === this.lastRegularId) this.regularQueue.push(this.regularQueue.shift());
      }
      const visitor = this.regularQueue.shift();
      this.lastRegularId = visitor.id;
      return visitor.id === "student" && this.reviews.some(review => review.visitor.id === "student")
        ? { ...visitor, ...VISITORS.studentReturn }
        : visitor;
    }

    returningLead() {
      return { ...this.lead, line: this.story.returns[Math.min(2, this.leadRefusals)] };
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
        return { error: `${visitor.name} · “${visitor.expensive}”` };
      }

      const { stars, reasons } = scoreOrder(visitor, this.basket, this.orderDeadline - now, total);
      const review = {
        kind: "review", day: this.day, visitor, stars, total, reasons,
        text: stars === 5 ? visitor.praise : visitor.critique,
      };
      this.revenue += total;
      this.reviews.push(review);
      this.feed.push(review);
      if (visitor.id === this.lead.id) this.leadReview = review;
      this.completeVisit(review, now);
      return review;
    }

    refuse(visit, now) {
      this.tick(now);
      if (this.phase !== "order" || this.visit !== visit) return;
      let text = this.visitor.refusal;
      if (this.visitor.id === this.lead.id) {
        this.leadRefusals++;
        text = this.story.refusals[this.leadRefusals - 1];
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
            kind: "timeout", visitor: this.visitor, day: this.day, text: this.visitor.timeout,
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
      const vip = this.leadRefusals > 0 && this.leadReview?.stars >= 4;
      this.ending = vip ? "vip" : this.leadRefusals === 3 ? "slippers" : "sleep";
      this.endingStory = this.story.endings[this.ending] ?? ENDINGS[this.ending].story;
      this.duration = Math.max(0, Math.min(now - this.startedAt, RUN_TIME));
      this.phase = "ended";
    }
  }

  globalThis.Goblin = { Game, INGREDIENTS, DEFAULT_PRICES, ENDINGS, BASE_PRICE, SHOP_COST, RUN_TIME, ESPORTS_IDS, DRAW_SIZE, makeGuestDraw };
})();
