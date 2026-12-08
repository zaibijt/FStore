// Backend aane tak orders / profile data browser (localStorage) mein save hota hai.
export const readJSON = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
export const writeJSON = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
}

export const getOrders = () => readJSON('orders', [])

export function saveOrder(data) {
  const now = new Date()
  const order = {
    ...data,
    id: String(Date.now()),
    orderCode: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
    trackingId: 'F-' + Math.floor(100000 + Math.random() * 900000),
    status: 'Pending',
    createdAt: now.toISOString(),
    estimatedDelivery: new Date(now.getTime() + 5 * 24 * 3600 * 1000).toISOString(),
  }
  writeJSON('orders', [order, ...getOrders()])
  return order
}

export function updateOrder(id, patch) {
  const list = getOrders().map((o) => (o.id === id ? { ...o, ...patch } : o))
  writeJSON('orders', list)
  return list
}

export const getUserEmail = () => {
  try { return localStorage.getItem('userEmail') || getOrders()[0]?.email || '' } catch { return '' }
}
