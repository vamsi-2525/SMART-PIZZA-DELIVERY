import React from 'react';
import { ShoppingCart } from 'lucide-react';

const RecommendationCarousel = ({ recommendations, onAddToCart }) => {
  if (!recommendations || recommendations.length === 0) return <p>No recommendations available right now.</p>;

  return (
    <div className="carousel-container" style={{ display: 'flex', overflowX: 'auto', gap: 20, padding: '10px 0' }}>
      {recommendations.map(item => (
        <div key={item.id} className="card rec-card" style={{ minWidth: 280, padding: 20 }}>
          <h4>{item.name}</h4>
          <p className="text-muted" style={{ fontSize: '0.9rem', marginBottom: 10 }}>{item.reason}</p>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
            <span style={{ fontWeight: 'bold' }}>₹{item.price}</span>
            <button className="btn btn-primary btn-sm" onClick={() => onAddToCart(item)}>
              <ShoppingCart size={14} style={{ marginRight: 6 }}/> Add
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RecommendationCarousel;
