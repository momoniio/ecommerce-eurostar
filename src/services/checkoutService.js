const productModel = require('../models/productModel');

const VALID_PAYMENT_METHODS = ['cash', 'credit_card'];
const CASH_DISCOUNT_RATE = 0.1;

function checkout({ items, paymentMethod }, userId) {
  if (!items || !Array.isArray(items) || items.length === 0) {
    throw { status: 400, message: 'Items array is required and must not be empty' };
  }

  if (!paymentMethod || !VALID_PAYMENT_METHODS.includes(paymentMethod)) {
    throw {
      status: 400,
      message: 'Payment method must be either "cash" or "credit_card"',
    };
  }

  const orderItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = productModel.findById(item.productId);
    if (!product) {
      throw { status: 404, message: `Product with id ${item.productId} not found` };
    }

    if (!item.quantity || item.quantity < 1) {
      throw { status: 400, message: 'Each item must have a quantity of at least 1' };
    }

    if (product.stock < item.quantity) {
      throw {
        status: 400,
        message: `Insufficient stock for product "${product.name}". Available: ${product.stock}`,
      };
    }

    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;

    orderItems.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      lineTotal,
    });
  }

  let discount = 0;
  if (paymentMethod === 'cash') {
    discount = subtotal * CASH_DISCOUNT_RATE;
  }

  const total = subtotal - discount;

  for (const item of items) {
    productModel.updateStock(item.productId, item.quantity);
  }

  return {
    orderId: Date.now(),
    userId,
    items: orderItems,
    paymentMethod,
    subtotal: round(subtotal),
    discount: round(discount),
    total: round(total),
    createdAt: new Date().toISOString(),
  };
}

function round(value) {
  return Math.round(value * 100) / 100;
}

module.exports = {
  checkout,
};
