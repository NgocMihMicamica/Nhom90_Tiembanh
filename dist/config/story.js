import { RULES } from "./rules.js";

export const BASES = Object.freeze({
  sponge: { name: "Bông lan", short: "Bông lan", price: 25, day: 1 },
  chocolate: { name: "Sô-cô-la", short: "Sô-cô-la", price: 35, day: 2 },
  matcha: { name: "Matcha", short: "Matcha", price: 45, day: 3 },
});

export const TOPPINGS = Object.freeze({
  cream: { name: "Kem tươi", short: "Kem", price: 10, day: 1 },
  strawberry: { name: "Dâu tây", short: "Dâu", price: 15, day: 1 },
  sauce: { name: "Sốt sô-cô-la", short: "Sốt choco", price: 15, day: 2 },
  sprinkles: { name: "Kẹo cốm", short: "Kẹo cốm", price: 20, day: 3 },
});

export const DAYS = [
  {
    name: "Khai trương", duration: 60, interval: 11, goal: 80,
    dialogue: [
      ["grandma", "Thư của bà", "Bà để chìa khóa dưới chậu hoa giấy. Mở lò lên nhé con, khu phố vẫn nhớ mùi bánh nhà mình."],
      ["bo", "Mèo Bơ", "Chủ nhà cho mình 5 ngày để giữ tiệm. Bác Hùng sắp tới rồi. Chiếc đầu tiên, Bơ làm cùng cậu!"],
    ],
  }, {
    name: "Mở thực đơn", duration: 65, interval: 10.5, goal: 130, unlock: "Cốt sô-cô-la và sốt sô-cô-la",
    dialogue: [["hung", "Bác Hùng", "Hôm qua bác mang bánh về, cháu nhà bác ăn sạch. Hôm nay thêm sô-cô-la cho bọn nhỏ được không?"]],
  }, {
    name: "Khách VIP", duration: 70, interval: 9, goal: 190, unlock: "Cốt matcha và kẹo cốm",
    dialogue: [
      ["victor", "Chef Victor", "SweetCorp có thể làm cả trăm chiếc trong một buổi sáng. Cậu định theo kịp bằng chiếc lò bé xíu đó à?"],
      ["bo", "Mèo Bơ", "Cho ông ấy ngửi thử mẻ matcha mới đi! Khách VIP ghé tiệm hôm nay đấy. Họ vội, nhưng tip rất hậu."],
    ],
  }, {
    name: "Nhà phê bình", duration: 75, interval: 8.5, goal: 250,
    dialogue: [["bo", "Mèo Bơ", "Tin nóng! Cô Mai sẽ ghé viết bài về tiệm. Nghe chuông riêng thì ngó ra quầy. Nhớ đối chiếu từng món trong đơn của cô."]],
  }, {
    name: "Lễ hội phố", duration: 80, interval: 8, goal: 320,
    dialogue: [
      ["victor", "Chef Victor", "Hết phiên chợ này chủ nhà sẽ quyết định. Nếu cậu cần người sang lại tiệm, tôi vẫn chờ bên kia phố."],
      ["bo", "Mèo Bơ", "Phố treo đèn rồi kìa! Mình còn một buổi để làm bánh cho những người thương tiệm. Mở cửa thôi."],
    ],
  },
];

export const TUTORIAL_ORDER = ["sponge", ["cream"]];
export const RECIPES = [
  [
    ["sponge", ["strawberry"]], ["sponge", ["cream"]], ["sponge", ["cream"]],
    ["sponge", ["strawberry"]], ["sponge", ["cream"]],
  ], [
    ["chocolate", ["sauce"]], ["sponge", ["strawberry", "cream"]], ["chocolate", ["cream", "strawberry"]],
    ["sponge", ["cream"]], ["chocolate", ["sauce", "strawberry"]], ["sponge", ["sauce"]],
    ["chocolate", ["cream", "sauce"]],
  ], [
    ["matcha", ["sprinkles"]], ["chocolate", ["sauce", "cream"], true], ["sponge", ["strawberry", "sprinkles"]],
    ["matcha", ["cream", "strawberry"]], ["chocolate", ["sprinkles"], true], ["sponge", ["cream"]],
    ["matcha", ["sauce", "sprinkles"]], ["chocolate", ["strawberry"], true],
  ], [
    ["sponge", ["cream", "strawberry"]], ["matcha", ["sprinkles", "sauce"], true], ["chocolate", ["sauce", "cream"]],
    ["matcha", ["cream", "strawberry", "sprinkles"], true], ["sponge", ["strawberry", "sprinkles"]],
    ["chocolate", ["sauce", "sprinkles", "strawberry"]], ["matcha", ["cream", "sprinkles"], true],
  ], [
    ["chocolate", ["sauce", "sprinkles"], "festival"], ["matcha", ["strawberry", "cream", "sprinkles"], true],
    ["sponge", ["cream", "sauce"]], ["matcha", ["sauce", "sprinkles"]],
    ["chocolate", ["cream", "sauce", "strawberry"], true], ["sponge", ["sprinkles", "cream", "strawberry"]],
    ["matcha", ["cream", "sauce", "sprinkles"], true], ["chocolate", ["strawberry", "sprinkles"]],
    ["sponge", ["cream", "strawberry", "sauce"], true],
  ],
];

export const CRITIC_ORDERS = {
  4: ["sponge", ["cream", "strawberry", "sprinkles"]],
  5: ["matcha", ["cream", "strawberry", "sauce"]],
};

export const GUEST_LINES = {
  regular: ["Lò thơm quá, mùi giống hồi bà còn trông tiệm.", "Bác đem về cho cả nhà cùng ăn.", "Bác chờ ở đây nhé, con cứ làm cho cẩn thận."],
  vip: ["Mình sắp có hẹn. Kịp giờ là mình tip thêm!", "Mình có chút thời gian thôi. Nhờ tiệm nhé!", "Bánh này mình mang tới buổi tiệc. Nhớ đúng topping giùm mình!"],
  festival: [`Cả ngõ nhờ tôi mang bánh ra lễ hội. Làm đúng món, tôi gửi tiệm thêm ${RULES.festivalTipBonus} xu nhé!`],
  critic: ["Hôm nay tôi viết về những tiệm bánh của khu phố. Cho tôi thử đúng công thức này nhé."],
};

export const UPGRADES = [
  { id: "level2", name: "Lò nướng Lv.2", description: "Bánh chín sau 3,75 giây. Áp dụng cho mọi lò.", price: 80, symbol: "♨" },
  { id: "decor", name: "Trang trí tiệm", description: "Mọi khách kiên nhẫn hơn 15%.", price: 90, symbol: "✿" },
  { id: "oven", name: "Lò nướng thứ hai", description: "Nướng hai chiếc cùng lúc.", price: 120, symbol: "♨♨" },
  { id: "level3", name: "Lò nướng Lv.3", description: "Chín sau 2,75 giây, giữ vùng xanh 5 giây. Cần Lò Lv.2.", price: 150, symbol: "✦" },
];

export const ENDINGS = {
  true: {
    name: "Huyền thoại Góc Phố",
    story: "Bài báo của Cô Mai lên trang nhất. Cả phố xếp hàng dưới giàn hoa giấy, còn Chef Victor qua tiệm xin mua một chiếc. Trong lá thư mới, bà viết: « Bà ngửi thấy mùi bánh từ tận đây. Tự hào về con lắm. »",
    hint: "Qua 5 ngày, thu ít nhất 1.150 xu, giữ 4 Tim trở lên và làm hài lòng Cô Mai ở cả hai lượt.",
  },
  good: {
    name: "Tiệm bánh ấm áp",
    story: "Tiền thuê đã đủ. Sáng hôm sau Bác Hùng vẫn tới đúng giờ, mang theo một giỏ dâu. Bạn gom hai chiếc ghế trước hiên ra, còn Mèo Bơ nằm sưởi nắng bên cửa.",
    hint: "Qua 5 ngày với ít nhất 2 Tim và chưa đủ điều kiện mở Huyền thoại Góc Phố.",
  },
  neutral: {
    name: "Nhượng quyền SweetCorp",
    story: "Tiền bánh đủ trang trải, nhưng những chiếc ghế trước hiên dần trống. Bạn ký thỏa thuận của SweetCorp. Mèo Bơ ngồi nhìn chiếc biển mới được treo lên.",
    hint: "Qua 5 ngày và còn đúng 1 Tim.",
  },
  bad: {
    name: "Tạm đóng cửa",
    story: "Bạn tắt lò và kéo cửa. Mèo Bơ tha chiếc tạp dề của bà tới bên chân bạn. Ngày hôm nay có thể bắt đầu lại.",
    hint: "Hết Tim hoặc thiếu lợi nhuận vào cuối một ngày.",
  },
};
