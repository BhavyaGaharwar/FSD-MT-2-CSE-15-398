const Order = require("../models/Order");
const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");

// @desc    Place a new order
// @route   POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const { userName, products } = req.body;

  if (!userName || !Array.isArray(products) || products.length === 0) {
    return res.status(400).json({
      message: "userName and a non-empty products array are required"
    });
  }

  let totalAmount = 0;
  const orderProducts = [];
  const productsToUpdate = [];

  for (const item of products) {
    if (!item.productId || !item.quantity || item.quantity <= 0) {
      return res.status(400).json({
        message: "Each item must include a valid productId and quantity greater than zero"
      });
    }

    const product = await Product.findById(item.productId);
    if (!product) {
      return res.status(404).json({
        message: `Product not found for ID: ${item.productId}`
      });
    }

    if (product.stock < item.quantity) {
      return res.status(400).json({
        message: `Insufficient stock for ${product.productName}. Available: ${product.stock}`
      });
    }

    totalAmount += product.price * item.quantity;

    orderProducts.push({
      productId: product._id,
      productName: product.productName,
      price: product.price,
      quantity: item.quantity
    });

    productsToUpdate.push({ product, quantity: item.quantity });
  }

  // Deduct stock after all items pass availability checks
  for (const entry of productsToUpdate) {
    entry.product.stock -= entry.quantity;
    await entry.product.save();
  }

  const order = await Order.create({
    userName,
    products: orderProducts,
    totalAmount,
    orderStatus: "Placed"
  });

  res.status(201).json(order);
});

// @desc    Retrieve all orders
// @route   GET /api/orders
const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find();
  res.status(200).json(orders);
});

// @desc    Retrieve order by ID
// @route   GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.status(200).json(order);
});

// @desc    Update order status to Shipped or Delivered
// @route   PUT /api/orders/:id/status
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus } = req.body;
  const allowedStatuses = ["Shipped", "Delivered"];

  if (!orderStatus || !allowedStatuses.includes(orderStatus)) {
    return res.status(400).json({
      message: "orderStatus must be either 'Shipped' or 'Delivered'"
    });
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  order.orderStatus = orderStatus;
  await order.save();

  res.status(200).json(order);
});

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus
};