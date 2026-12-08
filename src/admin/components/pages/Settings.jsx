import { useEffect, useRef, useState } from 'react'

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

// har section ki fields yahan config mein hain
const SECTIONS = [
  {
    key: 'general', label: 'General',
    fields: [
      { k: 'storeName', label: 'Store name', type: 'text' },
      { k: 'storeEmail', label: 'Store email', hint: 'Customer-facing contact', type: 'email' },
      { k: 'currency', label: 'Currency', type: 'select', options: ['PKR — Rupee', 'USD — Dollar', 'EUR — Euro', 'GBP — Pound'] },
      { k: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  {
    key: 'shipping', label: 'Shipping',
    fields: [
      { k: 'freeThreshold', label: 'Free shipping threshold', hint: 'Is amount se upar shipping free', type: 'number' },
      { k: 'standardRate', label: 'Standard rate', type: 'number' },
      { k: 'expressRate', label: 'Express rate', type: 'number' },
      { k: 'international', label: 'International', hint: 'Allow shipping outside home country', type: 'toggle' },
    ],
  },
  {
    key: 'payments', label: 'Payments',
    fields: [
      { k: 'stripe', label: 'Stripe', hint: 'Accept cards', type: 'toggle' },
      { k: 'jazzcash', label: 'JazzCash', type: 'toggle' },
      { k: 'easypaisa', label: 'EasyPaisa', type: 'toggle' },
      { k: 'cod', label: 'Cash on delivery', type: 'toggle' },
    ],
  },
  {
    key: 'tax', label: 'Tax',
    fields: [
      { k: 'includedInPrices', label: 'Tax included in prices', type: 'toggle' },
      { k: 'defaultRate', label: 'Default tax rate (%)', type: 'number' },
      { k: 'regionBased', label: 'Region-based rates', type: 'toggle' },
    ],
  },
  {
    key: 'notifications', label: 'Notifications',
    fields: [
      { k: 'email', label: 'Email notifications', hint: 'Order confirmations, status changes', type: 'toggle' },
      { k: 'whatsapp', label: 'WhatsApp integration', hint: 'Send shipping updates via WhatsApp', type: 'toggle' },
      { k: 'lowStock', label: 'Low stock alerts', type: 'toggle' },
      { k: 'dailyDigest', label: 'Daily sales digest', type: 'toggle' },
    ],
  },
]

// MOCK DATA: backend lagne par hata dena. Shape ZNZShop ki API jaisi hi hai.
const MOCK = {
  general: { storeName: 'F.Organic', storeEmail: 'support@forganic.com', currency: 'PKR — Rupee', description: '100% organic hair care: shampoo, oil and more.' },
  shipping: { freeThreshold: '5000', standardRate: '200', expressRate: '400', international: false },
  payments: { stripe: false, jazzcash: false, easypaisa: false, cod: true },
  tax: { includedInPrices: true, defaultRate: '0', regionBased: false },
  notifications: { email: true, whatsapp: false, lowStock: true, dailyDigest: true },
}

function Toggle({ enabled, onChange, label }) {
  return (
    <label className="st-sw" aria-label={label}>
      <input
        type="checkbox"
        checked={!!enabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="st-sw-track" />
    </label>
  )
}

export default function Settings() {
  const [tab, setTab] = useState('general')
  const [data, setData] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const timer = useRef(null)

  useEffect(() => {
    let alive = true
    const load = async () => {
      // TODO backend:
      // const res = await fetch(`${API_URL}/api/settings`)
      // const d = await res.json()  // { general, shipping, payments, tax, notifications }
      await new Promise((r) => setTimeout(r, 400))
      if (alive) setData(MOCK)
    }
    load()
    return () => { alive = false; clearTimeout(timer.current) }
  }, [])

  if (!data) return <div className="ad-loading">Loading settings...</div>

  const section = SECTIONS.find((s) => s.key === tab)

  const setVal = (sec, k, v) => {
    setData((d) => ({ ...d, [sec]: { ...d[sec], [k]: v } }))
    if (errors[`${sec}.${k}`]) setErrors((e) => ({ ...e, [`${sec}.${k}`]: '' }))
    setSaved(false)
  }

  const validate = () => {
    const e = {}
    const g = data.general
    if (!g.storeName.trim()) e['general.storeName'] = 'Store name is required'
    if (g.storeEmail && !EMAIL_REGEX.test(g.storeEmail.trim())) e['general.storeEmail'] = 'Please enter a valid email'

    ;['freeThreshold', 'standardRate', 'expressRate'].forEach((k) => {
      const v = data.shipping[k]
      if (v !== '' && Number(v) < 0) e[`shipping.${k}`] = 'Value cannot be negative'
    })

    const t = data.tax.defaultRate
    if (t !== '' && (Number(t) < 0 || Number(t) > 100)) e['tax.defaultRate'] = 'Tax rate must be between 0 and 100'

    setErrors(e)
    // pehla error wala tab khol do
    const firstKey = Object.keys(e)[0]
    if (firstKey) setTab(firstKey.split('.')[0])
    return Object.keys(e).length === 0
  }

  const save = async () => {
    if (!validate()) return
    setSaving(true)
    // TODO backend:
    // const res = await fetch(`${API_URL}/api/settings`, {
    //   method: 'PUT',
    //   headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
    //   body: JSON.stringify(data),
    // })
    // const d = await res.json(); if (!d.success) -> error dikhao
    await new Promise((r) => setTimeout(r, 700))
    setSaving(false)
    setSaved(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div>
      <div className="ad-head">
        <h1 className="ad-title">Settings</h1>
        <p>Configure your store</p>
      </div>

      <div className="ad-tabs pills" role="tablist">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={tab === s.key}
            className={`ad-tab${tab === s.key ? ' on' : ''}`}
            onClick={() => setTab(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="ad-card st-card">
        {section.fields.map((f) => {
          const val = data[section.key][f.k]
          const err = errors[`${section.key}.${f.k}`]

          if (f.type === 'toggle') {
            return (
              <div key={f.k} className="st-row st-row-tog">
                <div className="st-label">
                  <b>{f.label}</b>
                  {f.hint && <small>{f.hint}</small>}
                </div>
                <Toggle enabled={val} onChange={(v) => setVal(section.key, f.k, v)} label={f.label} />
              </div>
            )
          }

          return (
            <div key={f.k} className="st-row">
              <div className="st-label">
                <b>{f.label}</b>
                {f.hint && <small>{f.hint}</small>}
              </div>
              <div className="st-field">
                {f.type === 'select' ? (
                  <select className="ad-input ad-select" value={val} onChange={(e) => setVal(section.key, f.k, e.target.value)}>
                    {f.options.map((o) => <option key={o}>{o}</option>)}
                  </select>
                ) : f.type === 'textarea' ? (
                  <textarea
                    className="ad-input ad-textarea"
                    rows={3}
                    value={val}
                    onChange={(e) => setVal(section.key, f.k, e.target.value)}
                  />
                ) : (
                  <input
                    className={`ad-input${err ? ' bad' : ''}`}
                    type={f.type}
                    inputMode={f.type === 'number' ? 'decimal' : undefined}
                    min={f.type === 'number' ? 0 : undefined}
                    step={f.type === 'number' ? '0.01' : undefined}
                    value={val}
                    onChange={(e) => setVal(section.key, f.k, e.target.value)}
                  />
                )}
                {err && <p className="ad-err">{err}</p>}
              </div>
            </div>
          )
        })}
      </div>

      <div className="ad-save">
        {saved && <span className="ad-saved">✓ Settings saved</span>}
        <button className="btn ad-btn" onClick={save} disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </div>
  )
}