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
- [Environment Variables (Server)](#-environment-variables-server)
- [Contact & Location](#-contact--location)
- [Team Rules & Collaboration Guidelines](#-team-rules--collaboration-guidelines)

---

## 🍽 About Dreams Cafe

**Dreams Cafe** is a family restaurant and coffee shop located in Biratchowk, Morang. We offer a warm dining experience for families along with online food delivery to your doorstep.

| Detail        | Info                                                                 |
| ------------- | -------------------------------------------------------------------- |
| 📍 Location   | Nagarpalika Xeu, Purano Yamaha Showroom, Biratchowk, Morang          |
| 🕒 Hours      | Daily 8:00 AM – 9:00 PM                                              |
| 📞 Restaurant | [9814322905](tel:9814322905)                                         |
| 🛵 Delivery   | [9707201255](tel:9707201255) / [9815356356](tel:9815356356)          |
| 🚚 Service    | Delivery inside Biratchowk only (Cash or QR)                         |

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
│   │   ├── pages/            # Home, Menu, Checkout, Order Tracking, Auth
│   │   ├── components/       # UI components (incl. CartStatusBar)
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
- **🛒 Cart & Checkout** — Adjust quantities via `CartStatusBar` and complete orders at `/checkout`
- **🚚 Online Delivery** — Enter delivery address inside Biratchowk, choose cash or QR, and track order
- **📦 Order Tracking** — Real-time status updates from confirmed → preparing → out for delivery → delivered
- **📱 Mobile Responsive** — Optimized for mobile-first ordering experience
- **🔔 Notifications** — Order confirmation and status updates

#### Pages

| Page             | Description                                      |
| ---------------- | ------------------------------------------------ |
| `/`              | Landing page with featured items & quick search  |
| `/menu`          | Full menu with category & veg/non-veg filters    |
| `/item/:id`      | Dish details & variant selection                 |
| `/checkout`      | Delivery address, QR/cash payment, order submit  |
| `/track/:id`     | Live order tracking page                         |
| `/orders`        | Customer order history                           |
| `/profile`       | Customer profile & account settings              |
| `/login`         | Sign-in page                                     |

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

**🕒 Hours**
Daily 8:00 AM – 9:00 PM

**📞 Restaurant Contact**
[9814322905](tel:9814322905)

**🛵 Online Delivery Orders**
[9707201255](tel:9707201255) / [9815356356](tel:9815356356)

**🚚 Delivery inside Biratchowk only**

---

## 👥 Team Rules & Collaboration Guidelines

> This project is maintained by a team of 8+ members across `server`, `client`, and `admin`. Following these rules keeps the codebase clean, conflicts minimal, and everyone moving fast.

---

### 🌿 Branching Strategy

We follow a **Git Flow**-inspired model. Every member works on their own branch — **never directly on `main` or `dev`.**

```
main              ← Production-ready code only
└── dev           ← Integration branch (all features merge here first)
    ├── feature/menu-page
    ├── feature/pos-terminal
    ├── fix/cart-total-bug
    └── chore/update-dependencies
```

#### Branch Naming Convention

| Type      | Pattern                        | Example                         |
| --------- | ------------------------------ | ------------------------------- |
| Feature   | `feature/<short-description>`  | `feature/order-tracking-page`   |
| Bug Fix   | `fix/<short-description>`      | `fix/login-token-expiry`        |
| UI/Style  | `style/<short-description>`    | `style/menu-card-redesign`      |
| Chore     | `chore/<short-description>`    | `chore/update-prisma-schema`    |
| Hotfix    | `hotfix/<short-description>`   | `hotfix/payment-crash`          |

> ⚠️ **Never push directly to `main` or `dev`.** All changes go through a Pull Request.

---

### 📝 Commit Message Rules

We follow the **Conventional Commits** standard enforced by Commitlint. Every commit must be clear and descriptive.

```
<type>(<scope>): <short description>

[optional body — explain WHY, not what]
```

#### Commit Types

| Type       | When to Use                                      |
| ---------- | ------------------------------------------------ |
| `feat`     | Adding a new feature                             |
| `fix`      | Fixing a bug                                     |
| `style`    | Formatting, Tailwind/palette styling (no logic)  |
| `refactor` | Code restructure without behavior change         |
| `chore`    | Config, deps, tooling updates                    |
| `docs`     | README or documentation changes                  |
| `test`     | Adding or updating tests                         |
| `perf`     | Performance improvements                         |

#### Commit Scope (Which App)

Use the folder name as the scope: `server`, `client`, or `admin`.

#### ✅ Good Commit Examples

```bash
feat(client): add cart item quantity selector
fix(server): resolve order status not updating on delivery
style(admin): redesign POS terminal layout for tablet view
chore(server): update prisma schema for delivery table
docs: update team rules in README
```

#### ❌ Bad Commit Examples

```bash
fix stuff
updated files
wip
asdf
my changes
```

---

### 🔀 Pull Request (PR) Rules

- **Every feature/fix must be submitted as a Pull Request** into `dev`
- PRs must be reviewed by **at least 1 other team member** before merging
- **Do not merge your own PR** without a review (except for hotfixes with lead approval)
- PR title must follow the same format as commit messages
- Add a short description of **what changed and why**
- Link the related task or issue if applicable

#### PR Template

```
## What does this PR do?
<!-- Briefly describe the changes -->

## Which app does it affect?
- [ ] server
- [ ] client
- [ ] admin

## Type of change
- [ ] New feature
- [ ] Bug fix
- [ ] Style / UI update
- [ ] Refactor
- [ ] Chore / config

## How to test?
<!-- Steps to verify this works -->

## Screenshots (if UI change)
<!-- Add before/after screenshots -->
```

---

### 🗂 Folder & File Ownership

To avoid constant merge conflicts, each member should primarily work in their assigned area. Cross-area changes must be communicated in the team channel first.

| Area                     | Owner(s)             |
| ------------------------ | -------------------- |
| `server/src/api/`        | Backend team         |
| `server/prisma/`         | Backend lead         |
| `client/src/pages/`      | Frontend team        |
| `client/src/components/` | Frontend team      |
| `admin/src/pages/`       | Admin/POS team       |
| `admin/src/components/`  | Admin/POS team      |
| `.env.template`          | Lead / DevOps only   |
| `README.md`              | Any member (notify team) |

---

### 🔐 Environment & Secrets Rules

- **Never commit `.env` files** — they are gitignored for a reason
- Never hardcode API keys, passwords, or tokens in source code
- If you add a new environment variable, **add the key (not the value) to `.env.template`** and notify the team
- Ask the project lead for actual secret values via a private channel — never share them in group chats or commits

---

### 🧹 Code Quality Rules

- Run `npm run check` (or `npm run lint`) before pushing any code
- Do not push code with **console.log statements** left in production paths
- Keep components and functions **small and single-purpose**
- If you copy-paste more than 3 lines of code, consider making it a shared utility
- Delete unused imports, variables, and commented-out code before submitting a PR

---

### 🗣 Communication Rules

- **Daily sync** — post a short update in the team channel: what you did, what you're doing, any blockers
- If you're blocked for more than **2 hours**, ask for help — don't stay stuck silently
- If you're making a change that **affects another person's area**, tell them first
- Use **GitHub Issues** or your task tracker to document bugs and feature requests — not just verbal conversation
- Respect everyone's time — review PRs within **24 hours** of being tagged

---

### 🚫 Hard Rules (Zero Tolerance)

- ❌ Never force-push to `main` or `dev`
- ❌ Never commit secrets, credentials, or `.env` files
- ❌ Never merge your own PR without review
- ❌ Never delete someone else's branch without permission
- ❌ Never push broken code to `dev` — always test locally first

---

### ✅ Before You Push — Checklist

```
[ ] My branch is up to date with dev (git pull origin dev)
[ ] I have tested my changes locally
[ ] No console.logs or debug code left behind
[ ] Lint and type checks pass (npm run check)
[ ] My commit messages follow the convention
[ ] I have not touched .env or committed any secrets
[ ] I have created a PR and assigned a reviewer
```

---

## 📝 License

MIT License © 2027 Dreams Cafe