import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Home, User, Phone, Mail, Zap, Droplets, Wrench, Users, DollarSign } from 'lucide-react';

const ELECTRICITY_PRICE = 3500; // đ/kWh
const WATER_PRICE = 20000;      // đ/khối
const SERVICE_FEE = 50000;      // đ/người/tháng (phí dịch vụ: wifi, rác, vệ sinh...)

const MyRoom = () => {
  const [roomInfo, setRoomInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRoom();
  }, []);

  const fetchRoom = async () => {
    try {
      const res = await api.get('/tenant/my-room');
      setRoomInfo(res.data);
    } catch (error) {
      console.error('Error fetching room', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="space-y-6 max-w-4xl">
      <div className="h-8 bg-slate-100 rounded-lg w-56 animate-pulse" />
      <div className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-32 bg-slate-100 rounded-xl animate-pulse" />
        <div className="h-32 bg-slate-100 rounded-xl animate-pulse" />
        <div className="h-32 bg-slate-100 rounded-xl animate-pulse" />
      </div>
      <div className="h-48 bg-slate-100 rounded-2xl animate-pulse" />
    </div>
  );

  if (!roomInfo) return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Thông tin phòng</h1>
        <p className="text-sm text-slate-400 mt-0.5">Chi tiết phòng trọ, giá dịch vụ và người ở cùng.</p>
      </div>
      <div className="card py-20 text-center">
        <Home className="w-12 h-12 text-slate-200 mx-auto mb-4" />
        <h3 className="text-lg font-bold text-slate-700">Chưa có phòng</h3>
        <p className="text-sm text-slate-400 mt-2">Bạn chưa được gán vào phòng nào. Vui lòng liên hệ chủ trọ.</p>
      </div>
    </div>
  );

  const tenants = roomInfo.tenants || [];
  const totalServiceFee = SERVICE_FEE * tenants.length;

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Thông tin phòng</h1>
        <p className="text-sm text-slate-400 mt-0.5">Chi tiết phòng trọ, giá dịch vụ và người ở cùng.</p>
      </div>

      {/* Room Hero Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 text-white rounded-2xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-indigo-500/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
                <Home className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-extrabold">{roomInfo.name}</h2>
                <span className="text-xs font-semibold bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {roomInfo.status === 'rented' ? 'Đang thuê' : roomInfo.status}
                </span>
              </div>
            </div>
            <p className="text-3xl font-bold mt-4">
              {Number(roomInfo.price).toLocaleString()}
              <span className="text-base font-normal text-slate-300 ml-1">đ / tháng</span>
            </p>
          </div>

          {/* Landlord Contact */}
          {roomInfo.landlord_name && (
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-5 min-w-[240px]">
              <p className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-3">Chủ trọ</p>
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="font-medium text-sm">{roomInfo.landlord_name}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-white/10 flex items-center justify-center">
                    <Phone className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-sm text-slate-200">{roomInfo.landlord_phone}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Pricing Cards */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-indigo-500" />
          Bảng giá dịch vụ
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Electricity */}
          <div className="card p-5 border-l-4 border-l-amber-400 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                <Zap className="w-5 h-5 text-amber-500" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Tiền điện</p>
                <p className="font-bold text-slate-900">{ELECTRICITY_PRICE.toLocaleString()} đ<span className="text-xs font-normal text-slate-400"> /kWh</span></p>
              </div>
            </div>
            {roomInfo.latest_utility && (
              <div className="bg-amber-50 rounded-lg px-3 py-2 text-xs">
                <span className="text-amber-700 font-medium">Chỉ số mới nhất:</span>
                <span className="text-amber-900 font-bold ml-1">{roomInfo.latest_utility.electricity_index} kWh</span>
                <span className="text-amber-500 ml-1">({roomInfo.latest_utility.month})</span>
              </div>
            )}
          </div>

          {/* Water */}
          <div className="card p-5 border-l-4 border-l-cyan-400 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 flex items-center justify-center">
                <Droplets className="w-5 h-5 text-cyan-500" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Tiền nước</p>
                <p className="font-bold text-slate-900">{WATER_PRICE.toLocaleString()} đ<span className="text-xs font-normal text-slate-400"> /khối</span></p>
              </div>
            </div>
            {roomInfo.latest_utility && (
              <div className="bg-cyan-50 rounded-lg px-3 py-2 text-xs">
                <span className="text-cyan-700 font-medium">Chỉ số mới nhất:</span>
                <span className="text-cyan-900 font-bold ml-1">{roomInfo.latest_utility.water_index} khối</span>
                <span className="text-cyan-500 ml-1">({roomInfo.latest_utility.month})</span>
              </div>
            )}
          </div>

          {/* Service Fee */}
          <div className="card p-5 border-l-4 border-l-violet-400 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                <Wrench className="w-5 h-5 text-violet-500" />
              </div>
              <div>
                <p className="text-xs text-slate-400 font-medium">Phí dịch vụ</p>
                <p className="font-bold text-slate-900">{SERVICE_FEE.toLocaleString()} đ<span className="text-xs font-normal text-slate-400"> /người</span></p>
              </div>
            </div>
            <div className="bg-violet-50 rounded-lg px-3 py-2 text-xs">
              <span className="text-violet-700 font-medium">Tổng phí DV:</span>
              <span className="text-violet-900 font-bold ml-1">{totalServiceFee.toLocaleString()} đ</span>
              <span className="text-violet-500 ml-1">({tenants.length} người)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tenants List */}
      <div>
        <h2 className="text-base font-semibold text-slate-900 mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-indigo-500" />
          Người thuê trong phòng
          <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-0.5 rounded-full ml-1">{tenants.length}</span>
        </h2>
        {tenants.length > 0 ? (
          <div className="card divide-y divide-slate-100">
            {tenants.map((tenant, idx) => (
              <div key={tenant.id} className="flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-blue-500/20">
                  {tenant.name?.charAt(0)?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900 truncate">{tenant.name}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-0.5">
                    {tenant.email && (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Mail className="w-3 h-3" /> {tenant.email}
                      </span>
                    )}
                    {tenant.phone && (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Phone className="w-3 h-3" /> {tenant.phone}
                      </span>
                    )}
                  </div>
                </div>
                {idx === 0 && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md hidden sm:block">
                    Chính
                  </span>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="card py-12 text-center">
            <Users className="w-8 h-8 text-slate-200 mx-auto mb-3" />
            <p className="text-sm text-slate-400">Chưa có thông tin người thuê.</p>
          </div>
        )}
      </div>

      {/* Monthly Cost Summary */}
      <div className="card p-6 bg-gradient-to-r from-indigo-50 to-blue-50 border-indigo-100">
        <h3 className="text-sm font-semibold text-indigo-900 mb-4">Ước tính chi phí hàng tháng</h3>
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 flex items-center gap-2"><Home className="w-3.5 h-3.5" /> Tiền phòng</span>
            <span className="font-semibold text-slate-900">{Number(roomInfo.price).toLocaleString()} đ</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 flex items-center gap-2"><Zap className="w-3.5 h-3.5" /> Tiền điện</span>
            <span className="text-slate-500 italic text-xs">Theo chỉ số thực tế</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 flex items-center gap-2"><Droplets className="w-3.5 h-3.5" /> Tiền nước</span>
            <span className="text-slate-500 italic text-xs">Theo chỉ số thực tế</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 flex items-center gap-2"><Wrench className="w-3.5 h-3.5" /> Phí dịch vụ</span>
            <span className="font-semibold text-slate-900">{totalServiceFee.toLocaleString()} đ</span>
          </div>
          <div className="border-t border-indigo-200 my-2" />
          <div className="flex items-center justify-between">
            <span className="font-bold text-indigo-900">Tổng cố định / tháng</span>
            <span className="text-xl font-extrabold text-indigo-700">
              {(Number(roomInfo.price) + totalServiceFee).toLocaleString()} đ
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1">* Chưa bao gồm tiền điện, nước (tính theo chỉ số thực tế)</p>
        </div>
      </div>
    </div>
  );
};

export default MyRoom;
