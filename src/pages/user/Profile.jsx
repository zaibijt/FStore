import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUserEmail, readJSON, writeJSON } from '../../lib/store'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Profile() {
  const navigate = useNavigate()
  const [email, setEmail] = useState(getUserEmail())
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [err, setErr] = useState('')
  const [addresses, setAddresses] = useState(() => readJSON('addresses', []))
  const [adding, setAdding] = useState(false)
  const [addr, setAddr] = useState({ address: '', city: '' })
  const [marketing, setMarketing] = useState(() => localStorage.getItem('marketing') !== 'off')

  const saveEmail = () => {
    const v = draft.trim()
    if (!EMAIL_REGEX.test(v)) return setErr('Wrong Email Format')
    localStorage.setItem('userEmail', v)
    setEmail(v); setEditing(false); setErr('')
  }
  const saveAddress = () => {
    if (!addr.address.trim() || !addr.city.trim()) return
    const list = [...addresses, { id: Date.now(), address: addr.address.trim(), city: addr.city.trim() }]
    writeJSON('addresses', list); setAddresses(list)
    setAddr({ address: '', city: '' }); setAdding(false)
  }
  const removeAddress = (id) => {
    const list = addresses.filter((a) => a.id !== id)
    writeJSON('addresses', list); setAddresses(list)
  }
  const toggleMarketing = () => {
    localStorage.setItem('marketing', marketing ? 'off' : 'on')
    setMarketing(!marketing)
  }
  const signOut = () => {
    localStorage.removeItem('userEmail')
    localStorage.removeItem('userName')
    navigate('/')
  }

  return (
    <div className="ud-prof">
      <div className="ud-h first">
        <h3>Contact</h3>
        {!editing && <button className="ud-btn" onClick={() => { setDraft(email); setEditing(true) }}>Edit</button>}
      </div>
      <div className="ud-card">
        {editing ? (
          <>
            <div className="ud-inline">
              <input className="co-input" type="email" placeholder="Email" value={draft} onChange={(e) => { setDraft(e.target.value); setErr('') }} />
              <button className="ud-btn" onClick={saveEmail}>Save</button>
              <button className="ud-btn" onClick={() => { setEditing(false); setErr('') }}>Cancel</button>
            </div>
            {err && <p className="field-error">{err}</p>}
          </>
        ) : (
          <div className="kv" style={{ marginTop: 0 }}><span>Email</span><b>{email || '—'}</b></div>
        )}
      </div>

      <div className="ud-h">
        <h3>Addresses</h3>
        {!adding && <button className="ud-btn" onClick={() => setAdding(true)}>Add</button>}
      </div>
      <div className="ud-card">
        {adding && (
          <div className="ud-stack" style={{ marginBottom: addresses.length ? 16 : 0 }}>
            <input className="co-input" placeholder="Address" value={addr.address} onChange={(e) => setAddr({ ...addr, address: e.target.value })} />
            <input className="co-input" placeholder="City" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value.replace(/[^a-zA-Z\s]/g, '') })} />
            <div className="ud-inline">
              <button className="ud-btn" onClick={saveAddress}>Save</button>
              <button className="ud-btn" onClick={() => setAdding(false)}>Cancel</button>
            </div>
          </div>
        )}
        {addresses.length === 0 && !adding && <p className="ud-empty">No addresses added</p>}
        {addresses.map((a) => (
          <div className="ud-addr" key={a.id}>
            <p>{a.address}, {a.city}, Pakistan</p>
            <button className="ud-link" onClick={() => removeAddress(a.id)}>Remove</button>
          </div>
        ))}
      </div>

      <div className="ud-h"><h3>Marketing preferences</h3></div>
      <div className="ud-card ud-between">
        <span>Email</span>
        <button className={`tog${marketing ? ' on' : ''}`} onClick={toggleMarketing} aria-label="Toggle email marketing" />
      </div>

      <div className="ud-inline" style={{ marginTop: 32 }}>
        <button className="ud-btn" onClick={signOut}>Sign out</button>
        <button className="ud-link" onClick={signOut}>Sign out of all devices</button>
      </div>
    </div>
  )
}
