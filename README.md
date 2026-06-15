# E-Commerce Eurostar REST API

A lightweight e-commerce REST API built with JavaScript and Express. It provides JWT-based authentication and an in-memory checkout flow with payment-method rules.

## Description

This API allows consumers to register, log in, and perform authenticated checkouts against a pre-seeded in-memory catalog. All data (users and products) lives in memory — no database is required. The checkout endpoint enforces payment-method rules and applies a discount when paying with cash.

## Installation

1. Clone the repository:

```bash
git clone https://github.com/momoniio/ecommerce-eurostar.git
cd ecommerce-eurostar
```

2. Install dependencies:

```bash
npm install
```

## How to Run

Start the server:

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

The API runs on `http://localhost:3000` by default. Set the `PORT` environment variable to use a different port.

## Rules

- **Authentication**: Only authenticated users (with a valid JWT token) can perform checkout.
- **Payment methods**: Checkout accepts only `cash` or `credit_card`.
- **Cash discount**: Paying with `cash` applies a **10% discount** on the order subtotal.
- **In-memory storage**: All users and products are stored in memory. Data resets when the server restarts.
- **Endpoints**: The API exposes exactly four endpoints — register, login, checkout, and healthcheck.

## Existent Data

### Users (password for all: `password123`)

| ID | Email               | Name            |
|----|---------------------|-----------------|
| 1  | alice@example.com   | Alice Johnson   |
| 2  | bob@example.com     | Bob Smith       |
| 3  | carol@example.com   | Carol Williams  |

### Products

| ID | Name                 | Price   | Stock |
|----|----------------------|---------|-------|
| 1  | Wireless Headphones  | $79.99  | 50    |
| 2  | Smart Watch          | $199.99 | 30    |
| 3  | USB-C Hub            | $34.99  | 100   |

## How to Use the REST API

Base URL: `http://localhost:3000`

### 1. Healthcheck

Check that the server is running.

```bash
curl http://localhost:3000/healthcheck
```

**Response (200):**

```json
{
  "status": "ok",
  "timestamp": "2026-06-15T10:00:00.000Z"
}
```

### 2. Register

Create a new user account and receive a JWT token.

```bash
curl -X POST http://localhost:3000/register \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"newuser@example.com\", \"password\": \"mypassword\", \"name\": \"New User\"}"
```

**Response (201):**

```json
{
  "user": {
    "id": 4,
    "email": "newuser@example.com",
    "name": "New User"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 3. Login

Authenticate with an existing account and receive a JWT token.

```bash
curl -X POST http://localhost:3000/login \
  -H "Content-Type: application/json" \
  -d "{\"email\": \"alice@example.com\", \"password\": \"password123\"}"
```

**Response (200):**

```json
{
  "user": {
    "id": 1,
    "email": "alice@example.com",
    "name": "Alice Johnson"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 4. Checkout

Place an order. Requires a valid JWT token in the `Authorization` header.

**Cash payment (10% discount applied):**

```bash
curl -X POST http://localhost:3000/checkout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d "{\"items\": [{\"productId\": 1, \"quantity\": 2}, {\"productId\": 3, \"quantity\": 1}], \"paymentMethod\": \"cash\"}"
```

**Credit card payment (no discount):**

```bash
curl -X POST http://localhost:3000/checkout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d "{\"items\": [{\"productId\": 2, \"quantity\": 1}], \"paymentMethod\": \"credit_card\"}"
```

**Response (201):**

```json
{
  "orderId": 1718445600000,
  "userId": 1,
  "items": [
    {
      "productId": 1,
      "name": "Wireless Headphones",
      "price": 79.99,
      "quantity": 2,
      "lineTotal": 159.98
    },
    {
      "productId": 3,
      "name": "USB-C Hub",
      "price": 34.99,
      "quantity": 1,
      "lineTotal": 34.99
    }
  ],
  "paymentMethod": "cash",
  "subtotal": 194.97,
  "discount": 19.5,
  "total": 175.47,
  "createdAt": "2026-06-15T10:00:00.000Z"
}
```

### Error Responses

| Status | Scenario                                      |
|--------|-----------------------------------------------|
| 400    | Missing fields, invalid payment method, insufficient stock |
| 401    | Missing, invalid, or expired JWT token        |
| 404    | Product not found                             |
| 409    | Email already registered                      |

## Project Structure

```
src/
├── controllers/     # Request handlers
├── middleware/      # JWT authentication
├── models/          # In-memory data stores
├── routes/          # Route definitions
├── services/        # Business logic
├── app.js           # Express app setup
└── index.js         # Server entry point
```
