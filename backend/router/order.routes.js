const router = require("express").Router();
const {
  createOrder,
  getOrders,
  getOrder,
  acceptOrder,
  deliverOrder,
  cancelOrder,
  payOrder,
} = require("../controller/order.controller");
const { verifyToken, checkRole } = require("../middleware/auth");

router.use(verifyToken);

// Foydalanuvchi va admin
router.post("/", checkRole("user", "admin"), createOrder);
router.get("/", getOrders);
router.get("/:id", getOrder);
router.put("/:id/cancel", cancelOrder);
router.put("/:id/pay", payOrder);

// Faqat admin
router.put("/:id/accept", checkRole("admin"), acceptOrder);
router.put("/:id/deliver", checkRole("admin"), deliverOrder);

module.exports = router;
