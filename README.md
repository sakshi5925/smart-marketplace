# 🛍️ SmartMarket — Full Stack Marketplace

A production-grade marketplace platform built with **React + Tailwind + Supabase**.

---

## ⚡ Tech Stack

| Layer        | Technology              |
|--------------|-------------------------|
| Frontend     | React 18 + Vite         |
| Styling      | Tailwind CSS v3         |
| State        | Zustand + React Context |
| Backend/DB   | Supabase (PostgreSQL)   |
| Auth         | Supabase Auth           |
| Storage      | Supabase Storage        |
| Realtime     | Supabase Realtime       |
| Charts       | Recharts                |
| Routing      | React Router v6         |
| Toasts       | React Hot Toast         |

---

## 🚀 Quick Start

### 1. Clone & Install
```bash
cd smart-marketplace
npm install
```

### 2. Set up Supabase

1. Go to [supabase.com](https://supabase.com) → **New Project**
2. Copy your **Project URL** and **Anon Key** from:
   `Settings → API → Project URL + anon public key`

### 3. Create `.env` file
```bash
cp .env.example .env
```
Edit `.env`:
```
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### 4. Run Supabase SQL Setup
Open Supabase Dashboard → **SQL Editor** → paste the full contents of `SUPABASE_SETUP.sql` → **Run**

This creates:
- All tables (profiles, products, cart, orders, order_items, reviews)
- Row Level Security policies
- Auth trigger (auto-create profile on signup)
- Storage bucket policies
- Performance indexes
- Realtime subscriptions

### 5. Configure Storage
1. Supabase Dashboard → **Storage** → **New Bucket**
2. Name: `product-images`
3. Toggle **Public bucket: ON**
4. Click Create

### 6. Start Dev Server
```bash
npm run dev
```
Visit `http://localhost:5173`

---

## 👤 User Roles

| Role    | Capabilities |
|---------|-------------|
| `buyer` | Browse products, add to cart, place orders, write reviews |
| `seller` | All buyer features + add/edit/delete products, view own orders & analytics |
| `admin` | Full access: manage all orders, update statuses, view platform analytics |

**To create an admin user:**
1. Register normally on the site
2. Go to Supabase → SQL Editor → run:
   ```sql
   UPDATE profiles SET role = 'admin' WHERE id = 'your-user-uuid';
   ```

---

## 📁 Project Structure

```
src/
├── app/
│   └── routes.jsx              # All routes + protected wrappers
├── components/
│   ├── ui/
│   │   ├── Button.jsx          # Reusable button variants
│   │   ├── Input.jsx           # Input, Select, Textarea
│   │   └── index.jsx           # Badge, Card, Modal, Spinner, EmptyState
│   ├── layout/
│   │   ├── Navbar.jsx          # Top nav with role-aware links
│   │   └── Layout.jsx          # Page wrapper
│   ├── product/
│   │   └── ProductCard.jsx     # Product grid card
│   └── ProtectedRoute.jsx      # Auth + role guard
│
├── features/
│   ├── auth/
│   │   └── AuthPages.jsx       # Login + Register pages
│   ├── products/
│   │   ├── HomePage.jsx        # Landing page with hero + featured products
│   │   ├── ProductsPage.jsx    # Browse + filter products
│   │   └── ProductDetailPage.jsx # Product page + reviews
│   ├── cart/
│   │   └── CartPage.jsx        # Cart + checkout flow
│   ├── orders/
│   │   └── OrdersPage.jsx      # Order list + detail with status tracker
│   ├── dashboard/
│   │   └── DashboardPage.jsx   # Seller: add/edit products, view orders
│   └── admin/
│       └── AdminPage.jsx       # Admin: analytics charts, order management
│
├── services/
│   ├── supabaseClient.js       # Supabase client init
│   ├── authService.js          # Auth CRUD
│   ├── productService.js       # Products CRUD + filters
│   ├── orderService.js         # Orders creation + status
│   ├── cartService.js          # Cart management
│   ├── reviewService.js        # Reviews
│   └── storageService.js       # Image uploads to Storage
│
├── context/
│   ├── AuthContext.jsx         # User + profile state
│   └── cartStore.js            # Zustand cart store
│
└── main.jsx
```

---

## 🗄️ Database Schema

```
profiles          ← linked to auth.users
products          ← seller_id → profiles
cart              ← user_id → profiles, product_id → products
orders            ← user_id → profiles
order_items       ← order_id → orders, product_id → products
reviews           ← product_id → products, user_id → profiles
```

---

## 🔐 RLS Policy Summary

| Table        | Read            | Write                        |
|-------------|-----------------|------------------------------|
| profiles    | Public          | Own profile only             |
| products    | Public          | Sellers (own) + Admins       |
| cart        | Own only        | Own only                     |
| orders      | Own + Admin     | Buyer creates, Admin updates |
| order_items | Own + Admin     | Buyer creates                |
| reviews     | Public          | Buyers (own review only)     |

---

## 🛒 Checkout Flow

1. Buyer adds items to cart (Supabase `cart` table)
2. Clicks "Place Order" → `orderService.createOrder()`:
   - Creates `orders` row with `status: 'pending'`
   - Creates `order_items` for each cart item
   - Clears `cart` table
3. Seller sees order in Dashboard
4. Admin can update status: `pending → shipped → delivered`

---

## 📊 Admin Analytics

- Revenue chart (last 7 days) — Recharts AreaChart
- Order status donut chart — Recharts PieChart
- Full orders table with live status update dropdown
- Platform stats: total revenue, order count, buyers/sellers

---

## 🖼️ Storage

- Bucket: `product-images` (public)
- Path format: `{sellerId}/{timestamp}.{ext}`
- Sellers upload from Dashboard → image stored + URL saved in `products.image_url`

---

## 🔧 Build for Production
```bash
npm run build
npm run preview
```

Deploy to Vercel, Netlify, or any static host.
Set the same env variables in your deployment dashboard.
