import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  Bike,
  Boxes,
  ClipboardCheck,
  FilePlus2,
  FileText,
  FolderTree,
  HelpCircle,
  LayoutDashboard,
  Megaphone,
  Package,
  PlusCircle,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  UserCog,
  Users,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/common/ToastContainer';
import { PwaInstallPrompt } from './components/common/PwaInstallPrompt';
import { ErrorBoundary } from './components/common/ErrorBoundary';
import { CustomerLayout } from './components/layout/CustomerLayout';
import { DashboardLayout, type SidebarNavItem } from './components/layout/DashboardLayout';

// Customer & Multi-Service Pages
import { HomePage } from './pages/customer/HomePage';
import { CategoriesPage } from './pages/customer/CategoriesPage';
import { ProductListingPage } from './pages/customer/ProductListingPage';
import { ProductDetailsPage } from './pages/customer/ProductDetailsPage';
import { SearchResultsPage } from './pages/customer/SearchResultsPage';
import { StoreDetailsPage } from './pages/customer/StoreDetailsPage';
import { GroceryPage } from './pages/customer/GroceryPage';
import { FoodPage } from './pages/customer/FoodPage';
import { RestaurantDetailPage } from './pages/customer/RestaurantDetailPage';
import { CartPage } from './pages/customer/CartPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { LoginPage } from './pages/customer/LoginPage';
import { RegisterPage } from './pages/customer/RegisterPage';
import { AccountPage } from './pages/customer/AccountPage';
import { OrdersPage } from './pages/customer/OrdersPage';
import { OrderTrackingPage } from './pages/customer/OrderTrackingPage';
import { NotificationsPage } from './pages/customer/NotificationsPage';
import { AgreementsPage } from './pages/customer/AgreementsPage';
import { SupportPage } from './pages/customer/SupportPage';
import { WishlistPage } from './pages/customer/WishlistPage';
import { ReviewsPage } from './pages/customer/ReviewsPage';
import { SystemDashboardPage } from './pages/common/SystemDashboardPage';

// Lazy-loaded Role Dashboards (Route-level code splitting for PWA performance)
const SellerRegisterPage = lazy(() =>
  import('./pages/seller/SellerRegisterPage').then((m) => ({ default: m.SellerRegisterPage }))
);
const SellerOverviewPage = lazy(() =>
  import('./pages/seller/SellerOverviewPage').then((m) => ({ default: m.SellerOverviewPage }))
);
const AddProductPage = lazy(() =>
  import('./pages/seller/AddProductPage').then((m) => ({ default: m.AddProductPage }))
);
const MyProductsPage = lazy(() =>
  import('./pages/seller/MyProductsPage').then((m) => ({ default: m.MyProductsPage }))
);
const SellerOrdersPage = lazy(() =>
  import('./pages/seller/SellerOrdersPages').then((m) => ({ default: m.SellerOrdersPage }))
);
const SellerAnalyticsPage = lazy(() =>
  import('./pages/seller/SellerExtrasPages').then((m) => ({ default: m.SellerAnalyticsPage }))
);
const SellerInventoryPage = lazy(() =>
  import('./pages/seller/SellerExtrasPages').then((m) => ({ default: m.SellerInventoryPage }))
);
const SellerProfilePage = lazy(() =>
  import('./pages/seller/SellerExtrasPages').then((m) => ({ default: m.SellerProfilePage }))
);
const SellerSettingsPage = lazy(() =>
  import('./pages/seller/SellerExtrasPages').then((m) => ({ default: m.SellerSettingsPage }))
);
const SellerFinancePage = lazy(() =>
  import('./pages/seller/SellerFinancePage').then((m) => ({ default: m.SellerFinancePage }))
);
const SellerReturnsPage = lazy(() =>
  import('./pages/seller/SellerReturnsPage').then((m) => ({ default: m.SellerReturnsPage }))
);
const SellerPerformancePage = lazy(() =>
  import('./pages/seller/SellerPerformancePage').then((m) => ({ default: m.SellerPerformancePage }))
);
const SellerMarketingPage = lazy(() =>
  import('./pages/seller/SellerMarketingPage').then((m) => ({ default: m.SellerMarketingPage }))
);
const SellerAgreementsPage = lazy(() =>
  import('./pages/seller/SellerSupportAgreementsPage').then((m) => ({
    default: m.SellerAgreementsPage,
  }))
);
const SellerSupportPage = lazy(() =>
  import('./pages/seller/SellerSupportAgreementsPage').then((m) => ({
    default: m.SellerSupportPage,
  }))
);

const RestaurantAgreementsPage = lazy(() =>
  import('./pages/restaurant/RestaurantDashboardPages').then((m) => ({
    default: m.RestaurantAgreementsPage,
  }))
);
const RestaurantMenuPage = lazy(() =>
  import('./pages/restaurant/RestaurantDashboardPages').then((m) => ({
    default: m.RestaurantMenuPage,
  }))
);
const RestaurantOrdersPage = lazy(() =>
  import('./pages/restaurant/RestaurantDashboardPages').then((m) => ({
    default: m.RestaurantOrdersPage,
  }))
);
const RestaurantOverviewPage = lazy(() =>
  import('./pages/restaurant/RestaurantDashboardPages').then((m) => ({
    default: m.RestaurantOverviewPage,
  }))
);

const DeliveryOverviewPage = lazy(() =>
  import('./pages/delivery/DeliveryDashboardPages').then((m) => ({
    default: m.DeliveryOverviewPage,
  }))
);
const DeliveryTasksPage = lazy(() =>
  import('./pages/delivery/DeliveryDashboardPages').then((m) => ({ default: m.DeliveryTasksPage }))
);

const AdminOverviewPage = lazy(() =>
  import('./pages/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage }))
);
const AdminApplicationsPage = lazy(() =>
  import('./pages/admin/AdminManagementPages').then((m) => ({ default: m.AdminApplicationsPage }))
);
const AdminCustomersPage = lazy(() =>
  import('./pages/admin/AdminManagementPages').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminManagementPages').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminReportsPage = lazy(() =>
  import('./pages/admin/AdminManagementPages').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminSellersPage = lazy(() =>
  import('./pages/admin/AdminManagementPages').then((m) => ({ default: m.AdminSellersPage }))
);
const AdminAgreementsPage = lazy(() =>
  import('./pages/admin/AdminCatalogOrdersPages').then((m) => ({ default: m.AdminAgreementsPage }))
);
const AdminAnalyticsPage = lazy(() =>
  import('./pages/admin/AdminCatalogOrdersPages').then((m) => ({ default: m.AdminAnalyticsPage }))
);
const AdminCategoriesPage = lazy(() =>
  import('./pages/admin/AdminCatalogOrdersPages').then((m) => ({ default: m.AdminCategoriesPage }))
);
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminCatalogOrdersPages').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminCatalogOrdersPages').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminSupportPage = lazy(() =>
  import('./pages/admin/AdminCatalogOrdersPages').then((m) => ({ default: m.AdminSupportPage }))
);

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
    { to: '/seller/orders/new', label: 'Orders & Fulfilment', icon: <ShoppingBag className="w-4 h-4" />, badge: newCount },
    { to: '/seller/orders/delivery', label: 'Delivery Handover', icon: <Truck className="w-4 h-4" /> },
    { to: '/seller/orders/pickup', label: 'Pickup Counter', icon: <Store className="w-4 h-4" />, badge: pickupReadyCount },
    { to: '/seller/inventory', label: 'Inventory & Batches', icon: <Boxes className="w-4 h-4" /> },
    { to: '/seller/finance', label: 'Finance & Payouts', icon: <Wallet className="w-4 h-4" /> },
    { to: '/seller/returns', label: 'Returns & Refunds', icon: <RotateCcw className="w-4 h-4" /> },
    { to: '/seller/performance', label: 'Account Health', icon: <ShieldCheck className="w-4 h-4" /> },
    { to: '/seller/marketing', label: 'Marketing & Ads', icon: <Megaphone className="w-4 h-4" /> },
    { to: '/seller/analytics', label: 'Sales Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { to: '/seller/agreements', label: 'Agreements', icon: <FileText className="w-4 h-4" /> },
    { to: '/seller/support', label: 'Alerts & Support', icon: <HelpCircle className="w-4 h-4" /> },
    { to: '/seller/profile', label: 'Shop Profile', icon: <UserCog className="w-4 h-4" /> },
    { to: '/seller/settings', label: 'Shop Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return <DashboardLayout role="seller" title="Seller Dashboard" navItems={navItems} />;
};

const RestaurantShell: React.FC = () => {
  const { orders } = useApp();
  const pendingFood = orders.filter((o) => o.orderType === 'food' && o.status === 'Pending').length;
  const navItems: SidebarNavItem[] = [
    { to: '/restaurant/dashboard', label: 'Kitchen Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    { to: '/restaurant/menu', label: 'Menu Management', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { to: '/restaurant/orders', label: 'Food Orders', icon: <ShoppingBag className="w-4 h-4" />, badge: pendingFood },
    { to: '/restaurant/agreements', label: 'Partner Agreement', icon: <FileText className="w-4 h-4" /> },
  ];
  return <DashboardLayout role="restaurant" title="Restaurant Partner Hub" navItems={navItems} />;
};

const DeliveryShell: React.FC = () => {
  const { orders } = useApp();
  const activeDeliveries = orders.filter(
    (o) => o.fulfilmentType === 'delivery' && !['Delivered', 'Cancelled'].includes(o.status)
  ).length;
  const navItems: SidebarNavItem[] = [
    { to: '/delivery/dashboard', label: 'Partner Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    { to: '/delivery/tasks', label: 'Assigned & Active Tasks', icon: <Bike className="w-4 h-4" />, badge: activeDeliveries },
    { to: '/delivery/history', label: 'Delivery History', icon: <ClipboardCheck className="w-4 h-4" /> },
  ];
  return <DashboardLayout role="delivery" title="Delivery Partner Hub" navItems={navItems} />;
};

const AdminShell: React.FC = () => {
  const { applications, reports, tickets } = useApp();
  const pendingApps = applications.filter((a) => a.status === 'Pending').length;
  const openReports = reports.filter((r) => r.status === 'Open').length;
  const openTickets = tickets.filter((t) => t.status !== 'Resolved').length;

  const navItems: SidebarNavItem[] = [
    { to: '/admin', label: 'Admin Overview', icon: <LayoutDashboard className="w-4 h-4" />, end: true },
    { to: '/admin/sellers', label: 'Manage Sellers', icon: <Store className="w-4 h-4" /> },
    { to: '/admin/applications', label: 'Seller Applications', icon: <FilePlus2 className="w-4 h-4" />, badge: pendingApps },
    { to: '/admin/customers', label: 'Manage Customers', icon: <Users className="w-4 h-4" /> },
    { to: '/admin/products', label: 'Manage Products', icon: <Package className="w-4 h-4" /> },
    { to: '/admin/reports', label: 'Product Reports', icon: <AlertTriangle className="w-4 h-4" />, badge: openReports },
    { to: '/admin/categories', label: 'Manage Categories', icon: <FolderTree className="w-4 h-4" /> },
    { to: '/admin/orders', label: 'Manage Orders', icon: <ClipboardCheck className="w-4 h-4" /> },
    { to: '/admin/agreements', label: 'Agreements & Consent', icon: <FileText className="w-4 h-4" /> },
    { to: '/admin/support', label: 'Support & Coupons', icon: <HelpCircle className="w-4 h-4" />, badge: openTickets },
    { to: '/admin/analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { to: '/admin/settings', label: 'Marketplace Settings', icon: <Settings className="w-4 h-4" /> },
  ];

  return <DashboardLayout role="admin" title="Marketplace Admin" navItems={navItems} />;
};

const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useApp();
  if (!currentUser) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

export function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Suspense
            fallback={
              <div className="min-h-screen bg-[#F7F9F7] flex items-center justify-center text-sm font-semibold text-[#168A55]">
                Loading LocalMart...
              </div>
            }
          >
            <Routes>
          {/* Customer Storefront & Multi-Service Routes */}
          <Route element={<CustomerLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/products" element={<ProductListingPage />} />
            <Route path="/category/:slug" element={<ProductListingPage />} />
            <Route path="/product/:id" element={<ProductDetailsPage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/store/:id" element={<StoreDetailsPage />} />
            <Route path="/grocery" element={<GroceryPage />} />
            <Route path="/food" element={<FoodPage />} />
            <Route path="/restaurants" element={<FoodPage />} />
            <Route path="/restaurant/:id" element={<RestaurantDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/account" element={<RequireAuth><AccountPage /></RequireAuth>} />
            <Route path="/account/profile" element={<RequireAuth><AccountPage /></RequireAuth>} />
            <Route path="/account/addresses" element={<RequireAuth><AccountPage /></RequireAuth>} />
            <Route path="/profile" element={<RequireAuth><AccountPage /></RequireAuth>} />
            <Route path="/dashboard" element={<SystemDashboardPage />} />
            <Route path="/portal" element={<SystemDashboardPage />} />
            <Route path="/orders" element={<RequireAuth><OrdersPage /></RequireAuth>} />
            <Route path="/orders/:id" element={<RequireAuth><OrderTrackingPage /></RequireAuth>} />
            <Route path="/orders/:id/track" element={<RequireAuth><OrderTrackingPage /></RequireAuth>} />
            <Route path="/track/:id" element={<RequireAuth><OrderTrackingPage /></RequireAuth>} />
            <Route path="/notifications" element={<RequireAuth><NotificationsPage /></RequireAuth>} />
            <Route path="/agreements" element={<AgreementsPage />} />
            <Route path="/agreements/:id" element={<AgreementsPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/wishlist" element={<RequireAuth><WishlistPage /></RequireAuth>} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/seller/register" element={<SellerRegisterPage />} />
          </Route>

          {/* Seller Dashboard Routes */}
          <Route path="/seller" element={<SellerShell />}>
            <Route index element={<SellerOverviewPage />} />
            <Route path="dashboard" element={<SellerOverviewPage />} />
            <Route path="add-product" element={<AddProductPage />} />
            <Route path="products" element={<MyProductsPage />} />
            <Route path="orders/new" element={<SellerOrdersPage mode="new" />} />
            <Route path="orders/delivery" element={<SellerOrdersPage mode="delivery" />} />
            <Route path="orders/pickup" element={<SellerOrdersPage mode="pickup" />} />
            <Route path="inventory" element={<SellerInventoryPage />} />
            <Route path="finance" element={<SellerFinancePage />} />
            <Route path="returns" element={<SellerReturnsPage />} />
            <Route path="performance" element={<SellerPerformancePage />} />
            <Route path="marketing" element={<SellerMarketingPage />} />
            <Route path="agreements" element={<SellerAgreementsPage />} />
            <Route path="support" element={<SellerSupportPage />} />
            <Route path="analytics" element={<SellerAnalyticsPage />} />
            <Route path="profile" element={<SellerProfilePage />} />
            <Route path="settings" element={<SellerSettingsPage />} />
          </Route>

          {/* Restaurant Partner Dashboard Routes */}
          <Route path="/restaurant" element={<RestaurantShell />}>
            <Route index element={<Navigate to="/restaurant/dashboard" replace />} />
            <Route path="dashboard" element={<RestaurantOverviewPage />} />
            <Route path="menu" element={<RestaurantMenuPage />} />
            <Route path="orders" element={<RestaurantOrdersPage />} />
            <Route path="agreements" element={<RestaurantAgreementsPage />} />
          </Route>

          {/* Delivery Partner Dashboard Routes */}
          <Route path="/delivery" element={<DeliveryShell />}>
            <Route index element={<Navigate to="/delivery/dashboard" replace />} />
            <Route path="dashboard" element={<DeliveryOverviewPage />} />
            <Route path="tasks" element={<DeliveryTasksPage />} />
            <Route path="history" element={<DeliveryTasksPage historyOnly />} />
          </Route>

          {/* Admin Dashboard Routes */}
          <Route path="/admin" element={<AdminShell />}>
            <Route index element={<AdminOverviewPage />} />
            <Route path="dashboard" element={<AdminOverviewPage />} />
            <Route path="sellers" element={<AdminSellersPage />} />
            <Route path="applications" element={<AdminApplicationsPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="agreements" element={<AdminAgreementsPage />} />
            <Route path="support" element={<AdminSupportPage />} />
            <Route path="analytics" element={<AdminAnalyticsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
          <ToastContainer />
          <PwaInstallPrompt />
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}

export default App;
