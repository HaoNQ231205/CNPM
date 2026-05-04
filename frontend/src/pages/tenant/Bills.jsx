import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';
import { CreditCard, FileText, CheckCircle, Loader2, Zap, Droplets, Home as HomeIcon } from 'lucide-react';

const Bills = () => {
  const [bills, setBills]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [paying, setPaying]   = useState(false);
  const [toast, setToast]     = useState('');

  const fetch = () => api.get('/tenant/my-bills')
    .then(r => setBills(r.data)).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { fetch(); }, []);

  const handlePay = async () => {
    setPaying(true);
    try {
      await api.post('/tenant/pay', { bill_id: selected.id, method: 'Bank Transfer' });
      setSelected(null);
      setToast(`Hóa đơn tháng ${selected.month} đã thanh toán!`);
      setTimeout(() => setToast(''), 4000);
      fetch();
    } catch (err) { alert(err.response?.data?.error || 'Thanh toán thất bại.'); }
    finally { setPaying(false); }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hóa đơn của tôi</h1>
        <p className="text-sm text-slate-400 mt-0.5">{bills.filter(b=>b.status==='unpaid').length} hóa đơn chưa thanh toán</p>
      </div>

      {toast && (
        <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-5 py-4 animate-fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-600" />
          <p className="text-sm font-medium text-emerald-800">{toast}</p>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_,i)=><div key={i} className="h-32 bg-slate-100 rounded-xl animate-pulse"/>)}
        </div>
      ) : bills.length === 0 ? (
        <div className="card py-20 text-center">
          <FileText className="w-10 h-10 text-slate-200 mx-auto mb-4"/>
          <p className="font-semibold text-slate-700">Chưa có hóa đơn</p>
          <p className="text-sm text-slate-400 mt-1">Hóa đơn sẽ xuất hiện khi chủ trọ tạo.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bills.map(bill => {
            const roomPrice = Number(bill.total) - Number(bill.electricity) - Number(bill.water);
            return (
              <div key={bill.id}
                className={`card p-0 overflow-hidden ${bill.status === 'unpaid' ? 'border-l-4 border-l-red-400' : ''}`}>
                {/* Header */}
                <div className="flex items-center justify-between px-5 py-3 bg-slate-50 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-900">Tháng {bill.month}</p>
                    <span className={bill.status === 'paid' ? 'badge-green' : 'badge-red'}>
                      {bill.status === 'paid' ? '✓ Đã TT' : '⚠ Chưa TT'}
                    </span>
                  </div>
                  <p className="text-lg font-extrabold text-slate-900">{Number(bill.total).toLocaleString()} <span className="text-xs font-normal text-slate-400">đ</span></p>
                </div>
                {/* Breakdown */}
                <div className="px-5 py-4 space-y-3">
                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
                        <HomeIcon className="w-3.5 h-3.5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Tiền phòng</p>
                        <p className="font-semibold text-slate-900">{roomPrice.toLocaleString()} đ</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center">
                        <Zap className="w-3.5 h-3.5 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Tiền điện</p>
                        <p className="font-semibold text-amber-600">{Number(bill.electricity).toLocaleString()} đ</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <div className="w-7 h-7 rounded-lg bg-cyan-50 flex items-center justify-center">
                        <Droplets className="w-3.5 h-3.5 text-cyan-600" />
                      </div>
                      <div>
                        <p className="text-xs text-slate-400">Tiền nước</p>
                        <p className="font-semibold text-blue-600">{Number(bill.water).toLocaleString()} đ</p>
                      </div>
                    </div>
                  </div>
                </div>
                {/* Pay button */}
                {bill.status === 'unpaid' && (
                  <div className="px-5 pb-4">
                    <button onClick={() => setSelected({...bill, roomPrice})} className="btn-primary w-full py-3">
                      <CreditCard className="w-4 h-4" /> Thanh toán ngay
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal xác nhận thanh toán */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Xác nhận thanh toán" size="sm">
        {selected && (
          <div className="space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-sm">
                <div className="flex items-center gap-2 text-slate-600">
                  <HomeIcon className="w-4 h-4" /> Tiền phòng
                </div>
                <span className="font-semibold text-slate-900">{selected.roomPrice?.toLocaleString()} đ</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-amber-50 rounded-xl text-sm">
                <div className="flex items-center gap-2 text-amber-700">
                  <Zap className="w-4 h-4" /> Tiền điện
                </div>
                <span className="font-semibold text-amber-700">{Number(selected.electricity).toLocaleString()} đ</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-xl text-sm">
                <div className="flex items-center gap-2 text-blue-700">
                  <Droplets className="w-4 h-4" /> Tiền nước
                </div>
                <span className="font-semibold text-blue-700">{Number(selected.water).toLocaleString()} đ</span>
              </div>
              <div className="flex justify-between p-4 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl text-white font-bold">
                <span>TỔNG CỘNG</span>
                <span className="text-xl">{Number(selected.total).toLocaleString()} đ</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 text-center">Thanh toán qua Chuyển khoản. Thao tác không thể hoàn tác.</p>
            <div className="flex gap-3">
              <button onClick={() => setSelected(null)} className="btn-outline flex-1">Hủy</button>
              <button onClick={handlePay} disabled={paying} className="btn-primary flex-1">
                {paying ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CreditCard className="w-4 h-4" /> Thanh toán</>}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Bills;
