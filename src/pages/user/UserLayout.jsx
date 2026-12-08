import { Link, NavLink, Outlet } from 'react-router-dom'
import { getUserEmail } from '../../lib/store'

export default function UserLayout() {
  const email = getUserEmail()
  const letter = email ? email.charAt(0).toUpperCase() : 'U'
  return (
    <div className="ud">
      <header className="ud-head">
        <Link to="/" className="logo gold brand">F.Organic</Link>
        <nav className="ud-nav">
          <NavLink to="/orders">Orders</NavLink>
          <NavLink to="/profile">Profile</NavLink>
        </nav>
        <Link to="/profile" className="ud-avatar" aria-label="Profile">{letter}</Link>
      </header>
      <main className="ud-main"><Outlet /></main>
      <footer className="ud-foot">
        {['Refund policy', 'Shipping', 'Privacy policy', 'Terms of service', 'Contact information'].map((t) => (
          <a key={t} href="#" onClick={(e) => e.preventDefault()}>{t}</a>
        ))}
      </footer>
    </div>
  )
}
