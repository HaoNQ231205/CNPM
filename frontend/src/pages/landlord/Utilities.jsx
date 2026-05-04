import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Zap, Droplets, CheckCircle, Home, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

const Utilities = () => {
  const [rooms, setRooms]     = useState([]);
  const [success, setSuccess] = useState('');
  const [error, setError]     = useState('');
  const [saving, setSaving]   = useState(false);
  const [loadingOld, setLoadingOld] = useState(false);
  const [form, setForm]       = useState({
    room_id: '', month: new Date().toISOString().slice(0, 7),
    electricity_new: '', electricity_old: 0,
    water_new: '', water_old: 0,
    electricity_price: 3500, water_price: 15000,
  });
  const [oldMonth, setOldMonth] = useState(null);

  const [tenants, setTenants] = useState([]);

  useEffect(() => {
    Promise.all([
      api.get('/landlord/rooms'),
      api.get('/landlord/tenants')
    ]).then(([rRes, tRes]) => {
      setRooms(rRes.data);
      setTenants(tRes.data);
    });
  }, []);

  // Auto-fill old readings when room changes
  useEffect(() => {
    if (!form.room_id) {
      setForm(f => ({ ...f, electricity_old: 0, water_old: 0 }));
      setOldMonth(null);
      return;
    }
    setLoadingOld(true);
    api.get(`/landlord/utilities/latest/${form.room_id}`)
      .then(res => {
        setForm(f => ({
          ...f,
          electricity_old: res.data.electricity_index || 0,
          water_old: res.data.water_index || 0,
        }));
        setOldMonth(res.data.month || null);
      })
      .catch(() => {
        setForm(f => ({ ...f, electricity_old: 0, water_old: 0 }));
        setOldMonth(null);
      })
      .finally(() => setLoadingOld(false));
  }, [form.room_id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const elec  = Math.max(0, (Number(form.electricity_new) || 0) - Number(form.electricity_old));
  const water = Math.max(0, (Number(form.water_new) || 0) - Number(form.water_old));
  const elecTotal  = elec * form.electricity_price;
  const waterTotal = water * form.water_price;

  const selectedRoom = rooms.find(r => r.id === Number(form.room_id));
  const roomPrice = selectedRoom ? Number(selectedRoom.price) : 0;
  
  const roomTenants = tenants.filter(t => t.room_id === Number(form.room_id));
  const serviceFeePerPerson = 50000;
  const totalServiceFee = roomTenants.length * serviceFeePerPerson;

  const grandTotal = roomPrice + elecTotal + waterTotal + totalServiceFee;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await api.post('/landlord/utilities-and-bills', form);
      setSuccess(res.data.message || 'Đã lưu chỉ số và tạo hóa đơn!');
      setTimeout(() => setSuccess(''), 5000);
      setForm(f => ({ ...f, electricity_new: '', water_new: '', room_id: '' }));
      setOldMonth(null);
    } catch (err) {
      setError(err.response?.data?.error || 'Lưu thất bại. Vui lòng thử lại.');
    } finally { setSaving(false); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Chỉ số điện nước</h2>
        <p className="text-sm text-gray-500 mt-1">Nhập chỉ số mới để tự động tạo hóa đơn cho người thuê.</p>
      </div>

      {success && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl px-5 py-4 animate-fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <p className="text-sm font-medium">{success}</p>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-800 rounded-xl px-5 py-4 animate-fade-in">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm font-medium">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">Nhập chỉ số</h3>
              <p className="text-xs text-slate-400 mt-0.5">Chọn phòng, hệ thống tự động điền số cũ. Bạn chỉ cần nhập số mới.</p>
            </div>
            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Phòng</label>
                    <select
                      required value={form.room_id} onChange={e => set('room_id', e.target.value)}
                      className="input-base bg-white"
                    >
                      <option value="">Chọn phòng...</option>
                      {rooms.map(r => (
                        <option key={r.id} value={r.id}>{r.name} — {Number(r.price).toLocaleString()} đ/tháng</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Tháng tính</label>
                    <input
                      type="month" required value={form.month} onChange={e => set('month', e.target.value)}
                      className="input-base"
                    />
                  </div>
                </div>

                {/* Old reading info */}
                {form.room_id && (
                  <div className="bg-slate-50 rounded-xl px-4 py-3 text-xs text-slate-500 flex items-center gap-2">
                    {loadingOld ? (
                      <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Đang tải chỉ số cũ...</>
                    ) : oldMonth ? (
                      <>📋 Chỉ số cũ lấy từ tháng <strong className="text-slate-700">{oldMonth}</strong> — Điện: <strong className="text-amber-600">{form.electricity_old}</strong> kWh, Nước: <strong className="text-cyan-600">{form.water_old}</strong> m³</>
                    ) : (
                      <>📋 Chưa có chỉ số cũ. Bắt đầu từ 0.</>
                    )}
                  </div>
                )}

                {/* Electricity */}
                <div className="p-5 bg-amber-50/50 border border-amber-100 rounded-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                      <Zap className="w-4 h-4 text-amber-600" />
                    </div>
                    <h4 className="text-sm font-bold text-amber-900">Điện</h4>
                    <span className="ml-auto text-xs font-semibold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
                      {Number(form.electricity_price).toLocaleString()} đ/kWh
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 items-end">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Chỉ số cũ (kWh)</label>
                      <input type="number" value={form.electricity_old}
                        readOnly
                        className="input-base bg-slate-100 text-slate-500 cursor-not-allowed"
                      />
                    </div>
                    <div className="flex items-center justify-center pb-2">
                      <ArrowRight className="w-5 h-5 text-amber-400" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Chỉ số mới (kWh)</label>
                      <input type="number" required value={form.electricity_new} onChange={e => set('electricity_new', e.target.value)}
                        min={form.electricity_old}
                        placeholder={String(form.electricity_old)}
                        className="input-base border-amber-200 focus:ring-amber-400"
                      />
                    </div>
                  </div>
                  {form.electricity_new && (
                    <div className="mt-3 text-sm text-amber-800 font-medium bg-amber-100 rounded-lg px-3 py-2">
                      Tiêu thụ: <strong>{elec}</strong> kWh = <strong>{elecTotal.toLocaleString()} đ</strong>
                    </div>
                  )}
                </div>

                {/* Water */}
                <div className="p-5 bg-cyan-50/50 border border-cyan-100 rounded-xl">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-cyan-100 flex items-center justify-center">
                      <Droplets className="w-4 h-4 text-cyan-600" />
                    </div>
                    <h4 className="text-sm font-bold text-cyan-900">Nước</h4>
                    <span className="ml-auto text-xs font-semibold text-cyan-600 bg-cyan-100 px-2 py-0.5 rounded-full">
                      {Number(form.water_price).toLocaleString()} đ/m³
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 items-end">
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Chỉ số cũ (m³)</label>
                      <input type="number" value={form.water_old}
                        readOnly
                        className="input-base bg-slate-100 text-slate-500 cursor-not-allowed"
                      />
                    </div>
                    <div className="flex items-center justify-center pb-2">
                      <ArrowRight className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-500 mb-1">Chỉ số mới (m³)</label>
                      <input type="number" required value={form.water_new} onChange={e => set('water_new', e.target.value)}
                        min={form.water_old}
                        placeholder={String(form.water_old)}
                        className="input-base border-cyan-200 focus:ring-cyan-400"
                      />
                    </div>
                  </div>
                  {form.water_new && (
                    <div className="mt-3 text-sm text-cyan-800 font-medium bg-cyan-100 rounded-lg px-3 py-2">
                      Tiêu thụ: <strong>{water}</strong> m³ = <strong>{waterTotal.toLocaleString()} đ</strong>
                    </div>
                  )}
                </div>

                <button type="submit" className="btn-primary w-full py-3" disabled={saving || !form.room_id}>
                  {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Đang lưu...</> : 'Lưu chỉ số & Tạo hóa đơn'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="space-y-4">
          <div className="card">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">Xem trước hóa đơn</h3>
            </div>
            <div className="p-6 space-y-4">
              {selectedRoom && (
                <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Home className="w-4 h-4 text-indigo-500" /> Tiền phòng
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{roomPrice.toLocaleString()} đ</p>
                  </div>
                </div>
              )}
              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Zap className="w-4 h-4 text-amber-500" /> Tiền điện
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">{elec} kWh × {form.electricity_price.toLocaleString()}</p>
                  <p className="text-sm font-semibold text-amber-600">{elecTotal.toLocaleString()} đ</p>
                </div>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Droplets className="w-4 h-4 text-cyan-500" /> Tiền nước
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">{water} m³ × {form.water_price.toLocaleString()}</p>
                  <p className="text-sm font-semibold text-cyan-600">{waterTotal.toLocaleString()} đ</p>
                </div>
              </div>
              <div className="flex justify-between items-center py-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <CheckCircle className="w-4 h-4 text-emerald-500" /> Phí dịch vụ
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">{roomTenants.length} người × {serviceFeePerPerson.toLocaleString()}</p>
                  <p className="text-sm font-semibold text-emerald-600">{totalServiceFee.toLocaleString()} đ</p>
                </div>
              </div>
              <div className="flex justify-between items-center pt-3 border-t-2 border-indigo-100">
                <p className="text-sm font-bold text-slate-900">TỔNG CỘNG</p>
                <p className="text-xl font-extrabold text-indigo-600">
                  {grandTotal.toLocaleString()} <span className="text-xs font-normal text-slate-400">đ</span>
                </p>
              </div>
            </div>
          </div>

          {/* Info card */}
          <div className="card p-5 bg-blue-50 border-blue-100">
            <p className="text-xs text-blue-700 font-medium leading-relaxed">
              💡 <strong>Tự động:</strong> Khi lưu chỉ số, hệ thống sẽ tự tạo hóa đơn cho <strong>tất cả người thuê</strong> trong phòng. 
              Chỉ số cũ được lấy tự động từ lần nhập trước.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Utilities;
