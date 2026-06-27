import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Sparkles, RefreshCw, Plus, Loader } from 'lucide-react';
import { aiApi } from '../../api/aiApi';
import { addItemLocal } from '../../redux/slices/cartSlice';
import { formatCurrency } from '../../utils/formatCurrency';
import Navbar from '../../components/common/Navbar';
import toast from 'react-hot-toast';
import './AIRecommended.css';

const AIRecommended = () => {
  const dispatch = useDispatch();
  const [recs,    setRecs]    = useState([]);
  const [combos,  setCombos]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [chatMsg, setChatMsg] = useState('');
  const [chatLog, setChatLog] = useState([{ role: 'ai', text: 'Hi! 👋 Ask me anything about our menu — ingredients, recommendations, or dietary info!' }]);
  const [chatLoading, setChatLoading] = useState(false);

  const fetchRecs = async () => {
    setLoading(true);
    try {
      const [rRes, cRes] = await Promise.all([aiApi.getRecommendations(), aiApi.getCombos()]);
      setRecs(rRes.data);
      setCombos(cRes.data);
    } catch (_) {
      toast.error('Could not load AI recommendations');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchRecs(); }, []);

  const addToCart = (item) => {
    dispatch(addItemLocal({ menuItemId: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl, quantity: 1 }));
    toast.success(`${item.name} added! 🍕`);
  };

  const sendChat = async () => {
    if (!chatMsg.trim() || chatLoading) return;
    const userMsg = chatMsg.trim();
    setChatLog(l => [...l, { role: 'user', text: userMsg }]);
    setChatMsg('');
    setChatLoading(true);
    try {
      const { data } = await aiApi.chat(userMsg);
      setChatLog(l => [...l, { role: 'ai', text: data.reply }]);
    } catch (_) {
      setChatLog(l => [...l, { role: 'ai', text: 'Sorry, I couldn\'t process that. Please try again!' }]);
    } finally { setChatLoading(false); }
  };

  return (
    <div className="page">
      <Navbar />
      <div className="ai-page container">
        {/* Header */}
        <div className="ai-header">
          <div className="ai-header-icon animate-glow"><Sparkles size={28} /></div>
          <div>
            <h1>AI <span className="gradient-text">Recommendations</span></h1>
            <p>Personalized picks based on your taste profile and order history</p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchRecs} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh
          </button>
        </div>

        {/* Recommendations */}
        <section className="ai-section">
          <h2>🍕 Recommended For You</h2>
          {loading ? (
            <div className="ai-grid">
              {Array(4).fill(0).map((_, i) => (
                <div key={i} className="ai-card-skeleton">
                  <div className="skeleton" style={{ height: 180 }} />
                  <div style={{ padding: 16 }}>
                    <div className="skeleton" style={{ height: 18, marginBottom: 8 }} />
                    <div className="skeleton" style={{ height: 14, width: '70%', marginBottom: 8 }} />
                    <div className="skeleton" style={{ height: 12, width: '50%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="ai-grid">
              {recs.map((item, i) => (
                <div key={item.id} className="ai-card card animate-fade-in" style={{ animationDelay: `${i*0.08}s` }}>
                  <div className="ai-card-img">
                    {item.imageUrl ? <img src={item.imageUrl} alt={item.name} /> : <span>🍕</span>}
                    <div className="ai-reason-badge"><Sparkles size={11} /> AI Pick</div>
                  </div>
                  <div className="ai-card-body">
                    <h4>{item.name}</h4>
                    <p className="ai-reason">{item.reason}</p>
                    <div className="ai-card-footer">
                      <span className="menu-card-price">{formatCurrency(item.price)}</span>
                      <button className="add-btn" onClick={() => addToCart(item)}>
                        <Plus size={14} /> Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Combos */}
        {combos.length > 0 && (
          <section className="ai-section">
            <h2>🎁 Smart Combo Deals</h2>
            <div className="combo-grid">
              {combos.map((combo, i) => (
                <div key={i} className="combo-card animate-fade-in" style={{ animationDelay: `${i*0.1}s` }}>
                  <div className="combo-badge">SAVE {formatCurrency(combo.savings)}</div>
                  <h4>{combo.name}</h4>
                  <p>{combo.description}</p>
                  <div className="combo-items">
                    {combo.items?.map(ci => (
                      <span key={ci.id} className="combo-item-tag">{ci.name}</span>
                    ))}
                  </div>
                  <div className="combo-footer">
                    <div>
                      <span className="combo-original">{formatCurrency(combo.originalPrice)}</span>
                      <span className="combo-price">{formatCurrency(combo.comboPrice)}</span>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => combo.items?.forEach(ci => addToCart(ci))}>
                      Add Combo
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* AI Chatbot */}
        <section className="ai-section">
          <h2>🤖 Ask SmartPizza AI</h2>
          <div className="chatbot-card">
            <div className="chat-log">
              {chatLog.map((msg, i) => (
                <div key={i} className={`chat-bubble ${msg.role}`}>
                  {msg.role === 'ai' && <span className="chat-avatar">🍕</span>}
                  <div className="chat-text">{msg.text}</div>
                </div>
              ))}
              {chatLoading && (
                <div className="chat-bubble ai">
                  <span className="chat-avatar">🍕</span>
                  <div className="chat-text typing"><span/><span/><span/></div>
                </div>
              )}
            </div>
            <div className="chat-input-row">
              <input
                className="input"
                placeholder="Ask me anything about our menu…"
                value={chatMsg}
                onChange={e => setChatMsg(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendChat()}
              />
              <button className="btn btn-primary btn-sm" onClick={sendChat} disabled={chatLoading}>
                {chatLoading ? <Loader size={14} className="spin" /> : 'Send'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AIRecommended;
