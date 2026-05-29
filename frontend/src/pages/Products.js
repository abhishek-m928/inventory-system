import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getProducts, createProduct, updateProduct, deleteProduct } from '../services/api';

function ProductModal({ product, onClose, onSaved }) {
  const editing = !!product;
  const [form, setForm] = useState(
    product ? { name: product.name, sku: product.sku, price: product.price, quantity: product.quantity }
             : { name: '', sku: '', price: '', quantity: '' }
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!form.name || !form.sku || form.price === '' || form.quantity === '') {
      toast.error('All fields are required'); return;
    }
    if (Number(form.price) < 0 || Number(form.quantity) < 0) {
      toast.error('Price and quantity cannot be negative'); return;
    }
    setSaving(true);
    try {
      const payload = { name: form.name, sku: form.sku, price: parseFloat(form.price), quantity: parseInt(form.quantity) };
      if (editing) {
        await updateProduct(product.id, { name: payload.name, price: payload.price, quantity: payload.quantity });
        toast.success('Product updated');
      } else {
        await createProduct(payload);
        toast.success('Product created');
      }
      onSaved();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to save product');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>{editing ? 'Edit Product' : 'New Product'}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Product Name</label>
            <input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="e.g. Wireless Keyboard"/>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">SKU / Code</label>
              <input className="form-input" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} placeholder="e.g. WK-001" disabled={editing}/>
            </div>
            <div className="form-group">
              <label className="form-label">Price ($)</label>
              <input className="form-input" type="number" min="0" step="0.01" value={form.price} onChange={e => setForm({...form, price: e.target.value})} placeholder="0.00"/>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Quantity in Stock</label>
            <input className="form-input" type="number" min="0" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} placeholder="0"/>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'new' | product object

  const load = () => {
    setLoading(true);
    getProducts().then(r => setProducts(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try { await deleteProduct(p.id); toast.success('Product deleted'); load(); }
    catch (e) { toast.error(e.response?.data?.detail || 'Failed to delete'); }
  };

  if (loading) return <div className="loading"><div className="spinner"/><span>Loading products...</span></div>;

  return (
    <div>
      {modal !== null && (
        <ProductModal
          product={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
        />
      )}
      <div className="section-header">
        <h2>Products <span className="badge badge-purple">{products.length}</span></h2>
        <button className="btn btn-primary" onClick={() => setModal('new')}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Product
        </button>
      </div>
      <div className="card">
        {products.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
            </svg>
            <h3>No products yet</h3>
            <p>Add your first product to get started.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Added</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p.id}>
                    <td style={{fontWeight: 500}}>{p.name}</td>
                    <td><span className="mono">{p.sku}</span></td>
                    <td>${p.price.toFixed(2)}</td>
                    <td>
                      <span className={`badge ${p.quantity === 0 ? 'badge-red' : p.quantity <= 10 ? 'badge-yellow' : 'badge-green'}`}>
                        {p.quantity}
                      </span>
                    </td>
                    <td style={{color: 'var(--text-muted)', fontSize: 12}}>{new Date(p.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{display:'flex', gap:6}}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(p)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
