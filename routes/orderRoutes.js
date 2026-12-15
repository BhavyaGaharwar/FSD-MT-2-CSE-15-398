const express = require("express");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");

const router = express.Router();

// Place an order
router.post("/", async (req, res) => {
    try {
        const { userId } = req.body;

        if (!userId) {
            return res.status(400).json({
                message: "userId is required"
            });
        }

        const cart = await Cart.findOne({ userId })
            .populate("items.product");

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                message: "Cart is empty"
            });
        }

        // Check stock availability
        for (const item of cart.items) {
            if (!item.product ||
                item.product.stock < item.quantity) {
                return res.status(400).json({
                    message: "Insufficient stock"
                });
            }
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of cart.items) {
            const product = item.product;

            totalAmount += product.price * item.quantity;

            orderItems.push({
                product: product._id,
                productName: product.productName,
                price: product.price,
                quantity: item.quantity
            });
        }

        // Reduce product stock
        for (const item of cart.items) {
            await Product.findByIdAndUpdate(
                item.product._id,
                { $inc: { stock: -item.quantity } }
            );
        }

        const order = new Order({
            userId,
            items: orderItems,
            totalAmount
        });

        await order.save();

        // Clear cart
        await Cart.findByIdAndDelete(cart._id);

        res.status(201).json({
            message: "Order placed successfully",
            order
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all orders
router.get("/", async (req, res) => {
    try {
        const filter = req.query.userId
            ? { userId: req.query.userId }
            : {};

        const orders = await Order.find(filter);

        res.json(orders);

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get order by ID
router.get("/:id", async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json(order);

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Update order status
router.patch("/:id/status", async (req, res) => {
    try {
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true, runValidators: true }
        );

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        res.json({
            message: "Order status updated",
            order
        });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

module.exports = router;