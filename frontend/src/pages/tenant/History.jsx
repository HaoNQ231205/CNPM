import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Card, CardHeader } from '../../components/ui/Card';
import { Table, TableRow, TableCell, Badge } from '../../components/ui/Table';
import { EmptyState } from '../../components/ui/EmptyState';
import { SkeletonTable } from '../../components/ui/Skeleton';
import { Clock } from 'lucide-react';
import { CardContent } from '../../components/ui/Card';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tenant/payment-history')
      .then(res => setHistory(res.data))
      .catch(() => setHistory([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Payment History</h2>
        <p className="text-sm text-gray-500 mt-1">All your completed payment transactions.</p>
      </div>

      <Card>
        <CardHeader title="Transaction History" />
        {loading ? (
          <CardContent><SkeletonTable /></CardContent>
        ) : history.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No payment history"
            description="Your completed payments will appear here."
          />
        ) : (
          <Table
            headers={['Date Paid', 'Invoice Month', 'Amount', 'Method', 'Status']}
            data={history}
            renderRow={(item, idx) => (
              <TableRow key={idx}>
                <TableCell>{item.paid_at ? new Date(item.paid_at).toLocaleDateString('vi-VN') : '—'}</TableCell>
                <TableCell className="font-medium text-gray-900">{item.month}</TableCell>
                <TableCell className="font-semibold">{Number(item.total).toLocaleString()} <span className="text-xs text-gray-400 font-normal">VND</span></TableCell>
                <TableCell>{item.method || 'Bank Transfer'}</TableCell>
                <TableCell><Badge color="green">✓ Completed</Badge></TableCell>
              </TableRow>
            )}
          />
        )}
      </Card>
    </div>
  );
};

export default History;
