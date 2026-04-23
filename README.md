# Sndrkyt Closet - Premium Anime Streetwear E-Commerce Platform

A full-featured Shopify-like e-commerce platform built with Vue 3, Vuetify 3, Firebase, and Tailwind CSS.

## Features

### Core E-Commerce Functionality
- **Product Management**: Full CRUD operations with image upload
- **Shopping Cart**: Persistent cart with localStorage + Firestore sync
- **Checkout Flow**: Multi-step checkout with shipping and payment
- **Order Management**: Track orders, request refunds, manage deliveries
- **Multi-Currency Support**: Auto-detect country, support for 12+ currencies (USD, PHP, EUR, GBP, JPY, etc.)

### User System
- **Authentication**: Google OAuth + Email/Password login
- **Role-Based Access**:
  - **Admin**: Full system access, manage all products/orders
  - **Seller**: Manage own products, view related orders
  - **Buyer**: Shop, cart, orders, wishlist
  - **Customer Service**: Handle refund requests

### Design
- **Luxurious Dark Theme**: Premium black/red/gold color scheme
- **No Border Radius**: Sharp, modern corners throughout
- **Smooth Animations**: GSAP scroll animations + Lenis smooth scroll
- **Fully Responsive**: Mobile-first design

## Tech Stack

- **Frontend**: Vue 3 (Composition API), Vuetify 3, Tailwind CSS
- **State Management**: Pinia
- **Backend**: Firebase (Auth, Firestore, Storage)
- **Animations**: GSAP, Lenis smooth scroll
- **Build Tool**: Vite

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Navbar.vue
│   ├── Footer.vue
│   ├── CartDrawer.vue
│   ├── ProductCard.vue
│   ├── QuickViewModal.vue
│   ├── CurrencySelector.vue
│   ├── Marquee.vue
│   ├── SectionTitle.vue
│   └── LoadingSpinner.vue
├── views/              # Page components
│   ├── Home.vue
│   ├── Shop.vue
│   ├── ProductDetail.vue
│   ├── Cart.vue
│   ├── Checkout.vue
│   ├── Login.vue
│   ├── Register.vue
│   ├── Account.vue
│   ├── Orders.vue
│   ├── OrderDetail.vue
│   ├── Admin.vue
│   ├── SellerDashboard.vue
│   ├── CustomerService.vue
│   ├── Wishlist.vue
│   ├── About.vue
│   ├── Contact.vue
│   └── NotFound.vue
├── stores/             # Pinia stores
│   ├── auth.js
│   ├── cart.js
│   ├── products.js
│   ├── orders.js
│   └── currency.js
├── composables/        # Reusable composables
│   ├── useLenis.js
│   ├── useScrollAnimation.js
│   └── useToast.js
├── firebase/           # Firebase config
│   └── config.js
├── router/             # Vue Router
│   └── index.js
└── assets/             # Styles and images
    └── styles/
        └── main.css
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd ichigo-shopify
npm install
```

### 2. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable Authentication (Google provider + Email/Password)
4. Create a Firestore database
5. Enable Storage
6. Copy your Firebase config and update `src/firebase/config.js`:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
}
```

### 3. Firestore Security Rules

Set these security rules in Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /products/{productId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /orders/{orderId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
    match /carts/{cartId} {
      allow read, write: if request.auth != null && request.auth.uid == cartId;
    }
  }
}
```

### 4. Create Admin Account

1. Register a new account through the app
2. In Firestore, find your user document in the `users` collection
3. Change the `role` field to `"admin"`

### 5. Run Development Server

```bash
npm run dev
```

### 6. Build for Production

```bash
npm run build
```

## User Roles

### Admin
- Access: `/admin`
- Manage all products
- View all orders
- Handle refund requests
- View store analytics

### Seller
- Access: `/seller`
- Manage own products
- View orders containing their products
- Track sales performance

### Buyer (Default)
- Shop and browse products
- Add to cart and checkout
- View order history
- Request refunds
- Manage wishlist

### Customer Service
- Access: `/customer-service`
- View all refund requests
- Approve/reject refunds
- Contact customers

## Currency Support

The platform auto-detects user location and sets appropriate currency:

- USD - United States
- PHP - Philippines
- EUR - European Union
- GBP - United Kingdom
- JPY - Japan
- KRW - South Korea
- AUD - Australia
- CAD - Canada
- SGD - Singapore
- MYR - Malaysia
- THB - Thailand
- IDR - Indonesia

Users can manually change currency in their account settings.

## Order Status Flow

1. **Pending** - Order placed, awaiting processing
2. **Processing** - Order being prepared
3. **Shipped** - Order dispatched with tracking
4. **Delivered** - Order received by customer
5. **Cancelled** - Order cancelled
6. **Refund Requested** - Customer requested refund
7. **Refunded** - Refund approved and processed

## Customization

### Colors
Edit `tailwind.config.js` to customize the color scheme:

```javascript
colors: {
  'ichigo-black': '#0a0a0a',
  'ichigo-dark': '#111111',
  'ichigo-accent': '#ff0040',
  'ichigo-gold': '#c9a962',
}
```

### Border Radius
The project uses `border-radius: 0` globally. To change this, remove the CSS rule in `index.html` and `tailwind.config.js`.

## License

MIT License - Feel free to use this project for your own store!

## Support

For support, email support@ichigocloset.com or open an issue on GitHub.

---

Built with ❤️ by the Sndrkyt Closet Team
