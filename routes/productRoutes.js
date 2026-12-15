const express = require("express");
const router = express.Router();
const {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
} = require("../controllers/productController");

// POST /api/products & GET /api/products
router.route("/")
  .post(createProduct)
  .get(getProducts);

// GET /api/products/:id, PUT /api/products/:id & DELETE /api/products/:id
router.route("/:id")
  .get(getProductById)
  .put(updateProduct)
  .delete(deleteProduct);

module.exports = router;