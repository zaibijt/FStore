import { useEffect, useState } from "react";
import {
  HashRouter,
  Routes,
  Route,
  Navigate, // NEW
  useNavigate,
  useLocation,
} from "react-router-dom";
import Preloader from "./components/Preloader";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Marquee from "./components/Marquee";
import Products from "./components/Products";
import Story from "./components/Story";
import Ingredients from "./components/Ingredients";
import Stats from "./components/Stats";
import CartDrawer from "./components/CartDrawer";
import Toast from "./components/Toast";
import Checkout from "./components/Checkout";
import Auth from "./components/Auth";
import ForgotPassword from "./components/ForgotPassword";
import UserLayout from "./pages/user/UserLayout";
import Orders from "./pages/user/Orders";
import Profile from "./pages/user/Profile";

// NEW: admin
import AdminLogin from "./admin/components/pages/AdminLogin";
import AdminLayout from "./admin/layouts/AdminLayout";
import ProtectedRoute from "./admin/components/ProtectedRoute";
import Overview from "./admin/components/pages/Overview";
import AdminProducts from "./admin/components/pages/Products";
import AdminOrders from "./admin/components/pages/Orders";
import AdminCustomers from "./admin/components/pages/Customers";
import Coupons from "./admin/components/pages/Coupons";
import Analytics from "./admin/components/pages/Analytics";
import Notifications from "./admin/components/pages/Notifications";
import Trash from "./admin/components/pages/Trash";
import Settings from "./admin/components/pages/Settings";

// NEW: jin admin pages ka code abhi nahi bana unke liye placeholder
const Soon = () => <div className="ad-card ad-soon">Ye page jald aayega.</div>;

function AppInner() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith("/admin"); // NEW
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("cart", JSON.stringify(cart));
    } catch {}
  }, [cart]);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const say = (m) => {
    setToast(m);
    setTimeout(() => setToast(""), 2200);
  };
  const add = (p) => {
    setCart((c) =>
      c.find((i) => i.id === p.id)
        ? c.map((i) => (i.id === p.id ? { ...i, qty: i.qty + 1 } : i))
        : [...c, { ...p, qty: 1 }],
    );
    say(`${p.name} added`);
  };
  const count = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <>
      {!isAdmin && <Preloader show={loading} />} {/* CHANGED */}
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Navbar count={count} onCart={() => setOpen(true)} onSoon={say} />
              <Hero />
              <Marquee />
              <Products onAdd={add} />
              <Story />
              <Ingredients />
              <Stats />
              <footer>
                <span className="logo gold" style={{ fontSize: 28 }}>
                  F.Organic
                </span>
                <p style={{ marginTop: 10 }}>
                  © 2026 F. Organic Hair Care. All rights reserved.
                </p>
              </footer>
            </>
          }
        />
        <Route
          path="/checkout"
          element={<Checkout cart={cart} setCart={setCart} say={say} />}
        />
        <Route path="/login" element={<Auth mode="login" say={say} />} />
        <Route path="/signup" element={<Auth mode="signup" say={say} />} />
        <Route path="/forgot-password" element={<ForgotPassword say={say} />} />
        <Route element={<UserLayout />}>
          <Route path="/orders" element={<Orders />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* NEW: ADMIN */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="overview" replace />} />
            <Route path="overview" element={<Overview />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="customers" element={<AdminCustomers />} />
            <Route path="coupons" element={<Coupons />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="trash" element={<Trash />} />
            <Route path="settings" element={<Settings />} />
            {/* <Route path="*" element={<Soon />} /> */}
          </Route>
        </Route>
      </Routes>
      {!isAdmin /* CHANGED */ && (
        <CartDrawer
          open={open}
          items={cart}
          setItems={setCart}
          onClose={() => setOpen(false)}
          onCheckout={() => {
            setOpen(false);
            navigate("/checkout");
          }}
        />
      )}
      <Toast msg={toast} />
    </>
  );
}

export default function App() {
  return (
    <HashRouter>
      <AppInner />
    </HashRouter>
  );
}
