import { useState, useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search, SlidersHorizontal, Plus, Flame, Leaf } from 'lucide-react';
import { menuApi } from '../../api/menuApi';
import { addItemLocal } from '../../redux/slices/cartSlice';
import { addNotification } from '../../redux/slices/notificationSlice';
import { formatCurrency } from '../../utils/formatCurrency';
import { useDebounce } from '../../hooks/useDebounce';
import Navbar from '../../components/common/Navbar';
import toast from 'react-hot-toast';
import './MenuDashboard.css';

const SIZES = ['ALL', 'SMALL', 'MEDIUM', 'LARGE'];

const MenuDashboard = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, role } = useSelector(s => s.auth);
  const [items,      setItems]      = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [activecat,  setActiveCat]  = useState('ALL');
  const [vegOnly,    setVegOnly]    = useState(false);
  const [page,       setPage]       = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page, size: 12,
        ...(debouncedSearch && { search: debouncedSearch }),
        ...(activecat !== 'ALL'  && { categoryId: activecat }),
        ...(vegOnly              && { isVeg: true }),
      };
      const { data } = await menuApi.getItems(params);
      setItems(data.content ?? data);
      setTotalPages(data.totalPages ?? 1);
    } catch (_) {
      toast.error('Failed to load menu. Please refresh.');
    } finally { setLoading(false); }
  }, [page, debouncedSearch, activecat, vegOnly]);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  useEffect(() => {
    menuApi.getCategories().then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  const addToCart = (item) => {
    if (!isAuthenticated) { toast.error('Please login to add items'); return; }
    if (role !== 'CUSTOMER') { toast.error('Only customers can order'); return; }
    dispatch(addItemLocal({ menuItemId: item.id, name: item.name, price: item.price, imageUrl: item.imageUrl, quantity: 1 }));
    dispatch(addNotification({ title: 'Added to cart', message: `${item.name} added` }));
    toast.success(`${item.name} added to cart! 🍕`);
  };

  return (
    <div className="page">
      <Navbar />
      <div className="menu-page">
        {/* Hero banner */}
        <div className="menu-hero">
          <div className="container">
            <h1>Our <span className="gradient-text">Delicious Menu</span></h1>
            <p>Fresh ingredients, bold flavors, delivered hot to your door</p>
          </div>
        </div>

        <div className="container">
          {/* Filters bar */}
          <div className="menu-filters">
            <div className="search-wrap">
              <Search size={18} className="search-icon" />
              <input
                className="input search-input"
                placeholder="Search pizzas, toppings…"
                value={search}
                onChange={e => { setSearch(e.target.value); setPage(0); }}
              />
            </div>

            <div className="category-pills">
              <button
                className={`pill ${activecat === 'ALL' ? 'pill-active' : ''}`}
                onClick={() => { setActiveCat('ALL'); setPage(0); }}
              >All</button>
              {categories.map(c => (
                <button
                  key={c.id}
                  className={`pill ${activecat === c.id ? 'pill-active' : ''}`}
                  onClick={() => { setActiveCat(c.id); setPage(0); }}
                >{c.name}</button>
              ))}
            </div>

            <button
              className={`veg-toggle ${vegOnly ? 'veg-active' : ''}`}
              onClick={() => setVegOnly(v => !v)}
            >
              <Leaf size={15} /> Veg Only
            </button>
          </div>

          {/* Grid */}
          {loading ? (
            <div className="menu-grid">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="menu-card-skeleton">
                  <div className="skeleton" style={{ height: 200 }} />
                  <div style={{ padding: 16 }}>
                    <div className="skeleton" style={{ height: 20, marginBottom: 8 }} />
                    <div className="skeleton" style={{ height: 14, width: '60%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="menu-empty">
              <p>🍕 No pizzas found matching your search.</p>
              <button className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setActiveCat('ALL'); setVegOnly(false); }}>
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="menu-grid">
              {items.map((item, idx) => (
                <div key={item.id} className="menu-card animate-fade-in" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className="menu-card-img">
                    {item.imageUrl
                      ? <img src={item.imageUrl} alt={item.name} loading="lazy" />
                      : <div className="menu-card-emoji">🍕</div>
                    }
                    {item.isSeasonal && (
                      <span className="seasonal-badge"><Flame size={12} /> Seasonal</span>
                    )}
                    <div className={`veg-dot ${item.isVeg ? 'veg' : 'nonveg'}`} />
                  </div>

                  <div className="menu-card-body">
                    <h4 className="menu-card-name">{item.name}</h4>
                    <p className="menu-card-desc">{item.description}</p>
                    {item.calories && (
                      <p className="menu-card-calories">{item.calories} kcal</p>
                    )}
                    <div className="menu-card-footer">
                      <span className="menu-card-price">{formatCurrency(item.price)}</span>
                      <button
                        className="add-btn"
                        onClick={() => addToCart(item)}
                        disabled={!item.isAvailable}
                        title={!item.isAvailable ? 'Currently unavailable' : 'Add to cart'}
                      >
                        {item.isAvailable ? <><Plus size={16} /> Add</> : 'Unavailable'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button className="btn btn-secondary btn-sm" disabled={page === 0} onClick={() => setPage(p => p - 1)}>← Prev</button>
              <span>{page + 1} / {totalPages}</span>
              <button className="btn btn-secondary btn-sm" disabled={page >= totalPages - 1} onClick={() => setPage(p => p + 1)}>Next →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MenuDashboard;
