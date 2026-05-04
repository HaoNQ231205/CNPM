import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card, CardContent } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { SkeletonCard } from '../../components/ui/Skeleton';
import { BarChart3, TrendingUp } from 'lucide-react';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/landlord/reports')
      .then(res => setReports(res.data))
      .finally(() => setLoading(false));
  }, []);

  const total = reports.reduce((s, r) => s + Number(r.revenue), 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Financial Reports</h2>
        <p className="text-sm text-gray-500 mt-1">Monthly revenue collection analytics.</p>
      </div>

      {/* Total Summary */}
      {!loading && reports.length > 0 && (
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-8 text-white relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-10">
            <BarChart3 className="w-48 h-48" />
          </div>
          <p className="text-sm font-semibold text-blue-200 uppercase tracking-wider mb-2">All-Time Revenue</p>
          <p className="text-5xl font-extrabold leading-none">{(total / 1e6).toFixed(2)}M</p>
          <p className="text-blue-200 mt-1">VND collected across {reports.length} month{reports.length !== 1 ? 's' : ''}</p>
        </div>
      )}

      {/* Monthly breakdown */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : reports.length === 0 ? (
        <Card>
          <EmptyState icon={BarChart3} title="No revenue data yet" description="Revenue will appear here once tenants start paying invoices." />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {reports.map((report, idx) => (
            <Card key={idx} className="relative overflow-hidden border-t-4 border-t-blue-500">
              <CardContent className="p-6">
                <div className="absolute top-4 right-4 text-gray-100">
                  <TrendingUp className="w-12 h-12" />
                </div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">{report.month}</p>
                <p className="text-3xl font-extrabold text-gray-900 leading-none">
                  {Number(report.revenue).toLocaleString()}
                </p>
                <p className="text-sm text-gray-400 mt-1">VND collected</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Reports;
