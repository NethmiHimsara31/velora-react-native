# Velora - Fashion M-Commerce App (React Native)

**Module:** Handheld Device Programming I (React Native) - Java Institute for Advanced Technology
**Domain:** Fashion & Clothing Store
**Stack:** React Native (Expo) - Node.js + Express REST API - SQLite database - AsyncStorage

Velora is a cross-platform mobile shopping app. Customers can register, browse and search products,
view details, manage a cart, place orders and track them. An admin account can manage products
(full CRUD) and update order statuses.

---

## 1. Features

| Area | What is implemented |
|------|---------------------|
| Auth | Register, login (JWT), persistent session, profile edit, logout |
| Products | List (2-column grid), search (debounced), category filter, sorting, pull-to-refresh, details page, stock status |
| Cart | Add / change quantity / remove / clear, stock limits, live badge on tab, totals |
| Checkout | Delivery details, payment method (Cash on Delivery / Bank Transfer), order summary, order placement |
| Orders | Order history, order details, customer can cancel Pending orders, delete cancelled orders |
| Favourites | Heart toggle on products, favourites tab |
| Admin | Add / edit / delete products, view all orders, change order status |
| Local storage | Session, per-user cart, per-user favourites, recent searches (AsyncStorage) |

> Payment gateway integration is optional in the assessment. Checkout and order placement are fully
> implemented without it; no card data is collected or stored anywhere.

## 2. Architecture

```
Mobile app (React Native / Expo)
   |  axios (JWT in Authorization header)
   v
REST API (Node.js + Express)  -->  SQLite (velora.db)
```

```
velora/
  backend/
    server.js        entry point
    db.js            SQLite connection + table creation
    auth.js          JWT sign/verify + admin guard
    seed.js          loads categories, products, demo users
    routes/          auth.js, products.js, orders.js
  mobile/            complete Expo project (package.json included)
    App.js
    src/
      config.js      API_URL (auto-detected)
      theme.js       colours, spacing, typography
      api/           axios client
      context/       Auth, Cart, Wishlist (state management)
      components/    Button, Input, ProductCard, QuantityStepper, States
      screens/       all screens
      navigation/    stack + bottom tabs
      utils/         storage (AsyncStorage helper), formatting
```

## 3. Database structure

| Table | Important columns |
|-------|-------------------|
| users | id, name, email (unique), password (bcrypt hash), phone, address, role (`customer`/`admin`) |
| categories | id, name (unique) |
| products | id, name, description, price, image, stock, rating, category_id -> categories |
| orders | id, user_id -> users, total, status, payment_method, shipping_name/phone/address, created_at |
| order_items | id, order_id -> orders (cascade), product_id, name, price, image, quantity |

`order_items` stores a snapshot of the product name/price so old orders stay correct even if a product changes.
Order totals are calculated **on the server** from database prices (the app cannot fake a price), and stock is
reduced inside a database transaction. Cancelling an order restores stock.

## 4. REST API (CRUD)

| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | /api/auth/register | public | Create account |
| POST | /api/auth/login | public | Login, returns JWT |
| GET / PUT | /api/auth/me | user | Read / update profile |
| GET | /api/products?search=&category=&sort= | public | List products |
| GET | /api/products/categories | public | List categories |
| GET | /api/products/:id | public | Product details |
| POST | /api/products | admin | **Create** product |
| PUT | /api/products/:id | admin | **Update** product |
| DELETE | /api/products/:id | admin | **Delete** product |
| POST | /api/orders | user | **Create** order |
| GET | /api/orders (`?all=1` for admin) | user | **Read** orders |
| GET | /api/orders/:id | owner/admin | Order details |
| PUT | /api/orders/:id/status | admin | **Update** status |
| PUT | /api/orders/:id/cancel | owner | Cancel pending order |
| DELETE | /api/orders/:id | owner (cancelled) / admin | **Delete** order |

## 5. How AsyncStorage is used

| Key | Stores |
|-----|--------|
| `@velora_token`, `@velora_user` | Login session (auto-login on app start) |
| `@velora_cart_<userId>` | Shopping cart - survives app restarts, separate for each user |
| `@velora_wishlist_<userId>` | Favourite products |
| `@velora_recent_searches` | Last 6 search terms |

All of it goes through the `usePersistedState` hook in `src/utils/storage.js`.

## 6. Setup (see START_HERE.md for the exact order)

Requirements: **Node.js 20 or 22 (LTS)** - check with `node -v`.

```bash
# Terminal 1 - backend
cd backend
npm install
npm start

# Terminal 2 - app (web + mobile)
cd mobile
npm install
npx expo start
```
Press **w** for the web browser, or scan the QR code with Expo Go on your phone (same Wi-Fi as the PC).
The API address is detected automatically - no configuration needed.

### Demo accounts
| Role | Email | Password |
|------|-------|----------|
| Customer | demo@velora.com | Demo@123 |
| Admin | admin@velora.com | Admin@123 |

### Troubleshooting
- **"Cannot reach the server"** - the backend (Terminal 1) is not running, or the PC firewall blocks port 4000 (allow Node.js on private networks).
- **Phone cannot connect but web works** - phone and PC are on different Wi-Fi. Or create `mobile/.env` with `EXPO_PUBLIC_API_URL=http://<PC-IP>:4000` and restart Expo with `npx expo start -c`.
- **Images missing** - the seed ran offline and used fallback images. Stop the backend and run `npm run seed` (with internet), then `npm start`.
- **Port 4000 in use** - run `PORT=5000 npm start` (Windows: `set PORT=5000 && npm start`) and set `EXPO_PUBLIC_API_URL` accordingly.

## 7. Marking criteria mapping

| Criteria | Where |
|----------|-------|
| Application naming & concept (5%) | "Velora" fashion store, consistent branding |
| UI design & styling (20%) | `theme.js`, `components/`, all screens |
| Backend & CRUD (20%) | `backend/routes/*`, `api/client.js`, Admin screens |
| Database structure (15%) | `backend/db.js` (5 related tables, constraints, transactions) |
| AsyncStorage (10%) | `utils/storage.js`, Auth/Cart/Wishlist contexts, recent searches |
| Product list & cart (15%) | `HomeScreen`, `ProductCard`, `CartContext`, `CartScreen` |
| Video (10%) | see `VIDEO_SCRIPT.md` |
| Code quality & docs (5%) | this README, comments, separated folders |
