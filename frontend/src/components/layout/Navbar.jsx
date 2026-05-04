import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Bell } from 'lucide-react';

const pageTitles = {
  '/landlord/overview':  'Overview',
  '/landlord/rooms':     'Rooms Management',
  '/landlord/tenants':   'Tenants Directory',
  '/landlord/utilities': 'Utilities — Enter Readings',
  '/landlord/bills':     'Invoices & Billing',
  '/landlord/reports':   'Financial Reports',
  '/tenant/overview':    'Overview',
  '/tenant/my-room':     'My Room',
  '/tenant/bills':       'My Bills',
};

export const Navbar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const pageTitle = pageTitles[pathname] || 'Dashboard';

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 flex-shrink-0">
      {/* Page title */}
      <div>
        <h1 className="text-lg font-semibold text-gray-900 leading-tight">{pageTitle}</h1>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-2">
        <button className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-red-500 rounded-full" />
        </button>

        <div className="h-8 w-px bg-gray-200 mx-1" />

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="hidden sm:block leading-tight">
            <p className="text-sm font-medium text-gray-900 truncate max-w-[120px]">{user?.name}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          title="Sign out"
          className="ml-1 p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
