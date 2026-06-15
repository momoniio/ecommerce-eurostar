const checkoutService = require('../services/checkoutService');

function checkout(req, res) {
  try {
    const order = checkoutService.checkout(req.body, req.user.id);
    res.status(201).json(order);
  } catch (error) {
    res.status(error.status || 500).json({ message: error.message || 'Internal server error' });
  }
}

module.exports = {
  checkout,
};
