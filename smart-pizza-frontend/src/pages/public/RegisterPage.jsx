import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Pizza, User, Mail, Lock, Phone, Loader } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { validators, validate } from '../../utils/validators';
import toast from 'react-hot-toast';
import './AuthPages.css';

const RegisterPage = () => {
  const [form,    setForm]    = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', role: 'CUSTOMER' });
  const [errors,  setErrors]  = useState({});
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(er => ({ ...er, [e.target.name]: '' }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    const errs = validate({
      name:     [validators.required, validators.name],
      email:    [validators.required, validators.email],
      phone:    [validators.required, validators.phone],
      password: [validators.required, validators.password],
    }, form);
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const data = await register({ ...form });
      toast.success(`Welcome to SmartPizza, ${data.user?.name}! 🎉`);
      navigate('/menu');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally { setLoading(false); }
  };

  const fields = [
    { name: 'name',            label: 'Full Name',        type: 'text',     icon: User,  placeholder: 'John Doe' },
    { name: 'email',           label: 'Email Address',    type: 'email',    icon: Mail,  placeholder: 'you@example.com' },
    { name: 'phone',           label: 'Mobile Number',    type: 'tel',      icon: Phone, placeholder: '9876543210' },
    { name: 'password',        label: 'Password',         type: showPwd ? 'text' : 'password', icon: Lock, placeholder: '••••••••', rightBtn: () => setShowPwd(s=>!s), rightIcon: showPwd ? EyeOff : Eye },
    { name: 'confirmPassword', label: 'Confirm Password', type: showPwd ? 'text' : 'password', icon: Lock, placeholder: '••••••••' },
  ];

  return (
    <div className="auth-page">
      <div className="auth-bg-orbs">
        <div className="orb orb-1" /><div className="orb orb-2" />
      </div>
      <div className="auth-container animate-fade-in">
        <div className="auth-brand">
          <div className="auth-logo"><Pizza size={28} /></div>
          <h1>Join <span style={{ color: 'var(--primary)' }}>SmartPizza</span></h1>
          <p>Create your free account and order smarter</p>
        </div>

        <form className="form-card" onSubmit={handleSubmit} noValidate>
          {fields.map(({ name, label, type, icon: Icon, placeholder, rightBtn, rightIcon: RightIcon }) => (
            <div className="input-group" key={name}>
              <label htmlFor={name}>{label}</label>
              <div className="input-icon-wrap">
                <Icon size={16} className="input-icon" />
                <input
                  id={name} name={name} type={type}
                  className={`input input-with-icon ${rightBtn ? 'input-with-right' : ''} ${errors[name] ? 'input-error' : ''}`}
                  placeholder={placeholder}
                  value={form[name]} onChange={handleChange}
                />
                {rightBtn && RightIcon && (
                  <button type="button" className="input-right-btn" onClick={rightBtn}>
                    <RightIcon size={16} />
                  </button>
                )}
              </div>
              {errors[name] && <span className="error-msg">{errors[name]}</span>}
            </div>
          ))}

          <div className="input-group">
            <label htmlFor="role">Account Type</label>
            <select name="role" id="role" value={form.role} onChange={handleChange} className="input" style={{ width: '100%', padding: '12px' }}>
              <option value="CUSTOMER">Customer</option>
              <option value="DELIVERY">Delivery Agent</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? <><Loader size={16} className="spin" /> Creating account…</> : 'Create Account'}
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
