import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';
import { Bell, Plus, Loader2 } from 'lucide-react';

const NotificationForm = ({ onSave, onClose }) => {
  const [form, setForm] = useState({ title: '', content: '', user_id: '' });
  const [saving, setSaving] = useState(false);
  const [tenants, setTenants] = useState([]);

  useEffect(() => {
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
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Recipient (Tenant)</label>
        <select required value={form.user_id} onChange={e=>set('user_id',e.target.value)} className="input-base bg-white">
          <option value="">Select a Tenant...</option>
          {tenants.map(t => (
            <option key={t.user_id} value={t.user_id}>
              {t.tenant_name} ({t.room_name})
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Title</label>
        <input required value={form.title} onChange={e=>set('title',e.target.value)} className="input-base" placeholder="e.g. Rent Reminder" />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Content</label>
        <textarea required value={form.content} onChange={e=>set('content',e.target.value)} className="input-base min-h-[100px]" placeholder="Type your message here..."></textarea>
      </div>
      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
        <button type="submit" className="btn-primary flex-1" disabled={saving}>
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Notification'}
        </button>
      </div>
    </form>
  );
};

const Notifications = () => {
  const [showAdd, setShowAdd] = useState(false);

  const handleCreate = async (form) => {
    await api.post('/notifications', form);
    alert('Notification sent successfully!');
  };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-400 mt-0.5">Send messages to your tenants</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary">
          <Plus className="w-4 h-4" /> Send Notification
        </button>
      </div>

      <div className="card py-20 text-center">
        <Bell className="w-10 h-10 text-slate-200 mx-auto mb-4" />
        <p className="font-semibold text-slate-700">Manage Announcements</p>
        <p className="text-sm text-slate-400 mt-1 mb-6">You can broadcast messages to tenants.</p>
        <button onClick={() => setShowAdd(true)} className="btn-primary mx-auto">
          <Plus className="w-4 h-4" /> Send Message
        </button>
      </div>

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Send Notification">
        <NotificationForm onSave={handleCreate} onClose={() => setShowAdd(false)} />
      </Modal>
    </div>
  );
};

export default Notifications;
