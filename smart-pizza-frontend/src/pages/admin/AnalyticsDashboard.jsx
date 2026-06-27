import { useAuth } from '../../context/AuthContext';
import { useState, useEffect } from 'react';
import { TrendingUp, Users, Star, Sparkles } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { adminApi } from '../../api/adminApi';
import { formatCurrency, formatDate } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';
import '../admin/AdminDashboard.css';

const COLORS = ['var(--primary)', 'var(--secondary)', 'var(--accent)', 'var(--info)', 'var(--warning)'];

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

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:10, padding:'10px 14px', fontSize:'0.85rem' }}>
      <p style={{ color:'var(--text-muted)', fontSize:'0.78rem', marginBottom:4 }}>{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color:p.color }}>{p.name}: {typeof p.value === 'number' ? formatCurrency(p.value) : p.value}</p>)}
    </div>
  );
};

const AnalyticsDashboard = () => {
  const [revenue,   setRevenue]   = useState([]);
  const [customers, setCustomers] = useState({});
  const [delivery,  setDelivery]  = useState([]);
  const [aiInsight, setAiInsight] = useState('');
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      adminApi.getRevenue({ days: 30 }),
      adminApi.getCustomerTrends(),
      adminApi.getDeliveryStats(),
    ]).then(([r, c, d]) => {
      setRevenue(r.data);
      setCustomers(c.data);
      setDelivery(d.data);
      setAiInsight(c.data?.aiInsight ?? 'Orders peak on Friday evenings. Margherita remains the top seller. Consider boosting combo deals on weekdays to improve revenue by ~15%.');
    }).catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  const pieData = customers.ordersByCategory ?? [
    { name:'Classic', value:40 },{ name:'Spicy', value:25 },
    { name:'Veg Special', value:20 },{ name:'BBQ', value:15 },
  ];

  return (
    <div className="admin-layout">
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-page-header">
          <h2><TrendingUp size={22} color="var(--primary)" style={{ display:'inline', marginRight:10 }} />Analytics Dashboard</h2>
          <p>Deep insights powered by data and AI</p>
        </div>

        {/* Heatmap (Mocked) */}
        <div className="card" style={{ padding:24, marginBottom:24 }}>
          <h3 style={{ marginBottom:16 }}>Order Density Heatmap (Active Regions)</h3>
          <div style={{ height: 200, background: 'linear-gradient(to right, #111, #222)', borderRadius: 12, position: 'relative', overflow: 'hidden' }}>
            {/* Simulated heatmap spots */}
            <div style={{ position:'absolute', top:'20%', left:'30%', width:80, height:80, background:'radial-gradient(circle, rgba(255,77,0,0.6) 0%, rgba(255,77,0,0) 70%)', filter:'blur(8px)' }} />
            <div style={{ position:'absolute', top:'60%', left:'50%', width:120, height:120, background:'radial-gradient(circle, rgba(255,214,10,0.5) 0%, rgba(255,77,0,0) 70%)', filter:'blur(10px)' }} />
            <div style={{ position:'absolute', top:'40%', left:'70%', width:60, height:60, background:'radial-gradient(circle, rgba(255,77,0,0.8) 0%, rgba(255,77,0,0) 70%)', filter:'blur(6px)' }} />
            <p style={{ position:'absolute', bottom:10, right:15, color:'var(--text-muted)', fontSize:'0.8rem' }}>Live demand mapped to geographical zones</p>
          </div>
        </div>

        {/* Revenue 30-day trend */}
        <div className="card" style={{ padding:24, marginBottom:24 }}>
          <h3 style={{ marginBottom:20 }}>Revenue Trend — Last 30 Days</h3>
          {loading ? <div className="skeleton" style={{ height:280 }} /> : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={revenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="day" tick={{ fill:'var(--text-muted)', fontSize:11 }} tickFormatter={d => formatDate(d).slice(0,6)} />
                <YAxis tick={{ fill:'var(--text-muted)', fontSize:11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize:'0.85rem' }} />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke="var(--primary)" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="orderCount" name="Orders" stroke="var(--accent)" strokeWidth={2} dot={false} yAxisId="right" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="grid-2" style={{ marginBottom:24 }}>
          {/* Category breakdown */}
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ marginBottom:20 }}>Orders by Category</h3>
            {loading ? <div className="skeleton" style={{ height:220 }} /> : (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}%`} labelLine={false}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Delivery agent performance */}
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ marginBottom:20 }}>Agent Avg Delivery Time (min)</h3>
            {loading ? <div className="skeleton" style={{ height:220 }} /> : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={delivery.slice(0,6)} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" tick={{ fill:'var(--text-muted)', fontSize:11 }} />
                  <YAxis type="category" dataKey="name" tick={{ fill:'var(--text-muted)', fontSize:11 }} width={80} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="avgMinutes" name="Avg Time (min)" fill="var(--accent)" radius={[0,4,4,0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Customer Trends */}
        <div className="grid-2" style={{ marginBottom:24 }}>
          <div className="card" style={{ padding:24 }}>
            <h3 style={{ marginBottom:16 }}><Users size={18} style={{ display:'inline', marginRight:8, color:'var(--primary)' }} />Customer Stats</h3>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {[
                { label:'Total Customers',    val: customers.totalCustomers    ?? '—' },
                { label:'Repeat Customers',   val: `${customers.repeatRate    ?? '—'}%` },
                { label:'Avg Order Value',    val: formatCurrency(customers.avgOrderValue ?? 0) },
                { label:'Avg Orders/Customer',val: customers.avgOrdersPerUser ?? '—' },
              ].map(({ label, val }) => (
                <div key={label} style={{ display:'flex', justifyContent:'space-between', borderBottom:'1px solid var(--border)', paddingBottom:10 }}>
                  <span style={{ color:'var(--text-secondary)', fontSize:'0.9rem' }}>{label}</span>
                  <span style={{ fontWeight:700, color:'var(--text-primary)' }}>{val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insight Box */}
          <div className="card" style={{ padding:24, background:'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(79,70,229,0.05))', borderColor:'rgba(124,58,237,0.3)' }}>
            <h3 style={{ marginBottom:16, display:'flex', alignItems:'center', gap:8 }}>
              <Sparkles size={18} color="#7c3aed" /> AI Business Insight
            </h3>
            <p style={{ color:'var(--text-secondary)', lineHeight:1.8, fontSize:'0.9rem' }}>
              {aiInsight}
            </p>
            <div style={{ marginTop:16, display:'flex', gap:8 }}>
              <span className="badge badge-info">Gemini AI</span>
              <span className="badge" style={{ background:'rgba(124,58,237,0.15)', color:'#a78bfa' }}>Auto-updated daily</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AnalyticsDashboard;

