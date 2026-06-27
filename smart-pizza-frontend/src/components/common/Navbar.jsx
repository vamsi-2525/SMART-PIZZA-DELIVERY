import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { ShoppingCart, User, LogOut, Menu, X, Pizza, Bell } from 'lucide-react';
import { logout } from '../../redux/slices/authSlice';
import { clearCart } from '../../redux/slices/cartSlice';
import { useAuth } from '../../context/AuthContext';
import CartDrawer from '../cart/CartDrawer';
import './Navbar.css';

const Navbar = () => {
  const [menuOpen,   setMenuOpen]   = useState(false);
  const [cartOpen,   setCartOpen]   = useState(false);
  const [profileOpen,setProfileOpen]= useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  const navigate  = useNavigate();
  const dispatch  = useDispatch();
  const { isAuthenticated, user, role } = useSelector(s => s.auth);
  const cartCount = useSelector(s => s.cart.items.reduce((a, i) => a + i.quantity, 0));
  const unread    = useSelector(s => s.notification.unreadCount);
  const { logout: doLogout } = useAuth();

  const handleLogout = async () => {
    await doLogout();
    navigate('/login');
  };

  const navLinks = isAuthenticated
    ? role === 'ADMIN'
      ? [{ to: '/admin', label: 'Dashboard' }, { to: '/admin/menu', label: 'Menu' }, { to: '/admin/orders', label: 'Orders' }, { to: '/admin/analytics', label: 'Analytics' }]
      : role === 'DELIVERY'
      ? [{ to: '/delivery', label: 'My Deliveries' }]
      : [{ to: '/menu', label: 'Menu' }, { to: '/menu/recommended', label: '✨ AI Picks' }, { to: '/orders', label: 'Orders' }]
    : [{ to: '/menu', label: 'Menu' }, { to: '/login', label: 'Login' }];

  return (
    <>
      <nav className="navbar">
        <div className="navbar-inner">
          {/* Logo */}
          <Link to="/" className="navbar-logo">
            <div className="logo-icon"><Pizza size={22} /></div>
            <span>Smart<span className="logo-accent">Pizza</span></span>
          </Link>

          {/* Desktop Links */}
          <ul className="navbar-links">
            {navLinks.map(l => (
              <li key={l.to}>
                <Link to={l.to} className="nav-link">{l.label}</Link>
              </li>
            ))}
          </ul>

          {/* Right Actions */}
          <div className="navbar-actions">
            {isAuthenticated && role === 'CUSTOMER' && (
              <button className="icon-btn" onClick={() => setCartOpen(true)} aria-label="Cart">
                <ShoppingCart size={20} />
                {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
              </button>
            )}

            {isAuthenticated && (
              <div className="profile-dropdown" ref={profileRef}>
                <button className="icon-btn" onClick={() => setProfileOpen(o => !o)}>
                  <User size={20} />
                  {unread > 0 && <span className="notif-dot" />}
                </button>
                {profileOpen && (
                  <div className="dropdown-menu animate-fade-in">
                    <div className="dropdown-header" style={{ position: 'relative' }}>
                      <button 
                        onClick={() => setProfileOpen(false)} 
                        style={{ position: 'absolute', top: 8, right: 8, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
                      >
                        <X size={16} />
                      </button>
                      <p className="dropdown-name">{user?.name}</p>
                      <p className="dropdown-email">{user?.email}</p>
                      <span className="badge badge-primary">{role}</span>
                    </div>
                    <div className="divider" />
                    <Link to="/profile"      className="dropdown-item" onClick={() => setProfileOpen(false)}>My Profile</Link>
                    {role === 'CUSTOMER' && <Link to="/orders" className="dropdown-item" onClick={() => setProfileOpen(false)}>My Orders</Link>}
                    <div className="divider" />
                    <button className="dropdown-item dropdown-logout" onClick={handleLogout}>
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            {!isAuthenticated && (
              <Link to="/login" className="btn btn-primary btn-sm">Sign In</Link>
            )}

            {/* Mobile hamburger */}
            <button className="icon-btn mobile-menu-btn" onClick={() => setMenuOpen(o => !o)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="mobile-menu animate-fade-in">
            {navLinks.map(l => (
              <Link key={l.to} to={l.to} className="mobile-nav-link" onClick={() => setMenuOpen(false)}>
                {l.label}
              </Link>
            ))}
            {isAuthenticated && (
              <button className="mobile-nav-link" onClick={handleLogout} style={{ color: 'var(--danger)' }}>
                <LogOut size={16} /> Logout
              </button>
            )}
          </div>
        )}
      </nav>

      {cartOpen && <CartDrawer onClose={() => setCartOpen(false)} />}
    </>
  );
};

export default Navbar;
