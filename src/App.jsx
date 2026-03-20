import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'

import { AuthProvider } from './contexts/AuthContext'
import { ThemeProvider } from './contexts/ThemeContext'
import { CartProvider } from './store/cartStore'
import ProtectedRoute from './components/ProtectedRoute'

import Landing from './pages/Landing'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import PendingApproval from './pages/PendingApproval'
import Unauthorized from './pages/Unauthorized'
import DashboardRedirect from './pages/DashboardRedirect'
import NotFound from './pages/NotFound'
import Sellers from './pages/Sellers'
import About from './pages/About'
import Catalogue from './pages/Catalogue'
import Blog from './pages/Blog'
import Contact from './pages/Contact'
import Pricing from './pages/Pricing'
import FAQ from './pages/FAQ'

import AdminLayout from './layouts/AdminLayout'
import SellerLayout from './layouts/SellerLayout'
import BuyerLayout from './layouts/BuyerLayout'

import AdminDashboard from './pages/admin/Dashboard'
import AdminUsers from './pages/admin/Users'
import AdminSellers from './pages/admin/Sellers'
import AdminProducts from './pages/admin/Products'
import AdminOrders from './pages/admin/Orders'
import AdminCategories from './pages/admin/Categories'
import AdminSettings from './pages/admin/Settings'

import SellerDashboard from './pages/seller/Dashboard'
import SellerProducts from './pages/seller/Products'
import AddProduct from './pages/seller/AddProduct'
import SellerOrders from './pages/seller/Orders'
import StoreProfile from './pages/seller/StoreProfile'
import SellerAccount from './pages/seller/Account'
import ComingSoon from './components/ComingSoon'

import BuyerDashboard from './pages/buyer/Dashboard'
import BuyerCatalogue from './pages/buyer/Catalogue'
import ProductDetail from './pages/buyer/ProductDetail'
import Cart from './pages/buyer/Cart'
import Checkout from './pages/buyer/Checkout'
import Orders from './pages/buyer/Orders'
import Reviews from './pages/buyer/Reviews'
import Profile from './pages/buyer/Profile'

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <CartProvider>
            <Toaster
              position="top-right"
              toastOptions={{
                className: 'dark:bg-zinc-800 dark:text-white text-sm font-medium',
                duration: 4000,
                style: { borderRadius: '12px' },
              }}
            />
            <Routes>
              {/* Public */}
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/catalogue" element={<Catalogue />} />
              <Route path="/sellers" element={<Sellers />} />
              <Route path="/about" element={<About />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/pricing" element={<Pricing />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/pending" element={<PendingApproval />} />
              <Route path="/unauthorized" element={<Unauthorized />} />
              <Route path="/dashboard-redirect" element={<DashboardRedirect />} />

              {/* Admin */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRole="admin">
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="sellers" element={<AdminSellers />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="categories" element={<AdminCategories />} />
                <Route path="settings" element={<AdminSettings />} />
                {/* Legacy route redirect */}
                <Route path="buyers" element={<Navigate to="/admin/users" replace />} />
              </Route>

              {/* Seller */}
              <Route
                path="/seller"
                element={
                  <ProtectedRoute allowedRole="seller">
                    <SellerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<SellerDashboard />} />
                <Route path="products" element={<SellerProducts />} />
                <Route path="add-product" element={<AddProduct />} />
                <Route path="add-product/:id" element={<AddProduct />} />
                <Route path="orders" element={<SellerOrders />} />
                <Route path="store" element={<StoreProfile />} />
                <Route path="account" element={<SellerAccount />} />
                <Route path="reviews" element={<ComingSoon title="Reviews" />} />
                <Route path="settings" element={<Navigate to="/seller/account" replace />} />
              </Route>

              {/* Buyer */}
              <Route
                path="/buyer"
                element={
                  <ProtectedRoute allowedRole="buyer">
                    <BuyerLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<BuyerDashboard />} />
                <Route path="browse" element={<BuyerCatalogue />} />
                <Route path="product/:id" element={<ProductDetail />} />
                <Route path="cart" element={<Cart />} />
                <Route path="checkout" element={<Checkout />} />
                <Route path="orders" element={<Orders />} />
                <Route path="reviews" element={<Reviews />} />
                <Route path="profile" element={<Profile />} />
                <Route path="settings" element={<Navigate to="/buyer/profile" replace />} />
              </Route>

              {/* 404 */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
