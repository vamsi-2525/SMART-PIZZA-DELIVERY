import React from 'react';

const OrderSummary = ({ items, subtotal, discount, tax, total }) => {
  return (
    <div className="order-summary card" style={{ padding: 20 }}>
      <h3>Order Summary</h3>
      <div className="summary-items">
        {items.map((item, idx) => (
          <div key={idx} className="summary-row">
            <span>{item.quantity}x {item.name || 'Item'}</span>
            <span>₹{item.totalPrice || (item.price * item.quantity)}</span>
          </div>
        ))}
      </div>
      <hr />
      <div className="summary-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
      <div className="summary-row text-success"><span>Discount</span><span>- ₹{discount}</span></div>
      <div className="summary-row"><span>GST (18%)</span><span>₹{tax}</span></div>
      <hr />
      <div className="summary-row total">
        <strong>Total</strong>
        <strong>₹{total}</strong>
      </div>
    </div>
  );
};

export default OrderSummary;
