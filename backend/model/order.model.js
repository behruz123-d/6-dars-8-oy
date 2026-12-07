const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    // Buyurtma paytidagi ma'lumotlar saqlanadi (keyin narx o'zgarsa ham buyurtma o'zgarmaydi)
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: "" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: { type: [orderItemSchema], required: true },
    totalPrice: { type: Number, required: true },
    phone: { type: String, required: [true, "Telefon raqam kiritilishi shart"], trim: true },
    address: { type: String, required: [true, "Manzil kiritilishi shart"], trim: true },
    note: { type: String, trim: true, default: "" },
    // To'lov: cash = naqd (yetkazilganda), card = karta orqali
    paymentMethod: { type: String, enum: ["cash", "card"], default: "cash" },
    paymentStatus: { type: String, enum: ["unpaid", "paid", "refunded"], default: "unpaid" },
    paidAt: Date,
    // pending -> accepted -> delivered   (cancelled: bekor qilingan)
    status: {
      type: String,
      enum: ["pending", "accepted", "delivered", "cancelled"],
      default: "pending",
    },
    acceptedAt: Date,
    deliveredAt: Date,
    cancelledAt: Date,
    cancelledBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
