import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { initials, ROLE_LABELS } from '../utils/format';
import Icon from './Icon';

const NAV = {
  ADMIN: [
    { to: '/admin', label: 'Dashboard', icon: 'chart', end: true },
    { to: '/admin/users', label: 'Users', icon: 'users' },
    { to: '/admin/stores', label: 'Stores', icon: 'store' },
  ],
  USER: [{ to: '/stores', label: 'Stores', icon: 'store' }],
  OWNER: [{ to: '/owner', label: 'My Store', icon: 'chart' }],
};

export function Brand() {
  return (
    <span className="brand">
      <span className="brand__mark">
        <Icon name="star" size={16} filled />
      </span>
      StoreRate
    </span>
  );
}

export default function Layout() {
  const { user, logout, homePath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar__inner">
          <Link to={homePath} className="topbar__brand">
            <Brand />
          </Link>

          <button type="button" className="btn btn--ghost btn--icon topbar__toggle" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={menuOpen}>
            <Icon name={menuOpen ? 'x' : 'menu'} />
          </button>

          <div className={`topbar__menu ${menuOpen ? 'is-open' : ''}`}>
            <nav className="nav">
              {NAV[user.role].map((item) => (
                <NavLink key={item.to} to={item.to} end={item.end} className="nav__link">
                  <Icon name={item.icon} size={16} />
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="user-menu">
              <div className="avatar" aria-hidden="true">
                {initials(user.name)}
              </div>
              <div className="user-menu__text">
                <span className="user-menu__name">{user.name}</span>
                <span className="user-menu__role">{ROLE_LABELS[user.role]}</span>
              </div>
              <NavLink to="/account/password" className="btn btn--ghost btn--icon" title="Change password" aria-label="Change password">
                <Icon name="key" size={16} />
              </NavLink>
              <button type="button" className="btn btn--ghost btn--icon" onClick={handleLogout} title="Log out" aria-label="Log out">
                <Icon name="logout" size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container main">
        <Outlet />
      </main>
    </div>
  );
}
