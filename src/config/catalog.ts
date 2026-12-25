// Danh mục pet, vật phẩm, phòng. Ảnh pet là PNG riêng; vật phẩm lấy từ atlas 4×4
// (thứ tự theo art/README.md, hàng trên xuống, trái sang phải).
import type { Bi } from "../i18n/lang";

export type Rarity = "basic" | "rare" | "special" | "legend";
export type Need = "food" | "energy" | "clean" | "fun";

export interface SpeciesDef {
  id: string;
  name: Bi;
  price: number;
  rarity: Rarity;
  personality: Bi;
  // Hai sở thích được khám phá qua hoạt động.
  interests: [Bi, Bi];
  activity: Bi;
  activityHint: Bi;
}

export const SPECIES: SpeciesDef[] = [
  {
    id: "01-pink-rabbit",
    name: { en: "Peach Bunny", vi: "Thỏ Đào" },
    price: 100,
    rarity: "basic",
    personality: { en: "A bit lazy, dryly funny", vi: "Hơi lười, hài khô" },
    interests: [{ en: "Carrots", vi: "Cà rốt" }, { en: "Hopping", vi: "Nhảy" }],
    activity: { en: "Catch the carrot", vi: "Bắt cà rốt" },
    activityHint: { en: "Tap the carrot when it hops out.", vi: "Chạm vào cà rốt khi nó nhảy ra." },
  },
  {
    id: "02-teal-cat",
    name: { en: "Fluffy Cat", vi: "Mèo Bông" },
    price: 300,
    rarity: "basic",
    personality: { en: "Curious, quiet", vi: "Tò mò, ít lời" },
    interests: [{ en: "Tail-tapping", vi: "Đuôi chạm đồ" }, { en: "Mystery boxes", vi: "Hộp bí ẩn" }],
    activity: { en: "Guess what's in the box", vi: "Đoán đồ sau hộp" },
    activityHint: { en: "Tap the box that has something inside.", vi: "Chạm vào hộp có món đồ bên trong." },
  },
  {
    id: "03-purple-cat",
    name: { en: "Striped Cat", vi: "Mèo Sọc" },
    price: 500,
    rarity: "basic",
    personality: { en: "Puzzled, unbothered", vi: "Ngơ ngác, tỉnh bơ" },
    interests: [{ en: "Spot the difference", vi: "Tìm điểm khác" }, { en: "Naps", vi: "Ngủ trưa" }],
    activity: { en: "Spot the difference", vi: "Tìm điểm khác nhau" },
    activityHint: { en: "Tap the spot that's different.", vi: "Chạm vào ô có khác biệt." },
  },
  {
    id: "04-green-unicorn",
    name: { en: "Sprout Bear", vi: "Gấu Mầm" },
    price: 1000,
    rarity: "rare",
    personality: { en: "Shy, gentle", vi: "Nhút nhát, dịu dàng" },
    interests: [{ en: "Slow breathing", vi: "Thở chậm" }, { en: "Honey", vi: "Mật ong" }],
    activity: { en: "Breathe with the ring", vi: "Thở theo vòng tròn" },
    activityHint: { en: "Hold while the ring grows, release as it shrinks.", vi: "Giữ chạm khi vòng to lên, thả khi vòng nhỏ lại." },
  },
  {
    id: "05-yellow-penguin",
    name: { en: "Butter Penguin", vi: "Chim Bơ" },
    price: 1500,
    rarity: "rare",
    personality: { en: "Clumsy, eager", vi: "Vụng về, nhiệt tình" },
    interests: [{ en: "Sliding", vi: "Trượt" }, { en: "Catching stars", vi: "Bắt sao" }],
    activity: { en: "Catch the stars", vi: "Bắt ngôi sao" },
    activityHint: { en: "Tap falling stars. Missing is fine.", vi: "Chạm vào sao rơi; trượt cũng không sao." },
  },
  {
    id: "06-blue-axolotl",
    name: { en: "Cloud Axolotl", vi: "Kỳ Giông Mây" },
    price: 2000,
    rarity: "rare",
    personality: { en: "Cheerful, dreamy", vi: "Vui vẻ, mơ màng" },
    interests: [{ en: "Bubbles", vi: "Bong bóng" }, { en: "Colors", vi: "Màu sắc" }],
    activity: { en: "Pop the matching bubbles", vi: "Chạm bong bóng theo màu" },
    activityHint: { en: "Tap the bubbles that match the sample.", vi: "Chạm bong bóng cùng màu với mẫu." },
  },
  {
    id: "07-banana",
    name: { en: "Banana Bub", vi: "Chuối Chu" },
    price: 3000,
    rarity: "special",
    personality: { en: "Funny, often slips", vi: "Hài hước, hay trượt" },
    interests: [{ en: "Balance", vi: "Thăng bằng" }, { en: "Slipping", vi: "Trượt chuối" }],
    activity: { en: "Keep your balance", vi: "Giữ thăng bằng" },
    activityHint: { en: "Tap left and right to keep it upright.", vi: "Chạm trái/phải để chuối không ngã." },
  },
  {
    id: "08-watermelon",
    name: { en: "Round Melon", vi: "Dưa Tròn" },
    price: 4000,
    rarity: "special",
    personality: { en: "Calm, few words", vi: "Điềm tĩnh, nói ít" },
    interests: [{ en: "Rolling slowly", vi: "Lăn chậm" }, { en: "Cool water", vi: "Nước mát" }],
    activity: { en: "Roll along the path", vi: "Lăn qua đường vẽ" },
    activityHint: { en: "Tap to roll slowly along the path.", vi: "Chạm để dưa lăn chậm theo đường." },
  },
  {
    id: "09-tire",
    name: { en: "Rolling Wheel", vi: "Bánh Xe Lăn" },
    price: 6000,
    rarity: "special",
    personality: { en: "Energetic", vi: "Hiếu động" },
    interests: [{ en: "Collecting", vi: "Nhặt vật" }, { en: "Racing", vi: "Đua" }],
    activity: { en: "Collect items for 30 seconds", vi: "Nhặt vật trong 30 giây" },
    activityHint: { en: "Tap falling items to collect them.", vi: "Chạm vào vật rơi để nhặt." },
  },
  {
    id: "10-rice-cooker",
    name: { en: "Warm Rice Cooker", vi: "Nồi Cơm Ấm" },
    price: 10000,
    rarity: "legend",
    personality: { en: "Warm, a little sleepy", vi: "Ấm áp, hơi buồn ngủ" },
    interests: [{ en: "Warmth", vi: "Hơi ấm" }, { en: "Cooking", vi: "Nấu ăn" }],
    activity: { en: "Arrange the ingredients", vi: "Xếp nguyên liệu" },
    activityHint: { en: "Drag ingredients into the pot.", vi: "Kéo nguyên liệu vào nồi đúng chỗ." },
  },
];

export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));

export interface ItemDef {
  id: string;
  name: Bi;
  kind: "food" | "care" | "toy" | "furniture" | "accessory" | "reward";
  // Vị trí trong atlas (col, row) — 0..3.
  atlas: "furniture" | "care" | "accessory";
  cell: [number, number];
  coinPrice: number;
  description: Bi;
}

const d = (en: string, vi: string): Bi => ({ en, vi });

export const ITEMS: ItemDef[] = [
  // Atlas 05 — nội thất
  { id: "sofa", name: d("Plaid Sofa", "Sofa kẻ"), kind: "furniture", atlas: "furniture", cell: [0, 0], coinPrice: 300, description: d("A cozy seat for the whole house.", "Chỗ ngồi ấm cho cả nhà.") },
  { id: "armchair", name: d("Lilac Armchair", "Ghế bành tím"), kind: "furniture", atlas: "furniture", cell: [1, 0], coinPrice: 300, description: d("A soft chair for resting.", "Ghế mềm để ngồi nghỉ.") },
  { id: "coffee-table", name: d("Wood Coffee Table", "Bàn trà gỗ"), kind: "furniture", atlas: "furniture", cell: [2, 0], coinPrice: 150, description: d("A plain wooden table.", "Bàn trà gỗ mộc.") },
  { id: "pet-bed", name: d("Lilac Pet Bed", "Giường pet tím"), kind: "furniture", atlas: "furniture", cell: [3, 0], coinPrice: 200, description: d("A snug bed for naps.", "Giường êm cho giấc ngủ.") },
  { id: "bathtub", name: d("Lilac Bathtub", "Bồn tắm tím"), kind: "furniture", atlas: "furniture", cell: [0, 1], coinPrice: 250, description: d("A small bathtub.", "Bồn tắm nhỏ.") },
  { id: "litter-tray", name: d("Sage Litter Tray", "Khay vệ sinh xanh"), kind: "furniture", atlas: "furniture", cell: [1, 1], coinPrice: 120, description: d("A tidy litter tray.", "Khay vệ sinh gọn gàng.") },
  { id: "lamp", name: d("Amber Lamp", "Đèn cam"), kind: "furniture", atlas: "furniture", cell: [2, 1], coinPrice: 100, description: d("A soft amber glow.", "Đèn ánh cam dịu.") },
  { id: "cabinet", name: d("Wood Cabinet", "Tủ gỗ"), kind: "furniture", atlas: "furniture", cell: [3, 1], coinPrice: 200, description: d("A small wooden cabinet.", "Tủ gỗ nhỏ.") },
  { id: "rug-orange", name: d("Orange Rug", "Thảm cam"), kind: "furniture", atlas: "furniture", cell: [0, 2], coinPrice: 120, description: d("A hand-knit rug.", "Thảm đan tay.") },
  { id: "rug-cream", name: d("Cream Rug", "Thảm kem"), kind: "furniture", atlas: "furniture", cell: [1, 2], coinPrice: 120, description: d("A fluffy cream rug.", "Thảm bông mềm.") },
  { id: "cactus", name: d("Cactus Pot", "Chậu xương rồng"), kind: "furniture", atlas: "furniture", cell: [2, 2], coinPrice: 80, description: d("A small potted cactus.", "Chậu cây nhỏ.") },
  { id: "bookshelf", name: d("Bookshelf", "Kệ sách"), kind: "furniture", atlas: "furniture", cell: [3, 2], coinPrice: 220, description: d("A shelf with many books.", "Kệ sách nhiều tầng.") },
  { id: "food-stand", name: d("Food Stand", "Bệ bát ăn"), kind: "furniture", atlas: "furniture", cell: [0, 3], coinPrice: 80, description: d("Raises the food bowl.", "Bệ nâng bát ăn.") },
  { id: "water-bowl", name: d("Water Bowl", "Bát nước"), kind: "furniture", atlas: "furniture", cell: [1, 3], coinPrice: 40, description: d("A bowl of fresh water.", "Bát nước sạch.") },
  { id: "yellow-blanket", name: d("Yellow Blanket", "Chăn vàng"), kind: "furniture", atlas: "furniture", cell: [2, 3], coinPrice: 120, description: d("A warm yellow blanket.", "Chăn ấm màu vàng.") },
  { id: "memory-chest", name: d("Memory Chest", "Rương kỷ vật"), kind: "furniture", atlas: "furniture", cell: [3, 3], coinPrice: 250, description: d("Keeps the house's keepsakes.", "Cất kỷ niệm của nhà.") },
  // Atlas 06 — ăn, chăm sóc, chơi
  { id: "kibble", name: d("Kibble", "Bát hạt"), kind: "food", atlas: "care", cell: [0, 0], coinPrice: 5, description: d("Main meal. +50 food.", "Khẩu phần hạt, +50 no bụng.") },
  { id: "veg-rice", name: d("Veggie Rice", "Cơm rau củ"), kind: "food", atlas: "care", cell: [1, 0], coinPrice: 5, description: d("A veggie rice meal.", "Khẩu phần cơm rau củ.") },
  { id: "carrot", name: d("Carrot", "Cà rốt"), kind: "food", atlas: "care", cell: [2, 0], coinPrice: 3, description: d("A crunchy snack. +15 food, +5 fun.", "Ăn vặt giòn ngọt.") },
  { id: "peach", name: d("Peach", "Quả đào"), kind: "food", atlas: "care", cell: [3, 0], coinPrice: 3, description: d("A juicy snack.", "Ăn vặt mọng nước.") },
  { id: "milk", name: d("Milk", "Sữa"), kind: "food", atlas: "care", cell: [0, 1], coinPrice: 3, description: d("Warm milk.", "Sữa ấm.") },
  { id: "fish-cake", name: d("Fish Cake", "Bánh cá"), kind: "food", atlas: "care", cell: [1, 1], coinPrice: 3, description: d("A small fish cake.", "Bánh cá nhỏ.") },
  { id: "shampoo", name: d("Shampoo", "Dầu gội"), kind: "care", atlas: "care", cell: [2, 1], coinPrice: 0, description: d("A gentle shampoo.", "Dầu gội nhẹ.") },
  { id: "soap", name: d("Soap", "Xà phòng"), kind: "care", atlas: "care", cell: [3, 1], coinPrice: 0, description: d("Basic soap, free.", "Xà phòng cơ bản miễn phí.") },
  { id: "brush", name: d("Brush", "Bàn chải"), kind: "care", atlas: "care", cell: [0, 2], coinPrice: 0, description: d("A soft brush.", "Chải lông mềm.") },
  { id: "purple-towel", name: d("Purple Towel", "Khăn tím"), kind: "care", atlas: "care", cell: [1, 2], coinPrice: 0, description: d("A fluffy towel.", "Khăn bông mềm.") },
  { id: "shovel", name: d("Scoop", "Xẻng dọn"), kind: "care", atlas: "care", cell: [2, 2], coinPrice: 0, description: d("For cleaning up.", "Dọn vật thể.") },
  { id: "decor-poop", name: d("Mess", "Vật thể cần dọn"), kind: "care", atlas: "care", cell: [3, 2], coinPrice: 0, description: d("Needs cleaning.", "Vật thể cần dọn.") },
  { id: "striped-ball", name: d("Striped Ball", "Bóng sọc"), kind: "toy", atlas: "care", cell: [0, 3], coinPrice: 40, description: d("A ball to play with.", "Bóng để chơi.") },
  { id: "yarn", name: d("Yarn Ball", "Cuộn len"), kind: "toy", atlas: "care", cell: [1, 3], coinPrice: 40, description: d("Yarn to bat around.", "Len để vờn.") },
  { id: "feather-wand", name: d("Feather Wand", "Cần lông vũ"), kind: "toy", atlas: "care", cell: [2, 3], coinPrice: 60, description: d("A feather teaser.", "Cần lông vũ.") },
  { id: "memory-book", name: d("Memory Book", "Sổ kỷ niệm"), kind: "reward", atlas: "care", cell: [3, 3], coinPrice: 0, description: d("Records your memories.", "Ghi lại các kỷ niệm.") },
  // Atlas 07 — phụ kiện và phần thưởng
  { id: "bucket-hat", name: d("Bucket Hat", "Mũ bucket"), kind: "accessory", atlas: "accessory", cell: [0, 0], coinPrice: 120, description: d("A round-brim hat.", "Mũ vành tròn.") },
  { id: "sleep-cap", name: d("Sleep Cap", "Mũ ngủ"), kind: "accessory", atlas: "accessory", cell: [1, 0], coinPrice: 120, description: d("A cozy sleep cap.", "Mũ ngủ đáng yêu.") },
  { id: "bow", name: d("Bow", "Nơ"), kind: "accessory", atlas: "accessory", cell: [2, 0], coinPrice: 80, description: d("A small bow.", "Nơ nhỏ.") },
  { id: "scarf", name: d("Scarf", "Khăn quàng"), kind: "accessory", atlas: "accessory", cell: [3, 0], coinPrice: 100, description: d("A warm scarf.", "Khăn quàng ấm.") },
  { id: "glasses", name: d("Glasses", "Kính"), kind: "accessory", atlas: "accessory", cell: [0, 1], coinPrice: 150, description: d("Round glasses.", "Kính tròn.") },
  { id: "bag", name: d("Little Bag", "Túi đeo"), kind: "accessory", atlas: "accessory", cell: [1, 1], coinPrice: 150, description: d("A small bag.", "Túi đeo nhỏ.") },
  { id: "star-necklace", name: d("Star Necklace", "Vòng cổ sao"), kind: "accessory", atlas: "accessory", cell: [2, 1], coinPrice: 200, description: d("A star pendant.", "Vòng cổ hình sao.") },
  { id: "vest", name: d("Vest", "Áo gile"), kind: "accessory", atlas: "accessory", cell: [3, 1], coinPrice: 180, description: d("A cute vest.", "Áo gile xinh.") },
  { id: "coin-icon", name: d("Coin", "Xu"), kind: "reward", atlas: "accessory", cell: [0, 2], coinPrice: 0, description: d("Decoration only.", "Hình trang trí.") },
  { id: "gem-icon", name: d("Gem", "Kim cương"), kind: "reward", atlas: "accessory", cell: [1, 2], coinPrice: 0, description: d("Decoration only.", "Hình trang trí.") },
  { id: "mystery-slime", name: d("Mystery Slime", "Slime bí ẩn"), kind: "reward", atlas: "accessory", cell: [2, 2], coinPrice: 0, description: d("A closed mystery shell.", "Vỏ bí ẩn, không thấy pet bên trong.") },
  { id: "gift-box", name: d("Gift Box", "Hộp quà"), kind: "reward", atlas: "accessory", cell: [3, 2], coinPrice: 0, description: d("A small gift box.", "Hộp quà nhỏ.") },
  { id: "photo-frame", name: d("Photo Frame", "Khung ảnh"), kind: "reward", atlas: "accessory", cell: [0, 3], coinPrice: 0, description: d("A frame for memories.", "Khung ảnh.") },
  { id: "heart", name: d("Heart Sticker", "Sticker trái tim"), kind: "reward", atlas: "accessory", cell: [1, 3], coinPrice: 0, description: d("A heart sticker.", "Hình trái tim.") },
  { id: "sparkle", name: d("Sparkle", "Lấp lánh"), kind: "reward", atlas: "accessory", cell: [2, 3], coinPrice: 0, description: d("A sparkle effect.", "Hiệu ứng lấp lánh.") },
  { id: "bubble", name: d("Bubble", "Bong bóng"), kind: "reward", atlas: "accessory", cell: [3, 3], coinPrice: 0, description: d("A bubble effect.", "Hiệu ứng bong bóng.") },
];

export const ITEMS_BY_ID = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

// Chỗ mặc của từng phụ kiện trên người bé: đầu (đội), mặt (kính), cổ (khăn, túi, vòng, áo).
export const OUTFIT_SLOT: Record<string, "head" | "face" | "neck"> = {
  "bucket-hat": "head",
  "sleep-cap": "head",
  bow: "head",
  glasses: "face",
  scarf: "neck",
  bag: "neck",
  "star-necklace": "neck",
  vest: "neck",
};

export interface RoomDef {
  id: "living-room" | "bedroom" | "bathroom" | "garden";
  name: Bi;
  image: string;
}

export const ROOMS: RoomDef[] = [
  { id: "living-room", name: d("Living Room", "Phòng khách"), image: "art/rooms/01-living-room.png" },
  { id: "bedroom", name: d("Bedroom", "Phòng ngủ"), image: "art/rooms/02-bedroom.png" },
  { id: "bathroom", name: d("Bathroom", "Phòng tắm"), image: "art/rooms/03-bathroom.png" },
  { id: "garden", name: d("Garden", "Sân vườn"), image: "art/rooms/04-garden.png" },
];

export const RARITY_LABEL: Record<Rarity, Bi> = {
  basic: d("Basic", "Cơ bản"),
  rare: d("Rare", "Hiếm"),
  special: d("Special", "Đặc biệt"),
  legend: d("Legend", "Truyền kì"),
};

export const ACTIVE_ROOM_DEFAULT: RoomDef["id"] = "living-room";

// Hàng xóm mẫu — dữ liệu giả, luôn được ghi nhãn trong giao diện.
export const SAMPLE_NEIGHBORS = [
  { id: "sample-1", name: d("Sample Neighbor A", "Hàng xóm mẫu A"), note: d("Sample data, not a real player.", "Đây là dữ liệu mẫu, không phải người chơi thật.") },
  { id: "sample-2", name: d("Sample Neighbor B", "Hàng xóm mẫu B"), note: d("Sample data, not a real player.", "Đây là dữ liệu mẫu, không phải người chơi thật.") },
];
