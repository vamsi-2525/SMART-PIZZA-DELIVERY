import { Link } from 'react-router-dom';
import { Pizza, Zap, MapPin, Star, ArrowRight, Sparkles, Shield, Clock } from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import './LandingPage.css';

const features = [
  { icon: Sparkles, title: 'AI Recommendations', desc: 'Gemini AI analyzes your taste and suggests the perfect pizza every time.' },
  { icon: MapPin,   title: 'Live Tracking',      desc: 'Watch your delivery on a real-time map with accurate ETA predictions.' },
  { icon: Zap,      title: 'Smart Combos',        desc: 'Get AI-curated combo deals that save you money on every order.' },
  { icon: Shield,   title: 'Secure Payments',     desc: 'Razorpay-powered checkout with UPI, cards, and wallets supported.' },
  { icon: Clock,    title: 'Fast Delivery',        desc: 'Route-optimized delivery agents get your pizza there piping hot.' },
  { icon: Star,     title: '5-Star Experience',   desc: 'Premium ingredients, bold flavors, and an interface you\'ll love.' },
];

const pizzas = [
  { emoji: '🍕', name: 'Margherita Classic',  price: '₹299', tag: 'Bestseller' },
  { emoji: '🫕', name: 'Spicy Tandoori',      price: '₹349', tag: 'AI Pick' },
  { emoji: '🍕', name: 'BBQ Chicken Loaded',  price: '₹399', tag: 'Popular' },
  { emoji: '🧀', name: 'Four Cheese Dream',   price: '₹379', tag: 'Chef\'s Choice' },
];

const LandingPage = () => (
  <div className="landing-page">
    <Navbar />

    {/* Hero */}
    <section className="hero">
      <div className="hero-bg-orbs">
        <div className="hero-orb hero-orb-1" />
        <div className="hero-orb hero-orb-2" />
        <div className="hero-orb hero-orb-3" />
      </div>
      <div className="container hero-content animate-fade-in">
        <div className="hero-badge"><Sparkles size={14} /> Powered by Gemini AI</div>
        <h1>
          The Smartest Way<br />
          to Order <span className="gradient-text">Pizza</span>
        </h1>
        <p>
          AI-personalized recommendations, live delivery tracking, and unbeatable
          combo deals — all in one beautifully crafted experience.
        </p>
        <div className="hero-ctas">
          <Link to="/menu" className="btn btn-primary btn-lg">
            Order Now <ArrowRight size={18} />
          </Link>
          <Link to="/menu/recommended" className="btn btn-secondary btn-lg">
            <Sparkles size={18} /> AI Picks
          </Link>
        </div>
        <div className="hero-stats">
          <div className="stat"><span className="stat-val">50K+</span><span>Happy Customers</span></div>
          <div className="stat-divider" />
          <div className="stat"><span className="stat-val">4.9★</span><span>Average Rating</span></div>
          <div className="stat-divider" />
          <div className="stat"><span className="stat-val">30min</span><span>Avg Delivery</span></div>
        </div>
      </div>

      {/* Floating pizza cards */}
      <div className="hero-pizzas">
        {pizzas.map((p, i) => (
          <div key={i} className="hero-pizza-card" style={{ animationDelay: `${i*0.3}s` }}>
            <span className="hero-pizza-emoji">{p.emoji}</span>
            <div>
              <p className="hero-pizza-name">{p.name}</p>
              <p className="hero-pizza-price">{p.price}</p>
            </div>
            <span className="badge badge-primary">{p.tag}</span>
          </div>
        ))}
      </div>
    </section>

    {/* Features */}
    <section className="features section">
      <div className="container">
        <div className="section-title">
          <h2>Why <span className="gradient-text">SmartPizza</span>?</h2>
          <p>Built with AI at the core to elevate every step of your pizza journey</p>
        </div>
        <div className="grid-3" style={{ marginTop: 48 }}>
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div key={i} className="feature-card card animate-fade-in" style={{ animationDelay: `${i*0.08}s` }}>
              <div className="feature-icon"><Icon size={24} /></div>
              <h4>{title}</h4>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* CTA Banner */}
    <section className="cta-section">
      <div className="container cta-content">
        <div className="cta-pizza animate-float">🍕</div>
        <h2>Ready to experience <span className="gradient-text">smarter pizza</span>?</h2>
        <p>Join 50,000+ customers who order smarter with SmartPizza AI</p>
        <div className="flex gap-4 justify-center" style={{ marginTop: 32 }}>
          <Link to="/register" className="btn btn-primary btn-lg">Get Started Free</Link>
          <Link to="/menu"     className="btn btn-secondary btn-lg">Browse Menu</Link>
        </div>
      </div>
    </section>

    {/* Footer */}
    <footer className="landing-footer">
      <div className="container">
        <div className="flex items-center gap-2" style={{ justifyContent:'center', marginBottom:16 }}>
          <div className="logo-icon" style={{ width:32, height:32 }}><Pizza size={18} /></div>
          <span style={{ fontFamily:'var(--font-main)', fontWeight:800 }}>SmartPizza AI</span>
        </div>
        <p style={{ textAlign:'center', color:'var(--text-muted)', fontSize:'0.85rem' }}>
          © 2025 SmartPizza AI. All rights reserved.
        </p>
      </div>
    </footer>
  </div>
);

export default LandingPage;
