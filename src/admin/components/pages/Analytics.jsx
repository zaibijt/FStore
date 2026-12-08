import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// MOCK DATA: backend lagne par hata dena. Shape ZNZShop ki API jaisi hi hai.
const MOCK = {
  monthlyRevenue: [42000, 56000, 51000, 68000, 61000, 79000, 72000, 91000, 105000, 98000, 124000, 138000]
    .map((revenue, i) => ({ month: MONTHS[i], revenue })),
  ordersVolume: [12, 18, 15, 22, 20, 27, 25, 31, 36, 33, 41, 47]
    .map((orders, i) => ({ month: MONTHS[i], orders })),
  topProducts: [
    { name: 'Hair Repairing Shampoo', sales: 420 },
    { name: 'Hair Repairing Oil', sales: 365 },
    { name: 'Keratin Repair Mask', sales: 210 },
    { name: 'Scalp Serum', sales: 154 },
    { name: 'Leave-in Conditioner', sales: 98 },
  ],
  customerBreakdown: [
    { label: 'New customers', count: 4, tone: 'gold' },
    { label: 'Returning', count: 2, tone: 'green' },
    { label: 'VIP (5+ orders)', count: 1, tone: 'purple' },
  ],
  stats: { avgOrderValue: 3280, repeatRate: 28, cartAbandon: null },
}

const kfmt = (v) => (v >= 1000 ? `${v / 1000}k` : v)

const tipStyle = {
  contentStyle: {
    background: '#0f0d0a',
    border: '1px solid #d4af6a40',
    borderRadius: 10,
    boxShadow: '0 10px 30px #000',
  },
  labelStyle: { color: '#f3dca6' },
  itemStyle: { color: '#eee6d6' },
  cursor: { fill: '#d4af6a12' },
}

const axis = { fontSize: 11, fill: '#9b917f' }
const axisLine = { stroke: '#ffffff1c' }

export default function Analytics() {
  const { refreshKey } = useOutletContext() || {}
  const [data, setData] = useState(null)
  const [narrow, setNarrow] = useState(window.innerWidth < 600)

  useEffect(() => {
    const r = () => setNarrow(window.innerWidth < 600)
    window.addEventListener('resize', r)
    return () => window.removeEventListener('resize', r)
  }, [])

  useEffect(() => {
    let alive = true
    const load = async () => {
      // TODO backend:
      // const res = await fetch(`${API_URL}/api/analytics/overview`)
      // const d = await res.json(); if (alive) setData(d)
      await new Promise((r) => setTimeout(r, 400))
      if (alive) setData(MOCK)
    }
    load()
    return () => { alive = false }
  }, [refreshKey])

  if (!data) return <div className="ad-loading">Loading analytics...</div>

  const {
    monthlyRevenue = [],
    ordersVolume = [],
    topProducts = [],
    customerBreakdown = [],
    stats = { avgOrderValue: 0, repeatRate: 0, cartAbandon: null },
  } = data

  const maxCount = Math.max(...customerBreakdown.map((c) => c.count), 1)

  return (
    <div>
      <div className="ad-head">
        <h1 className="ad-title">Analytics</h1>
        <p>Sales, customers, and product performance</p>
      </div>

      {/* CHARTS ROW */}
      <div className="ad-row eq">
        <div className="ad-card ad-pad">
          <h2 className="ad-h2 tight">Monthly revenue</h2>
          <p className="ad-subt">Trailing 12 months</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
              <XAxis dataKey="month" tick={axis} axisLine={axisLine} tickLine={false} interval={narrow ? 1 : 0} />
              <YAxis width={44} tickFormatter={kfmt} tick={axis} axisLine={axisLine} tickLine={false} />
              <Tooltip {...tipStyle} formatter={(v) => [`Rs ${Number(v).toLocaleString()}`, 'Revenue']} />
              <Bar dataKey="revenue" fill="#d4af6a" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="ad-card ad-pad">
          <h2 className="ad-h2 tight">Orders volume</h2>
          <p className="ad-subt">Monthly orders count</p>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={ordersVolume}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
              <XAxis dataKey="month" tick={axis} axisLine={axisLine} tickLine={false} interval={narrow ? 1 : 0} />
              <YAxis width={34} tick={axis} axisLine={axisLine} tickLine={false} />
              <Tooltip {...tipStyle} formatter={(v) => [v, 'Orders']} />
              <Line
                type="monotone"
                dataKey="orders"
                stroke="#f3dca6"
                strokeWidth={2.5}
                dot={{ fill: '#f3dca6', stroke: '#0f0d0a', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#d4af6a' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* BOTTOM ROW */}
      <div className="ad-row">
        <div className="ad-card ad-pad">
          <h2 className="ad-h2">Top selling products</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={topProducts} layout="vertical" margin={{ left: 0, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" horizontal={false} />
              <XAxis type="number" tick={axis} axisLine={axisLine} tickLine={false} />
              <YAxis
                dataKey="name"
                type="category"
                width={narrow ? 92 : 150}
                tick={{ fontSize: narrow ? 10 : 12, fill: '#cfc6b4' }}
                axisLine={axisLine}
                tickLine={false}
                tickFormatter={(n) => (narrow && n.length > 14 ? `${n.slice(0, 13)}…` : n)}
              />
              <Tooltip {...tipStyle} formatter={(v) => [Number(v).toLocaleString(), 'Units sold']} />
              <Bar dataKey="sales" fill="#8a6d3b" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="ad-card ad-pad">
          <h2 className="ad-h2">Customer breakdown</h2>

          <div className="ad-bars">
            {customerBreakdown.map((it) => (
              <div key={it.label}>
                <div className="ad-bar-top">
                  <span>{it.label}</span>
                  <b>{it.count}</b>
                </div>
                <div className="ad-bar">
                  <i className={it.tone} style={{ width: `${(it.count / maxCount) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="ad-kv">
            <div><span>Avg order value</span><b>Rs {Number(stats.avgOrderValue).toLocaleString()}</b></div>
            <div><span>Repeat rate</span><b>{stats.repeatRate}%</b></div>
            <div><span>Cart abandon</span><b>{stats.cartAbandon !== null ? `${stats.cartAbandon}%` : 'N/A'}</b></div>
          </div>
        </div>
      </div>
    </div>
  )
}