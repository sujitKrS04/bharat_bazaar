# BharatBazaar - Wholesale Market Platform

A modern, feature-rich wholesale marketplace platform built with React and Vite, connecting sellers, buyers, and administrators in a seamless B2B e-commerce ecosystem.

## 📋 Overview

BharatBazaar is a comprehensive wholesale market application designed to facilitate wholesale trading with role-based access (Admin, Seller, Buyer). The platform provides a complete suite of tools for managing products, orders, inventory, and customer relationships.

## ✨ Features

### 🌐 Public Features
- **Landing Page** - Attractive homepage showcasing the platform
- **Product Catalogue** - Browse all available products
- **Sellers Directory** - Discover registered sellers
- **Informational Pages** - About, Blog, Contact, Pricing, and FAQ sections
- **Authentication** - Secure login and registration system

### 👨‍💼 Admin Dashboard
- **User Management** - View and manage all platform users
- **Seller Management** - Approve/manage seller accounts
- **Product Management** - Monitor and control product listings
- **Order Tracking** - View and manage all orders
- **Category Management** - Create and manage product categories
- **Settings** - Configure platform settings

### 🏪 Seller Portal
- **Dashboard** - Overview of sales and activities
- **Product Management** - Add, edit, and manage products
- **Order Management** - Track and fulfill customer orders
- **Store Profile** - Customize seller storefront
- **Account Settings** - Manage seller information
- **Reviews** - Monitor and respond to customer reviews (coming soon)

### 🛍️ Buyer Dashboard
- **Browse Catalog** - Search and filter products
- **Product Details** - Detailed product information and reviews
- **Shopping Cart** - Manage items before checkout
- **Checkout** - Secure payment processing
- **Order History** - Track past and current orders
- **Reviews** - Leave product and seller reviews
- **Profile Management** - Manage account and preferences

## 🛠️ Tech Stack

### Frontend
- **React 19.2.4** - UI framework
- **Vite 8.0** - Build tool and dev server
- **React Router 7.13** - Client-side routing
- **Tailwind CSS 3.4** - Utility-first CSS framework
- **Framer Motion 12.36** - Animation library
- **Recharts 3.8** - Charts and data visualization

### Backend & Services
- **Supabase 2.99** - Backend-as-a-service (PostgreSQL, Auth, Storage)

### UI Components & Utilities
- **Lucide React 0.577** - Icon library
- **React Hot Toast 2.6** - Toast notifications
- **clsx 2.1** - Utility for conditional classNames

### Development Tools
- **ESLint 9.39** - Code linting
- **PostCSS 8.5** - CSS processing
- **Autoprefixer 10.4** - CSS vendor prefixing

## 📁 Project Structure

```
bharatbazaar/
├── src/
│   ├── pages/
│   │   ├── Landing.jsx              # Home page
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── admin/                   # Admin section pages
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Users.jsx
│   │   │   ├── Sellers.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── Categories.jsx
│   │   │   └── Settings.jsx
│   │   ├── seller/                  # Seller section pages
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── AddProduct.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── StoreProfile.jsx
│   │   │   └── Account.jsx
│   │   ├── buyer/                   # Buyer section pages
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Catalogue.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── Cart.jsx
│   │   │   ├── Checkout.jsx
│   │   │   ├── Orders.jsx
│   │   │   ├── Reviews.jsx
│   │   │   └── Profile.jsx
│   │   └── Public pages (About, Blog, Contact, etc.)
│   ├── components/
│   │   ├── layout/
│   │   │   └── Navbar.jsx
│   │   ├── ProtectedRoute.jsx       # Route-level access control
│   │   ├── AuthBrandPanel.jsx
│   │   └── ComingSoon.jsx
│   ├── layouts/
│   │   ├── AdminLayout.jsx          # Layout for admin section
│   │   ├── SellerLayout.jsx         # Layout for seller section
│   │   └── BuyerLayout.jsx          # Layout for buyer section
│   ├── contexts/
│   │   ├── AuthContext.jsx          # Authentication state
│   │   ├── ThemeContext.jsx         # Dark/Light theme
│   │   └── CartContext.jsx
│   ├── store/
│   │   └── cartStore.js             # Cart state management
│   ├── lib/
│   │   └── supabase.js              # Supabase client config
│   ├── styles/
│   ├── assets/
│   ├── App.jsx                      # Main app component with routing
│   ├── main.jsx                     # Application entry point
│   └── index.css
├── public/
├── supabase/                        # Supabase config
├── dist/                            # Build output
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── eslint.config.js
└── index.html
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   cd bharatbazaar
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env` file in the root directory with your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Start Development Server**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:5173`

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm preview
```

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Build optimized production bundle |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint to check code quality |

## 🔐 Authentication & Authorization

The application uses Supabase Authentication with role-based access control:

- **Admin** - Full platform management access
- **Seller** - Manage products, orders, and store
- **Buyer** - Browse, purchase, and review products

Protected routes are managed through the `ProtectedRoute` component which verifies user roles before allowing access.

## 🎨 Theming

The application supports light and dark themes managed through `ThemeContext`. Users can toggle between themes seamlessly.

## 🛒 Shopping Cart

Cart state is managed globally using a dedicated cart store, allowing users to:
- Add/remove products
- Manage quantities
- View totals
- Proceed to checkout

## 📦 Key Dependencies Details

- **Supabase JS**: Real-time database, authentication, and file storage
- **Tailwind CSS**: Responsive design with utility classes
- **Framer Motion**: Smooth animations and transitions
- **React Router**: Dynamic client-side routing
- **Recharts**: Business analytics and data visualization

## 🔄 State Management

The application uses:
- **React Context** - For global auth, theme, and cart state
- **Custom Hooks** - For reusable logic
- **Local Storage** - For persistence of preferences

## 🚧 Coming Soon

- Advanced seller reviews section
- Enhanced analytics dashboard
- Inventory management features
- Multi-currency support
- Advanced search and filtering

## 📝 Development Notes

- Hot Module Replacement (HMR) is enabled for fast development
- ESLint is configured for code quality
- PostCSS with Autoprefixer for cross-browser CSS compatibility
- Responsive design optimized for all screen sizes

## 🤝 Contributing

Contributions are welcome! Please ensure:
- Code follows ESLint rules
- Changes maintain responsive design
- Authentication/authorization logic is preserved

## 📄 License

MIT License

Copyright (c) 2026 Sujit Kumar Sarkar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## 📧 Support

For issues or questions, please [add support contact information]
