import React, { useState, useEffect } from 'react';
import { challansApi } from '../../api/challans.api';
import { Challan, ChallanStatus, PaginatedResponse, Role } from '../../types';
import { DataTable } from '../../components/common/DataTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../auth/AuthContext';
import { FilePlus, Edit2, Eye } from 'lucide-react';

export const ChallanListPage: React.FC = () => {
  const { user: authUser } = useAuth();
  
  // List State
  const [data, setData] = useState<Challan[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginatedResponse<Challan>['meta']>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  // Filter State
  const [status, setStatus] = useState<ChallanStatus | undefined>(undefined);

  const fetchChallans = async () => {
    try {
      setLoading(true);
      const res = await challansApi.findAll({
        page: pagination.page,
        limit: pagination.limit,
        status,
      });
      setData(res.data);
      setPagination(res.meta);
    } catch (err) {
      console.error('Error fetching challans:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallans();
  }, [pagination.page, status]);

  const columns = [
    {
      header: 'Challan Number',
      accessor: (row: Challan) => (
        <div>
          <a
            href={`#challans/${row.id}`}
            className="font-mono font-bold text-slate-800 hover:text-primary-600 hover:underline block"
          >
            {row.challanNumber}
          </a>
          <span className="text-[10px] text-slate-400 font-medium block mt-0.5">
            Issued: {new Date(row.createdAt).toLocaleDateString()}
          </span>
        </div>
      ),
    },
    {
      header: 'Customer Business Name',
      accessor: (row: Challan) => (
        <div>
          <span className="font-semibold text-slate-700 block text-xs">
            {row.customer?.businessName || 'Loading...'}
          </span>
          <span className="text-slate-400 block text-[10px] mt-0.5">
            Contact: {row.customer?.name || 'Loading...'}
          </span>
        </div>
      ),
    },
    {
      header: 'Total Quantity',
      accessor: (row: Challan) => (
        <span className="font-bold text-slate-800">{row.totalQuantity} items</span>
      ),
    },
    {
      header: 'Status',
      accessor: (row: Challan) => <StatusBadge value={row.status} />,
    },
    {
      header: 'Created By',
      accessor: (row: Challan) => (
        <span className="text-slate-500 text-xs font-semibold">{row.createdBy?.name || 'Staff'}</span>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      accessor: (row: Challan) => {
        const canWrite = authUser?.role === Role.ADMIN || authUser?.role === Role.SALES;
        const isDraft = row.status === ChallanStatus.DRAFT;
        return (
          <div className="flex justify-end gap-2.5">
            <a
              href={`#challans/${row.id}`}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition"
              title="View Details & Confirm"
            >
              <Eye className="w-4 h-4" />
            </a>
            {canWrite && isDraft && (
              <a
                href={`#challans/${row.id}/edit`}
                className="p-1 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-md transition"
                title="Edit Draft Challan"
              >
                <Edit2 className="w-4 h-4" />
              </a>
            )}
          </div>
        );
      },
    },
  ];

  const canCreate = authUser?.role === Role.ADMIN || authUser?.role === Role.SALES;

  return (
    <div className="space-y-6">
      {/* Filters block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div>
          <select
            value={status || ''}
            onChange={(e) => {
              setStatus(e.target.value ? (e.target.value as ChallanStatus) : undefined);
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-primary-500 w-48"
          >
            <option value="">All Challans</option>
            <option value={ChallanStatus.DRAFT}>Draft</option>
            <option value={ChallanStatus.CONFIRMED}>Confirmed</option>
            <option value={ChallanStatus.CANCELLED}>Cancelled</option>
          </select>
        </div>

        {canCreate && (
          <a
            href="#challans/new"
            className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-bold text-sm rounded-lg transition flex items-center gap-2 shadow-sm"
          >
            <FilePlus className="w-4 h-4" />
            <span>Create Challan</span>
          </a>
        )}
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
        emptyMessage="No challan documents found."
      />
    </div>
  );
};
