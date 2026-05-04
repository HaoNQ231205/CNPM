import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Home, CreditCard, ArrowRight, AlertCircle, CheckCircle, User, Mail, Phone } from 'lucide-react';

const Overview = () => {
  const [room, setRoom]     = useState(null);
  const [bills, setBills]   = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    Promise.all([
      api.get('/tenant/my-room').catch(() => ({ data: null })),
      api.get('/tenant/my-bills').catch(() => ({ data: [] })),
    ]).then(([r, b]) => { setRoom(r.data); setBills(b.data); })
      .finally(() => setLoading(false));
  }, []);

  const unpaid = bills.filter(b => b.status === 'unpaid');
  const latest = bills[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Chào buổi sáng' : hour < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';

  if (loading) return (
    <div className="space-y-6">
      <div className="h-8 bg-slate-100 rounded-lg w-56 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-52 bg-slate-100 rounded-2xl animate-pulse" />
        <div className="h-52 bg-slate-100 rounded-2xl animate-pulse" />
      </div>
    </div>
  );

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Greeting */}
      <div>
        <p className="text-sm text-slate-400">{greeting}</p>
        <h1 className="text-3xl font-bold text-slate-900 mt-0.5">Trang chủ</h1>
      </div>

      {/* Unpaid alert */}
      {unpaid.length > 0 && (
        <div className="flex items-center justify-between bg-red-50 border border-red-200 rounded-2xl px-5 py-4 animate-fade-in">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm font-medium text-red-900">
              Bạn có <strong>{unpaid.length}</strong> hóa đơn chưa thanh toán.
            </p>
          </div>
          <Link to="/tenant/bills" className="text-sm font-semibold text-red-700 hover:text-red-900 flex items-center gap-1">
            Thanh toán <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Info Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Tenant Profile Card */}
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-lg font-bold flex items-center justify-center shadow-lg shadow-blue-500/20">
              {user.name?.charAt(0)?.toUpperCase()}
            </div>
            <div>
              <h3 className="font-bold text-slate-900">{user.name}</h3>
              <p className="text-xs text-slate-400">Người thuê</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Mail className="w-3.5 h-3.5" /> {user.email}
            </div>
            {room && (
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <Home className="w-3.5 h-3.5" /> {room.name}
              </div>
            )}
          </div>
        </div>

        {/* Room Card */}
        {room ? (
          <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                <Home className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-semibold bg-white/10 px-3 py-1 rounded-full capitalize">{room.status}</span>
            </div>
            <div className="mt-4">
              <p className="text-slate-400 text-sm mb-1">Phòng của bạn</p>
              <h2 className="text-2xl font-bold">{room.name}</h2>
              <p className="text-slate-300 mt-2 text-lg font-semibold">
                {Number(room.price).toLocaleString()} <span className="text-slate-400 text-sm font-normal">đ / tháng</span>
              </p>
              {room.landlord_name && (
                <p className="text-xs text-slate-400 mt-2">Chủ trọ: {room.landlord_name} · {room.landlord_phone}</p>
              )}
            </div>
          </div>
        ) : (
          <div className="card py-12 text-center">
            <Home className="w-8 h-8 text-slate-200 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-600">Chưa có phòng</p>
            <p className="text-xs text-slate-400 mt-1">Liên hệ chủ trọ.</p>
          </div>
        )}

        {/* Latest Bill */}
        <div className="card p-6 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-slate-500">Hóa đơn mới nhất</p>
            <Link to="/tenant/bills" className="text-xs text-blue-600 font-semibold hover:underline">
              Tất cả →
            </Link>
          </div>
          {latest ? (
            <div className="flex flex-col gap-3 flex-1 justify-end">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600">{latest.month}</p>
                <span className={latest.status === 'paid' ? 'badge-green' : 'badge-red'}>
                  {latest.status === 'paid' ? '✓ Đã TT' : '⚠ Chưa TT'}
                </span>
              </div>
              <p className="text-2xl font-bold text-slate-900">
                {Number(latest.total).toLocaleString()}
                <span className="text-sm font-normal text-slate-400 ml-1">đ</span>
              </p>
              {latest.status === 'unpaid' ? (
                <Link to="/tenant/bills" className="btn-primary w-full justify-center">
                  <CreditCard className="w-4 h-4" /> Thanh toán ngay
                </Link>
              ) : (
                <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium">
                  <CheckCircle className="w-4 h-4" /> Đã thanh toán
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-sm text-slate-400">Chưa có hóa đơn.</p>
            </div>
          )}
        </div>
      </div>

      {/* All Bills quick view */}
      {bills.length > 1 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900">Lịch sử hóa đơn</h2>
            <Link to="/tenant/bills" className="btn-ghost text-slate-500">Xem tất cả</Link>
          </div>
          <div className="card divide-y divide-slate-100">
            {bills.slice(0,4).map(bill => (
              <div key={bill.id} className="flex items-center justify-between px-6 py-3.5 hover:bg-slate-50 transition-colors">
                <p className="text-sm font-medium text-slate-700">{bill.month}</p>
                <div className="flex items-center gap-3">
                  <p className="text-sm font-semibold text-slate-900 hidden sm:block">
                    {Number(bill.total).toLocaleString()} đ
                  </p>
                  <span className={bill.status === 'paid' ? 'badge-green' : 'badge-red'}>
                    {bill.status === 'paid' ? 'Đã TT' : 'Chưa TT'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Overview;
