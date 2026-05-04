import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { LogOut, Home, FileText, CreditCard, ChevronRight, User } from 'lucide-react';

import './TenantDashboard.css';

const TenantDashboard = () => {
  const [activeTab, setActiveTab] = useState('room');
  const [roomInfo, setRoomInfo] = useState(null);
  const [bills, setBills] = useState([]);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchRoom();
    fetchBills();
  }, []);

  const fetchRoom = async () => {
    try {
      const res = await api.get('/tenant/my-room');
      setRoomInfo(res.data);
    } catch (error) {
      console.log('Error fetching room');
    }
  };

  const fetchBills = async () => {
    try {
      const res = await api.get('/tenant/my-bills');
      setBills(res.data);
    } catch (error) {
      console.log('Error fetching bills');
    }
  };

  const handlePay = async (billId) => {
    try {
      await api.post('/tenant/pay', { bill_id: billId, method: 'Bank Transfer' });
      fetchBills();
    } catch (error) {
      alert(error.response?.data?.error || 'Payment failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <div className="tenant-container">
      {/* Sidebar */}
      <div className="tenant-sidebar">
        <div className="tenant-sidebar-header">
          <div className="tenant-sidebar-icon-container">
            <Home className="text-white" size={20} />
          </div>
          <div>
            <h1 className="tenant-sidebar-title">LunarStay</h1>
            <p className="tenant-sidebar-subtitle">Tenant Portal</p>
          </div>
        </div>

        <div className="p-6">
          <div className="tenant-user-profile">
            <div className="tenant-user-avatar">
              <User size={20} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-800">{user.name}</p>
              <p className="text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          <nav className="space-y-2">
            <button 
              onClick={() => setActiveTab('room')}
              className={activeTab === 'room' ? 'tenant-nav-button-active' : 'tenant-nav-button'}
            >
              <div className="flex items-center space-x-3">
                <Home size={18} className={activeTab === 'room' ? 'text-indigo-600' : 'text-slate-400'} />
                <span>My Room</span>
              </div>
              {activeTab === 'room' && <ChevronRight size={16} />}
            </button>
            <button 
              onClick={() => setActiveTab('bills')}
              className={activeTab === 'bills' ? 'tenant-nav-button-active' : 'tenant-nav-button'}
            >
              <div className="flex items-center space-x-3">
                <FileText size={18} className={activeTab === 'bills' ? 'text-indigo-600' : 'text-slate-400'} />
                <span>Billing & Payments</span>
              </div>
              {activeTab === 'bills' && <ChevronRight size={16} />}
            </button>
          </nav>
        </div>

        <div className="mt-auto p-6 border-t border-slate-100">
          <button onClick={handleLogout} className="tenant-logout-button">
            <LogOut size={18} />
            <span className="font-medium">Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="tenant-main-content">
        <div className="tenant-content-wrapper">
          {activeTab === 'room' && (
            <div>
              <header className="mb-8">
                <h2 className="tenant-page-title">Room Details</h2>
                <p className="tenant-page-subtitle">Information about your current lease and landlord.</p>
              </header>

              {roomInfo ? (
                <div className="tenant-room-card">
                  <div className="tenant-room-bg"></div>
                  
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-4xl font-extrabold text-slate-800">{roomInfo.name}</h3>
                        <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-green-700 bg-green-100 rounded-full">
                          {roomInfo.status}
                        </span>
                      </div>
                      <p className="text-2xl font-semibold text-indigo-600 mt-4">{Number(roomInfo.price).toLocaleString()} <span className="text-lg text-slate-500 font-normal">VND / month</span></p>
                    </div>
                    
                    <div className="tenant-contact-card">
                      <p className="text-sm font-semibold tracking-wider text-slate-400 uppercase mb-4">Landlord Contact</p>
                      <div className="space-y-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center"><User size={14} className="text-slate-600" /></div>
                          <span className="font-medium text-slate-700">{roomInfo.landlord_name}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center"><FileText size={14} className="text-slate-600" /></div>
                          <span className="text-slate-600">{roomInfo.landlord_phone}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="tenant-empty-card">
                  <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center"><Home className="text-slate-400" size={24} /></div>
                  <h3 className="text-lg font-bold text-slate-700">No Room Assigned</h3>
                  <p className="text-slate-500 mt-2">You haven't been assigned to any room yet. Please contact your landlord.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'bills' && (
            <div>
              <header className="mb-8">
                <h2 className="tenant-page-title">Billing & Payments</h2>
                <p className="tenant-page-subtitle">Manage your monthly invoices and payment history.</p>
              </header>
              
              <div className="space-y-6">
                {bills.map(bill => (
                  <div key={bill.id} className="tenant-bill-card">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-4">
                        <h3 className="text-lg font-bold text-slate-800">Invoice for {bill.month}</h3>
                        <span className={`px-2 py-1 text-xs font-bold uppercase tracking-wider rounded-md ${bill.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'}`}>
                          {bill.status}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm mb-4 md:mb-0">
                        <div className="p-3 bg-slate-50 rounded-lg">
                          <p className="text-slate-500 mb-1">Electricity</p>
                          <p className="font-semibold text-slate-700">{Number(bill.electricity).toLocaleString()} VND</p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-lg">
                          <p className="text-slate-500 mb-1">Water</p>
                          <p className="font-semibold text-slate-700">{Number(bill.water).toLocaleString()} VND</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="md:ml-8 md:pl-8 md:border-l border-slate-100 flex flex-col items-start md:items-end justify-center min-w-[200px]">
                      <p className="text-sm text-slate-500 mb-1">Total Amount</p>
                      <p className="text-2xl font-bold text-indigo-600 mb-4">{Number(bill.total).toLocaleString()} VND</p>
                      
                      {bill.status === 'unpaid' && (
                        <button 
                          onClick={() => handlePay(bill.id)}
                          className="w-full md:w-auto btn-primary flex items-center justify-center space-x-2"
                        >
                          <CreditCard size={18} />
                          <span>Pay Now</span>
                        </button>
                      )}
                      {bill.status === 'paid' && (
                        <div className="flex items-center text-sm font-medium text-green-600 bg-green-50 px-4 py-2 rounded-lg w-full md:w-auto justify-center">
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                          Payment Completed
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {bills.length === 0 && (
                  <div className="tenant-empty-card">
                    <div className="w-16 h-16 mx-auto mb-4 bg-slate-100 rounded-full flex items-center justify-center"><FileText className="text-slate-400" size={24} /></div>
                    <h3 className="text-lg font-bold text-slate-700">No Bills Found</h3>
                    <p className="text-slate-500 mt-2">You don't have any billing history yet.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TenantDashboard;
