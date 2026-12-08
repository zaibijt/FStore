import { useState, useEffect } from "react";
import {
  FiSearch,
  FiEye,
  FiPrinter,
  FiX,
  FiMapPin,
  FiPhone,
  FiMail,
  FiUser,
} from "react-icons/fi";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const allStatuses = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Fulfilled",
  "Cancelled",
];
const tabs = ["All", ...allStatuses];

const badgeFor = {
  Pending: "ap-b-yellow",
  Processing: "ap-b-blue",
  Shipped: "ap-b-cyan",
  Delivered: "ap-b-green",
  Fulfilled: "ap-b-purple",
  Cancelled: "ap-b-red",
};

const rs = (n) => `Rs ${Number(n || 0).toLocaleString()}`;
const fmtDate = (d, opts) =>
  d ? new Date(d).toLocaleDateString("en-PK", opts) : "N/A";
const longDate = { day: "numeric", month: "long", year: "numeric" };
const itemsOf = (o) => (Array.isArray(o.orderItems) ? o.orderItems : []);
const payLabel = (m) =>
  m === "cod" ? "Cash on Delivery" : m === "bank" ? "Bank Deposit" : "Card / Wallet";
const payBadge = (m) =>
  m === "cod" ? "ap-b-green" : m === "bank" ? "ap-b-blue" : "ap-b-purple";
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ---------------- Detail modal ---------------- */
const OrderDetailModal = ({ order, onClose }) => {
  const items = itemsOf(order);
  const ids = items.map((i) => i.productId).filter((x) => x != null);

  return (
    <div className="ap-modal-bg" onClick={onClose}>
      <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
        <div className="ap-modal-head">
          <div>
            <h2>#{order.orderCode || `ORD-${order.id}`}</h2>
            <small>{fmtDate(order.createdAt, longDate)}</small>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className={`ap-badge ${badgeFor[order.status] || "ap-b-gold"}`}>
              {order.status}
            </span>
            <button className="ap-ib" onClick={onClose}>
              <FiX size={20} />
            </button>
          </div>
        </div>

        <div className="ap-modal-body">
          <div className="ap-box">
            <h3>Customer</h3>
            <div className="ap-line">
              <FiUser size={14} />
              <b style={{ color: "var(--tx)", fontWeight: 500 }}>
                {order.customerName || "N/A"}
              </b>
            </div>
            <div className="ap-line">
              <FiMail size={14} />
              <span style={{ wordBreak: "break-all" }}>{order.email || "N/A"}</span>
            </div>
            <div className="ap-line">
              <FiPhone size={14} />
              <span>{order.phone || "N/A"}</span>
            </div>
            <div className="ap-line">
              <FiMapPin size={14} />
              <span>
                {order.address || "N/A"}
                {order.city ? `, ${order.city}` : ""}
              </span>
            </div>
          </div>

          <div className="ap-box">
            <h3>Ordered items ({items.length})</h3>
            {items.length === 0 && (
              <p className="ap-note">Item details unavailable</p>
            )}
            {items.map((item, i) => (
              <div className="ap-orderitem" key={i}>
                <div className="ap-who">
                  {item.img && (
                    <div className="ap-thumb">
                      <img
                        src={
                          item.img.startsWith("http")
                            ? item.img
                            : `${API_URL}/${item.img}`
                        }
                        alt={item.name || "Product"}
                      />
                    </div>
                  )}
                  <div>
                    <b>{item.name || "Product"}</b>
                    <small>
                      Qty: {item.quantity || 1}
                      {item.productId != null ? ` · ID: ${item.productId}` : ""}
                    </small>
                  </div>
                </div>
                <b style={{ color: "var(--tx)", whiteSpace: "nowrap" }}>
                  {rs((item.price || 0) * (item.quantity || 1))}
                </b>
              </div>
            ))}
            {ids.length > 0 && (
              <p className="ap-note">Product IDs: {ids.join(", ")}</p>
            )}
          </div>

          <div className="ap-box">
            <h3>Payment</h3>
            <span className={`ap-badge ${payBadge(order.paymentMethod)}`}>
              {payLabel(order.paymentMethod)}
            </span>
          </div>

          <div className="ap-total">
            <span>Total amount</span>
            <span>{rs(order.total)}</span>
          </div>

          {order.trackingId && (
            <div className="ap-box">
              <h3>Tracking</h3>
              <div className="ap-line">
                Tracking ID: <b style={{ color: "var(--tx)" }}>{order.trackingId}</b>
              </div>
              {order.estimatedDelivery && (
                <div className="ap-line">
                  Estimated delivery:{" "}
                  <b style={{ color: "var(--tx)" }}>
                    {fmtDate(order.estimatedDelivery, longDate)}
                  </b>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------- Print invoice ---------------- */
const printInvoice = (order) => {
  const items = itemsOf(order);
  const subtotal = items.reduce(
    (s, i) => s + (i.price || 0) * (i.quantity || 1),
    0,
  );
  const total = Number(order.total) || 0;
  const shipping = Math.max(total - subtotal, 0);

  const rows = items
    .map(
      (i) => `<tr>
        <td>${esc(i.name || "Product")}</td>
        <td class="c">${esc(i.quantity || 1)}</td>
        <td class="r">${rs(i.price)}</td>
        <td class="r">${rs((i.price || 0) * (i.quantity || 1))}</td></tr>`,
    )
    .join("");

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8" />
  <title>Invoice - ${esc(order.orderCode || order.id)}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box}
    body{font-family:'Segoe UI',Arial,sans-serif;padding:40px;color:#1a1a1a;font-size:14px}
    .head{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:28px}
    .brand{font-family:Georgia,serif;font-size:30px;font-weight:700;color:#b8914a}
    .sub{font-size:12px;color:#888;margin-top:4px}
    .inv{text-align:right}.inv h2{font-size:20px;letter-spacing:.1em}
    .inv p{font-size:13px;color:#777;margin-top:4px}
    hr{border:0;border-top:2px solid #b8914a;margin-bottom:26px}
    .grid{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:26px}
    h4{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#b8914a;margin-bottom:8px}
    .grid p{font-size:13px;color:#444;line-height:1.7}
    table{width:100%;border-collapse:collapse;margin-bottom:20px}
    thead tr{background:#1a1612}
    th{padding:11px 8px;text-align:left;color:#e6c98a;font-size:12px;text-transform:uppercase;letter-spacing:.06em}
    td{padding:10px 8px;border-bottom:1px solid #eee}
    .c{text-align:center}.r{text-align:right}
    .tot{margin-left:auto;width:250px;background:#fbf7ef;border:1px solid #ecdcb8;border-radius:8px;padding:14px 18px}
    .tot div{display:flex;justify-content:space-between;font-size:13px;color:#555;margin-bottom:6px}
    .tot .g{font-size:16px;font-weight:800;color:#b8914a;border-top:1px solid #ecdcb8;padding-top:10px;margin-top:8px}
    .foot{margin-top:40px;text-align:center;font-size:12px;color:#aaa;border-top:1px solid #eee;padding-top:18px}
    @media print{body{padding:20px}@page{margin:15mm}}
  </style></head><body>
    <div class="head">
      <div><div class="brand">F.Organic</div><div class="sub">Organic Hair Care</div></div>
      <div class="inv"><h2>INVOICE</h2>
        <p>#${esc(order.orderCode || order.id)}</p>
        <p>${fmtDate(order.createdAt, longDate)}</p>
        <p>Status: ${esc(order.status)}</p></div>
    </div><hr />
    <div class="grid">
      <div><h4>Bill to</h4>
        <p><strong>${esc(order.customerName || "N/A")}</strong></p>
        <p>${esc(order.email)}</p><p>${esc(order.phone)}</p>
        <p>${esc(order.address)}${order.city ? ", " + esc(order.city) : ""}</p></div>
      <div><h4>Order info</h4>
        <p>Order code: <strong>${esc(order.orderCode || order.id)}</strong></p>
        ${order.trackingId ? `<p>Tracking ID: <strong>${esc(order.trackingId)}</strong></p>` : ""}
        <p>Payment: <strong>${payLabel(order.paymentMethod)}</strong></p>
        ${order.estimatedDelivery ? `<p>Est. delivery: <strong>${fmtDate(order.estimatedDelivery, longDate)}</strong></p>` : ""}</div>
    </div>
    <table><thead><tr><th>Product</th><th class="c">Qty</th><th class="r">Unit price</th><th class="r">Total</th></tr></thead>
    <tbody>${rows}</tbody></table>
    <div class="tot">
      <div><span>Subtotal</span><span>${rs(subtotal)}</span></div>
      <div><span>Shipping</span><span>${rs(shipping)}</span></div>
      <div class="g"><span>Grand total</span><span>${rs(total)}</span></div>
    </div>
    <div class="foot"><p>Thank you for shopping with F.Organic!</p></div>
    <script>window.onload=()=>window.print()</script>
  </body></html>`;

  const w = window.open("", "_blank", "width=800,height=700");
  if (!w) {
    alert("Please allow popups to print the invoice.");
    return;
  }
  w.document.write(html);
  w.document.close();
};

/* ---------------- Main ---------------- */
const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/api/orders`);
      if (!res.ok) throw new Error("Failed to fetch orders");
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Orders fetch nahi hue:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalRevenue = orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const getCount = (st) =>
    st === "All" ? orders.length : orders.filter((o) => o.status === st).length;

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase().trim();
    const okTab = activeTab === "All" || o.status === activeTab;
    const okSearch =
      (o.orderCode || "").toLowerCase().includes(q) ||
      (o.customerName || "").toLowerCase().includes(q) ||
      (o.email || "").toLowerCase().includes(q);
    return okTab && okSearch;
  });

  const changeStatus = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_URL}/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Status update failed");

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)),
      );
      setSelected((prev) =>
        prev && prev.id === orderId ? { ...prev, status: newStatus } : prev,
      );
    } catch (error) {
      console.error("Status update nahi hua:", error);
      alert("Order status update nahi ho saka. Please try again.");
    }
  };

  if (loading) return <div className="ad-loading">Loading orders...</div>;

  // Cancelled = static badge, baaki sab ke liye status select
  const StatusCell = ({ o }) =>
    o.status === "Cancelled" ? (
      <span className="ap-badge ap-b-red">Cancelled</span>
    ) : (
      <select
        className={`ap-status ${badgeFor[o.status] || "ap-b-gold"}`}
        value={o.status || "Pending"}
        onChange={(e) => changeStatus(o.id, e.target.value)}
      >
        {allStatuses.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    );

  const Actions = ({ o }) => (
    <div className="ap-acts">
      <button className="ap-ib" onClick={() => setSelected(o)} title="View order">
        <FiEye size={16} />
      </button>
      <button className="ap-ib" onClick={() => printInvoice(o)} title="Print invoice">
        <FiPrinter size={16} />
      </button>
    </div>
  );

  return (
    <div>
      {selected && (
        <OrderDetailModal order={selected} onClose={() => setSelected(null)} />
      )}

      <div className="ad-head">
        <h1 className="ad-title">Orders</h1>
        <p>
          {orders.length} orders &middot; {rs(totalRevenue)} total
        </p>
      </div>

      <div className="ap-tabs">
        {tabs.map((t) => (
          <button
            key={t}
            className={`ap-tab ${activeTab === t ? "on" : ""}`}
            onClick={() => setActiveTab(t)}
          >
            {t} ({getCount(t)})
          </button>
        ))}
      </div>

      <div className="ap-toolbar">
        <div className="ap-search">
          <FiSearch size={16} />
          <input
            type="text"
            placeholder="Search by order ID, customer or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="ad-card">
        {/* Desktop table */}
        <div className="ap-wrap">
          <table className="ap-table" style={{ minWidth: 860 }}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th className="r">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((o) => (
                <tr key={o.id}>
                  <td className="strong">#{o.orderCode || o.id}</td>
                  <td>
                    <div className="ap-who">
                      <div>
                        <b>{o.customerName || "N/A"}</b>
                        <small>{o.email || "N/A"}</small>
                      </div>
                    </div>
                  </td>
                  <td>{fmtDate(o.createdAt)}</td>
                  <td>{itemsOf(o).length}</td>
                  <td className="strong">{rs(o.total)}</td>
                  <td>
                    <span className={`ap-badge ${payBadge(o.paymentMethod)}`}>
                      {payLabel(o.paymentMethod)}
                    </span>
                  </td>
                  <td>
                    <StatusCell o={o} />
                  </td>
                  <td>
                    <Actions o={o} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <div className="ap-empty">No orders found.</div>}
        </div>

        {/* Mobile + tablet cards */}
        <div className="ap-cards">
          {filtered.map((o) => (
            <div className="ap-item" key={o.id}>
              <div className="ap-item-top">
                <div className="ap-who">
                  <div>
                    <b>#{o.orderCode || o.id}</b>
                    <small>{o.customerName || "N/A"}</small>
                    <small>{o.email}</small>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <b style={{ color: "var(--tx)", fontSize: 14 }}>{rs(o.total)}</b>
                  <small style={{ display: "block", color: "var(--mut)", fontSize: 12 }}>
                    {fmtDate(o.createdAt)}
                  </small>
                </div>
              </div>
              <div className="ap-item-meta">
                <span>
                  <b>{itemsOf(o).length}</b> item{itemsOf(o).length === 1 ? "" : "s"}
                </span>
                <span className={`ap-badge ${payBadge(o.paymentMethod)}`}>
                  {payLabel(o.paymentMethod)}
                </span>
              </div>
              <div className="ap-item-foot">
                <StatusCell o={o} />
                <Actions o={o} />
              </div>
            </div>
          ))}
          {filtered.length === 0 && <div className="ap-empty">No orders found.</div>}
        </div>
      </div>
    </div>
  );
};

export default Orders;