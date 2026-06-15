const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const JWT_SECRET = process.env.JWT_SECRET || 'ecommerce-eurostar-secret-key';
const JWT_EXPIRES_IN = '1h';

function register({ email, password, name }) {
  if (!email || !password || !name) {
    throw { status: 400, message: 'Email, password, and name are required' };
  }

  if (userModel.findByEmail(email)) {
    throw { status: 409, message: 'Email already registered' };
  }

  const user = userModel.create({ email, password, name });
  const token = generateToken(user);

  return { user, token };
}

function login({ email, password }) {
  if (!email || !password) {
    throw { status: 400, message: 'Email and password are required' };
  }

  const user = userModel.findByEmail(email);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    throw { status: 401, message: 'Invalid email or password' };
  }

  const safeUser = userModel.findById(user.id);
  const token = generateToken(safeUser);

  return { user: safeUser, token };
}

function generateToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

module.exports = {
  register,
  login,
};
