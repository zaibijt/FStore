import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getOrders, updateOrder } from '../../lib/store'

const STEPS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Fulfilled']
const PAY = { card: 'Card / Wallet', cod: 'Cash on Delivery', bank: 'Bank Deposit' }
const MSG = {
  Pending: 'We are verifying your order. Once confirmed, it will move to Processing.',
  Processing: 'Your order has been confirmed and is being prepared.',
  Shipped: 'Your package is on the way.',
  Delivered: 'Your order has been delivered successfully.',
  Fulfilled: 'Your order has been completed successfully.',
}
const REASONS = [
  ['changed_mind', 'Changed my mind'],
  ['wrong_item', 'Ordered wrong item'],
  ['found_cheaper', 'Found cheaper elsewhere'],
  ['delay', 'Delivery taking too long'],
  ['other', 'Other reason'],
]

const money = (n) => 'Rs ' + Number(n || 0).toLocaleString()
const fDate = (d, o = { day: 'numeric', month: 'short', year: 'numeric' }) => (d ? new Date(d).toLocaleDateString('en-PK', o) : '—')
const fTime = (d) => (d ? new Date(d).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' }) : '')
const pill = (s) => `pill st-${(s || 'pending').toLowerCase()}`

export default function Orders() {
  const location = useLocation()
  const [orders, setOrders] = useState(getOrders)
  const [selId, setSelId] = useState(location.state?.order?.id ?? null)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [other, setOther] = useState('')
  const [err, setErr] = useState('')
  const [copied, setCopied] = useState(false)

  const order = orders.find((o) => o.id === selId) || orders[0] || null

  if (!order) {
    return (
      <div className="ud-card ud-none">
        <h3>No orders yet</h3>
        <p>Go to store to place an order.</p>
        <Link to="/" className="btn" style={{ marginTop: 18 }}>Shop Now</Link>
      </div>
    )
  }

  const step = STEPS.indexOf(order.status)
  const cancelled = order.status === 'Cancelled'
  const canCancel = order.status === 'Pending' || order.status === 'Processing'

  const confirmCancel = () => {
    if (!reason) return setErr('Please select a reason for cancellation.')
    if (reason === 'other' && !other.trim()) return setErr('Please enter a cancellation reason.')
    setOrders(updateOrder(order.id, { status: 'Cancelled', cancelReason: reason === 'other' ? other.trim() : reason }))
    setCancelOpen(false); setReason(''); setOther(''); setErr('')
  }
  const copy = (t) => {
    navigator.clipboard?.writeText(t)
    setCopied(true); setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="ud-ord">
      <aside>
        <h3 className="ord-title">My Orders</h3>
        <p className="ord-sub">Manage and track all your orders</p>
        <div className="ord-list">
          {orders.map((o) => (
            <div key={o.id} className={`ord-item${o.id === order.id ? ' sel' : ''}`} onClick={() => setSelId(o.id)}>
              <div className="ord-r1"><b>#{o.orderCode}</b><span className={pill(o.status)}>{o.status}</span></div>
              <small>{fDate(o.createdAt)} • {fTime(o.createdAt)}</small>
              <div className="ord-r1"><small>{o.items.length} {o.items.length === 1 ? 'Item' : 'Items'}</small><b>{money(o.total)}</b></div>
            </div>
          ))}
        </div>
        <div className="ord-note" style={{ marginTop: 16 }}>Each order has a unique Order No, Tracking ID, Address and Delivery Date.</div>
      </aside>

      <section className="ud-card ord-detail">
        <div className="ord-top">
          <div>
            <h2>Order #{order.orderCode} <span className={pill(order.status)}>{order.status}</span></h2>
            <p className="ord-sub">Placed on {fDate(order.createdAt, { day: 'numeric', month: 'long', year: 'numeric' })} at {fTime(order.createdAt)}</p>
          </div>
          {canCancel && <button className="ud-btn danger" onClick={() => setCancelOpen(true)}>✕ Cancel Order</button>}
        </div>

        <div className="ord-grid">
          <div className="ord-box">
            <h4>Shipping Info</h4>
            <p className="ord-line">{order.customerName}</p>
            <p className="ord-line">{order.email}</p>
            <p className="ord-line">{order.phone}</p>
            <p className="ord-line">{order.address}</p>
            <p className="ord-line">{order.city}, Pakistan</p>
            <div className="ord-note">This address is for Order #{order.orderCode} only</div>
          </div>

          <div className="ord-box">
            <h4>Order Summary</h4>
            <div className="kv"><span>Subtotal</span><b>{money(order.subtotal)}</b></div>
            <div className="kv"><span>Shipping</span><b>{money(order.shipping)}</b></div>
            <div className="kv"><span>Total Amount</span><b>{money(order.total)}</b></div>
            <div className="kv"><span>Items</span><b>{order.items.length}</b></div>
            <div className="kv"><span>Payment Method</span><b>{PAY[order.paymentMethod] || order.paymentMethod}</b></div>
            {!cancelled && (
              <div className="ord-est"><small>Estimated Delivery</small><b>{fDate(order.estimatedDelivery, { day: 'numeric', month: 'long', year: 'numeric' })}</b></div>
            )}
          </div>

          <div className="ord-box">
            <h4>Order Tracking</h4>
            {cancelled ? (
              <div className="ord-cancel"><div className="x">✕</div><b>Order Cancelled</b></div>
            ) : (
              <>
                <div className="steps">
                  {STEPS.map((s, i) => (
                    <div key={s} className={`step${i <= step ? ' done' : ''}${i < step ? ' line' : ''}`}>
                      <i>{i <= step ? '✓' : i + 1}</i>{s}
                    </div>
                  ))}
                </div>
                <div className="ord-note">{MSG[order.status]}</div>
              </>
            )}
          </div>
        </div>

        <div className="ord-box">
          <h4>Products ({order.items.length} {order.items.length === 1 ? 'Item' : 'Items'})</h4>
          {order.items.map((it, idx) => (
            <div className="prod" key={`${it.id}-${idx}`}>
              <img src={it.image} alt={it.name} />
              <div style={{ flex: 1 }}><b>{it.name}</b><small>{it.size} · Quantity: {it.qty}</small></div>
              <b>{money(it.price * it.qty)}</b>
            </div>
          ))}
        </div>

        <div className="ord-bar">
          <div className="ord-box">
            <small>Tracking ID</small>
            <div className="ud-inline"><b>{order.trackingId}</b>
              <button className="ud-link" onClick={() => copy(order.trackingId)}>{copied ? 'Copied ✓' : 'Copy'}</button>
            </div>
          </div>
          <div className="ord-box">
            <small>Order Placed On</small>
            <b>{fDate(order.createdAt)}, {fTime(order.createdAt)}</b>
          </div>
        </div>
      </section>

      {cancelOpen && (
        <div className="modal-bg" onClick={() => setCancelOpen(false)}>
          <div className="modal left" onClick={(e) => e.stopPropagation()}>
            <h2>Cancel Order #{order.orderCode}</h2>
            <p className="modal-p">Please select a reason for cancellation</p>
            <div className="ud-stack">
              {REASONS.map(([v, l]) => (
                <label key={v} className={`co-opt reason${reason === v ? ' on' : ''}`}>
                  <input type="radio" name="reason" checked={reason === v} onChange={() => { setReason(v); setErr('') }} />
                  <p>{l}</p>
                </label>
              ))}
              {reason === 'other' && (
                <textarea className="co-input" rows={3} placeholder="Please tell us why you want to cancel this order..." value={other} onChange={(e) => { setOther(e.target.value); setErr('') }} />
              )}
            </div>
            {err && <p className="field-error">{err}</p>}
            <button className="btn modal-btn" onClick={confirmCancel}>Confirm Cancellation</button>
            <button className="ud-btn modal-btn" onClick={() => { setCancelOpen(false); setReason(''); setOther(''); setErr('') }}>Go Back</button>
          </div>
        </div>
      )}
    </div>
  )
}
