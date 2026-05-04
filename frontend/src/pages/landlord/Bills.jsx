import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Modal } from '../../components/ui/Modal';
import { FileText, Eye, Zap, Droplets, Home as HomeIcon, Trash2 } from 'lucide-react';

const Bills = () => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [viewBill, setViewBill] = useState(null);

  const fetchBills = () => {
    api.get('/landlord/bills')
      .then(r => setBills(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBills();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc muốn xóa hóa đơn này? Hành động này không thể hoàn tác.')) {
      try {
        await api.delete(`/landlord/bills/${id}`);
        fetchBills();
      } catch (err) {
        alert(err.response?.data?.error || 'Xóa thất bại');
      }
    }
  };

  const filtered = filter === 'all' ? bills : bills.filter(b => b.status === filter);

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hóa đơn</h1>
          <p className="text-sm text-slate-400 mt-0.5">{bills.length} tổng · {bills.filter(b=>b.status==='unpaid').length} chưa thanh toán</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 p-1 bg-slate-100 rounded-xl w-fit">
        {[{k:'all',l:'Tất cả'},{k:'paid',l:'Đã thanh toán'},{k:'unpaid',l:'Chưa thanh toán'}].map(f => (
          <button key={f.k} onClick={() => setFilter(f.k)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors
              ${filter === f.k ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
            {f.l}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_,i) => <div key={i} className="h-20 bg-slate-100 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="card py-20 text-center">
          <FileText className="w-10 h-10 text-slate-200 mx-auto mb-4" />
          <p className="font-semibold text-slate-700">Không tìm thấy hóa đơn</p>
          <p className="text-sm text-slate-400 mt-1">Nhập chỉ số điện nước để tạo hóa đơn.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-slate-50 text-xs font-bold text-slate-500 uppercase tracking-wider border-b border-slate-100">
            <div className="col-span-3">Người thuê</div>
            <div className="col-span-2 text-center">Tiền phòng</div>
            <div className="col-span-2 text-center">Tiền điện</div>
            <div className="col-span-2 text-center">Tiền nước</div>
            <div className="col-span-2 text-right">Tổng cộng</div>
            <div className="col-span-1 text-center">Thao tác</div>
          </div>
          {/* Table Body */}
          {filtered.map(bill => {
            const roomPrice = Number(bill.total) - Number(bill.electricity) - Number(bill.water);
            return (
              <div key={bill.id} className="grid grid-cols-12 gap-4 items-center px-6 py-4 border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                <div className="col-span-3 flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-slate-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{bill.tenant_name}</p>
                    <p className="text-xs text-slate-400">{bill.room_name} · {bill.month}</p>
                  </div>
                </div>
                <div className="col-span-2 text-center text-sm font-medium text-slate-700">
                  {roomPrice.toLocaleString()} <span className="text-xs text-slate-400">đ</span>
                </div>
                <div className="col-span-2 text-center text-sm font-medium text-amber-600">
                  ⚡ {Number(bill.electricity).toLocaleString()} <span className="text-xs text-slate-400">đ</span>
                </div>
                <div className="col-span-2 text-center text-sm font-medium text-blue-600">
                  💧 {Number(bill.water).toLocaleString()} <span className="text-xs text-slate-400">đ</span>
                </div>
                <div className="col-span-2 text-right">
                  <p className="text-sm font-bold text-slate-900">{Number(bill.total).toLocaleString()} đ</p>
                  <span className={bill.status === 'paid' ? 'badge-green text-xs' : 'badge-red text-xs'}>
                    {bill.status === 'paid' ? '✓ Đã TT' : '⚠ Chưa TT'}
                  </span>
                </div>
                <div className="col-span-1 text-center flex items-center justify-center gap-1">
                  <button onClick={() => setViewBill({...bill, roomPrice})} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors" title="Xem chi tiết">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(bill.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="Xóa hóa đơn">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal chi tiết hóa đơn */}
      <Modal isOpen={!!viewBill} onClose={() => setViewBill(null)} title="Chi tiết hóa đơn" size="md">
        {viewBill && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{viewBill.tenant_name}</h3>
                <p className="text-sm text-slate-400">{viewBill.room_name} — Tháng {viewBill.month}</p>
              </div>
              <span className={viewBill.status === 'paid' ? 'badge-green' : 'badge-red'}>
                {viewBill.status === 'paid' ? '✓ Đã thanh toán' : '⚠ Chưa thanh toán'}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                    <HomeIcon className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Tiền phòng</p>
                    <p className="text-xs text-slate-400">Giá thuê hàng tháng</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-slate-900">{viewBill.roomPrice?.toLocaleString()} đ</p>
              </div>
              <div className="flex items-center justify-between p-4 bg-amber-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Tiền điện</p>
                    <p className="text-xs text-slate-400">Chi phí điện trong tháng</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-amber-600">{Number(viewBill.electricity).toLocaleString()} đ</p>
              </div>
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                    <Droplets className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Tiền nước</p>
                    <p className="text-xs text-slate-400">Chi phí nước trong tháng</p>
                  </div>
                </div>
                <p className="text-sm font-bold text-blue-600">{Number(viewBill.water).toLocaleString()} đ</p>
              </div>
            </div>

            {/* Total */}
            <div className="flex items-center justify-between p-5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl text-white">
              <p className="font-semibold">TỔNG CỘNG</p>
              <p className="text-2xl font-extrabold">{Number(viewBill.total).toLocaleString()} đ</p>
            </div>

            <button onClick={() => setViewBill(null)} className="btn-outline w-full">Đóng</button>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Bills;
