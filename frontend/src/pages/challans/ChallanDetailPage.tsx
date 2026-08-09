import React, { useState, useEffect } from 'react';
import { challansApi } from '../../api/challans.api';
import { Challan, ChallanStatus, Role } from '../../types';
import { useAuth } from '../../auth/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import {
  ArrowLeft,
  FileText,
  Layers,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

interface ChallanDetailPageProps {
  id: number;
}

export const ChallanDetailPage: React.FC<ChallanDetailPageProps> = ({ id }) => {
  const { user: authUser } = useAuth();
  const [challan, setChallan] = useState<Challan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal Dialogs state
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchChallanDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      setActionError(null);
      const res = await challansApi.findById(id);
      setChallan(res);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to retrieve challan details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallanDetails();
  }, [id]);

  const handleConfirmChallan = async () => {
    setConfirmModalOpen(false);
    setActionLoading(true);
    setActionError(null);
    try {
      await challansApi.confirm(id);
      fetchChallanDetails();
    } catch (err: any) {
      setActionError(err.response?.data?.error?.message || 'Failed to confirm challan document.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelChallan = async () => {
    setCancelModalOpen(false);
    setActionLoading(true);
    setActionError(null);
    try {
      await challansApi.cancel(id);
      fetchChallanDetails();
    } catch (err: any) {
      setActionError(err.response?.data?.error?.message || 'Failed to cancel challan document.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs font-semibold">Loading challan details...</span>
      </div>
    );
  }

  if (error || !challan) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
        <span>{error || 'Challan not found.'}</span>
      </div>
    );
  }

  const formattedDate = (dStr: string) => {
    return new Date(dStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const totalCost = challan.items?.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) || 0;
  const isDraft = challan.status === ChallanStatus.DRAFT;
  const isConfirmed = challan.status === ChallanStatus.CONFIRMED;

  // Authorization checks
  const canConfirm = authUser && [Role.ADMIN, Role.SALES, Role.WAREHOUSE].includes(authUser.role);
  const canCancel = authUser && [Role.ADMIN, Role.SALES, Role.WAREHOUSE].includes(authUser.role);

  return (
    <div className="space-y-6">
      {/* Navigation and Actions row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <a
          href="#challans"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Challans Directory</span>
        </a>

        {/* Dynamic workflow status actions */}
        <div className="flex items-center gap-3">
          {actionLoading && (
            <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold mr-2">
              <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></div>
              <span>Processing...</span>
            </div>
          )}

          {isDraft && canConfirm && (
            <button
              onClick={() => setConfirmModalOpen(true)}
              disabled={actionLoading}
              className="px-4.5 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm rounded-lg shadow-sm transition"
            >
              Confirm Dispatch
            </button>
          )}

          {isDraft && (
            <a
              href={`#challans/${challan.id}/edit`}
              className="px-4.5 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold text-sm rounded-lg transition"
            >
              Modify Draft
            </a>
          )}

          {(isDraft || isConfirmed) && canCancel && (
            <button
              onClick={() => setCancelModalOpen(true)}
              disabled={actionLoading}
              className="px-4.5 py-2 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold text-sm rounded-lg shadow-sm transition"
            >
              Cancel Challan
            </button>
          )}
        </div>
      </div>

      {/* Action Errors (e.g. stock shortages) */}
      {actionError && (
        <div className="p-4 bg-rose-50 border border-rose-250 text-rose-700 text-xs rounded-xl flex items-start gap-2.5 leading-relaxed shadow-sm">
          <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="font-bold text-sm mb-1 text-rose-800">Operational Blocked</h4>
            <p className="font-medium">{actionError}</p>
          </div>
        </div>
      )}

      {/* Document Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left summary column */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-4">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
              Sales Challan Doc
            </span>
            <h2 className="text-xl font-mono font-black text-slate-800 tracking-tight flex items-center gap-2">
              <FileText className="w-5 h-5 text-slate-400" />
              {challan.challanNumber}
            </h2>
            <div className="mt-3">
              <StatusBadge value={challan.status} />
            </div>
          </div>

          <div className="space-y-4 text-xs">
            {/* Customer info */}
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Client Business Entity
              </span>
              <span className="font-bold text-slate-800 block text-sm">
                {challan.customer?.businessName}
              </span>
              <span className="text-slate-500 block mt-0.5">
                Contact: {challan.customer?.name} ({challan.customer?.mobile})
              </span>
            </div>

            {/* Issued Date */}
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Created Timestamp
              </span>
              <span className="font-semibold text-slate-700 block">
                {formattedDate(challan.createdAt)}
              </span>
            </div>

            {/* Author */}
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                Issued By Officer
              </span>
              <span className="font-semibold text-slate-700 block">
                {challan.createdBy?.name} ({challan.createdBy?.role})
              </span>
            </div>
          </div>
        </div>

        {/* Right Snapshotted Line items list */}
        <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-slate-400" />
              Snapshotted Line Items
            </h3>
            <span className="text-xs font-semibold text-slate-400">
              Total Quantity: <strong className="text-slate-750 font-bold">{challan.totalQuantity} items</strong>
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
                  <th className="px-5 py-3.5">Product Details (SKU)</th>
                  <th className="px-5 py-3.5 text-right">Qty</th>
                  <th className="px-5 py-3.5 text-right">Snapshotted Unit Price</th>
                  <th className="px-5 py-3.5 text-right">Line Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-medium">
                {challan.items?.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-800">{item.name}</div>
                      <div className="font-mono text-[10px] text-slate-400 uppercase mt-0.5">SKU: {item.sku}</div>
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-slate-750">{item.quantity} units</td>
                    <td className="px-5 py-4 text-right text-slate-650">${item.unitPrice.toFixed(2)}</td>
                    <td className="px-5 py-4 text-right font-black text-slate-800">
                      ${(item.unitPrice * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50 font-bold text-slate-800">
                  <td colSpan={3} className="px-5 py-4 text-right text-xs uppercase tracking-wider">
                    Total Estimated Value
                  </td>
                  <td className="px-5 py-4 text-right text-sm font-black text-primary-700">
                    ${totalCost.toFixed(2)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Historical reminder */}
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex gap-3 text-[11px] text-slate-500 leading-relaxed font-medium">
            <HelpCircle className="w-4.5 h-4.5 text-slate-400 shrink-0 mt-0.5" />
            <p>
              Note: This list is an immutable historical snapshot. Changing values inside the product catalog
              later will not affect this document. Rejections during confirmation occur if the catalog’s live inventory
              is below line item quantities.
            </p>
          </div>
        </div>
      </div>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={confirmModalOpen}
        title="Confirm Challan Dispatch"
        message={`Are you sure you want to transition ${challan.challanNumber} to CONFIRMED? This will atomically verify live inventory stock levels and deduct ${challan.totalQuantity} items from stock.`}
        confirmText="Confirm & Deduct Stock"
        onConfirm={handleConfirmChallan}
        onCancel={() => setConfirmModalOpen(false)}
      />

      <ConfirmDialog
        isOpen={cancelModalOpen}
        title="Cancel Challan"
        isDanger={true}
        message={
          isConfirmed
            ? `Are you sure you want to cancel confirmed challan ${challan.challanNumber}? This will reverse the stock movements and RESTORE ${challan.totalQuantity} items to your warehouse inventory.`
            : `Are you sure you want to cancel draft challan ${challan.challanNumber}? This will change the status to cancelled, but no stock changes will occur since it is in draft.`
        }
        confirmText="Yes, Cancel Challan"
        onConfirm={handleCancelChallan}
        onCancel={() => setCancelModalOpen(false)}
      />
    </div>
  );
};
