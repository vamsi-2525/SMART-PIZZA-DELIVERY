import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import { Plus, Trash2, ToggleLeft, ToggleRight, Tag } from 'lucide-react';
import { adminApi } from '../../api/adminApi';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';
import { validators, validate } from '../../utils/validators';
import toast from 'react-hot-toast';
import '../admin/AdminDashboard.css';
import '../admin/AdminShared.css';

const AdminSidebar = () => {
  const { logout } = useAuth();
  return (
  <aside className="admin-sidebar">
    <div className="sidebar-header"><span style={{fontFamily:'var(--font-main)',fontWeight:800}}>SmartPizza Admin</span></div>
    <nav className="sidebar-nav">
      {[['/admin','Dashboard'],['/admin/orders','Orders'],['/admin/menu','Menu'],['/admin/coupons','Coupons'],['/admin/analytics','Analytics']].map(([to,label])=>(
        <a key={to} href={to} className={`sidebar-link${window.location.pathname===to?' active':''}`}>{label}</a>
      ))}
    <button onClick={logout} className="sidebar-link" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text)', width: '100%', textAlign: 'left', marginTop: 'auto' }}>Logout</button>
    </nav>
  </aside>
  );
};

const CouponManagement = () => {
  const [coupons,  setCoupons]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving,   setSaving]   = useState(false);
  const [form, setForm] = useState({
    code:'', discountType:'PERCENT', discountValue:'', minOrderValue:'',
    maxUses:'', validFrom:'', validUntil:'',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    adminApi.getCoupons().then(({ data }) => setCoupons(data))
      .catch(() => toast.error('Failed to load coupons'))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    const errs = validate({
      code:          [validators.required],
      discountValue: [validators.required],
    }, form);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setSaving(true);
    try {
      const { data } = await adminApi.createCoupon(form);
      setCoupons(cs => [data, ...cs]);
      setShowForm(false);
      setForm({ code:'', discountType:'PERCENT', discountValue:'', minOrderValue:'', maxUses:'', validFrom:'', validUntil:'' });
      toast.success('Coupon created!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create coupon');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this coupon?')) return;
    try {
      await adminApi.deleteCoupon(id);
      setCoupons(cs => cs.filter(c => c.id !== id));
      toast.success('Coupon deleted');
    } catch (_) { toast.error('Failed to delete'); }
  };

  const handleToggle = async (id) => {
    try {
      await adminApi.toggleCoupon(id);
      setCoupons(cs => cs.map(c => c.id === id ? { ...c, isActive: !c.isActive } : c));
    } catch (_) { toast.error('Failed to toggle'); }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div><h2>Coupon Management</h2><p>{coupons.length} coupons</p></div>
          <button className="btn btn-primary btn-sm" onClick={() => setShowForm(true)}>
            <Plus size={16} /> Create Coupon
          </button>
        </div>

        {/* Create Form Modal */}
        {showForm && (
          <div className="modal-overlay" onClick={() => setShowForm(false)}>
            <div className="modal-card animate-fade-in" onClick={e => e.stopPropagation()}>
              <h3><Tag size={18} /> Create Coupon</h3>
              <div className="menu-form">
                <div className="input-group">
                  <label>Coupon Code</label>
                  <input className={`input ${errors.code ? 'input-error':''}`} placeholder="SAVE20"
                    value={form.code} onChange={e => setForm(f=>({...f, code: e.target.value.toUpperCase()}))} />
                  {errors.code && <span className="error-msg">{errors.code}</span>}
                </div>
                <div className="grid-2">
                  <div className="input-group">
                    <label>Discount Type</label>
                    <select className="input" value={form.discountType} onChange={e=>setForm(f=>({...f,discountType:e.target.value}))}>
                      <option value="PERCENT">Percentage (%)</option>
                      <option value="FLAT">Flat Amount (₹)</option>
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Discount Value</label>
                    <input className={`input ${errors.discountValue?'input-error':''}`} type="number" placeholder="20"
                      value={form.discountValue} onChange={e=>setForm(f=>({...f,discountValue:e.target.value}))} />
                    {errors.discountValue && <span className="error-msg">{errors.discountValue}</span>}
                  </div>
                </div>
                <div className="grid-2">
                  <div className="input-group">
                    <label>Min Order Value (₹)</label>
                    <input className="input" type="number" placeholder="200" value={form.minOrderValue}
                      onChange={e=>setForm(f=>({...f,minOrderValue:e.target.value}))} />
                  </div>
                  <div className="input-group">
                    <label>Max Uses</label>
                    <input className="input" type="number" placeholder="100" value={form.maxUses}
                      onChange={e=>setForm(f=>({...f,maxUses:e.target.value}))} />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="input-group">
                    <label>Valid From</label>
                    <input className="input" type="date" value={form.validFrom} onChange={e=>setForm(f=>({...f,validFrom:e.target.value}))} />
                  </div>
                  <div className="input-group">
                    <label>Valid Until</label>
                    <input className="input" type="date" value={form.validUntil} onChange={e=>setForm(f=>({...f,validUntil:e.target.value}))} />
                  </div>
                </div>
                <div style={{ display:'flex', gap:12 }}>
                  <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? '...' : 'Create'}</button>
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
                <tr><th>Code</th><th>Type</th><th>Value</th><th>Min Order</th><th>Uses</th><th>Valid Until</th><th>Active</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {coupons.map(c => (
                  <tr key={c.id}>
                    <td><span className="badge badge-primary" style={{ fontSize:'0.85rem', letterSpacing:1 }}>{c.code}</span></td>
                    <td><span className="badge badge-info">{c.discountType}</span></td>
                    <td style={{ fontWeight:700, color:'var(--success)' }}>
                      {c.discountType === 'PERCENT' ? `${c.discountValue}%` : formatCurrency(c.discountValue)}
                    </td>
                    <td>{formatCurrency(c.minOrderValue)}</td>
                    <td style={{ color:'var(--text-muted)' }}>{c.usesCount ?? 0}/{c.maxUses ?? '∞'}</td>
                    <td style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>{c.validUntil ? formatDate(c.validUntil) : 'No expiry'}</td>
                    <td>
                      <button onClick={() => handleToggle(c.id)} style={{ background:'none', border:'none', cursor:'pointer', color: c.isActive ? 'var(--success)' : 'var(--text-muted)' }}>
                        {c.isActive ? <ToggleRight size={22}/> : <ToggleLeft size={22}/>}
                      </button>
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" style={{ color:'var(--danger)' }} onClick={() => handleDelete(c.id)}>
                        <Trash2 size={14}/>
                      </button>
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

export default CouponManagement;

