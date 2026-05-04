import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { TrendingUp, Home, Users, AlertCircle, ArrowRight, ArrowUpRight } from 'lucide-react';

const Stat = ({ label, value, sub, trend, icon: Icon, to }) => (
  <Link to={to} className="card-hover p-6 block group">
    <div className="flex items-start justify-between mb-4">
      <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
        <Icon className="w-5 h-5 text-slate-600" />
      </div>
      <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-slate-600 transition-colors" />
    </div>
    <p className="text-sm text-slate-500 font-medium mb-1">{label}</p>
    <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
    {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
    {trend && <p className="text-xs text-emerald-600 font-semibold mt-2">{trend}</p>}
  </Link>
);

const Overview = () => {
  const [rooms, setRooms]     = useState([]);
  const [tenants, setTenants] = useState([]);
  const [bills, setBills]     = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    Promise.all([
      api.get('/landlord/rooms'),
      api.get('/landlord/tenants'),
      api.get('/landlord/bills'),
      api.get('/landlord/reports'),
    ]).then(([r, t, b, rep]) => {
      setRooms(r.data); setTenants(t.data);
      setBills(b.data); setReports(rep.data);
    }).finally(() => setLoading(false));
  }, []);

  const totalRevenue = reports.reduce((s, r) => s + Number(r.revenue), 0);
  const unpaid = bills.filter(b => b.status === 'unpaid');
  const recentBills = [...bills].slice(0, 6);

  if (loading) return (
    <div className="space-y-8">
      <div className="h-8 bg-slate-100 rounded-lg w-64 animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="h-36 bg-slate-100 rounded-2xl animate-pulse" />)}
      </div>
    </div>
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm text-slate-400 font-medium">{greeting}</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-0.5">{user.name?.split(' ')[0]}'s Portfolio</h1>
        </div>
        <Link to="/landlord/utilities" className="btn-primary">
          + Enter Readings
        </Link>
      </div>

      {/* Unpaid Alert */}
      {unpaid.length > 0 && (
        <div className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <p className="text-sm font-medium text-amber-900">
              <strong>{unpaid.length}</strong> invoice{unpaid.length > 1 ? 's' : ''} waiting for payment
            </p>
          </div>
          <Link to="/landlord/bills" className="text-sm font-semibold text-amber-700 hover:text-amber-900 flex items-center gap-1">
            View <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat icon={TrendingUp}   label="Total Revenue"    value={`${(totalRevenue/1e6).toFixed(1)}M`}  sub="VND collected" trend="All time" to="/landlord/reports" />
        <Stat icon={Home}         label="Properties"       value={rooms.length}                          sub={`${rooms.filter(r=>r.status==='available').length} available`} to="/landlord/rooms" />
        <Stat icon={Users}        label="Active Tenants"   value={tenants.length}                        sub="Currently renting" to="/landlord/tenants" />
        <Stat icon={AlertCircle}  label="Unpaid Invoices"  value={unpaid.length}                         sub="Need attention" to="/landlord/bills" />
      </div>

      {/* Recent Bills */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold text-slate-900">Recent Invoices</h2>
          <Link to="/landlord/bills" className="btn-ghost text-slate-500 hover:text-slate-900">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="card divide-y divide-slate-100">
          {recentBills.length === 0
            ? <p className="px-6 py-10 text-center text-sm text-slate-400">No invoices yet.</p>
            : recentBills.map(bill => (
              <div key={bill.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center text-xs font-bold text-slate-600">
                    {bill.room_name?.slice(-2) || '—'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{bill.tenant_name}</p>
                    <p className="text-xs text-slate-400">{bill.room_name} · {bill.month}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-sm font-semibold text-slate-900 hidden sm:block">
                    {Number(bill.total).toLocaleString()} <span className="text-xs font-normal text-slate-400">VND</span>
                  </p>
                  <span className={bill.status === 'paid' ? 'badge-green' : 'badge-red'}>
                    {bill.status === 'paid' ? '✓ Paid' : '⚠ Unpaid'}
                  </span>
                </div>
              </div>
            ))
          }
        </div>
      </div>
    </div>
  );
};

export default Overview;
