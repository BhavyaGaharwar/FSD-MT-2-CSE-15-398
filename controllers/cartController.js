const Cart = require("../models/Cart");
const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");

// @desc    Add a product to cart
// @route   POST /api/cart
const addToCart = asyncHandler(async (req, res) => {
  const { userName, productId, quantity } = req.body;

  if (!userName || !productId) {
    return res.status(400).json({ message: "userName and productId are required" });
  }
  if (quantity === undefined || typeof quantity !== "number" || quantity <= 0) {
    return res.status(400).json({ message: "Quantity must be greater than zero" });
  }

  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  const existingItem = await Cart.findOne({ userName, productId });
  const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;

  if (product.stock < newQuantity) {
    return res.status(400).json({
      message: `Insufficient stock. Available stock: ${product.stock}`
    });
  }

  if (existingItem) {
    existingItem.quantity = newQuantity;
    await existingItem.save();
    return res.status(200).json(existingItem);
  }

  const cartItem = await Cart.create({
    userName,
    productId,
    quantity
  });

  res.status(201).json(cartItem);
});

// @desc    Retrieve cart items of a user
// @route   GET /api/cart/:userName
const getCartByUser = asyncHandler(async (req, res) => {
  const cartItems = await Cart.find({ userName: req.params.userName }).populate("productId");
  res.status(200).json(cartItems);
});

// @desc    Update product quantity in cart
// @route   PUT /api/cart/:id
const updateCartQuantity = asyncHandler(async (req, res) => {
  const { quantity } = req.body;

  if (quantity === undefined || typeof quantity !== "number" || quantity <= 0) {
    return res.status(400).json({ message: "Quantity must be greater than zero" });
  }

  const cartItem = await Cart.findById(req.params.id);
  if (!cartItem) {
    return res.status(404).json({ message: "Cart item not found" });
  }

  const product = await Product.findById(cartItem.productId);
  if (!product) {
    return res.status(404).json({ message: "Associated product not found" });
  }

  if (product.stock < quantity) {
    return res.status(400).json({
      message: `Insufficient stock. Available stock: ${product.stock}`
    });
  }

  cartItem.quantity = quantity;
  await cartItem.save();

  res.status(200).json(cartItem);
});

// @desc    Remove an item from cart
// @route   DELETE /api/cart/:id
const removeCartItem = asyncHandler(async (req, res) => {
  const deletedItem = await Cart.findByIdAndDelete(req.params.id);

  if (!deletedItem) {
    return res.status(404).json({ message: "Cart item not found" });
  }

  res.status(200).json({ message: "Item removed from cart" });
});

module.exports = {
  addToCart,
  getCartByUser,
  updateCartQuantity,
  removeCartItem
};