# START HERE - how to run Velora (do these in order)

## Step 0 - check Node.js (one time)
Open a terminal (VS Code: Terminal > New Terminal) and run:
```
node -v
```
It must show v20.x or v22.x (or newer). If not installed, download the LTS version from nodejs.org, then restart VS Code.

## Step 1 - start the backend (Terminal 1)
```
cd backend
npm install
npm start
```
Wait for:  `Velora API running on http://0.0.0.0:4000`
(First start downloads real product data once, so keep internet on. **Leave this terminal open.**)

Quick check: open http://localhost:4000/api/products in a browser - you should see product JSON.

## Step 2 - start the app (open a SECOND terminal)
```
cd mobile
npm install
npx expo start
```

## Step 3 - open the app
- **Web browser:** in the Expo terminal press the **w** key (or open http://localhost:8081).
  Tip: press F12, then the phone icon, to see it phone-sized.
- **Phone:** install **Expo Go** (Play Store / App Store), connect the phone to the SAME Wi-Fi as the PC, scan the QR code.
- **Android emulator:** press **a** in the Expo terminal.

## Login
| Role | Email | Password |
|------|-------|----------|
| Customer | demo@velora.com | Demo@123 |
| Admin | admin@velora.com | Admin@123 |

## Next time
Only run `npm start` (backend) and `npx expo start` (mobile). No need to install again.

## If something goes wrong
- "Cannot reach the server" -> Terminal 1 is not running. Start it (Step 1).
- Windows firewall popup -> click **Allow** for Node.js (private networks).
- Weird cache problem -> `npx expo start -c`
- Backend reset (fresh products/users) -> stop it, run `npm run seed`, then `npm start`
