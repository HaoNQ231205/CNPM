import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';
import { FileText, Plus, Pencil, Trash2, Loader2 } from 'lucide-react';

const ContractForm = ({ init = {}, onSave, onClose }) => {
  const [form, setForm] = useState({ 
    tenant_id: '', room_id: '', start_date: '', end_date: '', status: 'active', ...init 
  });
  const [saving, setSaving] = useState(false);
  
  // Need rooms and tenants to populate dropdowns
  const [rooms, setRooms] = useState([]);
  const [tenants, setTenants] = useState([]);

  useEffect(() => {
    // Only fetch if creating new (no init data) or we want to allow changing?
    // Actually, landlord endpoint doesn't give users directly without a room assignment. 
    // Wait, the landlord assignTenant API uses user_id and room_id.
    // For simplicity, we just use standard text inputs or fetch if available.
    // If landlord has tenants, they are in `/landlord/tenants`
    api.get('/landlord/rooms').then(r => setRooms(r.data));
    // To create a contract, tenant_id refers to the `tenants` table ID.
    api.get('/landlord/tenants').then(r => setTenants(r.data));
  }, []);

  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const submit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await onSave(form); onClose(); }
    catch(err) { alert(err.response?.data?.error || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Tenant & Room Assignment</label>
        <select required value={form.tenant_id} onChange={e=>{
          const t = tenants.find(x => x.tenant_id.toString() === e.target.value);
          if(t) {
            setForm({...form, tenant_id: t.tenant_id, room_id: t.room_id});
          }
        }} className="input-base bg-white">
          <option value="">Select a Tenant...</option>
          {tenants.map(t => (
            <option key={t.tenant_id} value={t.tenant_id}>
              {t.tenant_name} ({t.room_name})
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
          <input required type="date" value={form.start_date.substring(0,10)} onChange={e=>set('start_date',e.target.value)} className="input-base" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">End Date</label>
          <input required type="date" value={form.end_date.substring(0,10)} onChange={e=>set('end_date',e.target.value)} className="input-base" />
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
        <select value={form.status} onChange={e=>set('status',e.target.value)} className="input-base bg-white">
          <option value="active">Active</option>
          <option value="expired">Expired</option>
          <option value="terminated">Terminated</option>
        </select>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Contract'}
        </button>
      </div>
    </form>
  );
};

const Contracts = () => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editContract, setEditContract] = useState(null);

  const fetch = async () => {
    try { const r = await api.get('/contracts'); setContracts(r.data); }
    catch {} finally { setLoading(false); }
  };
  useEffect(() => { fetch(); }, []);

  const handleCreate = (form) => api.post('/contracts', form).then(fetch);
  const handleEdit   = (form) => api.put(`/contracts/${editContract.id}`, form).then(fetch);
  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this contract?')) {
      await api.delete(`/contracts/${id}`);
      fetch();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Contracts</h1>
          <p className="text-sm text-slate-400 mt-0.5">{contracts.length} active lease agreement{contracts.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> New Contract
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_,i) => <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      ) : contracts.length === 0 ? (
        <div className="card py-20 text-center">
          <FileText className="w-10 h-10 text-slate-200 mx-auto mb-4" />
          <p className="font-semibold text-slate-700">No contracts yet</p>
          <p className="text-sm text-slate-400 mt-1 mb-6">Create a lease agreement for your tenants.</p>
          <button onClick={() => setShowAdd(true)} className="btn-primary mx-auto">
            <Plus className="w-4 h-4" /> Create Contract
          </button>
        </div>
      ) : (
        <div className="card divide-y divide-slate-100">
          {contracts.map(c => (
            <div key={c.id} className="flex items-center justify-between px-6 py-5 hover:bg-slate-50 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">
                    {c.tenant_name} <span className="text-slate-400 font-normal ml-1">({c.room_name})</span>
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-sm text-slate-500">
                    <p>Start: <span className="font-medium text-slate-700">{new Date(c.start_date).toLocaleDateString()}</span></p>
                    <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                    <p>End: <span className="font-medium text-slate-700">{new Date(c.end_date).toLocaleDateString()}</span></p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className={`badge-${c.status === 'active' ? 'green' : c.status === 'expired' ? 'orange' : 'gray'} capitalize`}>
                  {c.status}
                </span>
                <div className="flex gap-2">
                  <button onClick={() => setEditContract(c)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(c.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="New Contract">
        <ContractForm onSave={handleCreate} onClose={() => setShowAdd(false)} />
      </Modal>
      <Modal isOpen={!!editContract} onClose={() => setEditContract(null)} title="Edit Contract">
        {editContract && <ContractForm init={editContract} onSave={handleEdit} onClose={() => setEditContract(null)} />}
      </Modal>
    </div>
  );
};

export default Contracts;
