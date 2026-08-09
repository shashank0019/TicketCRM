import React, { useState, useEffect } from 'react';
import { productsApi } from '../../api/products.api';
import { Product, PaginatedResponse, Role } from '../../types';
import { SearchInput } from '../../components/common/SearchInput';
import { DataTable } from '../../components/common/DataTable';
import { ProductForm } from '../../components/forms/ProductForm';
import { useAuth } from '../../auth/AuthContext';
import { PackagePlus, Edit2, Eye, X, AlertTriangle, CheckCircle } from 'lucide-react';

export const ProductListPage: React.FC = () => {
  const { user: authUser } = useAuth();

  // List State
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginatedResponse<Product>['meta']>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  // Filter State
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [belowMinStock, setBelowMinStock] = useState(false);

  // Modal State
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPagination((prev) => ({ ...prev, page: 1 }));
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await productsApi.findAll({
        page: pagination.page,
        limit: pagination.limit,
        search: debouncedSearch || undefined,
        belowMinStock: belowMinStock || undefined,
      });
      setData(res.data);
      setPagination(res.meta);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [pagination.page, debouncedSearch, belowMinStock]);

  const handleFormSubmit = async (formData: any) => {
    setFormLoading(true);
    try {
      if (editingProduct) {
        await productsApi.update(editingProduct.id, formData);
      } else {
        await productsApi.create(formData);
      }
      setFormOpen(false);
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      console.error('Product form submit failed:', err);
      throw err;
    } finally {
      setFormLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const openEditModal = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingProduct(product);
    setFormOpen(true);
  };

  const columns = [
    {
      header: 'Product Details',
      accessor: (row: Product) => (
        <div>
          <a
            href={`#products/${row.id}`}
            className="font-bold text-slate-800 hover:text-primary-600 hover:underline block"
          >
            {row.name}
          </a>
          <span className="text-xs text-slate-400 font-bold block mt-0.5 uppercase tracking-wider">
            Category: {row.category}
          </span>
        </div>
      ),
    },
    {
      header: 'SKU Code',
      accessor: (row: Product) => (
        <span className="font-mono text-xs font-bold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded">
          {row.sku}
        </span>
      ),
    },
    {
      header: 'Unit Price',
      accessor: (row: Product) => (
        <span className="font-semibold text-slate-800">${row.unitPrice.toFixed(2)}</span>
      ),
    },
    {
      header: 'Current Stock',
      accessor: (row: Product) => {
        const isLow = row.currentStock < row.minStockAlert;
        return (
          <div className="flex items-center gap-2">
            <span
              className={`font-black text-sm ${
                isLow ? 'text-rose-600' : 'text-slate-800'
              }`}
            >
              {row.currentStock} units
            </span>
            {isLow ? (
              <span
                className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full"
                title={`Below min stock alert of ${row.minStockAlert}`}
              >
                <AlertTriangle className="w-3 h-3 text-rose-500" />
                Low Stock
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-250 px-2 py-0.5 rounded-full">
                <CheckCircle className="w-3 h-3 text-emerald-500" />
                Sufficient
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: 'Storage Location',
      accessor: (row: Product) => (
        <span className="text-xs text-slate-500 font-semibold">{row.warehouseLocation}</span>
      ),
    },
    {
      header: 'Actions',
      className: 'text-right',
      accessor: (row: Product) => {
        const canWrite = authUser?.role === Role.ADMIN || authUser?.role === Role.WAREHOUSE;
        return (
          <div className="flex justify-end gap-2.5">
            <a
              href={`#products/${row.id}`}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-md transition"
              title="View Stock Movements Ledger"
            >
              <Eye className="w-4 h-4" />
            </a>
            {canWrite && (
              <button
                onClick={(e) => openEditModal(row, e)}
                className="p-1 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-md transition"
                title="Edit Catalog Details"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  const canWrite = authUser?.role === Role.ADMIN || authUser?.role === Role.WAREHOUSE;

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <SearchInput value={search} onChange={setSearch} placeholder="Search by name or SKU..." />

        <div className="flex items-center gap-4">
          {/* Low Stock Filter */}
          <label className="flex items-center gap-2.5 text-slate-600 text-xs font-semibold cursor-pointer select-none">
            <input
              type="checkbox"
              checked={belowMinStock}
              onChange={(e) => {
                setBelowMinStock(e.target.checked);
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className="w-4.5 h-4.5 text-primary-600 bg-white border-slate-300 rounded focus:ring-primary-500"
            />
            <span>Show Low-Stock Alerts</span>
          </label>

          {canWrite && (
            <button
              onClick={openCreateModal}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-bold text-sm rounded-lg transition flex items-center gap-2 shadow-sm"
            >
              <PackagePlus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
        emptyMessage="No product catalog items matched your query."
      />

      {/* Form Drawer Modal */}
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
                  {editingProduct ? 'Edit Catalog Product' : 'Register New Catalog Product'}
                </h3>
                <button
                  onClick={() => setFormOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <ProductForm
                initialData={editingProduct || undefined}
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
