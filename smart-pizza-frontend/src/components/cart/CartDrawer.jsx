import { useSelector, useDispatch } from 'react-redux';
import { X, Trash2, Plus, Minus, ShoppingBag, Tag } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { removeItemLocal, updateQtyLocal, clearCart, applyCouponLocal, removeCouponLocal } from '../../redux/slices/cartSlice';
import { orderApi } from '../../api/orderApi';
import { formatCurrency } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';
import './CartDrawer.css';

const CartDrawer = ({ onClose }) => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { items, coupon, subtotal, discount, tax, total } = useSelector(s => s.cart);
  const [couponCode, setCouponCode] = useState('');
  const [couponLoading, setCouponLoading] = useState(false);

  const handleQty = (item, delta) => {
    const newQty = item.quantity + delta;
    if (newQty <= 0) dispatch(removeItemLocal(item.menuItemId));
    else dispatch(updateQtyLocal({ menuItemId: item.menuItemId, quantity: newQty }));
  };

  const handleApplyCoupon = async () => {
    if (!couponCode) return;
    setCouponLoading(true);
    try {
      const { data } = await orderApi.applyCoupon(couponCode.trim());
      dispatch(applyCouponLocal(data));
      toast.success('Coupon applied!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon code');
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCouponLocal());
    setCouponCode('');
    toast.success('Coupon removed');
  };

  const goCheckout = () => {
    if (items.length === 0) { toast.error('Your cart is empty'); return; }
    onClose();
    navigate('/cart');
  };

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-drawer animate-slide-in" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="cart-header">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} color="var(--primary)" />
            <h3>Your Cart</h3>
            <span className="badge badge-primary">{items.length} items</span>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={20} /></button>
        </div>

        {/* Items */}
        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={48} color="var(--text-muted)" />
              <p>Your cart is empty</p>
              <button className="btn btn-primary btn-sm" onClick={() => { onClose(); navigate('/menu'); }}>
                Browse Menu
              </button>
            </div>
          ) : (
            items.map(item => (
              <div key={item.menuItemId} className="cart-item">
                <div className="cart-item-img">
                  {item.imageUrl
                    ? <img src={item.imageUrl} alt={item.name} />
                    : <span className="cart-item-emoji">🍕</span>
                  }
                </div>
                <div className="cart-item-info">
                  <p className="cart-item-name">{item.name}</p>
                  <p className="cart-item-price">{formatCurrency(item.price)}</p>
                </div>
                <div className="cart-item-qty">
                  <button className="qty-btn" onClick={() => handleQty(item, -1)}><Minus size={14} /></button>
                  <span>{item.quantity}</span>
                  <button className="qty-btn" onClick={() => handleQty(item, +1)}><Plus size={14} /></button>
                </div>
                <button className="cart-item-delete" onClick={() => dispatch(removeItemLocal(item.menuItemId))}>
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <>
            {/* Coupon */}
            <div className="coupon-section">
              {coupon ? (
                <div className="coupon-applied">
                  <Tag size={16} color="var(--success)" />
                  <span>{coupon.code} applied!</span>
                  <button onClick={handleRemoveCoupon} className="coupon-remove">Remove</button>
                </div>
              ) : (
                <div className="coupon-input-row">
                  <input
                    className="input"
                    placeholder="Enter coupon code"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value.toUpperCase())}
                    onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                  />
                  <button className="btn btn-secondary btn-sm" onClick={handleApplyCoupon} disabled={couponLoading}>
                    {couponLoading ? '...' : 'Apply'}
                  </button>
                </div>
              )}
            </div>

            {/* Summary */}
            <div className="cart-summary">
              <div className="summary-row"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
              {discount > 0 && <div className="summary-row discount-row"><span>Discount</span><span>-{formatCurrency(discount)}</span></div>}
              <div className="summary-row"><span>GST (18%)</span><span>{formatCurrency(tax)}</span></div>
              <div className="divider" />
              <div className="summary-row total-row"><span>Total</span><span>{formatCurrency(total)}</span></div>
            </div>

            <div className="cart-footer">
              <button className="btn btn-primary" style={{ width: '100%' }} onClick={goCheckout}>
                Proceed to Checkout →
              </button>
              <button className="btn btn-ghost btn-sm" style={{ width: '100%', marginTop: '8px' }}
                onClick={() => { dispatch(clearCart()); toast.success('Cart cleared'); }}>
                Clear Cart
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
