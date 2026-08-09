import React, { useState, useEffect } from 'react';
import { customersApi } from '../../api/customers.api';
import { Customer, CustomerStatus, CustomerType, PaginatedResponse } from '../../types';
import { SearchInput } from '../../components/common/SearchInput';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { CustomerForm } from '../../components/forms/CustomerForm';
import { useAuth } from '../../auth/AuthContext';
import { Role } from '../../types';
import { UserPlus, Edit2, Eye, X, AlertCircle } from 'lucide-react';

const isTodayOrOverdue = (dateStr: string | null) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const today = new Date();
  const dDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return dDate <= todayDate;
};

export const CustomerListPage: React.FC = () => {
  const { user: authUser } = useAuth();
  
  // List State
  const [data, setData] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginatedResponse<Customer>['meta']>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  // Filters State
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState<CustomerStatus | undefined>(undefined);
  const [type, setType] = useState<CustomerType | undefined>(undefined);

  // Modal State
  const [formOpen, setFormOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPagination((prev) => ({ ...prev, page: 1 }));
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch Customers
  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await customersApi.findAll({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch || undefined,
        status,
        type,
      });
      setData(res.data);
      setPagination(res.meta);
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [pagination.page, debouncedSearch, status, type]);

  const handleFormSubmit = async (formData: any) => {
    setFormLoading(true);
    try {
      if (editingCustomer) {
        await customersApi.update(editingCustomer.id, formData);
      } else {
        await customersApi.create(formData);
      }
      setFormOpen(false);
      setEditingCustomer(null);
      fetchCustomers();
    } catch (err) {
      console.error('Form submit failed:', err);
      throw err;
    } finally {
      setFormLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingCustomer(null);
    setFormOpen(true);
  };

  const openEditModal = (customer: Customer, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingCustomer(customer);
    setFormOpen(true);
  };

  const columns = [
    {
      header: 'Trade Name / Client',
      accessor: (row: Customer) => (
        <div>
          <a
            href={`#customers/${row.id}`}
            className="font-bold text-slate-800 hover:text-primary-600 hover:underline block"
          >
            {row.businessName}
          </a>
          <span className="text-xs text-slate-400 font-medium block mt-0.5">{row.name}</span>
        </div>
      ),
    },
    {
      header: 'Mobile / Email',
      accessor: (row: Customer) => (
        <div>
          <span className="font-semibold text-slate-700 block text-xs">{row.mobile}</span>
          <span className="text-slate-400 block text-xs mt-0.5">{row.email}</span>
        </div>
      ),
    },
    {
      header: 'Type',
      accessor: (row: Customer) => <StatusBadge value={row.customerType} />,
    },
    {
      header: 'Status',
      accessor: (row: Customer) => <StatusBadge value={row.status} />,
    },
    {
      header: 'GST Number',
      accessor: (row: Customer) => (
        <span className="font-mono text-xs text-slate-500 uppercase">
          {row.gstNumber || 'Unregistered'}
        </span>
      ),
    },
    {
      header: 'Follow-up Date',
      accessor: (row: Customer) => {
        if (!row.followUpDate) return <span className="text-slate-400 text-xs font-semibold">No follow-up</span>;
        const isAlert = isTodayOrOverdue(row.followUpDate);
        const formatted = new Date(row.followUpDate).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        return (
          <div className="flex items-center gap-1.5">
            <span className={`text-xs font-semibold ${isAlert ? 'text-amber-600 font-bold' : 'text-slate-650'}`}>
              {formatted}
            </span>
            {isAlert && (
              <span title="Follow-up due/overdue!">
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Actions',
      className: 'text-right',
      accessor: (row: Customer) => {
        const canWrite = authUser?.role === Role.ADMIN || authUser?.role === Role.SALES;
        return (
          <div className="flex justify-end gap-2.5">
            <a
              href={`#customers/${row.id}`}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition"
              title="View CRM Timeline"
            >
              <Eye className="w-4 h-4" />
            </a>
            {canWrite && (
              <button
                onClick={(e) => openEditModal(row, e)}
                className="p-1 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-md transition"
                title="Edit Details"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top action block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <SearchInput value={search} onChange={setSearch} placeholder="Search customers..." />

        <div className="flex items-center gap-3">
          {/* Type Filter */}
          <select
            value={type || ''}
            onChange={(e) => setType(e.target.value ? (e.target.value as CustomerType) : undefined)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">All Customer Types</option>
            <option value={CustomerType.RETAIL}>Retail</option>
            <option value={CustomerType.WHOLESALE}>Wholesale</option>
            <option value={CustomerType.DISTRIBUTOR}>Distributor</option>
          </select>

          {/* Status Filter */}
          <select
            value={status || ''}
            onChange={(e) => setStatus(e.target.value ? (e.target.value as CustomerStatus) : undefined)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">All Statuses</option>
            <option value={CustomerStatus.LEAD}>Lead</option>
            <option value={CustomerStatus.ACTIVE}>Active</option>
            <option value={CustomerStatus.INACTIVE}>Inactive</option>
          </select>

          {(authUser?.role === Role.ADMIN || authUser?.role === Role.SALES) && (
            <button
              onClick={openCreateModal}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-bold text-sm rounded-lg transition flex items-center gap-2 shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add Customer</span>
            </button>
          )}
        </div>
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
        emptyMessage="No customer records matched your query."
      />

      {/* Slide-over Form Overlay Modal */}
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
                  {editingCustomer ? 'Edit Customer Details' : 'Onboard New Customer'}
                </h3>
                <button
                  onClick={() => setFormOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <CustomerForm
                initialData={editingCustomer || undefined}
                onSubmit={handleFormSubmit}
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
