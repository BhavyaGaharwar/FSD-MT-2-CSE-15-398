const express = require("express");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const router = express.Router();

// Add product to cart
router.post("/items", async (req, res) => {
    try {
        const { userId, productId, quantity = 1 } = req.body;

        if (!userId || !productId ||
            !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Invalid input"
            });
        }

        const product = await Product.findById(productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        let cart = await Cart.findOne({ userId });

        if (!cart) {
            cart = new Cart({
                userId,
                items: []
            });
        }

        const item = cart.items.find(
            i => i.product.toString() === productId
        );

        const newQuantity = item
            ? item.quantity + quantity
            : quantity;

        if (newQuantity > product.stock) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        if (item) {
            item.quantity = newQuantity;
        } else {
            cart.items.push({
                product: productId,
                quantity
            });
        }

        await cart.save();

        res.status(201).json({
            message: "Product added to cart",
            cart
        });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// View cart
router.get("/:userId", async (req, res) => {
    try {
        const cart = await Cart.findOne({
            userId: req.params.userId
        }).populate("items.product");

        res.json(cart || {
            userId: req.params.userId,
            items: []
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update quantity
router.put("/items/:productId", async (req, res) => {
    try {
        const { userId, quantity } = req.body;

        if (!userId || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                message: "Invalid input"
            });
        }

        const product = await Product.findById(req.params.productId);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        if (quantity > product.stock) {
            return res.status(400).json({
                message: "Insufficient stock"
            });
        }

        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        const item = cart.items.find(
            i => i.product.toString() === req.params.productId
        );

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        item.quantity = quantity;

        await cart.save();

        res.json({
            message: "Cart updated successfully",
            cart
        });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Remove item from cart
router.delete("/items/:productId", async (req, res) => {
    try {
        const userId = req.query.userId;

        const cart = await Cart.findOne({ userId });

        if (!cart) {
            return res.status(404).json({
                message: "Cart not found"
            });
        }

        cart.items = cart.items.filter(
            i => i.product.toString() !== req.params.productId
        );

        await cart.save();

        res.json({
            message: "Product removed from cart"
        });

    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// Clear entire cart
router.delete("/:userId", async (req, res) => {
    try {
        await Cart.findOneAndDelete({
            userId: req.params.userId
        });

        res.json({
            message: "Cart cleared successfully"
        });

    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;