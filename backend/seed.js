// Namuna ma'lumotlarni bazaga qo'shish:  npm run seed
// Qayta ishga tushirsangiz ham takrorlanmaydi (bor mahsulotlar o'tkazib yuboriladi).
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Category = require("./model/category.model");
const Product = require("./model/products.model");

const data = [
  {
    category: "Texnikalar",
    description: "Televizor, quloqchin, soat va boshqa texnikalar",
    products: [
      {
        name: "Artel LED televizor",
        price: 2990000,
        stock: 12,
        image: "/uploads/1796296109329.png",
        description: "Yorqin LED ekran, HDMI va USB ulanishi. Uy va ofis uchun qulay televizor.",
      },
      {
        name: "Simsiz quloqchin Pro",
        price: 690000,
        stock: 25,
        description: "Shovqinni bostiruvchi Bluetooth quloqchin",
      },
      {
        name: "Smart soat Fit 5",
        price: 850000,
        stock: 15,
        description: "Yurak urishi va qadam sanagich, 7 kun batareya",
      },
    ],
  },
  {
    category: "Smartfonlar",
    description: "Eng yangi smartfonlar",
    products: [
      { name: "Samsung Galaxy A55 8/256", price: 4800000, stock: 12, description: "6.6 dyuym AMOLED ekran, 50 MP kamera" },
      { name: "iPhone 15 128GB", price: 10900000, stock: 6, description: "A16 Bionic protsessor, 48 MP kamera" },
      { name: "Xiaomi Redmi Note 13 8/256", price: 2900000, stock: 20, description: "120 Hz AMOLED ekran, 108 MP kamera" },
    ],
  },
  {
    category: "Noutbuklar",
    description: "Ish, o'qish va o'yin uchun noutbuklar",
    products: [
      {
        name: "ASUS ROG Strix Gaming",
        price: 28990000,
        stock: 4,
        image: "/uploads/1796295897350.png",
        description: "O'yin uchun kuchli ASUS ROG Strix noutbuki, RGB yoritilgan klaviatura va ekran.",
      },
      {
        name: "Lenovo Legion Gaming",
        price: 24500000,
        stock: 5,
        image: "/uploads/1796295928652.png",
        description: "Lenovo Legion o'yin noutbuki: kuchli sovutish tizimi va RGB yoritgich.",
      },
      {
        name: "Lenovo Legion Pro",
        price: 32900000,
        stock: 3,
        image: "/uploads/1796295948182.png",
        description: "Professional o'yin va dizayn uchun Lenovo Legion Pro, RGB klaviatura, Windows 11.",
      },
      {
        name: "Samsung Galaxy Book 6 Ultra",
        price: 38900000,
        stock: 3,
        image: "/uploads/1796295992546.png",
        description: "32 GB RAM, 1 TB SSD, 3K AMOLED 120 Hz ekran, NVIDIA GeForce RTX 5060 (2026 model).",
      },
      {
        name: "Apple MacBook Pro",
        price: 24900000,
        stock: 6,
        image: "/uploads/1796296013761.png",
        description: "Apple MacBook Pro: yengil, tez va uzoq ishlaydigan batareya. Kumush va qora ranglarda.",
      },
      {
        name: "Apple MacBook Pro Space Black",
        price: 31500000,
        stock: 4,
        image: "/uploads/1796296040096.png",
        description: "Apple MacBook Pro, Space Black rangida. Professional ish va ijod uchun.",
      },
    ],
  },
  {
    category: "Maishiy texnika",
    description: "Uy uchun kerakli texnikalar",
    products: [
      {
        name: "Premier konditsioner",
        price: 5290000,
        stock: 9,
        image: "/uploads/1796296094710.png",
        description: "Premier konditsioneri: xonani tez sovutadi va isitadi, jim ishlaydi.",
      },
      {
        name: "Artel HD 316FN Eco-Frost sovutgich",
        price: 4590000,
        stock: 7,
        image: "/uploads/1796296135426.png",
        description:
          "Umumiy hajmi 243 litr (muzlatkich kamerasi 55 litr), Eco Frost texnologiyasi, 3 yil kafolat.",
      },
      {
        name: "Artel mikroto'lqinli pech 20 L",
        price: 1290000,
        stock: 14,
        image: "/uploads/1796296212990.png",
        description: "Hajmi 20 litr, quvvati 700 Vt, muzdan tushirish funksiyasi, 3 yil kafolat.",
      },
    ],
  },
];

// Oldin qo'shilgan rasmsiz namuna mahsulotlar (haqiqiylari bilan almashtirildi)
const OLD_PLACEHOLDERS = [
  'Smart TV 50" 4K',
  "Lenovo IdeaPad 3 15",
  "HP 255 G9",
  "ASUS Vivobook 16",
  "Samsung muzlatgich 350 L",
  "LG kir yuvish mashinasi 7 kg",
  "Changyutgich Arnica 2000W",
];

(async () => {
  await connectDB();

  // Eski namuna mahsulotlarni tozalash (faqat rasmsiz bo'lsa)
  const old = await Product.deleteMany({
    $or: [
      { image: /^\/uploads\/namuna-/ },
      { image: /^\/uploads\/17950156\d+\.png$/ },
      { name: { $in: OLD_PLACEHOLDERS }, image: "" },
    ],
  });
  if (old.deletedCount) console.log(`- ${old.deletedCount} ta eski namuna mahsulot o'chirildi`);
  for (const name of ["Mevalar", "Sut mahsulotlari", "Non mahsulotlari", "Tabiat", "Neon dizayn"]) {
    const c = await Category.findOne({ name });
    if (c && (await Product.countDocuments({ category: c._id })) === 0) await c.deleteOne();
  }

  for (const group of data) {
    let category = await Category.findOne({ name: group.category });
    if (!category) category = await Category.create({ name: group.category, description: group.description });

    for (const p of group.products) {
      const exists = await Product.findOne({ name: p.name, category: category._id });
      if (!exists) {
        await Product.create({ image: "", ...p, category: category._id });
        console.log(`+ ${p.name}`);
      }
    }
  }

  console.log("Seed tugadi");
  await mongoose.disconnect();
})();
