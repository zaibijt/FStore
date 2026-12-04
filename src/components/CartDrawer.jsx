const TrashIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" />
  </svg>
)

export default function CartDrawer({ open, items, setItems, onClose, onCheckout }) {
  const total = items.reduce((s, i) => s + Number(i.price || 0) * (Number(i.qty) || 0), 0)
  const count = items.reduce((s, i) => s + (Number(i.qty) || 0), 0)

  const patch = (id, fn) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, qty: fn(i.qty) } : i)))
  const remove = (id) => setItems((prev) => prev.filter((i) => i.id !== id))

  return (
    <>
      <div className={`overlay ${open ? 'open' : ''}`} onClick={onClose} />

      <aside id="drawer" className={open ? 'open' : ''}>
        <div className="d-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h3>Cart</h3>
            <span className="d-count">{count}</span>
          </div>
          <button className="d-x" onClick={onClose} aria-label="Close">×</button>
        </div>

        {items.length === 0 ? (
          <div className="d-empty">
            <h3>Your cart is empty</h3>
            <p>Add your favorite hair care products to cart</p>
            <button className="btn" onClick={onClose}>CONTINUE SHOPPING</button>
          </div>
        ) : (
          <>
            <div className="d-items">
              {items.map((item) => (
                <div className="d-item" key={item.id}>
                  <img src={item.image} alt={item.name} />
                  <div className="d-info">
                    <div className="d-top">
                      <div>
                        <h4>{item.name}</h4>
                        <small>{item.size} · Rs.{item.price.toLocaleString()}</small>
                      </div>
                      <h4>Rs.{(item.price * (Number(item.qty) || 0)).toLocaleString()}</h4>
                    </div>

                    <div className="d-ctrl">
                      <div className="qty">
                        <button onClick={() => patch(item.id, (q) => Math.max(1, Number(q) - 1))}>−</button>
                        <input
                          type="text" inputMode="numeric" value={item.qty}
                          onChange={(e) => {
                            const raw = e.target.value
                            if (raw !== '' && !/^\d+$/.test(raw)) return
                            patch(item.id, () => (raw === '' ? '' : Number(raw)))
                          }}
                          onBlur={(e) => patch(item.id, () => (e.target.value === '' ? 1 : Math.max(1, Number(e.target.value))))}
                        />
                        <button onClick={() => patch(item.id, (q) => Number(q) + 1)}>+</button>
                      </div>
                      <button className="d-trash" onClick={() => remove(item.id)} aria-label="Remove"><TrashIcon /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="d-foot">
              <div className="d-total">
                <span>Estimated total</span>
                <strong>Rs.{total.toLocaleString()} PKR</strong>
              </div>
              <p>Shipping is calculated at checkout.</p>
              <button className="btn" onClick={onCheckout}>CHECK OUT</button>
            </div>
          </>
        )}
      </aside>
    </>
  )
}