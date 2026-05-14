import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Droplet, PlusCircle, AlertCircle, BarChart2, LogOut, Network, Settings } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import './Sidebar.css';

const Sidebar = () => {
  const { t } = useTranslation();

  const navItems = [
    { path: '/', label: t('common.dashboard'), icon: LayoutDashboard },
    { path: '/inventory', label: t('common.inventory'), icon: Droplet },
    { path: '/add-remove', label: t('common.add_blood'), icon: PlusCircle },
    { path: '/alerts', label: t('common.alerts'), icon: AlertCircle },
    { path: '/network', label: t('common.network'), icon: Network },
    { path: '/reports', label: t('common.reports'), icon: BarChart2 },
    { path: '/settings', label: t('common.settings'), icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <span className="brand-text">Vita Flux</span>
      </div>

      <nav className="nav-menu">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon className="nav-icon" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button 
          className="logout-btn"
          onClick={() => {
            localStorage.removeItem('token');
            window.location.href = '/login';
          }}
        >
          <LogOut className="nav-icon" />
          {t('common.logout')}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
