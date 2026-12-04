import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import AccountModal from './AccountModal'

// Apne sections ke hisab se links badal lo
const LINKS = [
  { label: 'Shop', href: '/#products' },
  { label: 'Story', href: '/#story' },
  { label: 'Ingredients', href: '/#ingredients' },
]

export default function Navbar({ count = 0, onCart, onSoon }) {
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const [acc, setAcc] = useState(false)

  const closeAll = () => { setMenu(false); setAcc(false) }

  // route change par menu band
  useEffect(() => { closeAll() }, [pathname])

  // Esc par band + desktop size par reset
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') closeAll() }
    const resize = () => { if (window.innerWidth > 800) closeAll() }
    document.addEventListener('keydown', esc)
    window.addEventListener('resize', resize)
    return () => {
      document.removeEventListener('keydown', esc)
      window.removeEventListener('resize', resize)
    }
  }, [])

  // menu khula ho to background scroll band
  useEffect(() => {
    document.body.style.overflow = menu ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menu])

  return (
    <header className="nav">
      <nav>
        <Link to="/" className="brand logo gold" onClick={closeAll}>F.Organic</Link>

        {/* Desktop: links + icons nav mein. Mobile: ye poora hamburger panel ban jata hai */}
        <div className={`nav-menu${menu ? ' open' : ''}`}>
          <ul className="nav-links">
            {LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href} onClick={closeAll}>{l.label}</a>
              </li>
            ))}
          </ul>

          <div className="nav-icons">
            <div className="acc-wrap">
              <button
                className="icon-btn"
                aria-label="Account"
                onClick={() => setAcc((o) => !o)}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                </svg>
                <span className="icon-label">Account</span>
              </button>
              <AccountModal
                isOpen={acc}
                onClose={closeAll}
                onSoon={onSoon}
              />
            </div>

            <button
              className="icon-btn"
              aria-label="Cart"
              onClick={() => { closeAll(); onCart?.() }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
                <path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 7H6" />
              </svg>
              <span className="icon-label">Cart</span>
              {count > 0 && <span className="badge">{count}</span>}
            </button>
          </div>
        </div>

        {/* Mobile hamburger */}
        <button
          className={`nav-burger${menu ? ' open' : ''}`}
          aria-label={menu ? 'Close menu' : 'Open menu'}
          aria-expanded={menu}
          onClick={() => { setMenu((o) => !o); setAcc(false) }}
        >
          <span /><span /><span />
        </button>
      </nav>

      {/* menu ke peeche dim overlay (tap karke band) */}
      {menu && <div className="nav-dim" onClick={closeAll} />}
    </header>
  )
}