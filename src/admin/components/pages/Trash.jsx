import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { FiRotateCcw, FiTrash2, FiInbox, FiTag, FiImage, FiBox } from 'react-icons/fi'

const daysAgo = (d) => new Date(Date.now() - d * 86400000).toISOString()

// MOCK DATA: backend lagne par hata dena
const MOCK = {
  Products: [
    { id: 'P-101', name: 'Keratin Repair Mask', category: 'Hair Care', price: 2800, deletedAt: daysAgo(2) },
    { id: 'P-087', name: 'Scalp Serum 50ml', category: 'Serum', price: 1950, deletedAt: daysAgo(9) },
  ],
  'Hero Slides': [
    { id: 'S-12', title: 'Winter Sale Banner', category: 'Home Hero', deletedAt: daysAgo(4) },
  ],
  Coupons: [
    { id: 'C-31', code: 'OLD20', type: 'Percentage', value: 20, expires: '2026-05-01', deletedAt: daysAgo(1) },
    { id: 'C-28', code: 'FLAT300', type: 'Fixed', value: 300, expires: '2026-08-15', deletedAt: daysAgo(12) },
  ],
}

const TABS = ['Products', 'Hero Slides', 'Coupons']
const NOUN = { Products: 'product', 'Hero Slides': 'hero slide', Coupons: 'coupon' }
const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' }) : '—')

const rowInfo = (tab, it) => {
  if (tab === 'Products') {
    return { icon: FiBox, title: it.name, meta: `${it.category} · Rs ${Number(it.price).toLocaleString()}`, sub: it.id }
  }
  if (tab === 'Hero Slides') {
    return { icon: FiImage, title: it.title, meta: it.category, sub: it.id }
  }
  return {
    icon: FiTag,
    title: it.code,
    mono: true,
    meta: `${it.type === 'Percentage' ? `${it.value}% off` : `Rs ${Number(it.value).toLocaleString()} off`} · expires ${fmtDate(it.expires)}`,
    sub: it.id,
  }
}

export default function Trash() {
  const { refreshKey } = useOutletContext() || {}
  // login ke waqt localStorage mein adminRole = 'super_admin' set hona chahiye
  const adminRole = localStorage.getItem('adminRole')

  const [tab, setTab] = useState('Products')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [toDelete, setToDelete] = useState(null) // { tab, item }

  useEffect(() => {
    let alive = true
    const load = async () => {
      setLoading(true)
      // TODO backend:
      // const [p, s, c] = await Promise.all([
      //   fetch(`${API_URL}/api/products/trash`).then((r) => r.json()),
      //   fetch(`${API_URL}/api/hero/trash`).then((r) => r.json()),
      //   fetch(`${API_URL}/api/coupons/trash`).then((r) => r.json()),
      // ])
      // setData({ Products: p, 'Hero Slides': s, Coupons: c })
      await new Promise((r) => setTimeout(r, 400))
      if (alive) {
        setData((prev) => prev || MOCK)
        setLoading(false)
      }
    }
    load()
    return () => { alive = false }
  }, [refreshKey])

  // modal: Esc + scroll lock
  useEffect(() => {
    if (!toDelete) return
    document.body.style.overflow = 'hidden'
    const esc = (e) => { if (e.key === 'Escape') setToDelete(null) }
    document.addEventListener('keydown', esc)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', esc)
    }
  }, [toDelete])

  const removeFromList = (t, id) =>
    setData((d) => ({ ...d, [t]: d[t].filter((x) => x.id !== id) }))

  const restore = async (t, id) => {
    removeFromList(t, id)
    // TODO backend (endpoint tab ke hisab se):
    // products: PATCH /api/products/:id/restore
    // hero:     PATCH /api/hero/:id/restore
    // coupons:  PATCH /api/coupons/:id/restore
    // headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` }
  }

  const permanentDelete = async () => {
    const { tab: t, item } = toDelete
    removeFromList(t, item.id)
    setToDelete(null)
    // TODO backend: DELETE /api/products|hero|coupons/:id/permanent  (admin token ke saath)
  }

  if (loading || !data) return <div className="ad-loading">Loading trash...</div>

  const list = data[tab] || []

  return (
    <div>
      <div className="ad-head">
        <h1 className="ad-title">Trash</h1>
        <p>Deleted items, restore karo ya permanently delete karo</p>
      </div>

      <div className="ad-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            className={`ad-tab${tab === t ? ' on' : ''}`}
            onClick={() => setTab(t)}
          >
            {t} <span className="ad-tab-n">{data[t].length}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="ad-card ad-trash-empty">
          <FiInbox size={40} />
          <p>No {tab.toLowerCase()} in the trash.</p>
        </div>
      ) : (
        <div className="ad-card ad-trash-list">
          {list.map((it) => {
            const info = rowInfo(tab, it)
            const Icon = info.icon
            return (
              <div key={it.id} className="ad-trow">
                <div className="ad-thumb"><Icon size={20} /></div>

                <div className="ad-trow-info">
                  <b className={info.mono ? 'mono' : ''}>{info.title}</b>
                  <span>{info.meta}</span>
                  <small>{info.sub} · Deleted {fmtDate(it.deletedAt)}</small>
                </div>

                <div className="ad-acts">
                  <button className="ad-act ok" onClick={() => restore(tab, it.id)} title="Restore" aria-label="Restore">
                    <FiRotateCcw size={16} />
                  </button>
                  {adminRole === 'super_admin' && (
                    <button className="ad-act del" onClick={() => setToDelete({ tab, item: it })} title="Delete permanently" aria-label="Delete permanently">
                      <FiTrash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {toDelete && (
        <div className="ad-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) setToDelete(null) }}>
          <div className="ad-modal-box ad-confirm">
            <div className="ad-warn"><FiTrash2 size={26} /></div>
            <h2>Delete permanently?</h2>
            <p>
              Ye {NOUN[toDelete.tab]} permanently delete ho jayega aur restore nahi hoga.
            </p>
            <div className="ad-modal-foot ad-center">
              <button className="ad-ghost" onClick={() => setToDelete(null)}>Cancel</button>
              <button className="ad-danger" onClick={permanentDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}