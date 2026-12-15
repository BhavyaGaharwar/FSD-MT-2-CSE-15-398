const express = require("express");
const router = express.Router();
const {
  addToCart,
  getCartByUser,
  updateCartQuantity,
  removeCartItem
} = require("../controllers/cartController");

// POST /api/cart
router.post("/", addToCart);

// GET /api/cart/:userName
router.get("/:userName", getCartByUser);

// PUT /api/cart/:id & DELETE /api/cart/:id
router.route("/:id")
  .put(updateCartQuantity)
  .delete(removeCartItem);

module.exports = router;