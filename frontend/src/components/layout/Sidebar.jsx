import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Home, Users, Zap, FileText, BarChart3,
  ChevronLeft, ChevronRight, CreditCard
} from 'lucide-react';

const landlordNav = [
  { to: '/landlord/overview',   icon: LayoutDashboard, label: 'Overview' },
  { to: '/landlord/rooms',      icon: Home,            label: 'Rooms' },
  { to: '/landlord/tenants',    icon: Users,           label: 'Tenants' },
  { to: '/landlord/utilities',  icon: Zap,             label: 'Utilities' },
  { to: '/landlord/bills',      icon: FileText,        label: 'Bills' },
  { to: '/landlord/reports',    icon: BarChart3,       label: 'Reports' },
];

const tenantNav = [
  { to: '/tenant/overview', icon: LayoutDashboard, label: 'Overview' },
  { to: '/tenant/my-room',  icon: Home,            label: 'My Room' },
  { to: '/tenant/bills',    icon: FileText,        label: 'Bills' },
];

export const Sidebar = ({ role }) => {
  const [collapsed, setCollapsed] = useState(false);
  const links = role === 'landlord' ? landlordNav : tenantNav;

  return (
    <aside
      className={`
        relative flex flex-col bg-gray-900 text-gray-300 h-screen flex-shrink-0
        transition-all duration-300 ease-in-out
        ${collapsed ? 'w-16' : 'w-60'}
      `}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-gray-800 overflow-hidden">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
            <Home className="w-4 h-4 text-white" />
          </div>
          {!collapsed && (
            <span className="font-bold text-white text-base tracking-tight truncate">
              RentalSaaS
            </span>
          )}
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 py-4 px-2 space-y-0.5 overflow-y-auto scrollbar-hide">
        {!collapsed && (
          <p className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-widest">
            {role === 'landlord' ? 'Management' : 'Tenant'}
          </p>
        )}
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            title={collapsed ? link.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
               transition-all duration-150 group
               ${isActive
                 ? 'bg-blue-600 text-white shadow-sm'
                 : 'text-gray-400 hover:bg-gray-800 hover:text-gray-100'
               }
               ${collapsed ? 'justify-center' : ''}`
            }
          >
            <link.icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="truncate">{link.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div className="p-3 border-t border-gray-800">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center p-2 rounded-lg text-gray-500 hover:bg-gray-800 hover:text-gray-300 transition-colors"
        >
          {collapsed
            ? <ChevronRight className="w-4 h-4" />
            : <><ChevronLeft className="w-4 h-4 mr-2" /><span className="text-xs font-medium">Collapse</span></>
          }
        </button>
      </div>
    </aside>
  );
};
