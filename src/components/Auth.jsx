import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const onlyAlpha = (v, max = 30) => v.replace(/[^a-zA-Z\s]/g, '').slice(0, max)
const onlyDigits = (v, max = 13) => v.replace(/[^0-9]/g, '').slice(0, max)

export default function Auth({ mode = 'login', say }) {
  const navigate = useNavigate()
  const location = useLocation()
  const isSignup = mode === 'signup'

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const set = (k) => (e) => {
    let v = e.target.value
    if (k === 'name') v = onlyAlpha(v)
    if (k === 'phone') v = onlyDigits(v)
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: '' }))
  }

  const validate = () => {
    const e = {}
    if (isSignup && !form.name.trim()) e.name = 'Full name is required'
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!EMAIL_REGEX.test(form.email.trim())) e.email = 'Please enter a valid email (e.g. name@example.com)'
    if (isSignup) {
      if (!form.phone.trim()) e.phone = 'Phone number is required'
      else if (form.phone.length < 10) e.phone = 'Please enter a valid phone number'
    }
    if (!form.password) e.password = 'Password is required'
    else if (isSignup && form.password.length < 8) e.password = 'Password must be at least 8 characters'
    if (isSignup) {
      if (!form.confirm) e.confirm = 'Please confirm your password'
      else if (form.confirm !== form.password) e.confirm = 'Passwords do not match'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setLoading(true)

    // TODO backend:
    // login  -> await axios.post(`${API_URL}/api/auth/login`,  { email: form.email, password: form.password })
    // signup -> await axios.post(`${API_URL}/api/auth/signup`, { name: form.name, email: form.email, phone: form.phone, password: form.password })
    await new Promise((r) => setTimeout(r, 800))

    try {
      localStorage.setItem('userEmail', form.email.trim())
      if (isSignup) localStorage.setItem('userName', form.name.trim())
    } catch {}

    setLoading(false)
    say?.(isSignup ? 'Account created successfully!' : 'Welcome back!')
    navigate(location.state?.redirectTo || '/')
  }

  const cls = (k) => `au-input${errors[k] ? ' bad' : ''}`

  return (
    <div className="au">
      <button className="au-back" onClick={() => navigate('/')}>← Back to store</button>

      <div className="au-card">
        <span className="logo gold au-brand" onClick={() => navigate('/')}>F.Organic</span>
        <h2>{isSignup ? 'Create your account' : 'Welcome back'}</h2>
        <p className="au-sub">
          {isSignup ? 'Join us and enjoy a faster checkout.' : 'Sign in to continue to your account.'}
        </p>

        <form onSubmit={submit} noValidate className="au-form">
          {isSignup && (
            <div>
              <input className={cls('name')} placeholder="Full name" value={form.name} onChange={set('name')} />
              {errors.name && <p className="au-err">{errors.name}</p>}
            </div>
          )}

          <div>
            <input className={cls('email')} type="email" placeholder="Email address" value={form.email} onChange={set('email')} />
            {errors.email && <p className="au-err">{errors.email}</p>}
          </div>

          {isSignup && (
            <div>
              <input className={cls('phone')} placeholder="Phone number" inputMode="numeric" value={form.phone} onChange={set('phone')} />
              {errors.phone && <p className="au-err">{errors.phone}</p>}
            </div>
          )}

          <div>
            <div className="au-pass">
              <input className={cls('password')} type={showPass ? 'text' : 'password'} placeholder="Password" value={form.password} onChange={set('password')} />
              <button type="button" onClick={() => setShowPass(!showPass)}>{showPass ? 'Hide' : 'Show'}</button>
            </div>
            {errors.password && <p className="au-err">{errors.password}</p>}
          </div>

          {isSignup && (
            <div>
              <input className={cls('confirm')} type={showPass ? 'text' : 'password'} placeholder="Confirm password" value={form.confirm} onChange={set('confirm')} />
              {errors.confirm && <p className="au-err">{errors.confirm}</p>}
            </div>
          )}

          {!isSignup && (
            <span className="au-forgot" onClick={() => navigate('/forgot-password')}>
              Forgot password?
            </span>
          )}

          <button className="btn au-submit" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : isSignup ? 'Sign up' : 'Sign in'}
          </button>
        </form>

        <p className="au-switch">
          {isSignup ? (
            <>Already have an account? <Link to="/login" state={location.state}>Sign in</Link></>
          ) : (
            <>New to F.Organic? <Link to="/signup" state={location.state}>Create an account</Link></>
          )}
        </p>
      </div>
    </div>
  )
}