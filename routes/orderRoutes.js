const express = require("express");
const router = express.Router();
const {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus
} = require("../controllers/orderController");

// POST /api/orders & GET /api/orders
router.route("/")
  .post(createOrder)
  .get(getOrders);

// GET /api/orders/:id
router.get("/:id", getOrderById);

// PUT /api/orders/:id/status
router.put("/:id/status", updateOrderStatus);

module.exports = router;