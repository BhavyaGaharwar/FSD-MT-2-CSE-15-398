const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");

// @desc    Add a new product
// @route   POST /api/products
const createProduct = asyncHandler(async (req, res) => {
  const { productName, category, price, stock, description } = req.body;

  // Check mandatory fields & rules
  if (!productName || !category) {
    return res.status(400).json({ message: "productName and category are required" });
  }
  if (price === undefined || price <= 0) {
    return res.status(400).json({ message: "Price must be greater than zero" });
  }
  if (stock !== undefined && stock < 0) {
    return res.status(400).json({ message: "Stock cannot be negative" });
  }

  const product = await Product.create({
    productName,
    category,
    price,
    stock: stock ?? 0,
    description
  });

  res.status(201).json(product);
});

// @desc    Retrieve all products
// @route   GET /api/products
const getProducts = asyncHandler(async (req, res) => {
  const products = await Product.find();
  res.status(200).json(products);
});

// @desc    Retrieve product by ID
// @route   GET /api/products/:id
const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.status(200).json(product);
});

// @desc    Update product details
// @route   PUT /api/products/:id
const updateProduct = asyncHandler(async (req, res) => {
  const updatedProduct = await Product.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true, runValidators: true } // returns updated doc & checks schema rules
  );

  if (!updatedProduct) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.status(200).json(updatedProduct);
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
const deleteProduct = asyncHandler(async (req, res) => {
  const deletedProduct = await Product.findByIdAndDelete(req.params.id);

  if (!deletedProduct) {
    return res.status(404).json({ message: "Product not found" });
  }

  res.status(200).json({ message: "Product deleted successfully" });
});

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct
};