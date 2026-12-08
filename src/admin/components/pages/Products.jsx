import { useState, useEffect } from "react";
import {
  FiSearch,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiStar,
  FiX,
  FiAward,
  FiUpload,
} from "react-icons/fi";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Apni categories yahan edit karein
const CATEGORIES = ["Hair Oil", "Shampoo"];

const badgeFor = {
  Active: "ap-b-green",
  "Out of stock": "ap-b-red",
  "Low stock": "ap-b-yellow",
};

const rs = (n) => `Rs ${Number(n || 0).toLocaleString()}`;

const statusOf = (p) => {
  if (p.status) return p.status;
  const s = Number(p.stock) || 0;
  return s === 0 ? "Out of stock" : s <= 5 ? "Low stock" : "Active";
};

const emptyForm = (category = CATEGORIES[0]) => ({
  name: "",
  category,
  price: "",
  stock: "",
  variants: [{ size: "", price: "" }],
  description: "",
  images: [],
});

const Thumb = ({ product }) => (
  <div className="ap-thumb">
    {product.images?.[0] ? (
      <img src={`${API_URL}${product.images[0]}`} alt={product.name} />
    ) : (
      (product.name || "?")[0].toUpperCase()
    )}
  </div>
);

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm());

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_URL}/api/products`);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch products.", error);
    } finally {
      setLoading(false);
    }
  };

  const featuredCount = products.filter((p) => p.featured).length;

  const filtered = products.filter((p) => {
    const q = search.toLowerCase();
    const okCat =
      categoryFilter === "All categories" || p.category === categoryFilter;
    const okSearch =
      (p.name || "").toLowerCase().includes(q) ||
      String(p.id).toLowerCase().includes(q);
    return okCat && okSearch;
  });

  const toggleFlag = async (id, path, key) => {
    try {
      const res = await fetch(`${API_URL}/api/products/${id}/${path}`, {
        method: "PATCH",
      });
      const updated = await res.json();
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, [key]: updated[key] } : p)),
      );
    } catch (error) {
      console.error(`Failed to toggle ${key}.`, error);
    }
  };
  const toggleFeatured = (id) => toggleFlag(id, "featured", "featured");
  const toggleBestSeller = (id) => toggleFlag(id, "best-seller", "bestSeller");

  const deleteProduct = async (id) => {
    if (
      !window.confirm(
        "This product will be moved to the trash. Are you sure you want to continue?",
      )
    )
      return;
    try {
      await fetch(`${API_URL}/api/products/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("adminToken")}`,
        },
      });
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error("Failed to delete product.", error);
    }
  };

  const openModal = () => {
    setEditingId(null);
    setForm(
      emptyForm(categoryFilter === "All categories" ? CATEGORIES[0] : categoryFilter),
    );
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      variants:
        product.variants?.length > 0
          ? product.variants.map((v) => ({ size: v.size, price: v.price }))
          : [{ size: "", price: "" }],
      description: product.description || "",
      images: [],
    });
    setShowModal(true);
  };

  const setField = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const setVariant = (index, field, value) =>
    setForm((prev) => {
      const variants = [...prev.variants];
      variants[index] = { ...variants[index], [field]: value };
      return { ...prev, variants };
    });

  const addVariant = () =>
    setForm((prev) => ({
      ...prev,
      variants: [...prev.variants, { size: "", price: "" }],
    }));

  const removeVariant = (index) =>
    setForm((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("category", form.category);
      fd.append("price", form.price);
      fd.append("stock", form.stock);
      fd.append("description", form.description);
      fd.append("featured", "false");
      fd.append(
        "variants",
        JSON.stringify(form.variants.filter((v) => v.size && v.price)),
      );
      form.images?.forEach((img) => fd.append("images", img));

      const res = await fetch(
        editingId
          ? `${API_URL}/api/products/${editingId}`
          : `${API_URL}/api/products`,
        { method: editingId ? "PUT" : "POST", body: fd },
      );
      const saved = await res.json();

      setProducts((prev) =>
        editingId
          ? prev.map((p) => (p.id === editingId ? saved : p))
          : [saved, ...prev],
      );
      setShowModal(false);
      setEditingId(null);
    } catch (error) {
      console.error("Product save nahi hua:", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="ad-loading">Loading products...</div>;

  const FlagBtns = ({ p }) => (
    <>
      <button
        className={`ap-ib star ${p.featured ? "on" : ""}`}
        onClick={() => toggleFeatured(p.id)}
        title="Featured"
      >
        <FiStar size={17} />
      </button>
      <button
        className={`ap-ib award ${p.bestSeller ? "on" : ""}`}
        onClick={() => toggleBestSeller(p.id)}
        title="Best seller"
      >
        <FiAward size={17} />
      </button>
    </>
  );

  return (
    <div>
      <div className="ad-head">
        <h1 className="ad-title">Products</h1>
        <p>
          {products.length} total &middot; {featuredCount} featured
        </p>
      </div>

      {/* Toolbar */}
      <div className="ap-toolbar">
        <div className="ap-search">
          <FiSearch size={16} />
          <input
            type="text"
            placeholder="Search by name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="ap-select"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option>All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <button className="ap-btn" onClick={openModal}>
          <FiPlus size={16} /> Add product
        </button>
      </div>

      <div className="ad-card">
        {/* Desktop table */}
        <div className="ap-wrap">
          <table className="ap-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th className="r">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const st = statusOf(p);
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="ap-who">
                        <Thumb product={p} />
                        <div>
                          <b>{p.name}</b>
                          <small>ID: {p.id}</small>
                        </div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td className="strong">{rs(p.price)}</td>
                    <td>{p.stock}</td>
                    <td>
                      <span className={`ap-badge ${badgeFor[st] || "ap-b-gold"}`}>
                        {st}
                      </span>
                    </td>
                    <td>
                      <div className="ap-acts">
                        <FlagBtns p={p} />
                        <button
                          className="ap-ib"
                          onClick={() => openEditModal(p)}
                          title="Edit"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          className="ap-ib danger"
                          onClick={() => deleteProduct(p.id)}
                          title="Delete"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="ap-empty">No products found.</div>
          )}
        </div>

        {/* Mobile + tablet cards */}
        <div className="ap-cards">
          {filtered.map((p) => {
            const st = statusOf(p);
            return (
              <div className="ap-item" key={p.id}>
                <div className="ap-item-top">
                  <div className="ap-who">
                    <Thumb product={p} />
                    <div>
                      <b>{p.name}</b>
                      <small>
                        {p.category} &middot; ID: {p.id}
                      </small>
                    </div>
                  </div>
                  <span className={`ap-badge ${badgeFor[st] || "ap-b-gold"}`}>
                    {st}
                  </span>
                </div>
                <div className="ap-item-meta">
                  <span>
                    Price: <b>{rs(p.price)}</b>
                  </span>
                  <span>
                    Stock: <b>{p.stock}</b>
                  </span>
                </div>
                <div className="ap-item-foot">
                  <div className="ap-acts">
                    <FlagBtns p={p} />
                  </div>
                  <div className="ap-acts">
                    <button className="ap-ib" onClick={() => openEditModal(p)}>
                      <FiEdit2 size={16} />
                    </button>
                    <button
                      className="ap-ib danger"
                      onClick={() => deleteProduct(p.id)}
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="ap-empty">No products found.</div>
          )}
        </div>
      </div>

      {/* Add / Edit modal */}
      {showModal && (
        <div className="ap-modal-bg" onClick={() => setShowModal(false)}>
          <div className="ap-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ap-modal-head">
              <h2>{editingId ? "Edit product" : "New product"}</h2>
              <button className="ap-ib" onClick={() => setShowModal(false)}>
                <FiX size={20} />
              </button>
            </div>

            <form className="ap-modal-body" onSubmit={handleSave}>
              <div>
                <label className="ap-label">Name</label>
                <input
                  className="ap-input"
                  type="text"
                  value={form.name}
                  onChange={(e) => setField("name", e.target.value)}
                  placeholder="e.g. Hair Repairing Oil"
                  required
                />
              </div>

              <div className="ap-grid2">
                <div>
                  <label className="ap-label">Category</label>
                  <select
                    className="ap-input ap-select"
                    style={{ width: "100%" }}
                    value={form.category}
                    onChange={(e) => setField("category", e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="ap-label">Price (Rs)</label>
                  <input
                    className="ap-input"
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setField("price", e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="ap-label">Stock</label>
                <input
                  className="ap-input"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setField("stock", e.target.value)}
                  placeholder="0"
                  required
                />
              </div>

              <div>
                <label className="ap-label">Variants (size + price)</label>
                {form.variants.map((v, i) => (
                  <div className="ap-variant" key={i}>
                    <input
                      className="ap-input"
                      type="text"
                      value={v.size}
                      onChange={(e) => setVariant(i, "size", e.target.value)}
                      placeholder="e.g. 200ml"
                    />
                    <input
                      className="ap-input"
                      type="number"
                      step="0.01"
                      min="0"
                      value={v.price}
                      onChange={(e) => setVariant(i, "price", e.target.value)}
                      placeholder="Price (Rs)"
                    />
                    {form.variants.length > 1 && (
                      <button
                        type="button"
                        className="ap-ib danger"
                        onClick={() => removeVariant(i)}
                      >
                        <FiX size={16} />
                      </button>
                    )}
                  </div>
                ))}
                <button type="button" className="ap-link" onClick={addVariant}>
                  <FiPlus size={14} /> Add variant
                </button>
                <p className="ap-note">
                  Sirf ek size ho to ek row rehne dein ya khali chhor dein.
                  Variants add karein to upar wali price sirf fallback hogi.
                </p>
              </div>

              <div>
                <label className="ap-label">Description</label>
                <textarea
                  className="ap-input"
                  value={form.description}
                  onChange={(e) => setField("description", e.target.value)}
                  rows={3}
                  placeholder="Ingredients, benefits, how to use..."
                />
              </div>

              <div>
                <label className="ap-label">Images</label>
                <div className="ap-drop">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => setField("images", Array.from(e.target.files))}
                  />
                  <FiUpload size={24} />
                  {form.images?.length > 0
                    ? `${form.images.length} image(s) selected ✅`
                    : "Tap to upload images (multiple)"}
                </div>
              </div>

              <div className="ap-modal-foot">
                <button
                  type="button"
                  className="ap-btn ghost"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="ap-btn" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Update product" : "Save product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;