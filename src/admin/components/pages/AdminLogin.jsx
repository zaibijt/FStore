import { useState } from 'react'
import { useNavigate, Navigate, Link } from 'react-router-dom'
import '../../admin.css'

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

// SIRF TESTING KE LIYE. Backend lagne par ye hata dena.
const MOCK_ADMIN = { email: 'admin@forganic.com', password: 'Admin@12345' }

export default function AdminLogin() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  if (localStorage.getItem('adminToken')) {
    return <Navigate to="/admin/overview" replace />
  }

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: '' }))
    if (serverError) setServerError('')
  }

  const validate = () => {
    const e = {}
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!EMAIL_REGEX.test(form.email.trim())) e.email = 'Please enter a valid email'
    if (!form.password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)

    // TODO backend:
    // const res = await axios.post(`${API_URL}/api/admin/login`, { email, password })
    // backend ko role === 'admin' check karna hai, sirf admin ko token milna chahiye
    await new Promise((r) => setTimeout(r, 800))

    const ok =
      form.email.trim().toLowerCase() === MOCK_ADMIN.email &&
      form.password === MOCK_ADMIN.password

    setLoading(false)
    if (!ok) return setServerError('Invalid admin credentials')

    localStorage.setItem('adminToken', 'mock-admin-token')
    localStorage.setItem('adminName', 'Admin')
    navigate('/admin/overview', { replace: true })
  }

  const cls = (k) => `ad-input${errors[k] ? ' bad' : ''}`

  return (
    <div className="ad-login">
      <div className="ad-login-card">
        <div className="ad-lock">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
        </div>

        <span className="logo gold ad-brand">F.Organic</span>
        <p className="ad-tag">Admin Suite</p>
        <h2>Admin Sign In</h2>
        <p className="ad-sub">Authorized personnel only.</p>

        {serverError && <div className="ad-alert">{serverError}</div>}

        <form onSubmit={submit} noValidate className="ad-form">
          <div>
            <input
              className={cls('email')}
              type="email"
              placeholder="Admin email"
              value={form.email}
              onChange={set('email')}
              autoComplete="username"
              autoFocus
            />
            {errors.email && <p className="ad-err">{errors.email}</p>}
          </div>

          <div>
            <div className="ad-pass">
              <input
                className={cls('password')}
                type={showPass ? 'text' : 'password'}
                placeholder="Password"
                value={form.password}
                onChange={set('password')}
                autoComplete="current-password"
              />
              <button type="button" onClick={() => setShowPass(!showPass)}>
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && <p className="ad-err">{errors.password}</p>}
          </div>

          <button className="btn ad-submit" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <Link to="/" className="ad-store">← Back to store</Link>
      </div>
    </div>
  )
}