import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { LogOut, Home, Users, FileText, BarChart, Plus, CheckCircle, Clock } from 'lucide-react';

import './LandlordDashboard.css';

const LandlordDashboard = () => {
  const [activeTab, setActiveTab] = useState('rooms');
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [bills, setBills] = useState([]);
  const [reports, setReports] = useState([]);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchRooms();
    fetchTenants();
    fetchBills();
    fetchReports();
  }, []);

  const fetchRooms = async () => { const res = await api.get('/landlord/rooms'); setRooms(res.data); };
  const fetchTenants = async () => { const res = await api.get('/landlord/tenants'); setTenants(res.data); };
  const fetchBills = async () => { const res = await api.get('/landlord/bills'); setBills(res.data); };
  const fetchReports = async () => { const res = await api.get('/landlord/reports'); setReports(res.data); };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="landlord-container">
      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-icon-container">
            <Home className="text-white" size={20} />
          </div>
          <div>
            <h1 className="sidebar-title">LunarStay</h1>
            <p className="sidebar-subtitle">Landlord Admin</p>
          </div>
        </div>

        <div className="p-6">
          <div className="user-profile">
            <div className="user-avatar">
              {user.name?.charAt(0) || 'A'}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-white truncate">{user.name}</p>
              <p className="text-xs text-slate-400 truncate">{user.email}</p>
            </div>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'rooms', icon: Home, label: 'Properties' },
              { id: 'tenants', icon: Users, label: 'Tenants' },
              { id: 'bills', icon: FileText, label: 'Invoices' },
              { id: 'reports', icon: BarChart, label: 'Revenue' },
            ].map((item) => (
              <button 
                key={item.id}
                onClick={() => setActiveTab(item.id)} 
                className={activeTab === item.id ? 'nav-button-active' : 'nav-button'}
              >
                <item.icon size={18} className={activeTab === item.id ? 'text-indigo-400' : ''} />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-700/50">
          <button onClick={handleLogout} className="logout-button">
            <LogOut size={18} />
            <span className="font-medium">Secure Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        <div className="decorative-bg-1"></div>
        <div className="decorative-bg-2"></div>

        <div className="content-wrapper">
          
          {activeTab === 'rooms' && (
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h2 className="page-title">Properties</h2>
                  <p className="page-subtitle">Manage your rental units and availability.</p>
                </div>
                <button className="btn-primary flex items-center space-x-2">
                  <Plus size={18} /> <span>Add Unit</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {rooms.map(room => (
                  <div key={room.id} className="room-card">
                    <div className="flex justify-between items-start mb-4 relative z-10">
                      <h3 className="text-xl font-bold text-white">{room.name}</h3>
                      <span className={`px-2 py-1 text-xs font-bold uppercase tracking-wider rounded border ${room.status === 'available' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                        {room.status}
                      </span>
                    </div>
                    <p className="text-2xl font-bold text-indigo-400 mb-6">{Number(room.price).toLocaleString()} <span className="text-sm font-normal text-slate-500">VND</span></p>
                    
                    <div className="flex space-x-2">
                      <button className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-sm font-medium rounded-lg transition-colors border border-slate-700">Edit</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'tenants' && (
            <div>
              <header className="mb-8">
                <h2 className="page-title">Tenants Directory</h2>
                <p className="page-subtitle">Overview of all active leases and residents.</p>
              </header>

              <div className="table-container">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th className="dashboard-th">Resident</th>
                      <th className="dashboard-th">Contact Info</th>
                      <th className="dashboard-th">Assigned Unit</th>
                      <th className="dashboard-th">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tenants.map(tenant => (
                      <tr key={tenant.tenant_id} className="dashboard-td">
                        <td className="py-5">
                          <div className="flex items-center space-x-3">
                            <span className="font-medium text-white">{tenant.tenant_name}</span>
                          </div>
                        </td>
                        <td className="py-5 text-slate-400">{tenant.email}</td>
                        <td className="py-5">
                          <span className="text-indigo-300">
                            {tenant.room_name}
                          </span>
                        </td>
                        <td className="py-5">
                          <button className="text-indigo-400 hover:text-indigo-300">View Details</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'bills' && (
            <div>
              <div className="flex justify-between items-end mb-8">
                <div>
                  <h2 className="page-title">Invoices</h2>
                  <p className="page-subtitle">Track payments and generate new bills.</p>
                </div>
                <button className="btn-primary flex items-center space-x-2">
                  <Plus size={18} /> <span>Create Invoice</span>
                </button>
              </div>

              <div className="table-container">
                <table className="dashboard-table">
                  <thead>
                    <tr>
                      <th className="dashboard-th">Invoice Ref</th>
                      <th className="dashboard-th">Resident & Unit</th>
                      <th className="dashboard-th">Amount</th>
                      <th className="dashboard-th">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bills.map(bill => (
                      <tr key={bill.id} className="dashboard-td">
                        <td className="py-5">
                          <p className="text-white font-medium">INV-{bill.month.replace('-','')}-{bill.id}</p>
                          <p className="text-xs text-slate-500">{bill.month}</p>
                        </td>
                        <td className="py-5">
                          <p className="text-slate-300">{bill.tenant_name}</p>
                          <p className="text-xs text-indigo-400">{bill.room_name}</p>
                        </td>
                        <td className="py-5 font-bold text-white">{Number(bill.total).toLocaleString()} VND</td>
                        <td className="py-5">
                          {bill.status === 'paid' ? (
                            <span className="text-emerald-400">Paid</span>
                          ) : (
                            <span className="text-rose-400">Pending</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'reports' && (
            <div>
              <header className="mb-8">
                <h2 className="page-title">Financial Revenue</h2>
                <p className="page-subtitle">Monthly collection analytics.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {reports.map((report, idx) => (
                  <div key={idx} className="report-card">
                    <h3 className="text-sm font-semibold tracking-wider text-slate-400 uppercase mb-2">Revenue: {report.month}</h3>
                    <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 relative z-10">
                      {Number(report.revenue).toLocaleString()}
                    </p>
                    <p className="text-sm text-slate-500 mt-2">VND Collected</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default LandlordDashboard;
