import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { FiShoppingBag, FiAlertTriangle, FiUserPlus, FiCheckCircle, FiBell, FiCheck } from 'react-icons/fi'

const ago = (mins) => new Date(Date.now() - mins * 60000).toISOString()

// MOCK DATA: backend lagne par hata dena
const MOCK = [
  { id: 1, type: 'new_order', message: 'New order #ORD-1048 received from Aisha Khan', isRead: false, createdAt: ago(2) },
  { id: 2, type: 'low_stock', message: 'Hair Repairing Oil is running low (8 left)', isRead: false, createdAt: ago(45) },
  { id: 3, type: 'new_customer', message: 'Sara Ahmed just created an account', isRead: false, createdAt: ago(130) },
  { id: 4, type: 'out_of_stock', message: 'Hair Repairing Shampoo is out of stock', isRead: true, createdAt: ago(60 * 26) },
  { id: 5, type: 'order_delivered', message: 'Order #ORD-1042 was delivered successfully', isRead: true, createdAt: ago(60 * 52) },
]

const STYLES = {
  new_order: { icon: FiShoppingBag, tone: 'purple' },
  low_stock: { icon: FiAlertTriangle, tone: 'amber' },
  out_of_stock: { icon: FiAlertTriangle, tone: 'red' },
  new_customer: { icon: FiUserPlus, tone: 'green' },
  order_delivered: { icon: FiCheckCircle, tone: 'blue' },
}

const timeAgo = (d) => {
  const diff = Date.now() - new Date(d).getTime()
  const m = Math.floor(diff / 60000)
  const h = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m}m ago`
  if (h < 24) return `${h}h ago`
  if (days === 1) return 'Yesterday'
  return new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short' })
}

export default function Notifications() {
  const { refreshKey } = useOutletContext() || {}
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    const load = async () => {
      setLoading(true)
      // TODO backend:
      // const res = await fetch(`${API_URL}/api/notifications`)
      // const data = await res.json()
      await new Promise((r) => setTimeout(r, 400))
      if (alive) {
        setItems((prev) => (prev.length ? prev : MOCK))
        setLoading(false)
      }
    }
    load()
    return () => { alive = false }
  }, [refreshKey])

  const unread = items.filter((n) => !n.isRead).length

  const markOne = async (id) => {
    const target = items.find((n) => n.id === id)
    if (!target || target.isRead) return
    setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)))
    // TODO backend: await fetch(`${API_URL}/api/notifications/${id}/read`, { method: 'PATCH' })
  }

  const markAll = async () => {
    setItems((prev) => prev.map((n) => ({ ...n, isRead: true })))
    // TODO backend: await fetch(`${API_URL}/api/notifications/mark-all-read`, { method: 'PATCH' })
  }

  if (loading) return <div className="ad-loading">Loading notifications...</div>

  return (
    <div>
      <div className="ad-head ad-head-row">
        <div>
          <h1 className="ad-title">Notifications</h1>
          <p>{unread} unread</p>
        </div>
        {items.length > 0 && (
          <button className="ad-ghost ad-ghost-ic" onClick={markAll} disabled={unread === 0}>
            <FiCheck size={16} /> Mark all as read
          </button>
        )}
      </div>

      <div className="ad-card ad-notifs">
        {items.map((n) => {
          const s = STYLES[n.type] || { icon: FiBell, tone: 'gray' }
          const Icon = s.icon
          return (
            <div
              key={n.id}
              className={`ad-notif${n.isRead ? '' : ' unread'}`}
              onClick={() => markOne(n.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') markOne(n.id) }}
            >
              <div className={`ad-nic ${s.tone}`}><Icon size={18} /></div>
              <div className="ad-notif-body">
                <p>{n.message}</p>
                <small>{timeAgo(n.createdAt)}</small>
              </div>
              {!n.isRead && <span className="ad-dot" />}
            </div>
          )
        })}

        {items.length === 0 && <div className="ad-empty">No notifications yet.</div>}
      </div>
    </div>
  )
}