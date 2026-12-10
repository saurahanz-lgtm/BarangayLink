# BarangayLink

## Live deployments

- GitHub: https://github.com/saurahanz-lgtm/BarangayLink
- Firebase project: `barangaylink-marketplace`
- Vercel production: https://barangaylink-nine.vercel.app

A responsive neighborhood marketplace MVP built with the Next.js App Router, TypeScript, and local CSS. It runs with seeded demo data and browser storage—no Firebase project, credentials, or payment account is required.

## Run locally

Requirements: Node.js 20.9 or later and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To check types and create a production build:

```bash
npm run typecheck
npm run build
npm start
```

## Demo walkthrough

The app opens with one shared login page. Use these demo accounts:

- Customer: `customer@barangaylink.ph` / `customer123`
- Store owner: `store@barangaylink.ph` / `store123`
- Admin: `admin@barangaylink.ph` / `admin123`

- Choose **Customer**, **Store owner**, or **Admin** from the top-right demo view selector.
- As a customer, search/filter local products, add items to the basket, choose pickup or reservation, and check out. A mixed-store basket creates one separately tracked order per store. View each order under **My orders**.
- The store owner can add products, advance orders from new → preparing → ready for pickup → completed, configure fulfillment, and view the assistant-access demo under **Settings**.
- The admin can review/approve pending stores and inspect the community report view. Approved stores and new products are immediately visible in discovery.
- Demo changes persist in local storage. **Reset demo data** restores the original seed in the current browser.

## COD and QR completion

- Checkout uses **Cash on Delivery (COD)**. The app does not collect or store online payment details.
- Every store order receives a unique `BL-...` order ID and a QR code in **My orders**.
- The store owner opens **Scan order QR** and scans the customer's code, or manually enters the order ID.
- A successful QR verification changes the order to **Completed** and automatically deducts each sold product quantity from inventory once.
- Manual **Complete & deduct stock** is also available for pickup-based completion.

## Store and product registration

- Store owners cannot register a store from the customer-facing or owner interface.
- Only the **Admin → Manage stores** view can register a store.
- Admin registration requires store name, category, neighborhood, owner name, ID type, ID number/reference, and an uploaded photo of a valid ID or barangay permit.
- Store products require a real uploaded item photo, name, category, price, description, and stock quantity.

Seeded demo accounts are a role selector, not real authentication: **Maria Santos** (customer), **Lola Nena’s Kitchen** (store owner), and **Barangay Admin**. The store dashboard includes a sample assistant, Romy Dela Cruz; it demonstrates access UI only.

## Firebase integration path

Keep the UI independent from Firebase by implementing the `MarketplaceRepository` contract in `lib/marketplace.ts` with Firebase Auth and Firestore, then wiring the app's local demo actions to that implementation. The contract covers stores, products, per-store orders, checkout splitting, order status transitions, fulfillment settings, and store approvals. Authentication and assistant membership can be added as separate Auth/Firestore adapters. Do not put service-account credentials in browser code.

Recommended Firestore collections:

- `users/{uid}` — display name, phone (if needed), role, barangay, timestamps.
- `stores/{storeId}` — owner UID, name, category, location, fulfillment options, approval status, rating summary.
- `stores/{storeId}/members/{uid}` — assistant role and granular permissions.
- `products/{productId}` — store ID, name, description, category, price in centavos, stock, availability, image references.
- `carts/{uid}/items/{productId}` — selected quantity; alternatively use an in-memory client cart.
- `orders/{orderId}` — customer UID, store ID, item snapshots, subtotal, fulfillment type, status, timestamps, pickup/reservation notes. Use **one order document per store per checkout** and optionally a shared `checkoutGroupId` to connect them.
- `storeApplications/{applicationId}` — applicant, store details, review status, reviewer, timestamps.
- `reports/{reportId}` — reporter, subject, reason, review state, and resolution history.

Security rules should enforce authenticated ownership, approved-store visibility, assistant permissions, and admin-only approval/report actions. Validate prices, stock, fulfillment, and order transitions on trusted server code or Cloud Functions; never trust client-submitted totals. Use Firestore transactions for stock-sensitive order placement and avoid storing payment details. The current demo intentionally does not collect payment or contact details.

## Notes

- Styling is local CSS (no external CSS framework runtime). The chosen palette, larger touch targets, responsive layouts, and mobile tab bar are intended for accessible, senior-friendly use.
- Product imagery uses emoji illustration and CSS shapes so the MVP works without image assets.
