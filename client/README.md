# 🛒 Dreams Cafe — Client

### Customer-Facing Food Ordering Web App

The user-side application for Dreams Cafe. Browse the menu, add to cart, place delivery orders, and track them in real time — all from your browser or phone.

> Part of the [`dreams-cafe`](../README.md) monorepo → `client/`

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Pages & Routes](#-pages--routes)
- [Features](#-features)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Available Scripts](#-available-scripts)
- [Component Guidelines](#-component-guidelines)
- [API Integration](#-api-integration)
- [Contributing](#-contributing)

---

## 🌐 Overview

The `client` app is what Dreams Cafe customers interact with. It allows users to:

- Browse the full food and beverage menu
- Add items to cart and customize their order
- Place delivery orders with address and payment info
- Track their order status in real time
- View their order history

This app communicates exclusively with the `server` backend via REST API.

---

## 🛠 Tech Stack

| Category       | Technology              | Purpose                                  |
| -------------- | ----------------------- | ---------------------------------------- |
| Language       | TypeScript              | Type-safe development                    |
| Framework      | React 18+               | Component-based UI                       |
| Routing        | React Router v6         | Client-side page navigation              |
| State          | Zustand / Context API   | Global cart & auth state                 |
| Data Fetching  | TanStack Query          | Server state, caching, loading states    |
| HTTP Client    | Axios                   | API requests to server                   |
| Styling        | Tailwind CSS            | Utility-first responsive styling         |
| Forms          | React Hook Form + Zod   | Form handling and validation             |
| Notifications  | React Hot Toast         | Order alerts and feedback messages       |
| Icons          | Lucide React            | Consistent icon library                  |
| Build Tool     | Vite                    | Fast dev server and bundler              |

---

## 📂 Project Structure

```
client/
├── public/                        # Static assets (favicon, images)
├── src/
│   ├── assets/                    # Local images, fonts, SVGs
│   ├── components/                # Reusable UI components
│   │   ├── common/                # Shared across pages
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   └── ErrorBoundary.tsx
│   │   ├── menu/                  # Menu-specific components
│   │   │   ├── MenuCard.tsx
│   │   │   ├── CategoryFilter.tsx
│   │   │   └── ItemModal.tsx
│   │   ├── cart/                  # Cart components
│   │   │   ├── CartDrawer.tsx
│   │   │   ├── CartItem.tsx
│   │   │   └── CartSummary.tsx
│   │   └── order/                 # Order tracking components
│   │       ├── OrderStatus.tsx
│   │       └── OrderTimeline.tsx
│   ├── pages/                     # Route-level page components
│   │   ├── HomePage.tsx
│   │   ├── MenuPage.tsx
│   │   ├── CartPage.tsx
│   │   ├── CheckoutPage.tsx
│   │   ├── OrderTrackingPage.tsx
│   │   ├── ProfilePage.tsx
│   │   ├── OrderHistoryPage.tsx
│   │   ├── LoginPage.tsx
│   │   └── RegisterPage.tsx
│   ├── hooks/                     # Custom React hooks
│   │   ├── useCart.ts
│   │   ├── useAuth.ts
│   │   ├── useOrders.ts
│   │   └── useMenu.ts
│   ├── store/                     # Global state (Zustand)
│   │   ├── cartStore.ts
│   │   └── authStore.ts
│   ├── services/                  # API call functions
│   │   ├── api.ts                 # Axios instance & interceptors
│   │   ├── menuService.ts
│   │   ├── orderService.ts
│   │   └── authService.ts
│   ├── types/                     # TypeScript interfaces
│   │   ├── menu.types.ts
│   │   ├── order.types.ts
│   │   └── user.types.ts
│   ├── utils/                     # Helper functions
│   │   ├── formatPrice.ts
│   │   ├── formatDate.ts
│   │   └── constants.ts
│   ├── App.tsx                    # Root component with router
│   ├── main.tsx                   # App entry point
│   └── index.css                  # Global styles
├── .env.template
├── index.html
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## 🗺 Pages & Routes

| Route                | Page                  | Auth Required | Description                                      |
| -------------------- | --------------------- | ------------- | ------------------------------------------------ |
| `/`                  | `HomePage`            | No            | Landing page with featured items and promotions  |
| `/menu`              | `MenuPage`            | No            | Full menu with category filters and search       |
| `/cart`              | `CartPage`            | No            | Cart review, item quantity, and subtotal         |
| `/checkout`          | `CheckoutPage`        | Yes           | Delivery address, payment, and order confirmation|
| `/orders/:id`        | `OrderTrackingPage`   | Yes           | Live order status and delivery tracking          |
| `/orders`            | `OrderHistoryPage`    | Yes           | Past orders and reorder functionality            |
| `/profile`           | `ProfilePage`         | Yes           | Account details, saved addresses                 |
| `/login`             | `LoginPage`           | No            | Customer login                                   |
| `/register`          | `RegisterPage`        | No            | New customer registration                        |

---

## ✨ Features

### 🍕 Menu Browsing

- Browse all food and beverage items with images, descriptions, and prices
- Filter by category (e.g., Snacks, Mains, Beverages, Desserts)
- Search for specific items by name
- View item details in a modal with add-to-cart option

### 🛒 Cart

- Add, remove, and update item quantities
- Persistent cart state across page refreshes
- Real-time subtotal calculation
- Item special instructions / customization notes

### 🚚 Checkout & Delivery

- Enter or select saved delivery address
- Choose payment method (Cash on Delivery / Online Payment)
- Order summary before confirming
- Estimated delivery time display

### 📦 Order Tracking

- Real-time order status: `Confirmed → Preparing → Out for Delivery → Delivered`
- Visual timeline of order progress
- Contact delivery support directly from the tracking page

### 👤 User Account

- Register and log in with email and password
- View and update profile details
- Save multiple delivery addresses
- Browse full order history and reorder with one click

### 📱 Responsive Design

- Mobile-first layout optimized for phone ordering
- Fully functional on tablet and desktop browsers

---

## 🚀 Getting Started

### Prerequisites

- Node.js v20+
- npm v9+ or pnpm v8+
- The `server` app running locally (see [server README](../server/README.md))

### 1. Navigate to the client folder

```bash
cd client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

```bash
cp .env.template .env
# Edit .env with your server URL
```

### 4. Start the development server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## 🔧 Environment Variables

```env
# API
VITE_API_BASE_URL="http://localhost:3000/api"

# App
VITE_APP_NAME="Dreams Cafe"
VITE_APP_ENV="development"
```

> ⚠️ All client environment variables must be prefixed with `VITE_` to be exposed by Vite.

---

## 📜 Available Scripts

| Script        | Command            | Description                            |
| ------------- | ------------------ | -------------------------------------- |
| `dev`         | `vite`             | Start development server with HMR      |
| `build`       | `vite build`       | Production build to `dist/`            |
| `preview`     | `vite preview`     | Preview the production build locally   |
| `lint`        | `biome check .`    | Run linter                             |
| `check`       | `biome check --write .` | Lint and auto-fix                 |
| `type-check`  | `tsc --noEmit`     | TypeScript type validation             |

---

## 🧩 Component Guidelines

### Naming

- All components use **PascalCase**: `MenuCard.tsx`, `CartDrawer.tsx`
- All hooks use **camelCase** with `use` prefix: `useCart.ts`, `useAuth.ts`
- All service files use **camelCase**: `menuService.ts`

### Structure

Each component file should follow this order:

```tsx
// 1. Imports
import { useState } from "react"

// 2. Types / interfaces
interface Props { ... }

// 3. Component
const MyComponent = ({ prop }: Props) => {
  // hooks first
  // handlers
  // return JSX
}

// 4. Default export
export default MyComponent
```

### Do's and Don'ts

- ✅ Keep components focused — one responsibility per component
- ✅ Use custom hooks to extract logic from components
- ✅ Use TypeScript interfaces for all props
- ✅ Use `const` arrow functions for components
- ❌ Don't fetch data directly inside JSX — use hooks or services
- ❌ Don't use inline styles — use Tailwind classes
- ❌ Don't leave `console.log` in committed code

---

## 🔌 API Integration

All API calls are made through the centralized Axios instance in `src/services/api.ts`.

```ts
// src/services/api.ts
import axios from "axios"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
})

// Attach access token to every request
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
```

All service functions should use this instance:

```ts
// src/services/menuService.ts
import api from "./api"
import type { MenuItem } from "../types/menu.types"

export const getMenuItems = async (): Promise<MenuItem[]> => {
  const res = await api.get("/menu")
  return res.data.data
}
```

---

## 🤝 Contributing

- Always branch off `dev`: `git checkout -b feature/your-feature dev`
- Follow commit conventions: `feat(client): add order tracking timeline`
- Run `npm run check` and `npm run type-check` before pushing
- Open a PR into `dev` and request a review
- See the full [Team Rules](../README.md#-team-rules--collaboration-guidelines) in the root README

---

## 📞 Dreams Cafe Contact

**📍** Nagarpalika Xeu, Purano Yamaha Showroom, Biratchowk, Morang, Nepal
**📞** Restaurant: [9814322905](tel:9814322905)
**🛵** Delivery: [9707201255](tel:9707201255) / [9815356356](tel:9815356356)