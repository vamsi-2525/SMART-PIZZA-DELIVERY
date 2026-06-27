import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, Clock, CheckCircle, Loader } from 'lucide-react';
import { deliveryApi } from '../../api/deliveryApi';
import { aiApi } from '../../api/aiApi';
import { useWebSocket } from '../../hooks/useWebSocket';
import { statusLabel, statusClass } from '../../utils/formatCurrency';
import Navbar from '../../components/common/Navbar';
import LiveMap from '../../components/delivery/LiveMap';
import './LiveTracking.css';

const STEPS = ['CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];

const LiveTracking = () => {
  const { orderId } = useParams();
  const [tracking, setTracking] = useState(null);
  const [eta, setEta] = useState(null);
  const [agentPos, setAgentPos] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    deliveryApi.getTracking(orderId).then(({ data }) => {
      setTracking(data);
      if (data.currentLat) setAgentPos({ lat: data.currentLat, lng: data.currentLng });
    }).finally(() => setLoading(false));

    aiApi.getETA(orderId).then(({ data }) => setEta(data.etaMinutes)).catch(() => { });
  }, [orderId]);

  const onWsMessage = useCallback((data) => {
    setAgentPos({ lat: data.lat, lng: data.lng });
    if (data.etaMinutes) setEta(data.etaMinutes);
    if (data.status) setTracking(t => ({ ...t, status: data.status }));
  }, []);

  useWebSocket(orderId, onWsMessage);

  const currentStep = STEPS.indexOf(tracking?.status);

  if (loading) return (
    <div className="page"><Navbar />
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '60vh' }}><Loader size={32} className="spin" /></div>
    </div>
  );

  return (
    <div className="page">
      <Navbar />
      <div className="container tracking-page">
        <h2>Live Delivery Tracking</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 32 }}>Order #{orderId}</p>

        {/* Real Visual Map using Leaflet */}
        <div className="tracking-map" style={{ marginBottom: 32 }}>
          <LiveMap 
            agentLat={agentPos?.lat} 
            agentLng={agentPos?.lng} 
            deliveryLat={tracking?.deliveryLat} 
            deliveryLng={tracking?.deliveryLng} 
            status={tracking?.status} 
          />
        </div>

        {/* ETA */}
        {eta && (
          <div className="eta-banner">
            <Clock size={20} color="var(--primary)" />
            <div>
              <p className="eta-val">{eta} minutes</p>
              <p className="eta-label">AI Estimated Arrival</p>
            </div>
            <span className={`badge ${statusClass(tracking?.status)}`}>{statusLabel[tracking?.status]}</span>
          </div>
        )}

        {/* Timeline */}
        <div className="tracking-timeline">
          {STEPS.map((step, i) => {
            const done = i <= currentStep;
            const current = i === currentStep;
            return (
              <div key={step} className={`timeline-step ${done ? 'done' : ''} ${current ? 'current' : ''}`}>
                <div className="timeline-dot">
                  {done ? <CheckCircle size={20} /> : <div className="dot-inner" />}
                </div>
                <div className="timeline-info">
                  <p className="timeline-label">{statusLabel[step]}</p>
                  {current && <p className="timeline-current">Current status</p>}
                </div>
                {i < STEPS.length - 1 && <div className={`timeline-line ${done ? 'done' : ''}`} />}
              </div>
            );
          })}
        </div>

        {/* Agent info */}
        {tracking?.agentName && (
          <div className="agent-card card" style={{ padding: 20 }}>
            <div className="agent-avatar">🛵</div>
            <div>
              <p style={{ fontWeight: 700 }}>{tracking.agentName}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Your Delivery Agent</p>
            </div>
            {tracking.agentPhone && (
              <a href={`tel:${tracking.agentPhone}`} className="btn btn-secondary btn-sm" style={{ marginLeft: 'auto' }}>
                📞 Call
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveTracking;
