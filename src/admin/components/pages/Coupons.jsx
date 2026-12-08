import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { FiPlus, FiCopy, FiTrash2, FiX, FiTag, FiCheck } from 'react-icons/fi'

// MOCK DATA: backend lagne par hata dena
const MOCK_COUPONS = [
  { id: 1, code: 'ORGANIC10', type: 'Percentage', value: 10, expires: '2027-03-31', isActive: true, redemptions: 128 },
  { id: 2, code: 'WELCOME500', type: 'Fixed', value: 500, expires: '2027-01-15', isActive: true, redemptions: 54 },
  { id: 3, code: 'EID25', type: 'Percentage', value: 25, expires: '2026-06-30', isActive: true, redemptions: 312 },
  { id: 4, code: 'WINTER15', type: 'Percentage', value: 15, expires: '2027-02-28', isActive: false, redemptions: 9 },
]

const EMPTY = { code: '', type: 'Percentage', value: '', expires: '' }
const todayStr = () => new Date().toISOString().slice(0, 10)

const getStatus = (c) => {
  if (!c.isActive) return 'Inactive'
  return new Date(`${c.expires}T23:59:59`) < new Date() ? 'Expired' : 'Active'
}

const discountLabel = (c) => (c.type === 'Percentage' ? `${c.value}% off` : `Rs ${Number(c.value).toLocaleString()} off`)

export default function Coupons() {
  const { refreshKey } = useOutletContext() || {}
  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [copied, setCopied] = useState(null)
  const [toDelete, setToDelete] = useState(null)

  // ---- load ----
  useEffect(() => {
    let alive = true
    const load = async () => {
      setLoading(true)
      // TODO backend:
      // const res = await fetch(`${API_URL}/api/coupons`)
      // const data = await res.json()
      await new Promise((r) => setTimeout(r, 400))
      if (alive) {
        setCoupons((prev) => (prev.length ? prev : MOCK_COUPONS))
        setLoading(false)
      }
    }
    load()
    return () => { alive = false }
  }, [refreshKey])

  // modal khula ho to scroll band + Esc se band
  const anyModal = showModal || !!toDelete
  useEffect(() => {
    if (!anyModal) return
    document.body.style.overflow = 'hidden'
    const esc = (e) => {
      if (e.key === 'Escape') { setShowModal(false); setToDelete(null) }
    }
    document.addEventListener('keydown', esc)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', esc)
    }
  }, [anyModal])

  const activeCount = coupons.filter((c) => getStatus(c) === 'Active').length

  const setField = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: '' }))
  }

  const openModal = () => { setForm(EMPTY); setErrors({}); setShowModal(true) }

  const validate = () => {
    const e = {}
    const code = form.code.trim().toUpperCase()
    if (!code) e.code = 'Coupon code is required'
    else if (!/^[A-Z0-9_-]{3,20}$/.test(code)) e.code = '3-20 characters: letters, numbers, - or _'
    else if (coupons.some((c) => c.code === code)) e.code = 'This code already exists'

    const val = Number(form.value)
    if (!form.value) e.value = 'Value is required'
    else if (val <= 0) e.value = 'Value must be greater than 0'
    else if (form.type === 'Percentage' && val > 100) e.value = 'Percentage cannot exceed 100'

    if (!form.expires) e.expires = 'Expiry date is required'
    else if (form.expires < todayStr()) e.expires = 'Expiry date cannot be in the past'

    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleCreate = async (ev) => {
    ev.preventDefault()
    if (!validate()) return
    setSubmitting(true)

    // TODO backend:
    // const res = await fetch(`${API_URL}/api/coupons`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
    //   body: JSON.stringify({ ...form, code: form.code.trim().toUpperCase() }),
    // })
    // const data = await res.json(); if (!data.success) -> error dikhao
    await new Promise((r) => setTimeout(r, 600))

    const coupon = {
      id: Date.now(),
      code: form.code.trim().toUpperCase(),
      type: form.type,
      value: Number(form.value),
      expires: form.expires,
      isActive: true,
      redemptions: 0,
    }
    setCoupons((prev) => [coupon, ...prev])
    setSubmitting(false)
    setShowModal(false)
  }

  const confirmDelete = async () => {
    const id = toDelete.id
    const backup = coupons
    setCoupons((prev) => prev.filter((c) => c.id !== id))
    setToDelete(null)
    try {
      // TODO backend:
      // const res = await fetch(`${API_URL}/api/coupons/${id}`, {
      //   method: 'DELETE',
      //   headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      // })
      // const data = await res.json(); if (!data.success) throw new Error()
    } catch {
      setCoupons(backup) // fail ho to wapas
    }
  }

  const copyCode = async (c) => {
    try { await navigator.clipboard.writeText(c.code) } catch {}
    setCopied(c.id)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <div>
      <div className="ad-head ad-head-row">
        <div>
          <h1 className="ad-title">Coupons & Discounts</h1>
          <p>{activeCount} active</p>
        </div>
        <button className="btn ad-btn" onClick={openModal}>
          <FiPlus size={16} /> New coupon
        </button>
      </div>

      {loading ? (
        <div className="ad-loading">Loading coupons...</div>
      ) : coupons.length === 0 ? (
        <div className="ad-card ad-empty">No coupons found. Create a new coupon.</div>
      ) : (
        <div className="ad-coupons">
          {coupons.map((c) => {
            const st = getStatus(c)
            return (
              <div key={c.id} className="ad-card ad-coupon">
                <div>
                  <div className="ad-coupon-top">
                    <div className="ad-ic purple"><FiTag size={18} /></div>
                    <span className={`ad-pill p-${st}`}>{st}</span>
                  </div>
                  <h3 className="ad-code">{c.code}</h3>
                  <p className="ad-coupon-sub">
                    {discountLabel(c)} &middot; expires{' '}
                    {new Date(c.expires).toLocaleDateString('en-PK', { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                </div>

                <div className="ad-coupon-foot">
                  <p>{c.redemptions.toLocaleString()} redemptions</p>
                  <div className="ad-acts">
                    <button className="ad-act" onClick={() => copyCode(c)} title="Copy code" aria-label="Copy code">
                      {copied === c.id ? <FiCheck size={16} /> : <FiCopy size={16} />}
                      {copied === c.id && <span className="ad-tip">Copied!</span>}
                    </button>
                    <button className="ad-act del" onClick={() => setToDelete(c)} title="Delete" aria-label="Delete">
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* CREATE MODAL */}
      {showModal && (
        <div className="ad-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowModal(false) }}>
          <div className="ad-modal-box">
            <div className="ad-modal-head">
              <h2>Create coupon</h2>
              <button className="ad-x" onClick={() => setShowModal(false)} aria-label="Close"><FiX size={20} /></button>
            </div>

            <form onSubmit={handleCreate} noValidate className="ad-modal-body">
              <div>
                <label className="ad-label">Code</label>
                <input
                  className={`ad-input ad-upper${errors.code ? ' bad' : ''}`}
                  placeholder="SUMMER25"
                  value={form.code}
                  onChange={(e) => setField('code', e.target.value.toUpperCase().replace(/\s/g, ''))}
                  maxLength={20}
                  autoFocus
                />
                {errors.code && <p className="ad-err">{errors.code}</p>}
              </div>

              <div className="ad-two">
                <div>
                  <label className="ad-label">Type</label>
                  <select className="ad-input" value={form.type} onChange={(e) => setField('type', e.target.value)}>
                    <option value="Percentage">Percentage</option>
                    <option value="Fixed">Fixed amount</option>
                  </select>
                </div>
                <div>
                  <label className="ad-label">Value</label>
                  <input
                    className={`ad-input${errors.value ? ' bad' : ''}`}
                    type="number"
                    inputMode="numeric"
                    min="0"
                    placeholder={form.type === 'Percentage' ? '25' : '500'}
                    value={form.value}
                    onChange={(e) => setField('value', e.target.value)}
                  />
                  {errors.value && <p className="ad-err">{errors.value}</p>}
                </div>
              </div>

              <div>
                <label className="ad-label">Expires</label>
                <input
                  className={`ad-input ad-date${errors.expires ? ' bad' : ''}`}
                  type="date"
                  min={todayStr()}
                  value={form.expires}
                  onChange={(e) => setField('expires', e.target.value)}
                />
                {errors.expires && <p className="ad-err">{errors.expires}</p>}
              </div>

              <div className="ad-modal-foot">
                <button type="button" className="ad-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn ad-btn" disabled={submitting}>
                  {submitting ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM */}
      {toDelete && (
        <div className="ad-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) setToDelete(null) }}>
          <div className="ad-modal-box ad-confirm">
            <div className="ad-warn"><FiTrash2 size={26} /></div>
            <h2>Delete coupon?</h2>
            <p>
              <b className="ad-code-inline">{toDelete.code}</b> permanently delete ho jayega. Ye action undo nahi hoga.
            </p>
            <div className="ad-modal-foot ad-center">
              <button className="ad-ghost" onClick={() => setToDelete(null)}>Cancel</button>
              <button className="ad-danger" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}