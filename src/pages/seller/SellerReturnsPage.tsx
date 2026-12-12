import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INITIAL_SELLER_RETURNS, type SellerReturnRequest } from '../../data/mockSellerData';
import { StatusBadge } from '../../components/common/StatusBadge';
import { formatINR } from '../../utils/format';

export const SellerReturnsPage: React.FC = () => {
  const { showToast } = useApp();
  const [returns, setReturns] = useState<SellerReturnRequest[]>(INITIAL_SELLER_RETURNS);
  const [responseMap, setResponseMap] = useState<Record<string, string>>({});

  const updateReturn = (
    id: string,
    status: SellerReturnRequest['status'],
    refundStatus: SellerReturnRequest['refundStatus']
  ) => {
    setReturns((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              refundStatus,
              sellerResponse: responseMap[id] || r.sellerResponse || `Marked ${status} by seller.`,
            }
          : r
      )
    );
    showToast(`Return ${id} marked ${status}`);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#E4EBE6] p-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#FF9F1C] flex items-center justify-center">
          <RotateCcw className="w-5 h-5" />
        </div>
        <div>
          <h2 className="font-display font-bold text-lg text-[#172B4D]">
            Returns, Refunds & Disputes
          </h2>
          <p className="text-xs text-[#66756D]">
            Inspect customer evidence, respond to requests, approve/reject returns, and track demo refunds.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {returns.map((ret) => (
          <div key={ret.id} className="bg-white rounded-2xl border border-[#E4EBE6] p-5 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-sm text-[#172B4D]">{ret.id}</span>
                <span className="text-xs text-[#66756D]">Order: {ret.orderId}</span>
                <StatusBadge status={ret.status} />
              </div>
              <div className="font-bold text-sm text-[#172B4D]">{formatINR(ret.amount)}</div>
            </div>

            <div className="text-xs space-y-1 bg-[#F7F9F7] p-3.5 rounded-xl border border-[#E4EBE6]">
              <div>
                <strong>Product:</strong> {ret.productName} ({ret.customerName})
              </div>
              <div>
                <strong>Reason:</strong> {ret.reason}
              </div>
              <div>
                <strong>Evidence:</strong> {ret.evidenceNote}
              </div>
              <div>
                <strong>Refund Status:</strong> {ret.refundStatus}
              </div>
              {ret.sellerResponse && (
                <div className="text-[#168A55]">
                  <strong>Seller Response:</strong> {ret.sellerResponse}
                </div>
              )}
            </div>

            {ret.status === 'Pending' && (
              <div className="space-y-2 pt-1">
                <input
                  type="text"
                  value={responseMap[ret.id] || ''}
                  onChange={(e) =>
                    setResponseMap((prev) => ({ ...prev, [ret.id]: e.target.value }))
                  }
                  placeholder="Write seller response or dispute note..."
                  className="w-full border border-[#E4EBE6] rounded-xl px-3.5 py-2 text-xs"
                />
                <div className="flex flex-wrap gap-2 justify-end">
                  <button
                    onClick={() => updateReturn(ret.id, 'Disputed', 'Pending')}
                    className="px-3.5 py-2 rounded-xl border border-amber-300 text-[#D97706] text-xs font-semibold cursor-pointer"
                  >
                    Open Dispute
                  </button>
                  <button
                    onClick={() => updateReturn(ret.id, 'Rejected', 'Not Applicable')}
                    className="px-3.5 py-2 rounded-xl border border-rose-200 text-[#DC2626] text-xs font-semibold cursor-pointer"
                  >
                    Reject Return
                  </button>
                  <button
                    onClick={() => updateReturn(ret.id, 'Approved', 'Completed')}
                    className="px-4 py-2 rounded-xl bg-[#168A55] hover:bg-[#116B45] text-white text-xs font-semibold cursor-pointer"
                  >
                    Approve & Issue Demo Refund
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
