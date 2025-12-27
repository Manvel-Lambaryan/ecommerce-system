const express = require('express');
const { v4: uuid } = require('uuid');
const { readJson, writeJson } = require('../utils/json');
const auth = require('../middeware/auth.middleware');
const adminOnly = require('../middeware/role.middleware');

const PRODUCT_PATH = './data/products.json';

const router = express.Router();
router.get('/', (req, res) => {
  const products = readJson(PRODUCT_PATH);
  return res.status(200).json({ products });
});


router.get('/:id', (req, res) => {
  const products = readJson(PRODUCT_PATH);
  const { id } = req.params;

  const product = products.find(p => p.id === id);
  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  return res.status(200).json({ product });
});


router.post('/', auth, adminOnly, (req, res) => {
  const products = readJson(PRODUCT_PATH);
  const { name, price, stock } = req.body;

  if (!name || price == null || stock == null) {
    return res.status(400).json({
      message: 'Please send all fields: name, price, stock'
    });
  }

  if (Number(stock) < 1) {
    return res.status(400).json({
      message: 'Stock must be >= 1'
    });
  }

  const existingProduct = products.find(p => p.name === name && p.price === price);

  if (existingProduct) {
    existingProduct.stock += Number(stock);
    writeJson(PRODUCT_PATH, products);

    return res.status(200).json({
      message: 'Product already exists, stock updated',
      product: existingProduct
    });
  }

  const newProduct = {
    id: uuid(),
    name,
    price,
    stock: Number(stock),
    createdAt: new Date().toISOString()
  };

  products.push(newProduct);
  writeJson(PRODUCT_PATH, products);

  return res.status(201).json({
    message: 'Product created successfully',
    product: newProduct
  });
});



router.delete('/:id', auth, adminOnly, (req, res) => {
  const products = readJson(PRODUCT_PATH);
  const { id } = req.params;

  const index = products.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  products.splice(index, 1);
  writeJson(PRODUCT_PATH, products);

  return res.status(200).json({
    message: 'Product deleted successfully'
  });
});


router.patch('/:id', auth, adminOnly, (req, res) => {
  const products = readJson(PRODUCT_PATH);
  const { id } = req.params;

  const index = products.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ message: 'Product not found' });
  }

  products[index] = {
    ...products[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  writeJson(PRODUCT_PATH, products);

  return res.status(200).json({
    message: 'Product updated successfully',
    product: products[index]
  });
});

module.exports = router;