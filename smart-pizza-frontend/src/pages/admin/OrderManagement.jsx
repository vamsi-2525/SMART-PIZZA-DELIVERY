import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { orderApi } from '../../api/orderApi';
import { formatCurrency, formatDateTime, statusLabel, statusClass } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';
import '../admin/AdminDashboard.css';
import '../admin/AdminShared.css';

const STATUSES = ['PENDING','CONFIRMED','PREPARING','OUT_FOR_DELIVERY','DELIVERED','CANCELLED'];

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

const OrderManagement = () => {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('ALL');
  const [page,    setPage]    = useState(0);
  const [total,   setTotal]   = useState(0);
  const [agents,  setAgents]  = useState([]);
  const [selectedAgents, setSelectedAgents] = useState({});
  const SIZE = 15;

  useEffect(() => {
    adminApi.getDeliveryAgents()
      .then(({ data }) => setAgents(data))
      .catch(() => toast.error('Failed to load delivery agents'));
  }, []);

  const fetchOrders = () => {
    setLoading(true);
    adminApi.getAllOrders({ page, size: SIZE, ...(filter !== 'ALL' && { status: filter }) })
      .then(({ data }) => {
        setOrders(data.content ?? data);
        setTotal(data.totalElements ?? data.length);
      }).catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [page, filter]);

  const updateStatus = async (id, status) => {
    try {
      await orderApi.updateStatus(id, status);
      setOrders(os => os.map(o => o.id === id ? { ...o, status } : o));
      toast.success('Status updated');
    } catch (_) { toast.error('Failed to update status'); }
  };

  const handleAgentSelect = (orderId, agentId) => {
    setSelectedAgents(prev => ({...prev, [orderId]: agentId}));
  };

  const assignAgent = async (orderId, agentId) => {
    if (!agentId) return toast.error('Select an agent first');
    try {
      await adminApi.assignDelivery(orderId, agentId);
      setOrders(os => os.map(o => o.id === orderId ? { ...o, status: 'PREPARING' } : o));
      toast.success('Agent assigned successfully');
    } catch (_) { toast.error('Failed to assign agent'); }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-page-header" style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:12 }}>
          <div><h2>Order Management</h2><p>{total} total orders</p></div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {['ALL', ...STATUSES].map(s => (
              <button key={s} className={`pill ${filter===s?'pill-active':''}`} style={{ fontSize:'0.78rem' }}
                onClick={() => { setFilter(s); setPage(0); }}>
                {s === 'ALL' ? 'All' : statusLabel[s] ?? s}
              </button>
            ))}
          </div>
        </div>

        {loading ? <div className="skeleton" style={{ height:400, borderRadius:12 }} /> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Order ID</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th><th>Action</th></tr>
              </thead>
              <tbody>
                {orders.map(o => (
                  <tr key={o.id}>
                    <td style={{ fontWeight:700, color:'var(--primary)' }}>#{o.id}</td>
                    <td>
                      <div>
                        <p style={{ fontWeight:600, fontSize:'0.88rem' }}>{o.userName}</p>
                        <p style={{ color:'var(--text-muted)', fontSize:'0.78rem' }}>{o.userEmail}</p>
                      </div>
                    </td>
                    <td style={{ fontSize:'0.82rem', color:'var(--text-secondary)' }}>
                      {o.items?.slice(0,2).map(i=>`${i.name}×${i.quantity}`).join(', ')}
                      {o.items?.length > 2 && ` +${o.items.length-2} more`}
                    </td>
                    <td style={{ fontWeight:700 }}>{formatCurrency(o.total)}</td>
                    <td style={{ fontSize:'0.8rem', color:'var(--text-muted)' }}>{formatDateTime(o.createdAt)}</td>
                    <td><span className={`badge ${statusClass(o.status)}`}>{statusLabel[o.status]}</span></td>
                    <td>
                      <select className="input" style={{ padding:'6px 10px', fontSize:'0.8rem', width:160, marginBottom: o.status === 'CONFIRMED' ? 8 : 0 }}
                        value={o.status} onChange={e => updateStatus(o.id, e.target.value)}
                        disabled={['DELIVERED','CANCELLED'].includes(o.status)}>
                        {STATUSES.map(s => <option key={s} value={s}>{statusLabel[s] ?? s}</option>)}
                      </select>
                      {o.status === 'CONFIRMED' && (
                        <div style={{ display: 'flex', gap: 4, flexDirection: 'column', marginTop: 4 }}>
                          <select className="input" style={{ padding:'6px 10px', fontSize:'0.8rem', width:160 }}
                            value={selectedAgents[o.id] || ''} onChange={e => handleAgentSelect(o.id, e.target.value)}>
                            <option value="">Select Agent...</option>
                            {agents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                          </select>
                          <button className="btn btn-primary btn-sm" style={{ width:160, fontSize: '0.8rem', padding: '6px' }}
                            onClick={() => assignAgent(o.id, selectedAgents[o.id])}>Assign Agent</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {Math.ceil(total/SIZE) > 1 && (
          <div className="pagination" style={{ marginTop:24 }}>
            <button className="btn btn-secondary btn-sm" disabled={page===0} onClick={()=>setPage(p=>p-1)}>← Prev</button>
            <span>{page+1} / {Math.ceil(total/SIZE)}</span>
            <button className="btn btn-secondary btn-sm" disabled={page>=Math.ceil(total/SIZE)-1} onClick={()=>setPage(p=>p+1)}>Next →</button>
          </div>
        )}
      </main>
    </div>
  );
};

export default OrderManagement;

