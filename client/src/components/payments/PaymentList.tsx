import React, { useEffect, useState } from 'react';
import { IndianRupee, CheckCircle2 } from 'lucide-react';
import { supplierApi, formatRupees } from '../../utils/api';
import type { PaymentRecord } from '../../types/graingo';
import { LedgerCard, EmptyState } from '../shared/GrainGoPrimitives';

interface PaymentsResponse {
  payments: PaymentRecord[];
  totalCollected: number;
  totalPending: number;
}

const PaymentList: React.FC = () => {
  const [data, setData] = useState<PaymentsResponse>({
    payments: [],
    totalCollected: 0,
    totalPending: 0,
  });
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadPayments = async () => {
    setLoading(true);
    try {
      const res = await supplierApi.get<PaymentsResponse>('/payments');
      setData(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const handleMarkCollected = async (paymentId: string) => {
    setBusyId(paymentId);
    try {
      await supplierApi.put(`/payments/${paymentId}/collect`);
      await loadPayments();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-secondary">
          Collections Ledger
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-on-surface">
          Payments &amp; Settlements
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-surface-container-lowest border border-outline rounded p-4">
          <p className="text-xs font-bold text-on-surface-variant">Total Collected</p>
          <p className="font-mono-tabular text-2xl font-bold text-primary mt-1">
            {formatRupees(data.totalCollected)}
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline rounded p-4">
          <p className="text-xs font-bold text-on-surface-variant">Pending Counter Collection</p>
          <p className="font-mono-tabular text-2xl font-bold text-secondary mt-1">
            {formatRupees(data.totalPending)}
          </p>
        </div>
      </div>

      <LedgerCard title={`Payment Entries (${data.payments.length})`}>
        {loading ? (
          <p className="text-xs text-on-surface-variant py-6 text-center">Loading payments...</p>
        ) : data.payments.length === 0 ? (
          <EmptyState
            icon={<IndianRupee className="w-6 h-6" />}
            title="No payment entries yet"
            description="Grinding and readymade atta order payments will appear here automatically."
          />
        ) : (
          <div className="divide-y divide-outline-variant">
            {data.payments.map((p) => (
              <div
                key={p._id}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-on-surface">
                    {p.customer?.name}{' '}
                    <span className="font-mono-tabular text-xs font-normal text-on-surface-variant">
                      ({p.customer?.phone})
                    </span>
                  </p>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    {p.notes || p.paymentType.replace(/_/g, ' ')} ·{' '}
                    <span className="uppercase font-bold">{p.paymentMethod}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono-tabular text-sm font-bold text-on-surface">
                    {formatRupees(p.amount)}
                  </span>
                  {p.status === 'completed' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-surface-variant text-primary border border-primary/30">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Collected
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busyId === p._id}
                      onClick={() => handleMarkCollected(p._id)}
                      className="px-3 py-1.5 rounded bg-primary text-on-primary text-xs font-bold hover:bg-primary-container cursor-pointer"
                    >
                      Mark Collected
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </LedgerCard>
    </div>
  );
};

export default PaymentList;
