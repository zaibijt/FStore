import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  FiGrid, FiBox, FiShoppingBag, FiUsers, FiMail, FiTag, FiBarChart2,
  FiFileText, FiBell, FiTrash2, FiSettings, FiLogOut, FiSearch,
  FiRefreshCw, FiMenu,
} from 'react-icons/fi'
import '../admin.css'

const NAV = [
  {
    group: 'Main',
    items: [
      { to: '/admin/overview', label: 'Overview', icon: FiGrid },
      { to: '/admin/products', label: 'Products', icon: FiBox },
      { to: '/admin/orders', label: 'Orders', icon: FiShoppingBag },
      { to: '/admin/customers', label: 'Customers', icon: FiUsers },
    ],
  },
  {
    group: 'Growth',
    items: [
      { to: '/admin/coupons', label: 'Coupons', icon: FiTag },
      { to: '/admin/analytics', label: 'Analytics', icon: FiBarChart2 },
    ],
  },
  {
    group: 'System',
    items: [
      { to: '/admin/notifications', label: 'Notifications', icon: FiBell },
      { to: '/admin/trash', label: 'Trash', icon: FiTrash2 },
      { to: '/admin/settings', label: 'Settings', icon: FiSettings },
    ],
  },
]

export default function AdminLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [sideOpen, setSideOpen] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)
  const [spin, setSpin] = useState(false)
  const [q, setQ] = useState('')

  const adminName = localStorage.getItem('adminName') || 'Admin'

  // route change par sidebar band
  useEffect(() => { setSideOpen(false) }, [pathname])

  // Esc par band + desktop size par reset
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') setSideOpen(false) }
    const resize = () => { if (window.innerWidth > 900) setSideOpen(false) }
    document.addEventListener('keydown', esc)
    window.addEventListener('resize', resize)
    return () => {
      document.removeEventListener('keydown', esc)
      window.removeEventListener('resize', resize)
    }
  }, [])

  // sidebar khula ho to background scroll band
  useEffect(() => {
    document.body.style.overflow = sideOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [sideOpen])

  const refresh = () => {
    setRefreshKey((k) => k + 1)
    setSpin(true)
    setTimeout(() => setSpin(false), 700)
  }

  const logout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminName')
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="ad-shell">
      {/* SIDEBAR */}
      <aside className={`ad-side${sideOpen ? ' on' : ''}`}>
        <div className="ad-side-head">
          <span className="logo gold ad-side-brand">F.Organic</span>
          <small>Admin Suite</small>
        </div>

        <nav className="ad-nav">
          {NAV.map((g) => (
            <div key={g.group} className="ad-group">
              <p className="ad-group-t">{g.group}</p>
              {g.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) => `ad-link${isActive ? ' on' : ''}`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="ad-user">
          <div className="ad-avatar">{adminName.charAt(0).toUpperCase()}</div>
          <div className="ad-user-info">
            <b>{adminName}</b>
            <small>Administrator</small>
          </div>
          <button className="ad-out" onClick={logout} aria-label="Logout" title="Logout">
            <FiLogOut size={18} />
          </button>
        </div>
      </aside>

      {sideOpen && <div className="ad-dim" onClick={() => setSideOpen(false)} />}

      {/* MAIN */}
      <div className="ad-main">
        <header className="ad-top">
          <button className="ad-burger" onClick={() => setSideOpen(true)} aria-label="Open menu">
            <FiMenu size={22} />
          </button>

          <div className="ad-search">
            <FiSearch size={16} />
            <input
              placeholder="Search orders, products, customers..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              // TODO backend: Enter par search API / search page
            />
          </div>

          <div className="ad-top-r">
            <button className="ad-ibtn" onClick={() => navigate('/admin/notifications')} aria-label="Notifications">
              <FiBell size={19} />
              <span className="ad-bell">3</span>
            </button>
            <button className={`ad-ibtn${spin ? ' spin' : ''}`} onClick={refresh} aria-label="Refresh">
              <FiRefreshCw size={18} />
            </button>
          </div>
        </header>

        <main className="ad-content">
          <Outlet context={{ refreshKey }} />
        </main>
      </div>
    </div>
  )
}