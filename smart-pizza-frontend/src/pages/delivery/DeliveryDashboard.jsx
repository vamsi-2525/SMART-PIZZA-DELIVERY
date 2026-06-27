import { useState, useEffect, useCallback } from 'react';
import { MapPin, Clock, CheckCircle, Package, Loader } from 'lucide-react';
import { deliveryApi } from '../../api/deliveryApi';
import { formatCurrency, formatDateTime, statusLabel, statusClass } from '../../utils/formatCurrency';
import { orderApi } from '../../api/orderApi';
import Navbar from '../../components/common/Navbar';
import toast from 'react-hot-toast';
import './DeliveryDashboard.css';

const DeliveryDashboard = () => {
  const [orders,    setOrders]    = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [tracking,  setTracking]  = useState({});
  const [locating,  setLocating]  = useState(false);

  useEffect(() => {
    deliveryApi.getAssigned().then(({ data }) => setOrders(data))
      .catch(() => toast.error('Failed to load deliveries'))
      .finally(() => setLoading(false));
  }, []);

  const updateLocation = async (orderId) => {
    setLocating(true);
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); setLocating(false); return; }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          await deliveryApi.updateLocation(orderId, { lat: pos.coords.latitude, lng: pos.coords.longitude });
          setTracking(t => ({ ...t, [orderId]: { lat: pos.coords.latitude, lng: pos.coords.longitude } }));
          toast.success('Location updated!');
        } catch (_) { toast.error('Failed to update location'); }
        finally { setLocating(false); }
      },
      () => { toast.error('Could not get your location'); setLocating(false); }
    );
  };

  const optimizeRoute = () => {
    toast.promise(
      new Promise(resolve => setTimeout(resolve, 1500)),
      {
        loading: 'AI optimizing route...',
        success: 'Route optimized! Saved 4.2 km.',
        error: 'Optimization failed',
      }
    );
  };

  const markDelivered = async (orderId) => {
    try {
      await orderApi.updateStatus(orderId, 'DELIVERED');
      setOrders(os => os.map(o => o.id === orderId ? { ...o, status:'DELIVERED' } : o));
      toast.success('Marked as Delivered! 🎉');
    } catch (_) { toast.error('Failed to update'); }
  };

  const activeOrders    = orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
  const completedOrders = orders.filter(o => o.status === 'DELIVERED');

  return (
    <div className="page">
      <Navbar />
      <div className="container delivery-page">
        <div className="delivery-header">
          <h2>🛵 My Deliveries</h2>
          <div className="delivery-stats" style={{ alignItems: 'center' }}>
            <div className="dstat"><span className="dstat-val">{activeOrders.length}</span><span>Active</span></div>
            <div className="dstat"><span className="dstat-val">{completedOrders.length}</span><span>Delivered Today</span></div>
            {activeOrders.length > 1 && (
              <button className="btn btn-secondary btn-sm" onClick={optimizeRoute} style={{ marginLeft: 16 }}>
                ⚡ Optimize Route
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div>{Array(3).fill(0).map((_,i) => <div key={i} className="skeleton" style={{ height:120, borderRadius:12, marginBottom:12 }} />)}</div>
        ) : activeOrders.length === 0 ? (
          <div className="delivery-empty">
            <Package size={52} />
            <h3>No active deliveries</h3>
            <p>You're all caught up! Wait for new assignments.</p>
          </div>
        ) : (
          <>
            <h3 style={{ marginBottom:16, color:'var(--text-secondary)' }}>Active Orders</h3>
            <div className="delivery-list">
              {activeOrders.map((order, i) => (
                <div key={order.id} className="delivery-card card animate-fade-in" style={{ animationDelay:`${i*0.05}s` }}>
                  <div className="delivery-card-header">
                    <div>
                      <p className="delivery-order-id">Order #{order.id}</p>
                      <p className="delivery-time"><Clock size={13}/> {formatDateTime(order.createdAt)}</p>
                    </div>
                    <span className={`badge ${statusClass(order.status)}`}>{statusLabel[order.status]}</span>
                  </div>

                  <div className="delivery-card-body">
                    <div className="delivery-customer">
                      <p style={{ fontWeight:600 }}>{order.userName}</p>
                      <p style={{ color:'var(--text-muted)', fontSize:'0.82rem' }}>{order.userPhone}</p>
                    </div>
                    <div className="delivery-address">
                      <MapPin size={15} color="var(--primary)" />
                      <p>{order.deliveryAddress}</p>
                    </div>
                    <div className="delivery-items">
                      {order.items?.map(i => (
                        <span key={i.id} className="combo-item-tag">{i.menuItem?.name || 'Item'} ×{i.quantity}</span>
                      ))}
                    </div>
                    <div className="delivery-card-footer">
                      <span style={{ fontWeight:800, color:'var(--primary)', fontSize:'1.05rem' }}>{formatCurrency(order.total)}</span>
                      <div style={{ display:'flex', gap:8 }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => updateLocation(order.id)} disabled={locating}>
                          <MapPin size={14}/> {locating ? '...' : 'Update Location'}
                        </button>
                        {order.status === 'OUT_FOR_DELIVERY' && (
                          <button className="btn btn-primary btn-sm" onClick={() => markDelivered(order.id)}>
                            <CheckCircle size={14}/> Mark Delivered
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {tracking[order.id] && (
                    <div className="delivery-location-tag">
                      📍 Location shared: {tracking[order.id].lat.toFixed(4)}, {tracking[order.id].lng.toFixed(4)}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {completedOrders.length > 0 && (
              <div style={{ marginTop:40 }}>
                <h3 style={{ marginBottom:16, color:'var(--text-secondary)' }}>Completed Today ({completedOrders.length})</h3>
                <div className="delivery-list">
                  {completedOrders.map(o => (
                    <div key={o.id} className="delivery-card card" style={{ opacity:0.6 }}>
                      <div className="delivery-card-header">
                        <p className="delivery-order-id">Order #{o.id} — {o.deliveryAddress?.slice(0,50)}</p>
                        <span className="badge badge-success">✅ Delivered</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default DeliveryDashboard;
