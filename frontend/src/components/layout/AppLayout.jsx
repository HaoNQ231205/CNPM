import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { TopNav } from './TopNav';
import {
  LayoutDashboard, Home, Users, Zap, FileText, BarChart3, Bell, FileSignature
} from 'lucide-react';

const landlordLinks = [
  { to: '/landlord/overview',      icon: LayoutDashboard, label: 'Overview'  },
  { to: '/landlord/rooms',         icon: Home,            label: 'Rooms'     },
  { to: '/landlord/tenants',       icon: Users,           label: 'Tenants'   },
  { to: '/landlord/contracts',     icon: FileSignature,   label: 'Contracts' },
  { to: '/landlord/utilities',     icon: Zap,             label: 'Utilities' },
  { to: '/landlord/bills',         icon: FileText,        label: 'Bills'     },
  { to: '/landlord/notifications', icon: Bell,            label: 'Announce'  },
  { to: '/landlord/reports',       icon: BarChart3,       label: 'Reports'   },
];

const tenantLinks = [
  { to: '/tenant/overview',      icon: LayoutDashboard, label: 'Overview' },
  { to: '/tenant/my-room',       icon: Home,            label: 'My Room'  },
  { to: '/tenant/bills',         icon: FileText,        label: 'Bills'    },
  { to: '/tenant/notifications', icon: Bell,            label: 'Notices'  },
];

export const AppLayout = ({ allowedRole }) => {
  const token   = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  if (!token || !userStr) return <Navigate to="/" replace />;

  const user = JSON.parse(userStr);
  if (allowedRole && user.role !== allowedRole) return <Navigate to="/" replace />;

  const links = user.role === 'landlord' ? landlordLinks : tenantLinks;

  return (
    <div className="min-h-screen bg-white" style={{ fontFamily: 'Inter, sans-serif' }}>
      <TopNav navLinks={links} />
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
