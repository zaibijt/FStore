import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { imgOf } from '../data' // ✅ NEW: cart image fix
import { saveOrder } from '../lib/store' // ✅ NEW: order save karne ke liye

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
const NAME_MAX = 20
const PHONE_MAX = 13
const SHIPPING = 200

const onlyAlpha = (v, max = NAME_MAX) => v.replace(/[^a-zA-Z\s]/g, '').slice(0, max)
const onlyDigits = (v, max = PHONE_MAX) => v.replace(/[^0-9]/g, '').slice(0, max)

function Field({ error, children }) {
  return (
    <div>
      {children}
      {error && <p className="co-err">{error}</p>}
    </div>
  )
}

function SummaryItems({ items }) {
  return (
    <div className="co-items">
      {items.map((i) => (
        <div className="co-item" key={i.id}>
          <div className="co-img">
            <img src={imgOf(i)} alt={i.name} /> {/* ✅ CHANGED: imgOf(i) */}
            <span>{i.qty}</span>
          </div>
          <div className="co-iinfo">
            <h4>{i.name}</h4>
            <small>{i.category || i.size || 'Product'}</small>
          </div>
          <p className="co-iprice">Rs {Number(i.price || 0) * i.qty}.00</p>
        </div>
      ))}
    </div>
  )
}

function SummaryFooter({ subtotal, discountAmount, total, code, setCode, apply, applied }) {
  return (
    <div className="co-foot">
      <div className="co-coupon">
        <input
          placeholder="Coupon code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); apply() } }}
        />
        <button type="button" onClick={apply}>Apply</button>
      </div>
      {applied && <p className="co-ok">Coupon "{applied.code}" applied</p>}

      <div className="co-lines">
        <div><span>Subtotal</span><span>Rs {subtotal}.00</span></div>
        <div><span>Shipping</span><span>Rs {SHIPPING}.00</span></div>
        {discountAmount > 0 && (
          <div className="co-disc"><span>Discount</span><span>- Rs {discountAmount}.00</span></div>
        )}
      </div>
      <div className="co-total">
        <span>Total</span>
        <span><small>PKR</small> <b className="gold">Rs {total}.00</b></span>
      </div>
    </div>
  )
}

export default function Checkout({ cart, setCart, say }) {
  const navigate = useNavigate()

  const [form, setForm] = useState({ email: '', firstName: '', lastName: '', address: '', apt: '', city: '', phone: '' })
  const [billingOpt, setBillingOpt] = useState('same')
  const [billing, setBilling] = useState({ firstName: '', lastName: '', address: '', apt: '', city: '', phone: '' })
  const [payment, setPayment] = useState('')
  const [errors, setErrors] = useState({})
  const [summaryOpen, setSummaryOpen] = useState(false)
  const [placed, setPlaced] = useState(null) // ✅ CHANGED: ab order object hold karta hai (pehle true/false tha)
  const [loading, setLoading] = useState(false)

  const [code, setCode] = useState('')
  const [applied, setApplied] = useState(null) // { code, type, value }

  const subtotal = cart.reduce((s, i) => s + Number(i.price || 0) * i.qty, 0)
  const discountAmount = applied
    ? applied.type === 'percentage' ? Math.round((subtotal * applied.value) / 100) : applied.value
    : 0
  const total = Math.max(subtotal + SHIPPING - discountAmount, 0)

  const set = (k) => (e) => {
    const v = e.target.value
    const clean =
      k === 'phone' ? onlyDigits(v) :
      ['firstName', 'lastName', 'city'].includes(k) ? onlyAlpha(v) : v
    setForm((f) => ({ ...f, [k]: clean }))
    if (errors[k]) setErrors((er) => ({ ...er, [k]: '' }))
  }
  const setB = (k) => (e) => {
    const v = e.target.value
    const clean =
      k === 'phone' ? onlyDigits(v) :
      ['firstName', 'lastName', 'city'].includes(k) ? onlyAlpha(v) : v
    setBilling((b) => ({ ...b, [k]: clean }))
  }

  const cls = (k) => `co-input${errors[k] ? ' bad' : ''}`

  // ---- Coupon (MOCK) ----
  const applyCoupon = () => {
    const c = code.trim().toUpperCase()
    if (!c) return say('Please enter a coupon code.')
    if (!form.email.trim()) return say('Pehle email address fill karo, phir coupon lagao.')
    // TODO backend: await axios.post(`${API_URL}/api/coupons/validate`, { code: c, subtotal, email: form.email })
    if (c === 'ORGANIC10') {
      setApplied({ code: c, type: 'percentage', value: 10 })
      say('Coupon applied successfully!')
    } else {
      setApplied(null)
      say('This coupon code is invalid or has expired.')
    }
  }

  const validate = () => {
    const e = {}
    if (!form.email.trim()) e.email = 'Email is required'
    else if (!EMAIL_REGEX.test(form.email.trim())) e.email = 'Please enter a valid email (e.g. name@example.com)'
    if (!form.firstName.trim()) e.firstName = 'First name is required'
    if (!form.lastName.trim()) e.lastName = 'Last name is required'
    if (!form.address.trim()) e.address = 'Address is required'
    if (!form.city.trim()) e.city = 'City is required'
    if (!form.phone.trim()) e.phone = 'Phone number is required'
    if (!payment) e.payment = 'Please select a payment method'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const payNow = async () => {
    if (!cart.length) return say('Your cart is empty')
    if (!validate()) {
      setTimeout(() => document.querySelector('.co-err')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
      return
    }
    setLoading(true)
    // TODO backend: await axios.post(`${API_URL}/api/orders/create`, { ...payload })
    await new Promise((r) => setTimeout(r, 900))

    // ✅ NEW: order save (abhi localStorage mein, backend ke baad API se)
    const order = saveOrder({
      customerName: `${form.firstName.trim()} ${form.lastName.trim()}`,
      email: form.email.trim(),
      phone: form.phone,
      address: [form.address.trim(), form.apt.trim()].filter(Boolean).join(', '),
      city: form.city.trim(),
      paymentMethod: payment,
      billing: billingOpt === 'same' ? null : billing,
      couponCode: applied?.code || null,
      discountAmount,
      subtotal,
      shipping: SHIPPING,
      total,
      items: cart.map((i) => ({
        id: i.id, name: i.name, size: i.size, price: i.price, qty: i.qty, image: imgOf(i),
      })),
    })
    try {
      if (!localStorage.getItem('userEmail')) localStorage.setItem('userEmail', order.email)
    } catch {}

    setLoading(false)
    setCart([])
    setPlaced(order) // ✅ CHANGED: true ki jagah order
  }

  const summaryProps = { subtotal, discountAmount, total, code, setCode, apply: applyCoupon, applied }

  return (
    <div className="co">
      {/* SUCCESS MODAL */}
      {placed && (
        <div className="co-modal">
          <div className="co-box">
            <div className="co-tick">✓</div>
            <h3>Order Successfully Confirmed!</h3>
            <p>Thank you! Your order <b>{placed.orderCode}</b> has been placed. We will contact you shortly.</p>
            {/* ✅ NEW: View My Order button */}
            <button className="btn" onClick={() => navigate('/orders', { state: { order: placed } })}>View My Order</button>
            <button className="btn" onClick={() => navigate('/')}>Continue Shopping</button>
          </div>
        </div>
      )}

      {/* TOP BAR */}
      <header className="co-top">
        <button className="co-back" onClick={() => navigate('/')}>← Back</button>
        <span className="logo gold co-brand" onClick={() => navigate('/')}>F.Organic</span>
        <span style={{ width: 60 }} />
      </header>

      {/* MOBILE SUMMARY BAR */}
      <div className="co-mbar">
        <button onClick={() => setSummaryOpen(!summaryOpen)}>
          <span>Order summary {summaryOpen ? '▲' : '▼'}</span>
          <b>Rs {total}.00</b>
        </button>
        {summaryOpen && (
          <div className="co-mbody">
            <SummaryItems items={cart} />
            <SummaryFooter {...summaryProps} />
          </div>
        )}
      </div>

      <div className="co-grid">
        {/* LEFT */}
        <div className="co-left">
          <h2>Contact</h2>
          <Field error={errors.email}>
            <input className={cls('email')} placeholder="Email address" value={form.email} onChange={set('email')} />
          </Field>
          <label className="co-check"><input type="checkbox" /> Email me with news and offers</label>

          <h2>Delivery</h2>
          <div className="co-stack">
            <div className="co-select">
              <small>Country/Region</small>
              <select><option>Pakistan</option></select>
            </div>
            <div className="co-two">
              <Field error={errors.firstName}>
                <input className={cls('firstName')} placeholder="First name" value={form.firstName} onChange={set('firstName')} />
              </Field>
              <Field error={errors.lastName}>
                <input className={cls('lastName')} placeholder="Last name" value={form.lastName} onChange={set('lastName')} />
              </Field>
            </div>
            <Field error={errors.address}>
              <input className={cls('address')} placeholder="Address" value={form.address} onChange={set('address')} />
            </Field>
            <input className="co-input" placeholder="Apartment, suite, etc. (optional)" value={form.apt} onChange={set('apt')} />
            <div className="co-two">
              <Field error={errors.city}>
                <input className={cls('city')} placeholder="City" value={form.city} onChange={set('city')} />
              </Field>
              <Field error={errors.phone}>
                <input className={cls('phone')} placeholder="Phone" value={form.phone} onChange={set('phone')} inputMode="numeric" />
              </Field>
            </div>
            <label className="co-check"><input type="checkbox" /> Save this information for next time</label>
          </div>

          <h2>Shipping method</h2>
          <div className="co-ship"><span>Standard Delivery</span><b>Rs {SHIPPING}</b></div>

          <h2>Payment</h2>
          <p className="co-sub">All transactions are secure and encrypted.</p>
          <div className={`co-opts${errors.payment ? ' bad' : ''}`}>
            {[
              ['card', 'Pay via Card / Wallet'],
              ['cod', 'Cash on Delivery (COD)'],
              ['bank', 'Bank Deposit'],
            ].map(([v, label]) => (
              <div
                key={v}
                className={`co-opt${payment === v ? ' on' : ''}`}
                onClick={() => { setPayment(v); setErrors((e) => ({ ...e, payment: '' })) }}
              >
                <div className="co-radio"><input type="radio" readOnly checked={payment === v} /> <span>{label}</span></div>
                {v === 'card' && payment === 'card' && (
                  <div className="co-note">You will be redirected to payment gateway to complete your purchase.</div>
                )}
              </div>
            ))}
          </div>
          {errors.payment && <p className="co-err">{errors.payment}</p>}

          <h2>Billing address</h2>
          <div className="co-opts">
            <div className={`co-opt${billingOpt === 'same' ? ' on' : ''}`} onClick={() => setBillingOpt('same')}>
              <div className="co-radio"><input type="radio" readOnly checked={billingOpt === 'same'} /> <span>Same as shipping address</span></div>
            </div>
            <div className={`co-opt${billingOpt === 'different' ? ' on' : ''}`} onClick={() => setBillingOpt('different')}>
              <div className="co-radio"><input type="radio" readOnly checked={billingOpt === 'different'} /> <span>Use a different billing address</span></div>
            </div>
            {billingOpt === 'different' && (
              <div className="co-stack co-bill">
                <div className="co-two">
                  <input className="co-input" placeholder="First name" value={billing.firstName} onChange={setB('firstName')} />
                  <input className="co-input" placeholder="Last name" value={billing.lastName} onChange={setB('lastName')} />
                </div>
                <input className="co-input" placeholder="Address" value={billing.address} onChange={setB('address')} />
                <input className="co-input" placeholder="Apartment, suite, etc. (optional)" value={billing.apt} onChange={setB('apt')} />
                <div className="co-two">
                  <input className="co-input" placeholder="City" value={billing.city} onChange={setB('city')} />
                  <input className="co-input" placeholder="Phone" value={billing.phone} onChange={setB('phone')} inputMode="numeric" />
                </div>
              </div>
            )}
          </div>

          <button className="btn co-pay" onClick={payNow} disabled={loading}>
            {loading ? 'Placing order...' : 'Pay now'}
          </button>
        </div>

        {/* RIGHT (desktop) */}
        <aside className="co-right">
          <div className="co-rscroll"><SummaryItems items={cart} /></div>
          <SummaryFooter {...summaryProps} />
        </aside>
      </div>
    </div>
  )
}