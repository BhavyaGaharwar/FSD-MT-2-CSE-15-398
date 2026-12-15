const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    userId: String,

    items: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product"
            },

            productName: String,
            price: Number,
            quantity: Number
        }
    ],

    totalAmount: Number,

    status: {
        type: String,
        default: "Placed"
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Order", orderSchema);