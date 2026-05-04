import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';
import { Users, Mail, Phone, Home, Trash2, Eye, Plus, Pencil, Loader2, CheckCircle, UserPlus } from 'lucide-react';

const Tenants = () => {
  const [tenants, setTenants] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [tenantUsers, setTenantUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewTenant, setViewTenant] = useState(null);
  const [showAssign, setShowAssign] = useState(false);
  const [editTenant, setEditTenant] = useState(null);
  const [toast, setToast] = useState('');

  const fetchAll = () => {
    Promise.all([
      api.get('/landlord/tenants'),
      api.get('/landlord/rooms'),
      api.get('/landlord/tenant-users'),
    ]).then(([t, r, u]) => {
      setTenants(t.data);
      setRooms(r.data);
      setTenantUsers(u.data);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { fetchAll(); }, []);

  const handleRemove = async (tenantId) => {
    if(window.confirm('Bạn có chắc muốn xóa người thuê này khỏi phòng?')) {
      try {
        await api.delete(`/landlord/tenants/${tenantId}`);
        setToast('Đã xóa người thuê khỏi phòng');
        setTimeout(() => setToast(''), 4000);
        fetchAll();
        setViewTenant(null);
      } catch (err) {
        alert(err.response?.data?.error || 'Xóa thất bại');
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Người thuê</h1>
          <p className="text-sm text-slate-400 mt-0.5">{tenants.length} người đang thuê</p>
        </div>
        <button onClick={() => setShowAssign(true)} className="btn-primary">
          <UserPlus className="w-4 h-4" /> Gán người thuê
        </button>
      </div>

      {toast && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-4 animate-fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          <p className="text-sm font-medium text-emerald-800">{toast}</p>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_,i) => <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      ) : tenants.length === 0 ? (
        <div className="card py-20 text-center">
          <Users className="w-10 h-10 text-slate-200 mx-auto mb-4" />
          <p className="font-semibold text-slate-700">Chưa có người thuê</p>
          <p className="text-sm text-slate-400 mt-1 mb-6">Gán người thuê vào phòng để bắt đầu.</p>
          <button onClick={() => setShowAssign(true)} className="btn-primary mx-auto">
            <UserPlus className="w-4 h-4" /> Gán người thuê
          </button>
        </div>
      ) : (
        <div className="card divide-y divide-slate-100">
          {tenants.map(t => (
            <div key={t.tenant_id} className="flex items-center justify-between px-6 py-5 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-sm font-bold flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-500/20">
                  {t.tenant_name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{t.tenant_name}</p>
                  <div className="flex items-center gap-3 mt-1">
                    <div className="flex items-center gap-1 text-xs text-slate-400">
                      <Mail className="w-3 h-3" /> {t.email}
                    </div>
                    {t.phone && (
                      <div className="flex items-center gap-1 text-xs text-slate-400">
                        <Phone className="w-3 h-3" /> {t.phone}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="badge-blue">{t.room_name}</span>
                <button 
                  onClick={() => setViewTenant(t)}
                  className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Xem chi tiết"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => setEditTenant(t)}
                  className="p-2 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                  title="Sửa thông tin"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleRemove(t.tenant_id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Xóa khỏi phòng"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal xem thông tin chi tiết người thuê */}
      <Modal isOpen={!!viewTenant} onClose={() => setViewTenant(null)} title="Thông tin người thuê" size="md">
        {viewTenant && (
          <div className="space-y-6">
            {/* Avatar & Name */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-2xl font-bold flex items-center justify-center shadow-lg shadow-blue-500/20">
                {viewTenant.tenant_name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">{viewTenant.tenant_name}</h3>
                <p className="text-sm text-slate-400">Người thuê phòng</p>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <p className="text-xs font-semibold text-slate-400 uppercase">Email</p>
                </div>
                <p className="text-sm font-semibold text-slate-900">{viewTenant.email}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <p className="text-xs font-semibold text-slate-400 uppercase">Số điện thoại</p>
                </div>
                <p className="text-sm font-semibold text-slate-900">{viewTenant.phone || 'Chưa cập nhật'}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Home className="w-4 h-4 text-slate-400" />
                  <p className="text-xs font-semibold text-slate-400 uppercase">Phòng</p>
                </div>
                <p className="text-sm font-semibold text-slate-900">{viewTenant.room_name}</p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-1">
                  <Users className="w-4 h-4 text-slate-400" />
                  <p className="text-xs font-semibold text-slate-400 uppercase">Mã người thuê</p>
                </div>
                <p className="text-sm font-semibold text-slate-900">#{viewTenant.tenant_id}</p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button onClick={() => setViewTenant(null)} className="btn-outline flex-1">Đóng</button>
              <button onClick={() => { setViewTenant(null); setEditTenant(viewTenant); }} className="btn-primary flex-1">
                <Pencil className="w-4 h-4" /> Sửa thông tin
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal gán người thuê vào phòng */}
      <Modal isOpen={showAssign} onClose={() => setShowAssign(false)} title="Gán người thuê vào phòng" size="md">
        <AssignTenantForm
          rooms={rooms}
          tenantUsers={tenantUsers}
          existingAssignments={tenants}
          onSuccess={(msg) => {
            setShowAssign(false);
            setToast(msg);
            setTimeout(() => setToast(''), 4000);
            fetchAll();
          }}
          onClose={() => setShowAssign(false)}
        />
      </Modal>

      {/* Modal sửa thông tin người thuê */}
      <Modal isOpen={!!editTenant} onClose={() => setEditTenant(null)} title="Sửa thông tin người thuê" size="sm">
        {editTenant && (
          <EditTenantForm
            tenant={editTenant}
            onSuccess={(msg) => {
              setEditTenant(null);
              setToast(msg);
              setTimeout(() => setToast(''), 4000);
              fetchAll();
            }}
            onClose={() => setEditTenant(null)}
          />
        )}
      </Modal>
    </div>
  );
};

// --- Form gán người thuê ---
const AssignTenantForm = ({ rooms, tenantUsers, existingAssignments, onSuccess, onClose }) => {
  const [form, setForm] = useState({ user_id: '', room_id: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.post('/landlord/assign-tenant', {
        user_id: Number(form.user_id),
        room_id: Number(form.room_id),
      });
      onSuccess('Đã gán người thuê vào phòng thành công!');
    } catch (err) {
      setError(err.response?.data?.error || 'Gán thất bại. Vui lòng thử lại.');
    } finally { setSaving(false); }
  };

  // Lọc phòng có thể gán (available hoặc rented - vì 1 phòng nhiều người)
  const availableRooms = rooms;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium border border-red-100">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Chọn người thuê</label>
        <select
          required
          value={form.user_id}
          onChange={e => setForm(f => ({ ...f, user_id: e.target.value }))}
          className="input-base bg-white"
        >
          <option value="">-- Chọn người thuê --</option>
          {tenantUsers.map(u => (
            <option key={u.id} value={u.id}>
              {u.name} ({u.email})
            </option>
          ))}
        </select>
        <p className="text-xs text-slate-400 mt-1">Chỉ hiện người dùng có role "tenant"</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Chọn phòng</label>
        <select
          required
          value={form.room_id}
          onChange={e => setForm(f => ({ ...f, room_id: e.target.value }))}
          className="input-base bg-white"
        >
          <option value="">-- Chọn phòng --</option>
          {availableRooms.map(r => (
            <option key={r.id} value={r.id}>
              {r.name} — {r.status === 'available' ? '🟢 Trống' : r.status === 'rented' ? '🔵 Đang thuê' : '🟠 ' + r.status}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-outline flex-1">Hủy</button>
        <button type="submit" className="btn-primary flex-1" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><UserPlus className="w-4 h-4" /> Gán vào phòng</>}
        </button>
      </div>
    </form>
  );
};

// --- Form sửa thông tin người thuê ---
const EditTenantForm = ({ tenant, onSuccess, onClose }) => {
  const [form, setForm] = useState({
    name: tenant.tenant_name || '',
    email: tenant.email || '',
    phone: tenant.phone || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await api.put(`/landlord/tenants/${tenant.tenant_id}`, form);
      onSuccess('Đã cập nhật thông tin người thuê!');
    } catch (err) {
      setError(err.response?.data?.error || 'Cập nhật thất bại. Vui lòng thử lại.');
    } finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium border border-red-100">
          {error}
        </div>
      )}

      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-lg font-bold flex items-center justify-center shadow-md shadow-blue-500/20">
          {form.name?.charAt(0)?.toUpperCase()}
        </div>
        <div>
          <p className="font-semibold text-slate-900">{form.name || 'Người thuê'}</p>
          <p className="text-xs text-slate-400">Phòng: {tenant.room_name}</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Họ tên</label>
        <input required value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          className="input-base" placeholder="Nguyễn Văn A" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
        <input required type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
          className="input-base" placeholder="email@example.com" />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Số điện thoại</label>
        <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
          className="input-base" placeholder="0912345678" />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-outline flex-1">Hủy</button>
        <button type="submit" className="btn-primary flex-1" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Pencil className="w-4 h-4" /> Lưu thay đổi</>}
        </button>
      </div>
    </form>
  );
};

export default Tenants;
