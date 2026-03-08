# 🖥 Dreams Cafe — Admin

### POS Terminal & Revenue Management Dashboard

The internal staff and manager application for Dreams Cafe. Handles point-of-sale operations for dine-in and takeaway, delivery queue management, menu control, and full business revenue analytics.

> Part of the [`dreams-cafe`](../README.md) monorepo → `admin/`

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Pages & Routes](#-pages--routes)
- [Features](#-features)
- [User Roles](#-user-roles)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Available Scripts](#-available-scripts)
- [Component Guidelines](#-component-guidelines)
- [API Integration](#-api-integration)
- [Contributing](#-contributing)

---

## 🌐 Overview

The `admin` app is used exclusively by Dreams Cafe staff and management. It is **not** publicly accessible — access is restricted by role-based login.

It serves two primary purposes:

1. **POS Terminal** — Fast in-person order entry for dine-in tables and takeaway customers
2. **Management Dashboard** — Revenue analytics, menu control, order oversight, and delivery management

This app communicates with the `server` backend via REST API using admin-scoped JWT tokens.

---

## 🛠 Tech Stack

| Category       | Technology              | Purpose                                        |
| -------------- | ----------------------- | ---------------------------------------------- |
| Language       | TypeScript              | Type-safe development                          |
| Framework      | React 18+               | Component-based UI                             |
| Routing        | React Router v6         | Page navigation and role-based route guards    |
| State          | Zustand                 | Global POS cart, auth, and session state       |
| Data Fetching  | TanStack Query          | Server state, caching, polling for live orders |
| HTTP Client    | Axios                   | API requests to server                         |
| Styling        | Tailwind CSS            | Utility-first responsive styling               |
| Charts         | Recharts                | Revenue graphs and analytics visualizations    |
| Forms          | React Hook Form + Zod   | Menu forms and settings validation             |
| Tables         | TanStack Table          | Sortable, filterable data tables               |
| Notifications  | React Hot Toast         | Real-time order alerts                         |
| Icons          | Lucide React            | Consistent icon library                        |
| Build Tool     | Vite                    | Fast dev server and bundler                    |

---

## 📂 Project Structure

```
admin/
├── public/                          # Static assets
├── src/
│   ├── assets/                      # Local images, logos, SVGs
│   ├── components/                  # Reusable UI components
│   │   ├── common/                  # Shared layout components
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Topbar.tsx
│   │   │   ├── PageHeader.tsx
│   │   │   ├── StatCard.tsx
│   │   │   ├── DataTable.tsx
│   │   │   └── ConfirmModal.tsx
│   │   ├── pos/                     # POS terminal components
│   │   │   ├── POSMenuGrid.tsx
│   │   │   ├── POSCartPanel.tsx
│   │   │   ├── POSCartItem.tsx
│   │   │   ├── POSOrderSummary.tsx
│   │   │   ├── TableSelector.tsx
│   │   │   └── PaymentModal.tsx
│   │   ├── orders/                  # Order management components
│   │   │   ├── OrderCard.tsx
│   │   │   ├── OrderStatusBadge.tsx
│   │   │   └── OrderFilters.tsx
│   │   ├── menu/                    # Menu management components
│   │   │   ├── MenuItemForm.tsx
│   │   │   ├── MenuItemCard.tsx
│   │   │   ├── CategoryForm.tsx
│   │   │   └── ImageUploader.tsx
│   │   └── revenue/                 # Analytics components
│   │       ├── SalesChart.tsx
│   │       ├── RevenueByCategory.tsx
│   │       ├── TopItemsTable.tsx
│   │       └── OrderVolumeChart.tsx
│   ├── pages/                       # Route-level page components
│   │   ├── LoginPage.tsx
│   │   ├── DashboardPage.tsx
│   │   ├── POSPage.tsx
│   │   ├── OrdersPage.tsx
│   │   ├── DeliveryPage.tsx
│   │   ├── RevenuePage.tsx
│   │   ├── MenuManagerPage.tsx
│   │   ├── TablesPage.tsx
│   │   └── SettingsPage.tsx
│   ├── hooks/                       # Custom React hooks
│   │   ├── usePOSCart.ts
│   │   ├── useOrders.ts
│   │   ├── useRevenue.ts
│   │   ├── useMenu.ts
│   │   └── useAuth.ts
│   ├── store/                       # Global state (Zustand)
│   │   ├── posStore.ts              # POS cart and active table state
│   │   └── authStore.ts             # Admin auth state
│   ├── services/                    # API call functions
│   │   ├── api.ts                   # Axios instance & interceptors
│   │   ├── orderService.ts
│   │   ├── menuService.ts
│   │   ├── revenueService.ts
│   │   ├── deliveryService.ts
│   │   └── tableService.ts
│   ├── types/                       # TypeScript interfaces
│   │   ├── order.types.ts
│   │   ├── menu.types.ts
│   │   ├── revenue.types.ts
│   │   └── user.types.ts
│   ├── utils/                       # Helper functions
│   │   ├── formatCurrency.ts
│   │   ├── formatDate.ts
│   │   ├── exportCSV.ts
│   │   └── constants.ts
│   ├── App.tsx                      # Root component with router & guards
│   ├── main.tsx                     # App entry point
│   └── index.css                    # Global styles
├── .env.template
├── index.html
├── tailwind.config.ts
├── tsconfig.json
├── vite.config.ts
└── package.json
```

---

## 🗺 Pages & Routes

| Route        | Page                | Role Required     | Description                                        |
| ------------ | ------------------- | ----------------- | -------------------------------------------------- |
| `/login`     | `LoginPage`         | None              | Staff login page                                   |
| `/`          | `DashboardPage`     | Any Staff         | Quick stats overview — orders today, revenue, etc. |
| `/pos`       | `POSPage`           | Cashier, Manager  | POS terminal for dine-in and takeaway orders       |
| `/orders`    | `OrdersPage`        | Any Staff         | All orders with filters by type, status, date      |
| `/delivery`  | `DeliveryPage`      | Any Staff         | Delivery queue — assign and track delivery orders  |
| `/revenue`   | `RevenuePage`       | Manager, Admin    | Revenue analytics, charts, and report exports      |
| `/menu`      | `MenuManagerPage`   | Manager, Admin    | Add, edit, and manage menu items and categories    |
| `/tables`    | `TablesPage`        | Cashier, Manager  | Dine-in table map and session management           |
| `/settings`  | `SettingsPage`      | Admin             | Staff accounts, cafe info, printer configuration   |

---

## ✨ Features

### 🧾 POS Terminal (`/pos`)

The POS page is designed for fast, efficient order entry by cashier staff.

- **Menu Grid** — All items displayed as a visual grid, filterable by category
- **Live Cart Panel** — Right-side cart showing selected items, quantities, and subtotal
- **Table Selection** — Choose a dine-in table or mark as takeaway
- **Order Notes** — Add special instructions per item or for the whole order
- **Payment Modal** — Select payment method (Cash / Card / QR), enter amount, generate change
- **Receipt Print** — Generate and print bill directly from the POS
- **Kitchen Order Ticket (KOT)** — Automatically send order details to kitchen on confirmation

### 📋 Order Management (`/orders`)

- View all incoming orders — dine-in, takeaway, and online delivery
- Filter by order type, status, date range, and customer name
- Update order status: `Pending → Confirmed → Preparing → Ready → Delivered`
- View full order details including items, pricing, and customer info
- Cancel orders with reason logging

### 🚴 Delivery Management (`/delivery`)

- Dedicated queue for online delivery orders from the `client` app
- Assign delivery orders to available delivery staff
- Track status updates: `Confirmed → Preparing → Out for Delivery → Delivered`
- View customer address and contact number per order
- Flag delivery issues or delays

### 📊 Revenue Dashboard (`/revenue`)

- **Summary Cards** — Today's revenue, weekly total, monthly total, average order value
- **Sales Line Chart** — Revenue trend over selected date range
- **Category Breakdown** — Revenue split by food category (pie/bar chart)
- **Top Selling Items** — Ranked list of best-performing menu items
- **Order Volume Chart** — Hourly and daily order count trends
- **Dine-in vs Delivery** — Revenue comparison by order channel
- **Export** — Download revenue reports as CSV or PDF

### 🍽 Menu Manager (`/menu`)

- Add new menu items with name, description, price, category, and image
- Edit existing items — update pricing, availability, or images
- Toggle item availability on/off (e.g., sold out today)
- Create and manage food categories
- Upload food photos directly to Cloudinary via the form

### 🗺 Table Management (`/tables`)

- Visual floor map of all dine-in tables
- View table status: `Available`, `Occupied`, `Reserved`
- Open a new session for a table and link it to POS orders
- Close table session and mark as available after billing

### ⚙️ Settings (`/settings`)

- Manage staff accounts — create, update, deactivate
- Set cafe operating hours and contact info
- Configure receipt/printer settings
- Manage delivery zones and delivery fee rules

---

## 👤 User Roles

Access to pages and actions is controlled by role. All roles require a valid admin-scoped JWT.

| Role        | Access Level                                                         |
| ----------- | -------------------------------------------------------------------- |
| `CASHIER`   | POS, Orders, Delivery, Tables — day-to-day operational access        |
| `MANAGER`   | All Cashier access + Revenue Dashboard + Menu Manager                |
| `ADMIN`     | Full access including Settings and staff account management          |

> Route-level guards in `App.tsx` redirect unauthorized users back to `/login` or `/`.

---

## 🚀 Getting Started

### Prerequisites

- Node.js v20+
- npm v9+ or pnpm v8+
- The `server` app running locally (see [server README](../server/README.md))

### 1. Navigate to the admin folder

```bash
cd admin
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

The app will be available at `http://localhost:5174`.

---

## 🔧 Environment Variables

```env
# API
VITE_API_BASE_URL="http://localhost:3000/api"

# App
VITE_APP_NAME="Dreams Cafe Admin"
VITE_APP_ENV="development"
```

> ⚠️ All Vite environment variables must be prefixed with `VITE_` to be exposed in the browser.

---

## 📜 Available Scripts

| Script        | Command                   | Description                            |
| ------------- | ------------------------- | -------------------------------------- |
| `dev`         | `vite`                    | Start development server with HMR      |
| `build`       | `vite build`              | Production build to `dist/`            |
| `preview`     | `vite preview`            | Preview the production build locally   |
| `lint`        | `biome check .`           | Run linter                             |
| `check`       | `biome check --write .`   | Lint and auto-fix                      |
| `type-check`  | `tsc --noEmit`            | TypeScript type validation             |

---

## 🧩 Component Guidelines

### Naming

- All components use **PascalCase**: `POSCartPanel.tsx`, `SalesChart.tsx`
- All hooks use **camelCase** with `use` prefix: `usePOSCart.ts`, `useRevenue.ts`
- All service files use **camelCase**: `revenueService.ts`

### Structure

```tsx
// 1. Imports
import { useState } from "react"

// 2. Types / interfaces
interface Props { ... }

// 3. Component
const MyComponent = ({ prop }: Props) => {
  // hooks first
  // derived state / memos
  // handlers
  // return JSX
}

// 4. Default export
export default MyComponent
```

### Do's and Don'ts

- ✅ Keep POS components fast and minimal — performance matters in real-time ordering
- ✅ Use TanStack Query's `refetchInterval` for live-polling open orders
- ✅ Use TypeScript interfaces for all props and API response types
- ✅ Separate revenue calculation logic into `utils/` — not inside components
- ❌ Don't expose admin routes or tokens in the `client` app
- ❌ Don't hardcode menu items or prices — always fetch from the API
- ❌ Don't leave `console.log` in committed code

---

## 🔌 API Integration

All API calls use the centralized Axios instance in `src/services/api.ts`.

```ts
// src/services/api.ts
import axios from "axios"
import { useAuthStore } from "../store/authStore"

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
```

Service functions follow a consistent pattern:

```ts
// src/services/revenueService.ts
import api from "./api"
import type { RevenueSummary } from "../types/revenue.types"

export const getRevenueSummary = async (from: string, to: string): Promise<RevenueSummary> => {
  const res = await api.get("/revenue/summary", { params: { from, to } })
  return res.data.data
}
```

---

## 🤝 Contributing

- Always branch off `dev`: `git checkout -b feature/your-feature dev`
- Scope commits to `admin`: `feat(admin): add delivery assignment dropdown`
- Run `npm run check` and `npm run type-check` before pushing
- Open a PR into `dev` and request a review from at least one team member
- See the full [Team Rules](../README.md#-team-rules--collaboration-guidelines) in the root README

---

## 📞 Dreams Cafe Contact

**📍** Nagarpalika Xeu, Purano Yamaha Showroom, Biratchowk, Morang, Nepal
**📞** Restaurant: [9814322905](tel:9814322905)
**🛵** Delivery: [9707201255](tel:9707201255) / [9815356356](tel:9815356356)