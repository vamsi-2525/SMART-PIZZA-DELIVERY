import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Loader } from 'lucide-react';
import { menuApi } from '../../api/menuApi';
import { formatCurrency } from '../../utils/formatCurrency';
import AdminDashboard from './AdminDashboard';  // reuse sidebar layout via import trick
import toast from 'react-hot-toast';
import '../admin/AdminDashboard.css';

const MenuManagement = () => {
  const [items,   setItems]   = useState([]);
  const { logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [showForm,setShowForm]= useState(false);
  const [editing, setEditing] = useState(null);
  const [form,    setForm]    = useState({ name:'', description:'', price:'', categoryId:'', isVeg:true, calories:'', imageUrl:'' });
  const [saving,  setSaving]  = useState(false);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    Promise.all([menuApi.getItems({ size:100 }), menuApi.getCategories()]).then(([m, c]) => {
      setItems(m.data.content ?? m.data);
      setCategories(c.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    if (!form.name || !form.price) { toast.error('Name and price are required'); return; }
    setSaving(true);
    try {
      if (editing) {
        const { data } = await menuApi.updateItem(editing.id, form);
        setItems(is => is.map(i => i.id === editing.id ? data : i));
        toast.success('Menu item updated!');
      } else {
        const { data } = await menuApi.createItem(form);
        setItems(is => [data, ...is]);
        toast.success('Menu item added!');
      }
      setShowForm(false); setEditing(null);
      setForm({ name:'', description:'', price:'', categoryId:'', isVeg:true, calories:'', imageUrl:'' });
    } catch (_) { toast.error('Failed to save item'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this item?')) return;
    try {
      await menuApi.deleteItem(id);
      setItems(is => is.filter(i => i.id !== id));
      toast.success('Deleted');
    } catch (_) { toast.error('Failed to delete'); }
  };

  const handleToggle = async (id) => {
    try {
      await menuApi.toggleAvail(id);
      setItems(is => is.map(i => i.id === id ? { ...i, isAvailable: !i.isAvailable } : i));
    } catch (_) { toast.error('Failed to toggle'); }
  };

  return (
    <div className="admin-layout">
      {/* Sidebar rendered inside AdminDashboard — here we use same layout */}
      <aside className="admin-sidebar">
        <div className="sidebar-header" style={{ display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontFamily:'var(--font-main)', fontWeight:800 }}>SmartPizza Admin</span>
        </div>
        <nav className="sidebar-nav">
          {[
            ['/admin','Dashboard'],['/admin/orders','Orders'],
            ['/admin/menu','Menu'],['/admin/coupons','Coupons'],
            ['/admin/analytics','Analytics'],
          ].map(([to, label]) => (
            <a key={to} href={to} className={`sidebar-link ${window.location.pathname===to?'active':''}`}>{label}</a>
          ))}
        <button onClick={logout} className="sidebar-link" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text)', width: '100%', textAlign: 'left', marginTop: 'auto' }}>Logout</button>
        </nav>
      </aside>

      <main className="admin-main">
        <div className="admin-page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div><h2>Menu Management</h2><p>{items.length} items</p></div>
          <button className="btn btn-primary btn-sm" onClick={() => { setShowForm(true); setEditing(null); }}>
            <Plus size={16} /> Add Item
          </button>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="modal-overlay" onClick={() => setShowForm(false)}>
            <div className="modal-card animate-fade-in" onClick={e => e.stopPropagation()}>
              <h3>{editing ? 'Edit' : 'Add'} Menu Item</h3>
              <div className="menu-form">
                {[
                  { name:'name',        label:'Name',        type:'text',   placeholder:'Margherita Classic' },
                  { name:'description', label:'Description', type:'text',   placeholder:'Fresh mozzarella...' },
                  { name:'price',       label:'Price (₹)',   type:'number', placeholder:'299' },
                  { name:'calories',    label:'Calories',    type:'number', placeholder:'650' },
                  { name:'imageUrl',    label:'Image URL',   type:'url',    placeholder:'https://...' },
                ].map(f => (
                  <div className="input-group" key={f.name}>
                    <label>{f.label}</label>
                    <input className="input" type={f.type} placeholder={f.placeholder}
                      value={form[f.name]} onChange={e => setForm(x => ({ ...x, [f.name]: e.target.value }))} />
                  </div>
                ))}
                <div className="input-group">
                  <label>Category</label>
                  <select className="input" value={form.categoryId} onChange={e => setForm(x => ({ ...x, categoryId: e.target.value }))}>
                    <option value="">-- Select --</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div className="input-group">
                  <label>Type</label>
                  <div style={{ display:'flex', gap:12 }}>
                    {['Veg','Non-Veg'].map((t, i) => (
                      <label key={t} style={{ display:'flex', gap:6, alignItems:'center', cursor:'pointer' }}>
                        <input type="radio" name="isVeg" checked={form.isVeg === (i===0)}
                          onChange={() => setForm(x => ({ ...x, isVeg: i===0 }))} />
                        {t}
                      </label>
                    ))}
                  </div>
                </div>
                <div style={{ display:'flex', gap:12 }}>
                  <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                    {saving ? <Loader size={14} className="spin" /> : 'Save'}
                  </button>
                  <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {loading ? <div className="skeleton" style={{ height:300, borderRadius:12 }} /> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Item</th><th>Category</th><th>Price</th>
                  <th>Type</th><th>Available</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                        {item.imageUrl
                          ? <img src={item.imageUrl} alt={item.name} style={{ width:40, height:40, borderRadius:8, objectFit:'cover' }} />
                          : <div style={{ width:40, height:40, borderRadius:8, background:'#222', display:'grid', placeItems:'center' }}>🍕</div>
                        }
                        <div>
                          <p style={{ fontWeight:600, fontSize:'0.9rem' }}>{item.name}</p>
                          <p style={{ color:'var(--text-muted)', fontSize:'0.78rem' }}>{item.description?.slice(0,40)}…</p>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-info">{item.categoryName ?? '—'}</span></td>
                    <td style={{ fontWeight:700, color:'var(--primary)' }}>{formatCurrency(item.price)}</td>
                    <td><span className={`badge ${item.isVeg ? 'badge-success' : 'badge-danger'}`}>{item.isVeg ? '🟢 Veg' : '🔴 Non-Veg'}</span></td>
                    <td>
                      <button onClick={() => handleToggle(item.id)} style={{ background:'none', border:'none', cursor:'pointer', color: item.isAvailable ? 'var(--success)' : 'var(--text-muted)' }}>
                        {item.isAvailable ? <ToggleRight size={24} /> : <ToggleLeft size={24} />}
                      </button>
                    </td>
                    <td>
                      <div style={{ display:'flex', gap:8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setEditing(item); setForm(item); setShowForm(true); }}>
                          <Pencil size={14} />
                        </button>
                        <button className="btn btn-ghost btn-sm" style={{ color:'var(--danger)' }} onClick={() => handleDelete(item.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

export default MenuManagement;

