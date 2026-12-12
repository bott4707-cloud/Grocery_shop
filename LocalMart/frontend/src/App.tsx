import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  ClipboardCheck,
  FilePlus2,
  FolderTree,
  LayoutDashboard,
  Package,
  PlusCircle,
  Settings,
  ShoppingBag,
  Store,
  Truck,
  UserCog,
  Users,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/common/ToastContainer';
import { PwaInstallPrompt } from './components/common/PwaInstallPrompt';
import { CustomerLayout } from './components/layout/CustomerLayout';
import { DashboardLayout, type SidebarNavItem } from './components/layout/DashboardLayout';

// Customer Pages
import { HomePage } from './pages/customer/HomePage';
import { CategoriesPage } from './pages/customer/CategoriesPage';
import { ProductListingPage } from './pages/customer/ProductListingPage';
import { ProductDetailsPage } from './pages/customer/ProductDetailsPage';
import { SearchResultsPage } from './pages/customer/SearchResultsPage';
import { StoreDetailsPage } from './pages/customer/StoreDetailsPage';
import { CartPage } from './pages/customer/CartPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { LoginPage } from './pages/customer/LoginPage';
import { RegisterPage } from './pages/customer/RegisterPage';
import { AccountPage } from './pages/customer/AccountPage';
import { OrdersPage } from './pages/customer/OrdersPage';
import { OrderTrackingPage } from './pages/customer/OrderTrackingPage';
import { WishlistPage } from './pages/customer/WishlistPage';
import { ReviewsPage } from './pages/customer/ReviewsPage';

// Seller Pages
import { SellerRegisterPage } from './pages/seller/SellerRegisterPage';
import { SellerOverviewPage } from './pages/seller/SellerOverviewPage';
import { AddProductPage } from './pages/seller/AddProductPage';
import { MyProductsPage } from './pages/seller/MyProductsPage';
import { SellerOrdersPage } from './pages/seller/SellerOrdersPages';
import {
  SellerAnalyticsPage,
  SellerInventoryPage,
  SellerProfilePage,
  SellerSettingsPage,
} from './pages/seller/SellerExtrasPages';

// Admin Pages
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage';
import {
  AdminApplicationsPage,
  AdminCustomersPage,
  AdminProductsPage,
  AdminReportsPage,
  AdminSellersPage,
} from './pages/admin/AdminManagementPages';
import {
  AdminAnalyticsPage,
  AdminCategoriesPage,
  AdminOrdersPage,
  AdminSettingsPage,
} from './pages/admin/AdminCatalogOrdersPages';

const SellerShell: React.FC = () => {
  const { currentUser, orders, stores } = useApp();
  const storeId = currentUser?.storeId || stores[0]?.id;
  const newCount = orders.filter(
    (o) => o.storeId === storeId && (o.status === 'Pending' || o.status === 'Confirmed')
  ).length;
  const pickupReadyCount = orders.filter(
    (o) => o.storeId === storeId && o.fulfilmentType === 'pickup' && o.status !== 'Collected'
  ).length;

  const navItems: SidebarNavItem[] = [
    { to: '/seller', label: 'Seller Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    { to: '/seller/add-product', label: 'Add Product', icon: <PlusCircle className="w-4 h-4" /> },
    { to: '/seller/products', label: 'My Products', icon: <Package className="w-4 h-4" /> },
    { to: '/seller/orders/new', label: 'New Orders', icon: <ShoppingBag className="w-4 h-4" />, badge: newCount },
    { to: '/seller/orders/delivery', label: 'Delivery Orders', icon: <Truck className="w-4 h-4" /> },
    { to: '/seller/orders/pickup', label: 'Pickup Orders', icon: <Store className="w-4 h-4" />, badge: pickupReadyCount },
    { to: '/seller/inventory', label: 'Inventory', icon: <Boxes className="w-4 h-4" /> },
    { to: '/seller/analytics', label: 'Sales Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { to: '/seller/profile', label: 'Shop Profile', icon: <UserCog className="w-4 h-4" /> },
    { to: '/seller/settings', label: 'Shop Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return <DashboardLayout role="seller" title="Seller Dashboard" navItems={navItems} />;
};

const AdminShell: React.FC = () => {
  const { applications, reports } = useApp();
  const pendingApps = applications.filter((a) => a.status === 'Pending').length;
  const openReports = reports.filter((r) => r.status === 'Open').length;

  const navItems: SidebarNavItem[] = [
    { to: '/admin', label: 'Admin Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    { to: '/admin/sellers', label: 'Manage Sellers', icon: <Store className="w-4 h-4" /> },
    { to: '/admin/applications', label: 'Seller Applications', icon: <FilePlus2 className="w-4 h-4" />, badge: pendingApps },
    { to: '/admin/customers', label: 'Manage Customers', icon: <Users className="w-4 h-4" /> },
    { to: '/admin/products', label: 'Manage Products', icon: <Package className="w-4 h-4" /> },
    { to: '/admin/reports', label: 'Product Reports', icon: <AlertTriangle className="w-4 h-4" />, badge: openReports },
    { to: '/admin/categories', label: 'Manage Categories', icon: <FolderTree className="w-4 h-4" /> },
    { to: '/admin/orders', label: 'Manage Orders', icon: <ClipboardCheck className="w-4 h-4" /> },
    { to: '/admin/analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { to: '/admin/settings', label: 'Marketplace Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return <DashboardLayout role="admin" title="Marketplace Admin" navItems={navItems} />;
};

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Customer Storefront Routes */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/products" element={<ProductListingPage />} />
            <Route path="/category/:slug" element={<ProductListingPage />} />
            <Route path="/product/:id" element={<ProductDetailsPage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/store/:id" element={<StoreDetailsPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/orders/:id/track" element={<OrderTrackingPage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/seller/register" element={<SellerRegisterPage />} />
          </Route>

          {/* Seller Dashboard Routes */}
          <Route path="/seller" element={<SellerShell />}>
            <Route index element={<SellerOverviewPage />} />
            <Route path="add-product" element={<AddProductPage />} />
            <Route path="products" element={<MyProductsPage />} />
            <Route path="orders/new" element={<SellerOrdersPage mode="new" />} />
            <Route path="orders/delivery" element={<SellerOrdersPage mode="delivery" />} />
            <Route path="orders/pickup" element={<SellerOrdersPage mode="pickup" />} />
            <Route path="inventory" element={<SellerInventoryPage />} />
            <Route path="analytics" element={<SellerAnalyticsPage />} />
            <Route path="profile" element={<SellerProfilePage />} />
            <Route path="settings" element={<SellerSettingsPage />} />
          </Route>

          {/* Admin Dashboard Routes */}
          <Route path="/admin" element={<AdminShell />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="sellers" element={<AdminSellersPage />} />
            <Route path="applications" element={<AdminApplicationsPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
        <PwaInstallPrompt />
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
