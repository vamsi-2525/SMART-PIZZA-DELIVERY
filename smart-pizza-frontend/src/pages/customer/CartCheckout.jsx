import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { MapPin, CreditCard, Loader, ChevronRight } from 'lucide-react';
import { orderApi } from '../../api/orderApi';
import { clearCart } from '../../redux/slices/cartSlice';
import { formatCurrency } from '../../utils/formatCurrency';
import { validators, validate } from '../../utils/validators';
import Navbar from '../../components/common/Navbar';
import toast from 'react-hot-toast';
import './CartCheckout.css';

const CartCheckout = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { items, coupon, subtotal, discount, tax, total } = useSelector(s => s.cart);
  const { user } = useSelector(s => s.auth);

  const [address, setAddress] = useState({
    street: user?.address || '', city: '', state: '', pincode: '', phone: user?.phone || '',
  });
  const [errors,  setErrors]  = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = e => {
    setAddress(a => ({ ...a, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(er => ({ ...er, [e.target.name]: '' }));
  };

  const handlePlaceOrder = async () => {
    const errs = validate({
      street:  [validators.required],
      city:    [validators.required],
      state:   [validators.required],
      pincode: [validators.required, validators.pincode],
      phone:   [validators.required, validators.phone],
    }, address);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    if (items.length === 0) { toast.error('Your cart is empty'); return; }

    setLoading(true);
    try {
      const deliveryAddress = `${address.street}, ${address.city}, ${address.state} - ${address.pincode}`;
      const payload = {
        deliveryAddress,
        deliveryPhone: address.phone,
        items: items.map(i => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
        couponCode: coupon?.code,
      };
      const { data } = await orderApi.placeOrder(payload);
      dispatch(clearCart());
      toast.success('Order placed successfully! 🎉');
      navigate(`/payment/${data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally { setLoading(false); }
  };

  if (items.length === 0) return (
    <div className="page">
      <Navbar />
      <div className="container" style={{ textAlign:'center', paddingTop:80 }}>
        <p style={{ fontSize:'4rem' }}>🛒</p>
        <h2>Your cart is empty</h2>
        <button className="btn btn-primary" style={{ marginTop:20 }} onClick={() => navigate('/menu')}>Browse Menu</button>
      </div>
    </div>
  );

  return (
    <div className="page">
      <Navbar />
      <div className="container checkout-layout">
        <div>
          <h2 className="checkout-title"><MapPin size={20} color="var(--primary)" /> Delivery Details</h2>
          <div className="form-card" style={{ maxWidth: '100%' }}>
            {[
              { name:'street',  label:'Street Address', placeholder:'123 MG Road, Apt 4B' },
              { name:'city',    label:'City',           placeholder:'Bangalore' },
              { name:'state',   label:'State',          placeholder:'Karnataka' },
              { name:'pincode', label:'PIN Code',       placeholder:'560001' },
              { name:'phone',   label:'Contact Phone',  placeholder:'9876543210' },
            ].map(f => (
              <div className="input-group" key={f.name}>
                <label>{f.label}</label>
                <input
                  name={f.name} className={`input ${errors[f.name] ? 'input-error' : ''}`}
                  placeholder={f.placeholder} value={address[f.name]} onChange={handleChange}
                />
                {errors[f.name] && <span className="error-msg">{errors[f.name]}</span>}
              </div>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <h2 className="checkout-title"><CreditCard size={20} color="var(--primary)" /> Order Summary</h2>
          <div className="checkout-summary card" style={{ padding: 24 }}>
            <div className="checkout-items">
              {items.map(item => (
                <div key={item.menuItemId} className="checkout-item">
                  <span className="checkout-item-name">{item.name}</span>
                  <span className="checkout-item-qty">×{item.quantity}</span>
                  <span className="checkout-item-price">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="divider" />
            <div className="summary-row"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            {discount > 0 && <div className="summary-row discount-row"><span>Coupon Discount</span><span>-{formatCurrency(discount)}</span></div>}
            <div className="summary-row"><span>GST (18%)</span><span>{formatCurrency(tax)}</span></div>
            <div className="divider" />
            <div className="summary-row total-row"><span>Total Payable</span><span>{formatCurrency(total)}</span></div>

            <button
              className="btn btn-primary" style={{ width:'100%', marginTop:20 }}
              onClick={handlePlaceOrder} disabled={loading}
            >
              {loading
                ? <><Loader size={16} className="spin" /> Placing Order…</>
                : <>Proceed to Payment <ChevronRight size={16} /></>}
            </button>
            <p style={{ fontSize:'0.78rem', color:'var(--text-muted)', textAlign:'center', marginTop:10 }}>
              🔒 Secured by Razorpay
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartCheckout;
