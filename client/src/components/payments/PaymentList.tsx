import React, { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { supplierApi, formatRupees } from '../../utils/api';
import type { PaymentRecord } from '../../types/graingo';

const PaymentList: React.FC = () => {
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [totalCollected, setTotalCollected] = useState(0);
  const [totalPending, setTotalPending] = useState(0);
  const [loading, setLoading] = useState(true);

  const loadPayments = async () => {
    try {
      const res = await supplierApi.get('/payments');
      setPayments(res.data.payments || []);
      setTotalCollected(res.data.totalCollected || 0);
      setTotalPending(res.data.totalPending || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const markCollected = async (id: string) => {
    await supplierApi.put(`/payments/${id}/collect`);
    await loadPayments();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-bold text-2xl text-on-surface">Payments Ledger</h1>
        <p className="text-sm text-on-surface-variant mt-0.5">
          Track grinding pisai charges and packaged atta collections.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="p-5 rounded border border-outline-variant bg-surface-container-lowest">
          <p className="text-xs font-bold text-on-surface-variant">Collected Total</p>
          <p className="font-mono-tabular text-3xl font-bold text-primary mt-1">{formatRupees(totalCollected)}</p>
        </div>
        <div className="p-5 rounded border border-outline-variant bg-surface-container-lowest">
          <p className="text-xs font-bold text-on-surface-variant">Pending at Counter</p>
          <p className="font-mono-tabular text-3xl font-bold text-secondary mt-1">{formatRupees(totalPending)}</p>
        </div>
      </div>

      <div className="rounded border border-outline bg-surface-container-lowest overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-on-surface-variant">Loading ledger...</div>
        ) : payments.length === 0 ? (
          <div className="p-8 text-center text-sm text-on-surface-variant">No payment entries yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-variant bg-surface-container-low text-xs font-bold text-on-surface-variant">
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant text-sm">
                {payments.map((p) => (
                  <tr key={p._id} className="hover:bg-surface-container-low/40">
                    <td className="py-3.5 px-4 font-mono-tabular text-xs text-on-surface-variant">
                      {new Date(p.paymentDate).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-on-surface">{p.customer?.name}</td>
                    <td className="py-3.5 px-4 text-xs text-on-surface-variant">{p.notes || p.paymentType}</td>
                    <td className="py-3.5 px-4 text-xs uppercase text-on-surface-variant">{p.paymentMethod}</td>
                    <td className="py-3.5 px-4 text-right font-mono-tabular font-bold text-on-surface">
                      {formatRupees(p.amount)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {p.status === 'completed' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Paid
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => markCollected(p._id)}
                          className="px-3 py-1 rounded text-xs font-semibold bg-primary text-on-primary hover:bg-primary-container cursor-pointer"
                        >
                          Mark Collected
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentList;
