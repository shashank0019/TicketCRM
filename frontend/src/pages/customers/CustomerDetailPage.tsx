import React, { useState, useEffect } from 'react';
import { customersApi } from '../../api/customers.api';
import { Customer, Role } from '../../types';
import { useAuth } from '../../auth/AuthContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { CustomerForm } from '../../components/forms/CustomerForm';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  FileSpreadsheet,
  PlusCircle,
  AlertCircle,
  Clock,
  Edit2,
  X,
} from 'lucide-react';

interface CustomerDetailPageProps {
  id: number;
}

export const CustomerDetailPage: React.FC<CustomerDetailPageProps> = ({ id }) => {
  const { user: authUser } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New follow-up note state
  const [note, setNote] = useState('');
  const [followupLoading, setFollowupLoading] = useState(false);
  const [followupError, setFollowupError] = useState<string | null>(null);

  // Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const fetchCustomerDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await customersApi.findById(id);
      setCustomer(res);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load customer profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomerDetails();
  }, [id]);

  const handleAddFollowup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) {
      setFollowupError('Note cannot be blank.');
      return;
    }

    setFollowupError(null);
    setFollowupLoading(true);
    try {
      await customersApi.addFollowup(id, note);
      setNote('');
      fetchCustomerDetails(); // Refresh profile timeline
    } catch (err: any) {
      setFollowupError(err.response?.data?.error?.message || 'Failed to log follow-up note.');
    } finally {
      setFollowupLoading(false);
    }
  };

  const handleEditSubmit = async (formData: any) => {
    setFormLoading(true);
    setEditError(null);
    try {
      await customersApi.update(id, formData);
      setFormOpen(false);
      fetchCustomerDetails(); // Refresh customer profile details
    } catch (err: any) {
      setEditError(err.response?.data?.error?.message || 'Failed to update customer details.');
      throw err;
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs font-semibold">Retrieving CRM data...</span>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
        <span>{error || 'Customer not found.'}</span>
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

  const canWrite = authUser?.role === Role.ADMIN || authUser?.role === Role.SALES;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <a
          href="#customers"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Customer Directory</span>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 h-fit">
          <div className="border-b border-slate-100 pb-5">
            <div className="flex items-center justify-between gap-3 mb-2">
              <h2 className="text-xl font-bold text-slate-800 tracking-tight leading-tight">
                {customer.businessName}
              </h2>
              {canWrite && (
                <button
                  onClick={() => {
                    setEditError(null);
                    setFormOpen(true);
                  }}
                  className="p-1.5 text-slate-400 hover:text-primary-650 hover:bg-slate-100 rounded-lg transition shrink-0"
                  title="Edit Customer Profile"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <StatusBadge value={customer.customerType} />
              <StatusBadge value={customer.status} />
            </div>
          </div>

          <div className="space-y-4">
            {/* Person */}
            <div className="flex gap-3 text-sm">
              <User className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Contact Person
                </span>
                <span className="font-semibold text-slate-700">{customer.name}</span>
              </div>
            </div>

            {/* Mobile */}
            <div className="flex gap-3 text-sm">
              <Phone className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Phone Number
                </span>
                <span className="font-semibold text-slate-700">{customer.mobile}</span>
              </div>
            </div>

            {/* Email */}
            <div className="flex gap-3 text-sm">
              <Mail className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Email Address
                </span>
                <span className="font-semibold text-slate-700 truncate block max-w-[200px]">
                  {customer.email}
                </span>
              </div>
            </div>

            {/* GSTIN */}
            <div className="flex gap-3 text-sm">
              <FileSpreadsheet className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  GST Registration
                </span>
                <span className="font-mono font-bold text-slate-700 uppercase">
                  {customer.gstNumber || 'Unregistered (Consumer)'}
                </span>
              </div>
            </div>

            {/* Address */}
            <div className="flex gap-3 text-sm">
              <MapPin className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Business Address
                </span>
                <span className="text-slate-600 leading-relaxed block text-xs whitespace-pre-line">
                  {customer.address}
                </span>
              </div>
            </div>

            {/* Follow Up */}
            <div className="flex gap-3 text-sm border-t border-slate-100 pt-4">
              <Calendar className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Last Touchpoint Date
                </span>
                <span className="font-semibold text-slate-700">
                  {customer.followUpDate ? formattedDate(customer.followUpDate) : 'No recorded activity'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline & Follow-ups */}
        <div className="lg:col-span-2 space-y-6">
          {/* New follow-up logger */}
          {canWrite && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-4">
                <PlusCircle className="w-4.5 h-4.5 text-primary-500" />
                Log Customer Interaction Note
              </h3>

              {followupError && (
                <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{followupError}</span>
                </div>
              )}

              <form onSubmit={handleAddFollowup} className="space-y-4">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  required
                  placeholder="Record summary of the call, visit or client requirement..."
                  className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                ></textarea>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={followupLoading}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-lg text-sm transition disabled:opacity-50"
                  >
                    {followupLoading ? 'Saving...' : 'Add Note to Timeline'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Follow-up timeline */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-5">
            <h3 className="font-bold text-slate-800 text-sm border-b border-slate-100 pb-3">
              CRM Activity Timeline
            </h3>

            {customer.followUps && customer.followUps.length === 0 ? (
              <p className="text-slate-400 text-xs text-center py-8">
                No touchpoint activity has been logged for this customer.
              </p>
            ) : (
              <div className="relative border-l-2 border-slate-150 pl-5 space-y-6 ml-2 text-xs">
                {customer.followUps?.map((fup) => (
                  <div key={fup.id} className="relative">
                    {/* Time icon indicator */}
                    <span className="absolute -left-[27px] top-0 bg-white border border-slate-200 text-slate-400 rounded-full w-5 h-5 flex items-center justify-center">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                    </span>
                    <div className="flex flex-col bg-slate-50 border border-slate-200/50 rounded-xl p-4">
                      <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">
                        <span>Logged by {fup.createdBy?.name || 'Staff'}</span>
                        <span>{formattedDate(fup.createdAt)}</span>
                      </div>
                      <p className="text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">
                        {fup.note}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Drawer Modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => setFormOpen(false)}
          ></div>

          {/* Drawer container */}
          <div className="bg-white w-full max-w-2xl h-screen relative z-10 p-8 shadow-2xl flex flex-col justify-between overflow-y-auto border-l border-slate-100">
            <div>
              <div className="flex items-center justify-between mb-8 border-b border-slate-100 pb-4">
                <h3 className="text-xl font-black text-slate-800">
                  Edit Customer Profile
                </h3>
                <button
                  onClick={() => setFormOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {editError && (
                <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
                  <span>{editError}</span>
                </div>
              )}

              <CustomerForm
                initialData={customer}
                onSubmit={handleEditSubmit}
                onCancel={() => setFormOpen(false)}
                loading={formLoading}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
