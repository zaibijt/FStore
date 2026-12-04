import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom'
import Preloader from './components/Preloader'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Products from './components/Products'
import Story from './components/Story'
import Ingredients from './components/Ingredients'
import Stats from './components/Stats'
import CartDrawer from './components/CartDrawer'
import Toast from './components/Toast'
import Checkout from './components/Checkout'
import Auth from './components/Auth'
import ForgotPassword from './components/ForgotPassword'

function AppInner() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [loading, setLoading] = useState(true)
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState('')
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('cart')) || [] } catch { return [] }
  })

  useEffect(() => { const t = setTimeout(() => setLoading(false), 1000); return () => clearTimeout(t) }, [])
  useEffect(() => { try { localStorage.setItem('cart', JSON.stringify(cart)) } catch {} }, [cart])
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])

  const say = (m) => { setToast(m); setTimeout(() => setToast(''), 2200) }
  const add = (p) => {
    setCart((c) => c.find((i) => i.id === p.id) ? c.map((i) => i.id === p.id ? { ...i, qty: i.qty + 1 } : i) : [...c, { ...p, qty: 1 }])
    say(`${p.name} added`)
  }
  const count = cart.reduce((s, i) => s + i.qty, 0)

  return (
    <>
      <Preloader show={loading} />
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
                <span className="logo gold" style={{ fontSize: 28 }}>F.Organic</span>
                <p style={{ marginTop: 10 }}>© 2026 F. Organic Hair Care. All rights reserved.</p>
              </footer>
            </>
          }
        />
        <Route path="/checkout" element={<Checkout cart={cart} setCart={setCart} say={say} />} />
        <Route path="/login" element={<Auth mode="login" say={say} />} />
        <Route path="/signup" element={<Auth mode="signup" say={say} />} />
        <Route path="/forgot-password" element={<ForgotPassword say={say} />} />
      </Routes>

      <CartDrawer
        open={open}
        items={cart}
        setItems={setCart}
        onClose={() => setOpen(false)}
        onCheckout={() => { setOpen(false); navigate('/checkout') }}
      />
      <Toast msg={toast} />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  )
}