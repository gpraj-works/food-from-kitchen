# Food from Kitchen (FFK)

A responsive full-stack food ordering web application built with **React**, **Tailwind CSS**, **Framer Motion**, **Firebase** (Authentication & Cloud Firestore), and **Stripe Checkout**.

![Food from Kitchen Screenshot](https://raw.githubusercontent.com/gpraj-works/food-from-kitchen/main/public/React%20App.png)

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, React Router 6, Context API + `useReducer` |
| **Styling & Motion** | Tailwind CSS 3, Framer Motion, React Icons |
| **Auth & Database** | Firebase Authentication (Google Sign-In), Cloud Firestore (v9 modular SDK) |
| **Payments** | Stripe Checkout (`react-stripe-checkout`, test mode) |
| **Hosting & Tooling** | Firebase Hosting config (`firebase.json`), Create React App, idempotent Node seed script |

## Key Features

- **Responsive Storefront**: Mobile-first layout featuring a 2×2 hero product grid, smooth section navigation (`Home`, `Menu`, `About`, `Services`) across all routes, and custom **FFK** SVG/ICO/PNG favicons and PWA manifest.
- **Infinite Horizontal Carousel**: The *Fresh & Healthy Fruits* carousel dynamically activates seamless 3-copy looping whenever items overflow the viewport, supporting repeated arrow clicks, swipe/trackpad scroll, and responsive resizing without awkward duplicates when all items fit.
- **Category Filtering & Skeleton States**: Filter dishes across 7 categories (`Chicken`, `Curry`, `Rice`, `Fish`, `Fruits`, `Icecreams`, `Soft Drinks`) with pulsing skeleton cards shown during initial Firestore fetch to prevent empty-state flashes.
- **Google Authentication & Session Sync**: Sign in and sign out with Firebase Auth synced globally via `onAuthStateChanged`, persisting user profiles to `users/{uid}` and surfacing explicit error codes on failure.
- **Role-Gated Admin Product Creation (`/createItem`)**: Menu visibility and route protection restrict item creation to configured admin emails (`REACT_APP_ADMIN_EMAILS`). Images are resized and compressed in the browser (WebP with JPEG fallback, capped under Firestore's document limit) with an external/local image URL fallback — no Firebase Storage bucket or Blaze billing plan required.
- **Global Cart Drawer & Persistence**: Accessible from every route (`/`, `/createItem`, `/checkOut`), supporting add/remove/quantity updates, live subtotal/delivery/total calculation, and `localStorage` persistence.
- **Checkout & Order Persistence (`/checkOut`)**: Redirects to `/` when the cart is empty, presents the Stripe Checkout flow (**Ready to pay**), records orders in `orders/{id}` (stripping inline `data:` image URLs so multi-item order documents stay compact), clears the cart, and preserves the post-payment confirmation screen.

## Firestore Data Model & Security Rules

Security rules in [`firestore.rules`](firestore.rules) follow a **default-deny** model with schema/type validation, string/list size bounds, immutable fields (`id`, `uid`, `urlParamName`, `userId`, `createdAt`), server timestamp checks (`request.time`), and RBAC preventing role self-escalation.

| Collection | Document ID | Key Fields | Access Policy |
| :--- | :--- | :--- | :--- |
| `foodItems` | `id` | `id`, `title`, `category`, `calories`, `price`, `qty`, `imageURL`, `createdAt`, `updatedAt` | Public read; admin-only write/delete. Accepts `""`, `http(s)://`, `/images/*`, or compressed raster base64 data URLs (`<= 350,000` chars via O(1) prefix checks; SVGs rejected). |
| `categories` | `urlParamName` | `id`, `name`, `urlParamName`, `createdAt`, `updatedAt` | Public read; admin-only write/delete. |
| `users` | `uid` (Auth UID) | `uid`, `displayName`, `email`, `photoURL`, `role`, `createdAt`, `updatedAt` | Owner/admin read; owner create (`role` omitted or `"user"`) and update (`role`/`uid`/`createdAt` locked); admin delete. |
| `orders` | `id` | `id`, `userId`, `userEmail`, `items`, `subTotal`, `deliveryFee`, `totalPrice`, `paymentToken`, `status`, `createdAt`, `updatedAt` | Signed-in create for own `userId` with `status == "placed"` and validated totals; owner/admin read; admin-only status updates and delete. |

Composite indexes are defined in [`firestore.indexes.json`](firestore.indexes.json) for:
- `foodItems`: `category` (ASC), `id` (DESC)
- `orders`: `userId` (ASC), `createdAt` (DESC)

## Project Structure

```text
food-from-kitchen/
├── public/
│   ├── favicon.svg, favicon.ico, logo192.png, logo512.png
│   ├── images/                   # Local product images used by starter seed items
│   ├── index.html
│   └── manifest.json
├── scripts/
│   └── seedFirestore.js          # Idempotent Firestore seeder (supports emulator)
├── src/
│   ├── components/
│   │   ├── Header.jsx            # Responsive nav, hash scrolling, Google Auth, role-gated menu
│   │   ├── HomeContainer.jsx     # Hero section with responsive 2x2 featured grid
│   │   ├── MainContainer.jsx     # Carousel, Menu, About, and Services sections
│   │   ├── MenuContainer.jsx     # Category filter strip and dish grid
│   │   ├── RowContainer.jsx      # Infinite carousel, skeleton loader, overlap-safe cards
│   │   ├── CartContainer.jsx     # Global slide-out cart drawer
│   │   ├── CartItem.jsx          # Cart line item with quantity controls
│   │   ├── CreateContainer.jsx   # Admin form with client-side image compression & URL fallback
│   │   └── CheckOut.jsx          # Empty-cart redirect, Stripe checkout, order persistence
│   ├── context/                  # StateProvider, initialState, reducer
│   ├── utils/
│   │   ├── auth.js               # Admin email allowlist helper (REACT_APP_ADMIN_EMAILS)
│   │   ├── data.js               # Hero product cards & default category definitions
│   │   ├── fetchLocalStorageData.js
│   │   ├── firebaseFunctions.js  # Firestore CRUD/query helpers & COLLECTIONS map
│   │   └── productImage.js       # Fallback resolver for bundled starter product assets
│   ├── App.js                    # Routes, auth sync, initial fetch, global cart drawer
│   └── firebase.config.js        # Modular Firebase initialization (env-overridable)
├── .env.example
├── .firebaserc
├── firebase.json
├── firestore.indexes.json
├── firestore.rules
└── storage.rules
```

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- A Firebase project with **Cloud Firestore** and **Authentication (Google provider)** enabled

### Local Setup

1. **Clone the repository and install dependencies**
   ```bash
   git clone https://github.com/gpraj-works/food-from-kitchen.git
   cd food-from-kitchen
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your Firebase project values:
   ```bash
   cp .env.example .env.local
   ```
   ```env
   REACT_APP_FIREBASE_API_KEY=your_api_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   REACT_APP_FIREBASE_APP_ID=your_app_id
   REACT_APP_FIREBASE_MEASUREMENT_ID=your_measurement_id
   REACT_APP_ADMIN_EMAILS=admin@example.com
   ```
   > To use a different admin account, update both `REACT_APP_ADMIN_EMAILS` and the bootstrapped admin email in `firestore.rules` (and `storage.rules` if using Storage).

3. **Seed starter Firestore collections**
   Firestore creates collections on the first document write. Use the idempotent seed script:
   ```bash
   # Seed categories only
   npm run seed:firestore

   # Seed categories + 7 sample food items (images mapped to /images/*.png)
   npm run seed:firestore -- --with-sample-items

   # Target the local Firestore emulator instead of live Firebase
   FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 npm run seed:firestore -- --with-sample-items
   ```
   *(The `users` and `orders` collections are created automatically when users sign in and complete checkout.)*

4. **Deploy security rules & indexes**
   ```bash
   npx firebase-tools@latest login
   npx firebase-tools@latest deploy --only firestore:rules,firestore:indexes --project <YOUR_PROJECT_ID>
   ```

5. **Run the development server**
   ```bash
   npm start
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm start` | Starts the CRA development server on port 3000 |
| `npm run build` | Builds the optimized production bundle into `build/` |
| `npm test` | Runs the Jest / React Testing Library test runner |
| `npm run seed:firestore` | Seeds `categories` (pass `-- --with-sample-items` for starter `foodItems`) |

## Engineering Trade-offs & Production Roadmap

This repository prioritizes a clean, zero-billing demo deployment while keeping security boundaries clear. Before scaling to production traffic, the next recommended steps are:

- **Server-side payments & pricing**: Replace client-only `react-stripe-checkout` token handling with Stripe **PaymentIntents** and authoritative cart total calculation in Firebase Cloud Functions / a trusted backend API.
- **Object storage / CDN for images**: Client-side WebP/JPEG compression inside Firestore avoids requiring a Blaze Storage bucket for demos, but moving uploaded images to Cloud Storage or a CDN reduces Firestore document bandwidth and improves caching at scale.
- **Automated rules & UI tests**: Add `@firebase/rules-unit-testing` specs covering `firestore.rules` (RBAC, immutable fields, order transitions, size bounds) plus integration tests for cart/checkout flows in CI.
- **Admin management & UX**: Add order management dashboard, product edit/delete controls in the UI, and replace `alert()` error dialogs with toast notifications.

## License

Licensed under the [MIT License](LICENSE).
