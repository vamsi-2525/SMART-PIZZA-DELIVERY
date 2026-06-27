import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Pizza, Mail, Lock, Loader } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validators, validate } from '../../utils/validators';
import toast from 'react-hot-toast';
import './AuthPages.css';

const LoginPage = () => {
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [errors,  setErrors]  = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleChange = e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(er => ({ ...er, [e.target.name]: '' }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate(
      { email: [validators.required, validators.email], password: [validators.required] },
      form
    );
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const data = await login(form);
      toast.success(`Welcome back, ${data.user?.name}! 🍕`);
      const role = data.role;
      if      (role === 'ADMIN')    navigate('/admin');
      else if (role === 'DELIVERY') navigate('/delivery');
      else                          navigate('/menu');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials. Please try again.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg-orbs">
        <div className="orb orb-1" /><div className="orb orb-2" />
      </div>
      <div className="auth-container animate-fade-in">
        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-logo"><Pizza size={28} /></div>
          <h1>SmartPizza<span style={{ color: 'var(--primary)' }}> AI</span></h1>
          <p>Sign in to your account</p>
        </div>

        <form className="form-card" onSubmit={handleSubmit} noValidate>
          {/* Email */}
          <div className="input-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-icon-wrap">
              <Mail size={16} className="input-icon" />
              <input
                id="email" name="email" type="email"
                className={`input input-with-icon ${errors.email ? 'input-error' : ''}`}
                placeholder="you@example.com"
                value={form.email} onChange={handleChange} autoComplete="email"
              />
            </div>
            {errors.email && <span className="error-msg">{errors.email}</span>}
          </div>

          {/* Password */}
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-icon-wrap">
              <Lock size={16} className="input-icon" />
              <input
                id="password" name="password"
                type={showPwd ? 'text' : 'password'}
                className={`input input-with-icon input-with-right ${errors.password ? 'input-error' : ''}`}
                placeholder="••••••••"
                value={form.password} onChange={handleChange} autoComplete="current-password"
              />
              <button type="button" className="input-right-btn" onClick={() => setShowPwd(s => !s)}>
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <span className="error-msg">{errors.password}</span>}
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? <><Loader size={16} className="spin" /> Signing in…</> : 'Sign In'}
          </button>

          <p className="auth-switch">
            Don't have an account? <Link to="/register">Create one free</Link>
          </p>

          {/* Demo credentials */}
          <div className="demo-creds">
            <p className="demo-title">Demo Credentials</p>
            <div className="demo-grid">
              <div onClick={() => setForm({ email: 'customer@demo.com', password: 'Demo@1234' })} className="demo-btn">👤 Customer</div>
              <div onClick={() => setForm({ email: 'admin@demo.com',    password: 'Demo@1234' })} className="demo-btn">⚙️ Admin</div>
              <div onClick={() => setForm({ email: 'delivery@demo.com', password: 'Demo@1234' })} className="demo-btn">🛵 Delivery</div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
