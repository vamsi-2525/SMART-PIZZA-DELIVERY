import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, Eye, Package } from 'lucide-react';
import { orderApi } from '../../api/orderApi';
import { formatCurrency, formatDateTime, statusLabel, statusClass } from '../../utils/formatCurrency';
import Navbar from '../../components/common/Navbar';
import toast from 'react-hot-toast';
import './OrderHistory.css';

const OrderHistory = () => {
  const navigate = useNavigate();
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(0);
  const [total,   setTotal]   = useState(0);
  const SIZE = 10;

  useEffect(() => {
    setLoading(true);
    orderApi.getOrders({ page, size: SIZE }).then(({ data }) => {
      setOrders(data.content ?? data);
      setTotal(data.totalElements ?? data.length);
    }).catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false));
  }, [page]);

  const cancelOrder = async (id) => {
    try {
      await orderApi.cancelOrder(id);
      setOrders(os => os.map(o => o.id === id ? { ...o, status: 'CANCELLED' } : o));
      toast.success('Order cancelled');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel this order');
    }
  };

  return (
    <div className="page">
      <Navbar />
      <div className="container orders-page">
        <div className="orders-header">
          <h2><Package size={22} color="var(--primary)" /> My Orders</h2>
          <p>{total} orders found</p>
        </div>

        {loading ? (
          <div className="orders-skeleton">
            {Array(5).fill(0).map((_,i) => (
              <div key={i} className="skeleton" style={{ height: 90, borderRadius: 12, marginBottom: 12 }} />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign:'center', padding:'80px 0', color:'var(--text-muted)' }}>
            <Package size={52} /><h3 style={{ marginTop:16 }}>No orders yet</h3>
            <button className="btn btn-primary" style={{ marginTop:20 }} onClick={() => navigate('/menu')}>Order Now</button>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map((order, i) => (
              <div key={order.id} className="order-card card animate-fade-in" style={{ animationDelay:`${i*0.05}s` }}>
                <div className="order-card-left">
                  <div>
                    <p className="order-id">Order #{order.id}</p>
                    <p className="order-date"><Clock size={13} /> {formatDateTime(order.createdAt)}</p>
                  </div>
                  <div className="order-items-preview">
                    {order.items?.slice(0,3).map(it => (
                      <span key={it.id} className="order-item-tag">{it.menuItem?.name || 'Item'} ×{it.quantity}</span>
                    ))}
                    {order.items?.length > 3 && <span className="order-item-tag">+{order.items.length-3} more</span>}
                  </div>
                  <p className="order-address"><MapPin size={13} /> {order.deliveryAddress}</p>
                </div>
                <div className="order-card-right">
                  <span className={`badge ${statusClass(order.status)}`}>{statusLabel[order.status]}</span>
                  <p className="order-total">{formatCurrency(order.total)}</p>
                  <div className="order-actions">
                    {['OUT_FOR_DELIVERY','CONFIRMED','PREPARING'].includes(order.status) && (
                      <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/orders/${order.id}/track`)}>
                        <Eye size={14} /> Track
                      </button>
                    )}
                    {order.status === 'PENDING' && (
                      <button className="btn btn-ghost btn-sm" style={{ color:'var(--danger)' }} onClick={() => cancelOrder(order.id)}>
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {Math.ceil(total/SIZE) > 1 && (
          <div className="pagination" style={{ marginTop:32 }}>
            <button className="btn btn-secondary btn-sm" disabled={page===0} onClick={() => setPage(p=>p-1)}>← Prev</button>
            <span>{page+1} / {Math.ceil(total/SIZE)}</span>
            <button className="btn btn-secondary btn-sm" disabled={page>=Math.ceil(total/SIZE)-1} onClick={() => setPage(p=>p+1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrderHistory;
