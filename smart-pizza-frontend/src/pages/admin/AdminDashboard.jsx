import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { TrendingUp, ShoppingBag, Users, Truck, Pizza, Tag, BarChart3 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { adminApi } from '../../api/adminApi';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';
import './AdminDashboard.css';

const Sidebar = () => {
  const { logout } = useAuth();
  return (
  <aside className="admin-sidebar">
    <div className="sidebar-header">
      <div className="logo-icon"><Pizza size={20} /></div>
      <span>SmartPizza <span className="logo-accent">Admin</span></span>
    </div>
    <nav className="sidebar-nav">
      {[
        { to:'/admin',            icon:BarChart3,   label:'Dashboard'    },
        { to:'/admin/orders',     icon:ShoppingBag, label:'Orders'       },
        { to:'/admin/menu',       icon:Pizza,       label:'Menu'         },
        { to:'/admin/coupons',    icon:Tag,         label:'Coupons'      },
        { to:'/admin/analytics',  icon:TrendingUp,  label:'Analytics'    },
      ].map(({ to, icon: Icon, label }) => (
        <Link key={to} to={to} className="sidebar-link">
          <Icon size={18} />{label}
        </Link>
      ))}
      <button onClick={logout} className="sidebar-link" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text)', width: '100%', textAlign: 'left', marginTop: 'auto' }}>
        Logout
      </button>
    </nav>
  </aside>
  );
};

const KPICard = ({ icon: Icon, label, value, change, color }) => (
  <div className="kpi-card card">
    <div className="kpi-icon" style={{ background:`${color}22`, color }}><Icon size={22} /></div>
    <div className="kpi-info">
      <p className="kpi-label">{label}</p>
      <p className="kpi-value">{value}</p>
      {change && <p className="kpi-change">{change}</p>}
    </div>
  </div>
);

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {typeof p.value === 'number' && p.name?.toLowerCase().includes('revenue') ? formatCurrency(p.value) : p.value}</p>
      ))}
    </div>
  );
};

const AdminDashboard = () => {
  const [revenue,   setRevenue]   = useState([]);
  const [orderStat, setOrderStat] = useState({});
  const [delivery,  setDelivery]  = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      adminApi.getRevenue({ days: 14 }),
      adminApi.getOrderStats(),
      adminApi.getDeliveryStats(),
    ]).then(([r, o, d]) => {
      setRevenue(r.data);
      setOrderStat(o.data);
      setDelivery(d.data);
    }).finally(() => setLoading(false));
  }, []);

  const kpis = [
    { icon: TrendingUp, label: 'Today Revenue',   value: formatCurrency(orderStat.todayRevenue  ?? 0), color: 'var(--primary)', change: '+12% vs yesterday' },
    { icon: ShoppingBag,label: 'Total Orders',    value: orderStat.totalOrders     ?? '—',             color: 'var(--info)',    change: `${orderStat.pendingOrders ?? 0} pending` },
    { icon: Users,       label: 'Total Customers', value: orderStat.totalCustomers  ?? '—',             color: 'var(--accent)',  change: `${orderStat.newToday ?? 0} new today` },
    { icon: Truck,       label: 'Active Agents',  value: orderStat.activeAgents    ?? '—',             color: 'var(--warning)', change: `${orderStat.onDelivery ?? 0} on delivery` },
  ];

  return (
    <div className="admin-layout">
      <Sidebar />
      <main className="admin-main">
        <div className="admin-page-header">
          <h2>Dashboard Overview</h2>
          <p>Welcome back, Admin! Here's what's happening today.</p>
        </div>

        {/* KPI Cards */}
        <div className="grid-4 kpi-grid">
          {kpis.map((k, i) => <KPICard key={i} {...k} />)}
        </div>

        {/* Revenue Chart */}
        <div className="card chart-card" style={{ marginTop:32, padding:24 }}>
          <h3 style={{ marginBottom:24 }}>Revenue Trend (Last 14 Days)</h3>
          {loading ? <div className="skeleton" style={{ height:250 }} /> : (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={revenue}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="var(--primary)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" tick={{ fill:'var(--text-muted)', fontSize:12 }} tickFormatter={d => formatDate(d).slice(0,6)} />
                <YAxis tick={{ fill:'var(--text-muted)', fontSize:12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke="var(--primary)" fill="url(#revGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Orders by status + Delivery Performance */}
        <div className="grid-2" style={{ marginTop:24 }}>
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ marginBottom:20 }}>Orders by Status</h3>
            {loading ? <div className="skeleton" style={{ height:200 }} /> : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={orderStat.byStatus ?? []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="status" tick={{ fill:'var(--text-muted)', fontSize:11 }} />
                  <YAxis tick={{ fill:'var(--text-muted)', fontSize:11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="count" name="Orders" fill="var(--primary)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="card" style={{ padding:24 }}>
            <h3 style={{ marginBottom:20 }}>Top Delivery Agents</h3>
            {loading ? <div className="skeleton" style={{ height:200 }} /> : (
              <div className="agent-table">
                {delivery.slice(0,5).map((a, i) => (
                  <div key={i} className="agent-row">
                    <span className="agent-rank">#{i+1}</span>
                    <span className="agent-name">{a.name}</span>
                    <span className="agent-deliveries">{a.deliveries} orders</span>
                    <span className="agent-time">{a.avgMinutes?.toFixed(0)}min avg</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
