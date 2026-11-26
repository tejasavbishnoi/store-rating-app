import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { initials, ROLE_LABELS } from '../utils/format';
import Icon from './Icon';

const NAV = {
  ADMIN: [
    { to: '/admin', label: 'Overview', icon: 'chart', end: true },
    { to: '/admin/users', label: 'Users', icon: 'users' },
    { to: '/admin/stores', label: 'Stores', icon: 'store' },
  ],
  USER: [{ to: '/stores', label: 'Browse stores', icon: 'store' }],
  OWNER: [{ to: '/owner', label: 'My store', icon: 'chart' }],
};

export function Brand({ light = false }) {
  return (
    <span className={`brand ${light ? 'brand--light' : ''}`}>
      <span className="brand__mark" aria-hidden="true">
        <span className="brand__stripes" />
        <Icon name="star" size={13} filled />
      </span>
      StoreRate
    </span>
  );
}

export default function Layout() {
  const { user, logout, homePath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location.pathname]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <Link to={homePath} className="sidebar__brand">
          <Brand light />
        </Link>

        <nav className="sidebar__nav" aria-label="Main">
          {NAV[user.role].map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="side-link">
              <Icon name={item.icon} size={18} />
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/account/password" className="side-link">
            <Icon name="key" size={18} />
            Change password
          </NavLink>
        </nav>

        <div className="sidebar__user">
          <div className="avatar" aria-hidden="true">
            {initials(user.name)}
          </div>
          <div className="sidebar__who">
            <span className="sidebar__name" title={user.name}>
              {user.name}
            </span>
            <span className="sidebar__role">{ROLE_LABELS[user.role]}</span>
          </div>
          <button type="button" className="sidebar__logout" onClick={handleLogout} title="Log out" aria-label="Log out">
            <Icon name="logout" size={18} />
          </button>
        </div>
      </aside>

      {open && <div className="sidebar-scrim" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className="shell__main">
        <header className="mobilebar">
          <Link to={homePath}>
            <Brand />
          </Link>
          <button type="button" className="btn btn--ghost btn--icon" onClick={() => setOpen((o) => !o)} aria-label="Open menu" aria-expanded={open}>
            <Icon name={open ? 'x' : 'menu'} />
          </button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
