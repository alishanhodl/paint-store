import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Package,
  Paintbrush,
  ShoppingCart,
  Receipt,
  LogOut,
  Ruler,
} from 'lucide-react';

interface NavItem {
  path: string;
  label: string;
  icon: React.ComponentType<{ size?: number }>;
  adminOnly?: boolean;
}

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems: NavItem[] = [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/brands', label: 'Brands', icon: Paintbrush },
    { path: '/bucket-sizes', label: 'Bucket Sizes', icon: Ruler },
    { path: '/inventory', label: 'Inventory', icon: Package },
    { path: '/accessories', label: 'Accessories', icon: ShoppingCart },
    { path: '/billing', label: 'Billing', icon: Receipt },
  ];

  const filteredNavItems = navItems.filter((item) => !item.adminOnly || isAdmin());

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h2>Paint Store</h2>
        <small>Inventory & Billing</small>
      </div>

      <div className="navbar-menu">
        {filteredNavItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
          >
            <item.icon size={18} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>

      <div className="navbar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="user-details">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">{user?.role?.replace('_', ' ')}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
