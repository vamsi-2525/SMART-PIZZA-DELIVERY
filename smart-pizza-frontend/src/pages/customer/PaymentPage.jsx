import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Loader, Download, Home } from 'lucide-react';
import { paymentApi } from '../../api/paymentApi';
import { formatCurrency } from '../../utils/formatCurrency';
import Navbar from '../../components/common/Navbar';
import toast from 'react-hot-toast';
import './PaymentPage.css';

const PaymentPage = () => {
  const { orderId } = useParams();
  const navigate    = useNavigate();
  const [order,     setOrder]   = useState(null);
  const [loading,   setLoading] = useState(true);
  const [payLoading,setPayLoad] = useState(false);
  const [paid,      setPaid]    = useState(false);

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    document.body.appendChild(script);

    // Fetch order details
    import('../../api/orderApi').then(({ orderApi }) => {
      orderApi.getOrder(orderId).then(({ data }) => {
        setOrder(data); setLoading(false);
      }).catch(() => { toast.error('Order not found'); navigate('/orders'); });
    });
  }, [orderId, navigate]);

  const handlePay = async () => {
    setPayLoad(true);
    try {
      const { data } = await paymentApi.createOrder({ orderId, amount: order.total });
      const options = {
        key:         data.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount:      data.amount,
        currency:    data.currency,
        name:        'SmartPizza AI',
        description: `Order #${orderId}`,
        order_id:    data.razorpayOrderId,
        handler: async (response) => {
          try {
            await paymentApi.verify({
              razorpayOrderId:   response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              orderId,
            });
            setPaid(true);
            toast.success('Payment successful! 🎉');
          } catch (_) { toast.error('Payment verification failed'); }
        },
        prefill: { name: order?.userName, email: order?.userEmail },
        theme: { color: '#ff4d00' },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (_) {
      toast.error('Could not initiate payment');
    } finally { setPayLoad(false); }
  };

  const downloadInvoice = async () => {
    try {
      const { data } = await paymentApi.getInvoice(orderId);
      const url  = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href  = url; link.download = `invoice-${orderId}.pdf`;
      link.click(); URL.revokeObjectURL(url);
    } catch (_) { toast.error('Invoice not yet available'); }
  };

  if (loading) return <div className="page"><Navbar /><div className="pay-center"><Loader size={32} className="spin" /></div></div>;

  return (
    <div className="page">
      <Navbar />
      <div className="container pay-layout">
        {paid ? (
          <div className="pay-success animate-fade-in">
            <div className="pay-success-icon animate-glow"><CheckCircle size={52} /></div>
            <h2>Payment Successful!</h2>
            <p>Your order #{orderId} is confirmed. Get ready for some amazing pizza! 🍕</p>
            <div className="pay-success-actions">
              <button className="btn btn-primary" onClick={() => navigate(`/orders/${orderId}/track`)}>Track My Order</button>
              <button className="btn btn-secondary" onClick={downloadInvoice}><Download size={16} /> Invoice</button>
              <button className="btn btn-ghost" onClick={() => navigate('/')}><Home size={16} /> Home</button>
            </div>
          </div>
        ) : (
          <div className="pay-card card animate-fade-in">
            <div className="pay-header">
              <h2>Complete Payment</h2>
              <p>Order #{orderId}</p>
            </div>
            <div className="pay-amount">
              <span>Total Amount</span>
              <span className="pay-total">{formatCurrency(order?.total)}</span>
            </div>
            <div className="divider" />
            <div className="pay-breakdown">
              <div className="summary-row"><span>Subtotal</span><span>{formatCurrency(order?.subtotal)}</span></div>
              {order?.discount > 0 && <div className="summary-row discount-row"><span>Discount</span><span>-{formatCurrency(order?.discount)}</span></div>}
              <div className="summary-row"><span>GST (18%)</span><span>{formatCurrency(order?.tax)}</span></div>
            </div>
            <button className="btn btn-primary btn-lg" style={{ width:'100%', marginTop:24 }} onClick={handlePay} disabled={payLoading}>
              {payLoading ? <><Loader size={16} className="spin" /> Opening Razorpay…</> : '🔒 Pay with Razorpay'}
            </button>
            <div className="pay-methods">
              <span>UPI</span><span>Cards</span><span>Net Banking</span><span>Wallets</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentPage;
