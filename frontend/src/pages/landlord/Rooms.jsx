import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';
import { Plus, Home, Pencil, Loader2, Trash2 } from 'lucide-react';

const statusBadge = (s) => {
  if (s === 'available') return <span className="badge-green">● Trống</span>;
  if (s === 'maintenance') return <span className="badge-orange">● Bảo trì</span>;
  return <span className="badge-gray">● Đang thuê</span>;
};

const RoomForm = ({ init = {}, onSave, onClose }) => {
  const [form, setForm] = useState({ name:'', price:'', status:'available', ...init });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const submit = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try { 
      await onSave({ name: form.name, price: form.price, status: form.status }); 
      onClose(); 
    }
    catch(err) { setError(err.response?.data?.error || err.response?.data?.message || 'Thao tác thất bại. Vui lòng thử lại.'); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {error && (
        <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium border border-red-100">
          {error}
        </div>
      )}
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Tên phòng</label>
        <input required value={form.name} onChange={e=>set('name',e.target.value)}
          placeholder="VD: Phòng 101" className="input-base" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Giá thuê (VND/tháng)</label>
        <input required type="number" value={form.price} onChange={e=>set('price',e.target.value)}
          placeholder="2000000" className="input-base" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Trạng thái</label>
        <select value={form.status} onChange={e=>set('status',e.target.value)}
          className="input-base bg-white">
          <option value="available">Trống</option>
          <option value="rented">Đang thuê</option>
          <option value="maintenance">Bảo trì</option>
        </select>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-outline flex-1">Hủy</button>
        <button type="submit" className="btn-primary flex-1" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Lưu phòng'}
        </button>
      </div>
    </form>
  );
};

const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editRoom, setEditRoom] = useState(null);

  const fetch = async () => {
    try { const r = await api.get('/landlord/rooms'); setRooms(r.data); }
    catch {} finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  const handleCreate = (form) => api.post('/landlord/rooms', form).then(fetch);
  const handleEdit   = (form) => api.put(`/landlord/rooms/${editRoom.id}`, form).then(fetch);
  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this room?')) {
      try {
        await api.delete(`/landlord/rooms/${id}`);
        fetch();
      } catch (err) {
        alert(err.response?.data?.error || 'Delete failed');
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Rooms</h1>
          <p className="text-sm text-slate-400 mt-0.5">{rooms.length} property units</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Room
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(3)].map((_,i) => <div key={i} className="h-40 bg-slate-100 rounded-2xl animate-pulse" />)}
        </div>
      ) : rooms.length === 0 ? (
        <div className="card py-20 text-center">
          <Home className="w-10 h-10 text-slate-200 mx-auto mb-4" />
          <p className="font-semibold text-slate-700">No rooms yet</p>
          <p className="text-sm text-slate-400 mt-1 mb-6">Add your first rental unit to get started.</p>
          <button onClick={() => setShowAdd(true)} className="btn-primary mx-auto">
            <Plus className="w-4 h-4" /> Create Room
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rooms.map(room => (
            <div key={room.id} className="card-hover p-6 flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                  <Home className="w-5 h-5 text-slate-600" />
                </div>
                {statusBadge(room.status)}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-900 text-lg">{room.name}</h3>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {Number(room.price).toLocaleString()}
                  <span className="text-xs font-normal text-slate-400 ml-1">VND/mo</span>
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setEditRoom(room)}
                  className="btn-ghost flex-1 justify-center border border-slate-200"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>
                <button
                  onClick={() => handleDelete(room.id)}
                  className="btn-ghost text-red-500 border border-red-100 hover:bg-red-50 hover:border-red-200"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="New Room">
        <RoomForm onSave={handleCreate} onClose={() => setShowAdd(false)} />
      </Modal>
      <Modal isOpen={!!editRoom} onClose={() => setEditRoom(null)} title={`Edit — ${editRoom?.name}`}>
        {editRoom && <RoomForm init={editRoom} onSave={handleEdit} onClose={() => setEditRoom(null)} />}
      </Modal>
    </div>
  );
};

export default Rooms;
