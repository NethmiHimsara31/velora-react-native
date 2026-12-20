# Video Demonstration Script (max 10 minutes - aim for 8-9)

Record your phone screen + your voice. Show the VS Code window for the code parts.

| Time | Show | Say (in your own words) |
|------|------|-------------------------|
| 0:00-0:40 | Title / app icon | Your name, module (HHDP I), app name Velora, fashion store. Tech: React Native Expo, Node + Express, SQLite, AsyncStorage |
| 0:40-1:40 | VS Code folder structure | Explain backend/ and mobile/src folders: screens, components, context, api |
| 1:40-2:40 | `backend/db.js` + browser `/api/products` | Show the 5 tables and relationships; show JSON from the API |
| 2:40-3:30 | Register a new user, then log out and log in | JWT auth, password hashed with bcrypt |
| 3:30-4:40 | Home screen | Product grid from the database, search, category chips, sort, pull-to-refresh, recent searches |
| 4:40-5:30 | Product details + favourites | Details, stock status, heart toggle, Favourites tab |
| 5:30-6:30 | Cart | Add items, change quantity, remove item, cart badge. **Close and reopen the app: cart is still there (AsyncStorage)**. Show `usePersistedState` code |
| 6:30-7:20 | Checkout + place order | Delivery details, payment method, order success, Orders tab, order details |
| 7:20-8:30 | Login as admin | Manage products: **Create** new product, **Update** price, **Delete** product. Then Orders: change status to Shipped |
| 8:30-9:00 | Login as customer again | Show the status changed; cancel a Pending order -> stock restored |
| 9:00-9:30 | Wrap-up | Summary of CRUD, AsyncStorage, validation, and what you learned |

Tips: keep the phone brightness high, turn on Do Not Disturb, rehearse once, and keep the file under 10:00.
