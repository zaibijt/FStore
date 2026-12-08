import { useState, useEffect } from "react";
import { FiSearch, FiEdit2, FiSlash, FiCheckCircle, FiX } from "react-icons/fi";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const rs = (n) => `Rs ${Number(n || 0).toLocaleString()}`;

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";

const spendOf = (c) =>
  (c.orders || []).reduce((sum, o) => sum + (Number(o.total) || 0), 0);

const statusOf = (c) =>
  c.isBanned
    ? { label: "Banned", cls: "ap-b-red" }
    : (c.orders?.length || 0) >= 4
      ? { label: "VIP", cls: "ap-b-gold" }
      : { label: "Active", cls: "ap-b-green" };

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ name: "", email: "" });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const res = await fetch(`${API_URL}/api/users`);
      const data = await res.json();
      setCustomers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Customers fetch nahi hue:", error);
    } finally {
      setLoading(false);
    }
  };

  const vipCount = customers.filter((c) => (c.orders?.length || 0) >= 4).length;

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase();
    return (
      (c.name || "").toLowerCase().includes(q) ||
      (c.email || "").toLowerCase().includes(q)
    );
  });

  const toggleBan = async (customer) => {
    try {
      await fetch(`${API_URL}/api/users/${customer.id}/ban`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isBanned: !customer.isBanned }),
      });
      fetchCustomers();
    } catch (err) {
      console.log(err);
    }
  };

  const openEdit = (c) => {
    setEditing(c);
    setEditForm({ name: c.name, email: c.email });
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    try {
      await fetch(`${API_URL}/api/users/${editing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      setEditing(null);
      fetchCustomers();
    } catch (err) {
      console.log(err);
    }
  };

  if (loading) return <div className="ad-loading">Loading customers...</div>;

  const Actions = ({ c }) => (
    <div className="ap-acts">
      <button className="ap-ib" onClick={() => openEdit(c)} title="Edit">
        <FiEdit2 size={16} />
      </button>
      <button
        className={`ap-ib ${c.isBanned ? "good" : "danger"}`}
        onClick={() => toggleBan(c)}
        title={c.isBanned ? "Unban" : "Ban"}
      >
        {c.isBanned ? <FiCheckCircle size={17} /> : <FiSlash size={17} />}
      </button>
    </div>
  );

  return (
    <div>
      <div className="ad-head">
        <h1 className="ad-title">Customers</h1>
        <p>
          {customers.length} customers &middot; {vipCount} VIP
        </p>
      </div>

      <div className="ap-toolbar">
        <div className="ap-search">
          <FiSearch size={16} />
          <input
            type="text"
            placeholder="Search customers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="ad-card">
        {/* Desktop table */}
        <div className="ap-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Joined</th>
                <th>Orders</th>
                <th>Lifetime Spend</th>
                <th>Status</th>
                <th className="r">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const st = statusOf(c);
                return (
                  <tr key={c.id ?? c.email}>
                    <td>
                      <div className="ap-who">
                        <div className="ap-avatar">{getInitials(c.name)}</div>
                        <div>
                          <b>{c.name}</b>
                          <small>{c.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td>{c.orders?.length || 0}</td>
                    <td className="strong">{rs(spendOf(c))}</td>
                    <td>
                      <span className={`ap-badge ${st.cls}`}>{st.label}</span>
                    </td>
                    <td>
                      <Actions c={c} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="ap-empty">No customers found.</div>
          )}
        </div>

        {/* Mobile + tablet cards */}
        <div className="ap-cards">
          {filtered.map((c) => {
            const st = statusOf(c);
            return (
              <div className="ap-item" key={c.id ?? c.email}>
                <div className="ap-item-top">
                  <div className="ap-who">
                    <div className="ap-avatar">{getInitials(c.name)}</div>
                    <div>
                      <b>{c.name}</b>
                      <small>{c.email}</small>
                    </div>
                  </div>
                  <span className={`ap-badge ${st.cls}`}>{st.label}</span>
                </div>
                <div className="ap-item-meta">
                  <span>
                    Joined: <b>{new Date(c.createdAt).toLocaleDateString()}</b>
                  </span>
                  <span>
                    Orders: <b>{c.orders?.length || 0}</b>
                  </span>
                  <span>
                    Spend: <b>{rs(spendOf(c))}</b>
                  </span>
                </div>
                <div className="ap-item-foot">
                  <span />
                  <Actions c={c} />
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="ap-empty">No customers found.</div>
          )}
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="ap-modal-bg" onClick={() => setEditing(null)}>
          <div className="ap-modal sm" onClick={(e) => e.stopPropagation()}>
            <div className="ap-modal-head">
              <h2>Edit customer</h2>
              <button className="ap-ib" onClick={() => setEditing(null)}>
                <FiX size={20} />
              </button>
            </div>
            <form className="ap-modal-body" onSubmit={saveEdit}>
              <div>
                <label className="ap-label">Name</label>
                <input
                  className="ap-input"
                  type="text"
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <label className="ap-label">Email</label>
                <input
                  className="ap-input"
                  type="email"
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm({ ...editForm, email: e.target.value })
                  }
                  required
                />
              </div>
              <div className="ap-modal-foot">
                <button
                  type="button"
                  className="ap-btn ghost"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="ap-btn">
                  Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;