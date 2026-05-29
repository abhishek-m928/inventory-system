import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getOrders, getOrder, createOrder, deleteOrder, getCustomers, getProducts } from '../services/api';

function OrderDetailModal({ orderId, onClose }) {
  const [order, setOrder] = useState(null);
  useEffect(() => {
    getOrder(orderId).then(r => setOrder(r.data)).catch(console.error);
  }, [orderId]);

  if (!order) return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="loading"><div className="spinner"/></div>
      </div>
    </div>
  );

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>Order #{order.id}</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{marginBottom:16}}>
            <div style={{fontSize:12, color:'var(--text-muted)', marginBottom:4}}>CUSTOMER</div>
            <div style={{fontWeight:600}}>{order.customer?.full_name}</div>
            <div style={{fontSize:13, color:'var(--text-muted)'}}>{order.customer?.email}</div>
          </div>
          <div style={{marginBottom:12, fontSize:12, color:'var(--text-muted)', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase'}}>Items</div>
          {order.items.map((item, i) => (
            <div key={i} style={{display:'flex', justifyContent:'space-between', alignItems:'center', padding:'10px 0', borderBottom:'1px solid var(--border)'}}>
              <div>
                <div style={{fontWeight:500}}>{item.product?.name || `Product #${item.product_id}`}</div>
                <div style={{fontSize:12, color:'var(--text-muted)'}}>x{item.quantity} @ ${item.unit_price.toFixed(2)} each</div>
              </div>
              <div style={{fontWeight:700}}>${(item.quantity * item.unit_price).toFixed(2)}</div>
            </div>
          ))}
          <div style={{display:'flex', justifyContent:'space-between', marginTop:16, paddingTop:12, borderTop:'1px solid var(--border-light)'}}>
            <span style={{fontWeight:700, fontSize:16}}>Total</span>
            <span style={{fontWeight:700, fontSize:16, color:'var(--accent-light)'}}>${order.total_amount.toFixed(2)}</span>
          </div>
          <div style={{marginTop:8, fontSize:12, color:'var(--text-muted)'}}>
            Placed on {new Date(order.created_at).toLocaleString()}
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

function NewOrderModal({ onClose, onSaved }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getCustomers(), getProducts()]).then(([c, p]) => {
      setCustomers(c.data); setProducts(p.data);
    });
  }, []);

  const addItem = () => setItems([...items, { product_id: '', quantity: 1 }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, key, val) => {
    const updated = [...items];
    updated[i] = { ...updated[i], [key]: val };
    setItems(updated);
  };

  const handleSubmit = async () => {
    if (!customerId) { toast.error('Select a customer'); return; }
    if (items.some(it => !it.product_id || !it.quantity || it.quantity < 1)) {
      toast.error('Fill in all order items'); return;
    }
    setSaving(true);
    try {
      await createOrder({ customer_id: parseInt(customerId), items: items.map(it => ({ product_id: parseInt(it.product_id), quantity: parseInt(it.quantity) })) });
      toast.success('Order created');
      onSaved();
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Failed to create order');
    } finally { setSaving(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>New Order</h3>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Customer</label>
            <select className="form-select" value={customerId} onChange={e => setCustomerId(e.target.value)}>
              <option value="">Select customer…</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.full_name} — {c.email}</option>)}
            </select>
          </div>
          <div style={{marginBottom:8, fontSize:12, color:'var(--text-muted)', fontWeight:700, letterSpacing:'0.1em', textTransform:'uppercase'}}>Order Items</div>
          {items.map((item, i) => (
            <div key={i} className="order-item-row">
              <select className="form-select" value={item.product_id} onChange={e => updateItem(i, 'product_id', e.target.value)}>
                <option value="">Select product…</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.name} (stock: {p.quantity}) — ${p.price.toFixed(2)}</option>)}
              </select>
              <input className="form-input" type="number" min="1" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} placeholder="Qty"/>
              {items.length > 1 && (
                <button className="btn btn-danger btn-sm" style={{padding:'6px'}} onClick={() => removeItem(i)}>✕</button>
              )}
            </div>
          ))}
          <button className="btn btn-ghost btn-sm" style={{marginTop:8}} onClick={addItem}>+ Add Item</button>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={saving}>
            {saving ? 'Placing...' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [detailId, setDetailId] = useState(null);

  const load = () => {
    setLoading(true);
    getOrders().then(r => setOrders(r.data)).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleDelete = async (o) => {
    if (!window.confirm(`Cancel order #${o.id}? This will restore inventory.`)) return;
    try { await deleteOrder(o.id); toast.success('Order cancelled'); load(); }
    catch (e) { toast.error(e.response?.data?.detail || 'Failed to cancel'); }
  };

  if (loading) return <div className="loading"><div className="spinner"/><span>Loading orders...</span></div>;

  return (
    <div>
      {showNew && <NewOrderModal onClose={() => setShowNew(false)} onSaved={() => { setShowNew(false); load(); }}/>}
      {detailId && <OrderDetailModal orderId={detailId} onClose={() => setDetailId(null)}/>}
      <div className="section-header">
        <h2>Orders <span className="badge badge-yellow">{orders.length}</span></h2>
        <button className="btn btn-primary" onClick={() => setShowNew(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Order
        </button>
      </div>
      <div className="card">
        {orders.length === 0 ? (
          <div className="empty-state">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
            </svg>
            <h3>No orders yet</h3>
            <p>Create your first order to get started.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th><th>Date</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td><span className="mono">#{o.id}</span></td>
                    <td style={{fontWeight:500}}>{o.customer?.full_name || `#${o.customer_id}`}</td>
                    <td style={{color:'var(--text-muted)'}}>{o.items?.length ?? 0} item(s)</td>
                    <td style={{fontWeight:700}}>${o.total_amount.toFixed(2)}</td>
                    <td><span className={`badge ${o.status === 'pending' ? 'badge-yellow' : 'badge-green'}`}>{o.status}</span></td>
                    <td style={{color:'var(--text-muted)', fontSize:12}}>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td>
                      <div style={{display:'flex', gap:6}}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setDetailId(o.id)}>View</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o)}>Cancel</button>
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
