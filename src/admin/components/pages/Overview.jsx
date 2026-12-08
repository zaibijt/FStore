import { useEffect, useState } from 'react'
import { useNavigate, useOutletContext } from 'react-router-dom'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'
import {
  FiDollarSign, FiShoppingBag, FiUsers, FiTrendingUp,
  FiArrowRight, FiAlertTriangle,
} from 'react-icons/fi'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const CATEGORY_COLORS = ['#d4af6a', '#f3dca6', '#8a6d3b', '#b8b8b8']

// MOCK DATA: backend lagne par hata dena. Shape ZNZShop ki API jaisi hi hai.
const MOCK = {
  totalRevenue: 985000,
  totalOrders: 30,
  totalCustomers: 7,
  growthRate: 12.5,
  ordersChange: 8.2,
  customersChange: 5.1,
  monthlyRevenue: [42000, 56000, 51000, 68000, 61000, 79000, 72000, 91000, 105000, 98000, 124000, 138000]
    .map((revenue, i) => ({ month: MONTHS[i], revenue })),
  salesByCategory: [
    { name: 'Shampoo', value: 55 },
    { name: 'Hair Oil', value: 45 },
  ],
  recentOrders: [
    { id: '#ORD-1048', customer: 'Aisha Khan', total: 3500, status: 'Pending' },
    { id: '#ORD-1047', customer: 'Usman Khalid', total: 1800, status: 'Processing' },
    { id: '#ORD-1046', customer: 'Ali Raza', total: 5200, status: 'Shipped' },
    { id: '#ORD-1045', customer: 'Sara Ahmed', total: 2400, status: 'Delivered' },
    { id: '#ORD-1044', customer: 'Muhammad Zaffar', total: 1200, status: 'Cancelled' },
  ],
  lowStockItems: [
    { name: 'Hair Repairing Oil', category: 'Hair Oil', stock: 8, image: '' },
    { name: 'Hair Repairing Shampoo', category: 'Shampoo', stock: 0, image: '' },
    { name: 'Keratin Repair Mask', category: 'Hair Care', stock: 4, image: '' },
  ],
}

const rs = (v) => (typeof v === 'number' ? `Rs ${v.toLocaleString()}` : v)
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
}

export default function Overview() {
  const navigate = useNavigate()
  const { refreshKey } = useOutletContext() || {}
  const [data, setData] = useState(null)
  const [busy, setBusy] = useState(false)
  const [selectedMonth, setSelectedMonth] = useState('')

  useEffect(() => {
    let alive = true
    const load = async () => {
      setBusy(true)
      // TODO backend:
      // const res = await axios.get(`${API_URL}/api/dashboard/stats`, {
      //   params: selectedMonth ? { month: selectedMonth } : {},
      // })
      // if (alive) setData(res.data)
      await new Promise((r) => setTimeout(r, 500))
      if (alive) {
        setData(MOCK)
        setBusy(false)
      }
    }
    load()
    return () => { alive = false }
  }, [selectedMonth, refreshKey])

  if (!data) return <div className="ad-loading">Loading...</div>

  const { monthlyRevenue = [], salesByCategory = [], recentOrders = [], lowStockItems = [] } = data

  const statCards = [
    { label: 'Total Revenue', value: rs(data.totalRevenue), change: data.growthRate, icon: FiDollarSign, tone: 'gold' },
    { label: 'Total Orders', value: data.totalOrders, change: data.ordersChange, icon: FiShoppingBag, tone: 'blue' },
    { label: 'Total Customers', value: data.totalCustomers, change: data.customersChange, icon: FiUsers, tone: 'green' },
    { label: 'Growth Rate', value: `${data.growthRate}%`, change: data.growthRate, icon: FiTrendingUp, tone: 'purple' },
  ]

  const onChartClick = (d) => {
    if (!d || !d.activeLabel) return
    const mm = String(MONTHS.indexOf(d.activeLabel) + 1).padStart(2, '0')
    setSelectedMonth(`${new Date().getFullYear()}-${mm}`)
  }

  return (
    <div className={busy ? 'ad-busy' : ''}>
      <div className="ad-head">
        <h1 className="ad-title">Overview</h1>
        <p>Welcome back, here's what's happening today</p>
      </div>

      {selectedMonth && (
        <div className="ad-chip">
          Showing: {selectedMonth}
          <button onClick={() => setSelectedMonth('')}>Clear ×</button>
        </div>
      )}

      {/* STAT CARDS */}
      <div className="ad-stats">
        {statCards.map((c) => (
          <div key={c.label} className="ad-card ad-stat">
            <div className="ad-stat-top">
              <span>{c.label}</span>
              <div className={`ad-ic ${c.tone}`}><c.icon size={18} /></div>
            </div>
            <p className="ad-stat-val">{c.value}</p>
            {c.change !== undefined && (
              <p className={`ad-stat-ch${c.change < 0 ? ' neg' : ''}`}>
                {c.change > 0 ? '+' : ''}{c.change}% from last month
              </p>
            )}
          </div>
        ))}
      </div>

      {/* CHARTS */}
      <div className="ad-row">
        <div className="ad-card ad-pad">
          <h2 className="ad-h2">Revenue Overview</h2>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyRevenue} onClick={onChartClick}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff12" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#9b917f' }} axisLine={{ stroke: '#ffffff1c' }} tickLine={false} />
              <YAxis width={46} tickFormatter={kfmt} tick={{ fontSize: 12, fill: '#9b917f' }} axisLine={{ stroke: '#ffffff1c' }} tickLine={false} />
              <Tooltip {...tipStyle} formatter={(v) => [`Rs ${Number(v).toLocaleString()}`, 'Revenue']} />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#d4af6a"
                strokeWidth={2.5}
                dot={{ fill: '#d4af6a', stroke: '#0f0d0a', strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, fill: '#f3dca6' }}
              />
            </LineChart>
          </ResponsiveContainer>
          <p className="ad-hint">Kisi month par click karke us month ka data dekho</p>
        </div>

        <div className="ad-card ad-pad">
          <h2 className="ad-h2">Sales by Category</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={salesByCategory} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value" stroke="#0f0d0a">
                {salesByCategory.map((e, i) => (
                  <Cell key={e.name} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip {...tipStyle} formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="ad-legend">
            {salesByCategory.map((it, i) => (
              <div key={it.name}>
                <span>
                  <i style={{ background: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                  {it.name}
                </span>
                <b>{it.value}%</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* BOTTOM */}
      <div className="ad-row">
        <div className="ad-card">
          <div className="ad-card-head">
            <h2 className="ad-h2">Recent orders</h2>
            <button className="ad-link-btn" onClick={() => navigate('/admin/orders')}>
              View all <FiArrowRight size={14} />
            </button>
          </div>

          {/* desktop table */}
          <div className="ad-tbl-wrap">
            <table className="ad-tbl">
              <thead>
                <tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="strong">{o.id}</td>
                    <td>{o.customer}</td>
                    <td className="strong">{rs(o.total)}</td>
                    <td><span className={`ad-st st-${o.status}`}>{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* mobile list */}
          <div className="ad-mlist">
            {recentOrders.map((o) => (
              <div key={o.id} className="ad-mrow">
                <div>
                  <b>{o.id}</b>
                  <small>{o.customer}</small>
                </div>
                <div className="r">
                  <b>{rs(o.total)}</b>
                  <span className={`ad-st st-${o.status}`}>{o.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="ad-card">
          <div className="ad-card-head">
            <h2 className="ad-h2 ad-h2-ic"><FiAlertTriangle size={18} /> Low stock alerts</h2>
          </div>
          <div className="ad-stock">
            {lowStockItems.map((it) => (
              <div key={it.name} className="ad-stock-row">
                <div className="ad-stock-img">
                  {it.image ? <img src={it.image} alt={it.name} /> : it.name.charAt(0)}
                </div>
                <div className="ad-stock-info">
                  <b>{it.name}</b>
                  <small>{it.category}</small>
                </div>
                <span className={`ad-stock-n${it.stock === 0 ? ' zero' : ''}`}>{it.stock}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}