# ☕ Dreams Cafe — Full Stack Restaurant Management System

### A Complete Family Restaurant & Coffee Shop Platform

Modern, full-stack solution for Dreams Cafe — featuring online food ordering for customers, a powerful admin POS & revenue dashboard, and a robust backend API.

---

## 📋 Table of Contents

- [About Dreams Cafe](#-about-dreams-cafe)
- [Project Overview](#-project-overview)
- [Monorepo Structure](#-monorepo-structure)
- [Apps](#-apps)
  - [Server — Backend API](#-server--backend-api)
  - [Client — User Ordering App](#-client--user-ordering-app)
  - [Admin — POS & Revenue Dashboard](#-admin--pos--revenue-dashboard)
- [Getting Started](#-getting-started)
- [Contact & Location](#-contact--location)

---

## 🍽 About Dreams Cafe

**Dreams Cafe** is a family restaurant and coffee shop located in Biratnagar, Morang. We offer a warm dining experience for families along with online food delivery to your doorstep.

| Detail        | Info                                                                 |
| ------------- | -------------------------------------------------------------------- |
| 📍 Location   | Nagarpalika Xeu, Purano Yamaha Showroom, Biratchowk, Morang          |
| 📞 Restaurant | [9814322905](tel:9814322905)                                         |
| 🛵 Delivery   | [9707201255](tel:9707201255) / [9815356356](tel:9815356356)          |
| 🚚 Service    | Online Food Delivery Available                                       |

---

## 🗂 Project Overview

This monorepo contains three independent applications that together power the entire Dreams Cafe ecosystem — from customer ordering to kitchen operations and business analytics.

```
dreams-cafe/
├── server/      # REST API — Backend (Node.js + Express + Prisma)
├── client/      # Customer Web App — Online Ordering (User-facing)
└── admin/       # POS Terminal + Revenue & Management Dashboard
```

---

## 🏗 Monorepo Structure

```
dreams-cafe/
│
├── server/                   # 🔧 Backend API
│   ├── src/
│   │   ├── api/              # Feature modules (menu, orders, auth, etc.)
│   │   ├── common/           # Middleware, utils, services
│   │   ├── prisma/           # DB schema & migrations
│   │   └── index.ts
│   ├── .env.template
│   └── package.json
│
├── client/                   # 🛒 Customer Ordering App
│   ├── src/
│   │   ├── pages/            # Home, Menu, Cart, Checkout, Order Tracking
│   │   ├── components/       # UI components
│   │   └── main.tsx
│   └── package.json
│
└── admin/                    # 🖥 POS + Admin Dashboard
    ├── src/
    │   ├── pages/            # POS Terminal, Orders, Revenue, Menu Manager
    │   ├── components/       # Dashboard widgets, charts, tables
    │   └── main.tsx
    └── package.json
```

---

## 📦 Apps

### 🔧 Server — Backend API

The core backend that powers both the customer app and the admin dashboard. Handles all business logic, database operations, authentication, and order management.

#### Key Responsibilities

- **Menu Management** — CRUD for food items, categories, pricing, availability
- **Order Processing** — Create, update, track, and fulfill orders
- **Authentication** — JWT-based auth for customers and admin staff
- **Delivery Management** — Assign and track delivery orders
- **Revenue Reporting** — Aggregated sales, daily/weekly/monthly reports
- **Table Management** — Dine-in table assignment and status tracking

#### Tech Stack

| Layer         | Technology                  |
| ------------- | --------------------------- |
| Runtime       | Node.js v20+                |
| Language      | TypeScript                  |
| Framework     | Express.js                  |
| ORM           | Prisma (PostgreSQL)         |
| Auth          | JWT + bcrypt                |
| Validation    | Zod                         |
| File Uploads  | Multer + Cloudinary         |
| Email         | Nodemailer                  |
| Logging       | Pino / Winston              |

#### API Modules

```
server/src/api/
├── auth/           # Login, register, token refresh
├── menu/           # Food items, categories, modifiers
├── orders/         # Order lifecycle management
├── delivery/       # Delivery tracking & assignment
├── table/          # Dine-in table sessions
├── revenue/        # Sales analytics & reports
└── healthCheck/    # System health monitoring
```

---

### 🛒 Client — User Ordering App

The customer-facing web application where users can browse the menu, place orders, and track delivery — all from their browser or phone.

#### Key Features

- **🍕 Menu Browsing** — Browse all food and beverage categories with images and prices
- **🛒 Cart & Checkout** — Add items, customize orders, and place orders seamlessly
- **🚚 Online Delivery** — Enter delivery address, choose payment method, and track order
- **📦 Order Tracking** — Real-time status updates from confirmed → preparing → out for delivery → delivered
- **📱 Mobile Responsive** — Optimized for mobile-first ordering experience
- **🔔 Notifications** — Order confirmation and status updates

#### Pages

| Page             | Description                                      |
| ---------------- | ------------------------------------------------ |
| `/`              | Landing page with featured items & promotions    |
| `/menu`          | Full menu with category filters                  |
| `/cart`          | Cart review & item customization                 |
| `/checkout`      | Address, payment, and order confirmation         |
| `/orders/:id`    | Live order tracking page                         |
| `/profile`       | Customer profile & order history                 |

---

### 🖥 Admin — POS & Revenue Dashboard

The internal tool used by Dreams Cafe staff and managers. Combines a Point-of-Sale (POS) terminal for in-person orders with a full business intelligence dashboard.

#### Key Features

##### 🧾 POS Terminal

- Fast item lookup and order entry for dine-in and takeaway
- Table selection and session management
- Real-time kitchen order tickets (KOT)
- Bill splitting and payment processing
- Receipt printing support

##### 📊 Revenue Dashboard

- Daily, weekly, and monthly sales summaries
- Top-selling items and category breakdown
- Order volume trends and peak hour analysis
- Delivery vs dine-in revenue comparison
- Export reports as CSV / PDF

##### 🍽 Menu Manager

- Add, edit, and deactivate menu items
- Manage food categories and item availability
- Upload and update food images
- Set pricing and discount rules

##### 🚴 Delivery Management

- View and assign incoming delivery orders
- Track delivery staff and order status
- Customer contact and address details

#### Pages

| Page              | Description                                   |
| ----------------- | --------------------------------------------- |
| `/pos`            | POS terminal — dine-in & takeaway orders      |
| `/orders`         | All orders with filter by type/status/date    |
| `/revenue`        | Revenue analytics and financial reports       |
| `/menu`           | Menu item and category management             |
| `/delivery`       | Delivery order queue and assignment           |
| `/tables`         | Table map and session management              |
| `/settings`       | Cafe settings, staff accounts, printer setup  |

---

## 🚀 Getting Started

### Prerequisites

- Node.js v20+
- PostgreSQL 14+
- npm v9+ or pnpm v8+

### 1. Clone the Repository

```bash
git clone <repository-url>
cd dreams-cafe
```

### 2. Setup Server

```bash
cd server
cp .env.template .env
# Fill in your environment variables
npm install
npm run db:generate
npm run db:migrate
npm run dev
```

### 3. Setup Client

```bash
cd client
npm install
npm run dev
```

### 4. Setup Admin

```bash
cd admin
npm install
npm run dev
```

### Default Ports

| App    | Port   | URL                       |
| ------ | ------ | ------------------------- |
| Server | `3000` | `http://localhost:3000`   |
| Client | `5173` | `http://localhost:5173`   |
| Admin  | `5174` | `http://localhost:5174`   |

---

## 🛡 Environment Variables (Server)

```env
# App
NODE_ENV="development"
PORT="3000"
HOST="localhost"
BASE_URL="http://localhost:3000"

# CORS
CORS_ORIGIN="http://localhost:5173,http://localhost:5174"

# JWT
ACCESS_TOKEN_SECRET="your-access-secret-min-32-chars"
REFRESH_TOKEN_SECRET="your-refresh-secret-min-32-chars"
ACCESS_TOKEN_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/dreams_cafe"

# Cloudinary (Menu Images)
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"

# Email
EMAIL="your-email@example.com"
EMAIL_PASSWORD="your-app-password"
```

> ⚠️ **Never commit `.env` to version control.** Always use `.env.template` for reference only.

---

## 📞 Contact & Location

### 🍽 Dreams Cafe

> *A complete family restaurant & coffee shop*

**📍 Address**
Nagarpalika Xeu, Purano Yamaha Showroom,
Biratchowk, Morang, Nepal

**📞 Restaurant Contact**
[9814322905](tel:9814322905)

**🛵 Online Delivery Orders**
[9707201255](tel:9707201255) / [9815356356](tel:9815356356)

**🚚 Online food delivery available**

---

## 📝 License

ISC