const express = require('express');
const router = express.Router();
const auth = require('../middeware/auth.middleware');
const adminOnly = require('../middeware/role.middleware');
const { readJson, writeJson } = require('../utils/json')
const { v4: uuid } = require('uuid');

const ORDER_PATH = './data/orders.json';

router.get('/all', auth, adminOnly, (req, res) => {
  const orders = readJson(ORDER_PATH);
  res.json(orders);
});

router.get('/', auth, (req, res) => {
  const orders = readJson(ORDER_PATH);
  const userOrders = orders.filter(o => o.userId === req.user.id);
  res.json(userOrders);
});

router.get('/:id', auth, (req, res) => {
  const orders = readJson(ORDER_PATH);
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (order.userId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied' });
  }

  res.json(order);
});

router.post('/', auth, (req, res) => {
  const { productIds } = req.body;
  if (!productIds || !Array.isArray(productIds)) {
    return res.status(400).json({ message: 'productIds array is required' });
  }

  const newOrder = {
    id: uuid(),
    userId: req.user.id,
    productIds,
    createdAt: new Date().toISOString(),
  };

  const orders = readJson(ORDER_PATH);
  orders.push(newOrder);
  writeJson(ORDER_PATH, orders);

  res.status(201).json(newOrder);
});

module.exports = router;
