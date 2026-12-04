import { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const onlyDigits = (v, max = 6) => v.replace(/[^0-9]/g, '').slice(0, max)
const RESEND_SECONDS = 30

export default function ForgotPassword({ say }) {
  const navigate = useNavigate()

  const [step, setStep] = useState(1) // 1 email, 2 code, 3 new password, 4 done
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [timer, setTimer] = useState(0)

  useEffect(() => {
    if (timer <= 0) return
    const t = setTimeout(() => setTimer((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [timer])

  // ---- Step 1: send code ----
  const sendCode = async (e) => {
    e?.preventDefault()
    const v = email.trim()
    if (!v) return setError('Email is required')
    if (!EMAIL_REGEX.test(v)) return setError('Please enter a valid email (e.g. name@example.com)')
    setError('')
    setLoading(true)
    // TODO backend: await axios.post(`${API_URL}/api/auth/forgot-password`, { email: v })
    await new Promise((r) => setTimeout(r, 800))
    setLoading(false)
    setTimer(RESEND_SECONDS)
    setStep(2)
    say?.('Verification code sent to your email')
  }

  const resend = async () => {
    if (timer > 0) return
    // TODO backend: same API as sendCode
    setTimer(RESEND_SECONDS)
    say?.('A new code has been sent')
  }

  // ---- Step 2: verify code ----
  const verifyCode = async (e) => {
    e.preventDefault()
    if (code.length !== 6) return setError('Please enter the 6-digit code')
    setError('')
    setLoading(true)
    // TODO backend: await axios.post(`${API_URL}/api/auth/verify-code`, { email, code })
    await new Promise((r) => setTimeout(r, 700))
    setLoading(false)
    if (code !== '123456') return setError('Invalid or expired code') // mock code
    setStep(3)
  }

  // ---- Step 3: reset password ----
  const resetPassword = async (e) => {
    e.preventDefault()
    if (!password) return setError('Password is required')
    if (password.length < 8) return setError('Password must be at least 8 characters')
    if (confirm !== password) return setError('Passwords do not match')
    setError('')
    setLoading(true)
    // TODO backend: await axios.post(`${API_URL}/api/auth/reset-password`, { email, code, password })
    await new Promise((r) => setTimeout(r, 800))
    setLoading(false)
    setStep(4)
  }

  const back = () => {
    setError('')
    if (step === 1 || step === 4) navigate('/login')
    else setStep(step - 1)
  }

  const titles = {
    1: ['Forgot password?', "Enter your email and we'll send you a verification code."],
    2: ['Check your email', `We sent a 6-digit code to ${email}`],
    3: ['Set new password', 'Choose a strong password you have not used before.'],
    4: ['Password updated', 'Your password has been reset successfully.'],
  }

  return (
    <div className="au">
      <button className="au-back" onClick={back}>← {step === 1 || step === 4 ? 'Back to sign in' : 'Back'}</button>

      <div className="au-card">
        <span className="logo gold au-brand" onClick={() => navigate('/')}>F.Organic</span>

        {step < 4 && (
          <div className="fp-steps">
            {[1, 2, 3].map((n) => (
              <span key={n} className={n <= step ? 'on' : ''} />
            ))}
          </div>
        )}

        {step === 4 && <div className="fp-tick">✓</div>}

        <h2>{titles[step][0]}</h2>
        <p className="au-sub">{titles[step][1]}</p>

        {step === 1 && (
          <form onSubmit={sendCode} noValidate className="au-form">
            <div>
              <input
                className={`au-input${error ? ' bad' : ''}`}
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError('') }}
                autoFocus
              />
              {error && <p className="au-err">{error}</p>}
            </div>
            <button className="btn au-submit" type="submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send code'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={verifyCode} noValidate className="au-form">
            <div>
              <input
                className={`au-input fp-code${error ? ' bad' : ''}`}
                placeholder="000000"
                inputMode="numeric"
                value={code}
                onChange={(e) => { setCode(onlyDigits(e.target.value)); setError('') }}
                autoFocus
              />
              {error && <p className="au-err">{error}</p>}
            </div>
            <button className="btn au-submit" type="submit" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify code'}
            </button>
            <p className="fp-resend">
              Did not get the code?{' '}
              <span className={timer > 0 ? 'off' : ''} onClick={resend}>
                {timer > 0 ? `Resend in ${timer}s` : 'Resend'}
              </span>
            </p>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={resetPassword} noValidate className="au-form">
            <div className="au-pass">
              <input
                className={`au-input${error ? ' bad' : ''}`}
                type={showPass ? 'text' : 'password'}
                placeholder="New password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError('') }}
                autoFocus
              />
              <button type="button" onClick={() => setShowPass(!showPass)}>{showPass ? 'Hide' : 'Show'}</button>
            </div>
            <input
              className={`au-input${error ? ' bad' : ''}`}
              type={showPass ? 'text' : 'password'}
              placeholder="Confirm new password"
              value={confirm}
              onChange={(e) => { setConfirm(e.target.value); setError('') }}
            />
            {error && <p className="au-err">{error}</p>}
            <button className="btn au-submit" type="submit" disabled={loading}>
              {loading ? 'Saving...' : 'Reset password'}
            </button>
          </form>
        )}

        {step === 4 && (
          <button className="btn au-submit" onClick={() => navigate('/login')}>
            Back to sign in
          </button>
        )}

        {step < 4 && (
          <p className="au-switch">
            Remember your password? <Link to="/login">Sign in</Link>
          </p>
        )}
      </div>
    </div>
  )
}