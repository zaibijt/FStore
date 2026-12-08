import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function AccountModal({ isOpen, onClose, onSoon }) {
  const navigate = useNavigate()
  const ref = useRef(null)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) { setEmail(''); setError(''); return }
    // bahar click ya Esc par band; user icon ka click navbar khud toggle karta hai
    const outside = (e) => {
      if (ref.current && !ref.current.contains(e.target) && !e.target.closest('.acc-wrap')) onClose()
    }
    const esc = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('mousedown', outside)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', outside)
      document.removeEventListener('keydown', esc)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const go = (path) => { onClose(); navigate(path) }
  const soon = () => { onClose(); onSoon('Login backend ke baad kaam karega') }

  const handleContinue = () => {
    const v = email.trim()
    if (!v) return setError('Add Email')
    if (!emailRegex.test(v)) return setError('Wrong Email Format')
    setError('')
    soon()
  }

  return (
    <div ref={ref} className="acc-box">
      <button className="acc-close" onClick={onClose} aria-label="Close">×</button>
      <h4>Sign in or create account</h4>

      <button className="acc-primary" onClick={soon}>Sign In</button>

      <div className="acc-or">OR</div>

      <div className={`acc-email ${error ? 'err' : ''}`}>
        <input
          type="email" placeholder="Email" value={email}
          onChange={(e) => { setEmail(e.target.value); if (error) setError('') }}
          onKeyDown={(e) => { if (e.key === 'Enter') handleContinue() }}
        />
        <button className="acc-go" onClick={handleContinue} aria-label="Continue">→</button>
      </div>
      {error && <p className="acc-err">{error}</p>}

      <div className="acc-row">
        <button className="acc-ghost" onClick={() => go('/orders')}>Orders</button>
        <button className="acc-ghost" onClick={() => go('/profile')}>Profile</button>
      </div>
    </div>
  )
}
