import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Bell, CheckCircle2 } from 'lucide-react';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    try {
      const r = await api.get('/notifications');
      setNotifications(r.data);
    } catch {} finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch {}
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
        <p className="text-sm text-slate-400 mt-0.5">Messages from your landlord</p>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_,i) => <div key={i} className="h-24 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      ) : notifications.length === 0 ? (
        <div className="card py-20 text-center">
          <Bell className="w-10 h-10 text-slate-200 mx-auto mb-4" />
          <p className="font-semibold text-slate-700">No notifications</p>
          <p className="text-sm text-slate-400 mt-1">You're all caught up!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map(n => (
            <div key={n.id} className={`card p-5 ${n.is_read ? 'bg-slate-50 opacity-75' : 'bg-white border-blue-100 shadow-sm'}`}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${n.is_read ? 'bg-slate-200 text-slate-500' : 'bg-blue-100 text-blue-600'}`}>
                    <Bell className="w-4 h-4" />
                  </div>
                  <h3 className={`font-semibold ${n.is_read ? 'text-slate-700' : 'text-slate-900'}`}>{n.title}</h3>
                </div>
                <span className="text-xs text-slate-400 font-medium">{new Date(n.created_at).toLocaleDateString()}</span>
              </div>
              <p className="text-slate-600 text-sm ml-11 leading-relaxed whitespace-pre-line">{n.content}</p>
              {!n.is_read && (
                <div className="ml-11 mt-4">
                  <button onClick={() => markAsRead(n.id)} className="text-xs font-semibold text-blue-600 flex items-center gap-1.5 hover:text-blue-700">
                    <CheckCircle2 className="w-4 h-4" /> Mark as read
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;
