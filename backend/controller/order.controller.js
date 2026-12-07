const mongoose = require("mongoose");
const Order = require("../model/order.model");
const Cart = require("../model/cart.model");
const Product = require("../model/products.model");

const STATUSES = ["pending", "accepted", "delivered", "cancelled"];

const format = (req, order) => {
  const obj = order.toObject ? order.toObject() : order;
  const host = `${req.protocol}://${req.get("host")}`;
  obj.items = obj.items.map((i) => ({
    ...i,
    imageUrl: i.image ? `${host}${i.image}` : "",
    subtotal: i.price * i.quantity,
  }));
  return obj;
};

// Bekor qilingan buyurtmadagi mahsulotlar omborga qaytariladi
const restoreStock = (items) =>
  Promise.all(
    items.map((i) =>
      i.product
        ? Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })
        : null
    )
  );

// POST /api/orders   body: { phone, address, note, paymentMethod: 'cash' | 'card' }
// Savatdagi mahsulotlardan buyurtma yaratadi va savatni tozalaydi.
// (Stock savatga qo'shilganda allaqachon kamaygan, shuning uchun bu yerda qayta kamaymaydi.)
exports.createOrder = async (req, res) => {
  try {
    const phone = String(req.body.phone || "").trim();
    const address = String(req.body.address || "").trim();
    const note = String(req.body.note || "").trim();
    const paymentMethod = req.body.paymentMethod ?? "cash";

    if (!phone || !address) {
      return res.status(400).json({ message: "phone va address kiritilishi shart" });
    }
    if (!["cash", "card"].includes(paymentMethod)) {
      return res.status(400).json({ message: "paymentMethod 'cash' yoki 'card' bo'lishi kerak" });
    }

    // Savatni atomik tarzda "olamiz" va bo'shatamiz (ikki marta bosilsa ham bitta buyurtma bo'ladi)
    const cart = await Cart.findOneAndUpdate(
      { user: req.user._id, "items.0": { $exists: true } },
      { $set: { items: [] } }
    );
    if (!cart) return res.status(400).json({ message: "Savat bo'sh" });

    const oldItems = cart.items.map((i) => ({ product: i.product, quantity: i.quantity }));

    try {
      const products = await Product.find({
        _id: { $in: oldItems.map((i) => i.product) },
      }).select("name price image");
      const map = new Map(products.map((p) => [String(p._id), p]));

      // Bazadan o'chirilgan mahsulotlar buyurtmaga kirmaydi
      const items = oldItems
        .filter((i) => map.has(String(i.product)))
        .map((i) => {
          const p = map.get(String(i.product));
          return {
            product: p._id,
            name: p.name,
            price: p.price,
            quantity: i.quantity,
            image: p.image,
          };
        });

      if (items.length === 0) {
        return res.status(400).json({ message: "Savatdagi mahsulotlar topilmadi" });
      }

      const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
      const order = await Order.create({
        user: req.user._id,
        items,
        totalPrice,
        phone,
        address,
        note,
        paymentMethod,
      });

      res.status(201).json(format(req, order));
    } catch (error) {
      // Xato bo'lsa savatni qaytarib qo'yamiz
      await Cart.updateOne({ user: req.user._id }, { $set: { items: oldItems } });
      throw error;
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders?status=pending&page=1&limit=10
// Oddiy foydalanuvchi faqat o'z buyurtmalarini, admin hammasini ko'radi.
exports.getOrders = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);

    const filter = {};
    if (req.user.role !== "admin") filter.user = req.user._id;
    if (req.query.status) {
      if (!STATUSES.includes(req.query.status)) {
        return res.status(400).json({ message: `status quyidagilardan biri bo'lishi kerak: ${STATUSES.join(", ")}` });
      }
      filter.status = req.query.status;
    }

    const total = await Order.countDocuments(filter);
    if (total === 0) {
      return res.json({ message: "Buyurtmalar topilmadi", total: 0, page, pages: 0, orders: [] });
    }

    const orders = await Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.json({
      total,
      page,
      pages: Math.ceil(total / limit),
      orders: orders.map((o) => format(req, o)),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/orders/:id
exports.getOrder = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID noto'g'ri" });
    }
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) return res.status(404).json({ message: "Buyurtma topilmadi" });

    const ownerId = String(order.user._id || order.user);
    if (req.user.role !== "admin" && ownerId !== String(req.user._id)) {
      return res.status(403).json({ message: "Bu buyurtma sizniki emas" });
    }
    res.json(format(req, order));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Admin uchun holatni o'zgartirish (pending -> accepted -> delivered)
const changeStatus = (from, to, dateField, errorText) => async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID noto'g'ri" });
    }
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, status: from },
      { status: to, [dateField]: new Date() },
      { new: true }
    );
    if (!order) {
      const exists = await Order.findById(req.params.id);
      if (!exists) return res.status(404).json({ message: "Buyurtma topilmadi" });
      return res.status(400).json({ message: `${errorText} (hozirgi holat: ${exists.status})` });
    }
    res.json(format(req, order));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/orders/:id/accept   (admin) buyurtmani qabul qilish
exports.acceptOrder = changeStatus(
  "pending",
  "accepted",
  "acceptedAt",
  "Faqat yangi (pending) buyurtmani qabul qilish mumkin"
);

// PUT /api/orders/:id/deliver  (admin) yetkazib berildi
// Naqd buyurtma yetkazilganda to'langan hisoblanadi. Karta bilan buyurtma oldindan to'langan bo'lishi kerak.
exports.deliverOrder = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID noto'g'ri" });
    }
    const order = await Order.findOneAndUpdate(
      {
        _id: req.params.id,
        status: "accepted",
        $or: [{ paymentMethod: "cash" }, { paymentStatus: "paid" }],
      },
      { status: "delivered", deliveredAt: new Date(), paymentStatus: "paid" },
      { new: true }
    );

    if (!order) {
      const exists = await Order.findById(req.params.id);
      if (!exists) return res.status(404).json({ message: "Buyurtma topilmadi" });
      if (exists.status !== "accepted") {
        return res.status(400).json({
          message: `Faqat qabul qilingan (accepted) buyurtmani yetkazildi deb belgilash mumkin (hozirgi holat: ${exists.status})`,
        });
      }
      return res.status(400).json({ message: "Karta orqali to'lanmagan buyurtmani yetkazib bo'lmaydi" });
    }

    if (!order.paidAt) {
      order.paidAt = new Date();
      await order.save();
    }
    res.json(format(req, order));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/orders/:id/pay   (buyurtma egasi) karta orqali to'lash
// DEMO: haqiqiy to'lov tizimi (Click / Payme) ulanmagan. Keyinchalik to'lov
// tasdiqlangandan keyingina shu yerda paymentStatus "paid" qilinadi.
exports.payOrder = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID noto'g'ri" });
    }
    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Buyurtma topilmadi" });
    if (String(existing.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "Bu buyurtma sizniki emas" });
    }
    if (existing.paymentMethod !== "card") {
      return res.status(400).json({ message: "Bu buyurtma naqd to'lov bilan, yetkazilganda to'lanadi" });
    }

    const order = await Order.findOneAndUpdate(
      {
        _id: req.params.id,
        paymentMethod: "card",
        paymentStatus: "unpaid",
        status: { $in: ["pending", "accepted"] },
      },
      { paymentStatus: "paid", paidAt: new Date() },
      { new: true }
    );

    if (!order) {
      const msg =
        existing.paymentStatus === "paid"
          ? "Buyurtma allaqachon to'langan"
          : "Bekor qilingan yoki yetkazilgan buyurtmani to'lab bo'lmaydi";
      return res.status(400).json({ message: msg });
    }
    res.json(format(req, order));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/orders/:id/cancel   buyurtmani bekor qilish
// Foydalanuvchi: faqat o'zining pending buyurtmasini. Admin: pending yoki accepted.
exports.cancelOrder = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "ID noto'g'ri" });
    }
    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Buyurtma topilmadi" });

    const isAdmin = req.user.role === "admin";
    if (!isAdmin && String(existing.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "Bu buyurtma sizniki emas" });
    }

    const allowed = isAdmin ? ["pending", "accepted"] : ["pending"];

    // Holat shartli, atomik o'zgartiriladi (stock ikki marta qaytib ketmasligi uchun)
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, status: { $in: allowed } },
      { status: "cancelled", cancelledAt: new Date(), cancelledBy: req.user._id },
      { new: true }
    );

    if (!order) {
      const msg =
        existing.status === "cancelled"
          ? "Buyurtma allaqachon bekor qilingan"
          : existing.status === "delivered"
          ? "Yetkazilgan buyurtmani bekor qilib bo'lmaydi"
          : "Qabul qilingan buyurtmani faqat admin bekor qila oladi";
      return res.status(400).json({ message: msg });
    }

    await restoreStock(order.items);

    // Oldindan to'langan bo'lsa, pul qaytariladi deb belgilanadi
    if (order.paymentStatus === "paid") {
      order.paymentStatus = "refunded";
      await order.save();
    }
    res.json(format(req, order));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
