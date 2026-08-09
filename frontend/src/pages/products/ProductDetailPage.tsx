import React, { useState, useEffect } from 'react';
import { productsApi } from '../../api/products.api';
import { Product, StockMovement, MovementType, Role, PaginatedResponse } from '../../types';
import { useAuth } from '../../auth/AuthContext';
import { DataTable } from '../../components/common/DataTable';
import { ProductForm } from '../../components/forms/ProductForm';
import {
  ArrowLeft,
  Package,
  Barcode,
  DollarSign,
  AlertOctagon,
  MapPin,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  PlusCircle,
  Edit2,
  X,
} from 'lucide-react';

interface ProductDetailPageProps {
  id: number;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({ id }) => {
  const { user: authUser } = useAuth();
  
  // Product details
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Movements state
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [movementsLoading, setMovementsLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginatedResponse<StockMovement>['meta']>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  });

  // Manual stock form state
  const [qty, setQty] = useState<number>(0);
  const [type, setType] = useState<MovementType>(MovementType.IN);
  const [reason, setReason] = useState('');
  const [adjustLoading, setAdjustLoading] = useState(false);
  const [adjustError, setAdjustError] = useState<string | null>(null);

  // Edit modal state
  const [formOpen, setFormOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await productsApi.findById(id);
      setProduct(res);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load product details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchStockMovements = async () => {
    try {
      setMovementsLoading(true);
      const res = await productsApi.getStockMovements(id, {
        page: pagination.page,
        limit: pagination.limit,
      });
      setMovements(res.data);
      setPagination(res.meta);
    } catch (err) {
      console.error('Error fetching stock movements:', err);
    } finally {
      setMovementsLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  useEffect(() => {
    fetchStockMovements();
  }, [id, pagination.page]);

  const handleAdjustStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (qty <= 0) {
      setAdjustError('Quantity must be greater than zero.');
      return;
    }
    if (!reason.trim()) {
      setAdjustError('Please specify a reason for stock adjustment.');
      return;
    }

    setAdjustError(null);
    setAdjustLoading(true);
    try {
      await productsApi.adjustStock(id, {
        quantityChanged: qty,
        movementType: type,
        reason: reason.trim(),
      });
      
      setQty(0);
      setReason('');
      
      // Refresh details and logs
      fetchProductDetails();
      fetchStockMovements();
    } catch (err: any) {
      setAdjustError(err.response?.data?.error?.message || 'Failed to adjust stock level.');
    } finally {
      setAdjustLoading(false);
    }
  };

  const handleEditSubmit = async (formData: any) => {
    setFormLoading(true);
    setEditError(null);
    try {
      await productsApi.update(id, formData);
      setFormOpen(false);
      fetchProductDetails(); // Refresh product info
    } catch (err: any) {
      setEditError(err.response?.data?.error?.message || 'Failed to update product details.');
      throw err;
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs font-semibold">Retrieving product ledger...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />
        <span>{error || 'Product not found.'}</span>
      </div>
    );
  }

  const columns = [
    {
      header: 'Date & Time',
      accessor: (row: StockMovement) => (
        <span className="font-medium text-slate-650 text-xs">
          {new Date(row.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      ),
    },
    {
      header: 'Movement Type',
      accessor: (row: StockMovement) => {
        const isIn = row.movementType === MovementType.IN;
        return (
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-bold ${
              isIn ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-rose-700 bg-rose-50 border-rose-200'
            } border px-2.5 py-1 rounded-full`}
          >
            {isIn ? <TrendingUp className="w-3.5 h-3.5" /> : <TrendingDown className="w-3.5 h-3.5" />}
            {isIn ? 'STOCK IN' : 'STOCK OUT'}
          </span>
        );
      },
    },
    {
      header: 'Quantity Changed',
      accessor: (row: StockMovement) => {
        const isIn = row.movementType === MovementType.IN;
        return (
          <span className={`font-bold ${isIn ? 'text-emerald-600' : 'text-rose-600'}`}>
            {isIn ? '+' : '−'}
            {row.quantityChanged} units
          </span>
        );
      },
    },
    {
      header: 'Operational Reason',
      accessor: (row: StockMovement) => (
        <span className="text-slate-600 font-semibold text-xs leading-relaxed max-w-sm block">
          {row.reason}
        </span>
      ),
    },
    {
      header: 'Author / Created By',
      accessor: (row: StockMovement) => (
        <span className="text-slate-500 text-xs font-medium">{row.createdBy?.name || 'System'}</span>
      ),
    },
  ];

  const formattedPrice = (price: number) => `$${price.toFixed(2)}`;

  const isLow = product.currentStock < product.minStockAlert;
  const canWrite = authUser?.role === Role.ADMIN || authUser?.role === Role.WAREHOUSE;

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <a
          href="#products"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Product Catalog</span>
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Detail specifications Card */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 h-fit">
          <div className="border-b border-slate-100 pb-5">
            <div className="flex items-center justify-between gap-3 mb-2">
              <h2 className="text-xl font-bold text-slate-850 tracking-tight leading-tight">
                {product.name}
              </h2>
              {canWrite && (
                <button
                  onClick={() => {
                    setEditError(null);
                    setFormOpen(true);
                  }}
                  className="p-1.5 text-slate-400 hover:text-primary-650 hover:bg-slate-100 rounded-lg transition shrink-0"
                  title="Edit Product Details"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="bg-slate-100 text-slate-650 border border-slate-200 text-xs font-semibold px-2.5 py-1 rounded-md uppercase">
                {product.category}
              </span>
              {isLow ? (
                <span className="bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold px-2.5 py-1 rounded-md flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                  Below Alert Threshold
                </span>
              ) : (
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-250 text-xs font-semibold px-2.5 py-1 rounded-md">
                  In Stock
                </span>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {/* SKU */}
            <div className="flex gap-3 text-sm">
              <Barcode className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Product SKU Code
                </span>
                <span className="font-mono font-bold text-slate-700">{product.sku}</span>
              </div>
            </div>

            {/* Price */}
            <div className="flex gap-3 text-sm">
              <DollarSign className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Base Price (per unit)
                </span>
                <span className="font-semibold text-slate-700">{formattedPrice(product.unitPrice)}</span>
              </div>
            </div>

            {/* Location */}
            <div className="flex gap-3 text-sm">
              <MapPin className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Storage Bay Location
                </span>
                <span className="font-semibold text-slate-750">{product.warehouseLocation}</span>
              </div>
            </div>

            {/* Min Alert level */}
            <div className="flex gap-3 text-sm">
              <AlertOctagon className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Low Stock Threshold alert
                </span>
                <span className="font-bold text-slate-650">{product.minStockAlert} units</span>
              </div>
            </div>

            {/* Current Stock */}
            <div className="flex gap-3 text-sm border-t border-slate-100 pt-4">
              <Package className="w-4.5 h-4.5 text-slate-400 mt-0.5 shrink-0" />
              <div>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                  Total Quantities in stock
                </span>
                <span
                  className={`text-lg font-black ${
                    isLow ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  {product.currentStock} units
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Adjust Stock and Movement Ledger */}
        <div className="lg:col-span-2 space-y-6">
          {/* Restock manual Logger */}
          {canWrite && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-4">
                <PlusCircle className="w-4.5 h-4.5 text-primary-500" />
                Adjust Stock Levels (Manual Adjustment)
              </h3>

              {adjustError && (
                <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{adjustError}</span>
                </div>
              )}

              <form onSubmit={handleAdjustStock} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Action Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as MovementType)}
                    className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                  >
                    <option value={MovementType.IN}>Stock IN (Restock)</option>
                    <option value={MovementType.OUT}>Stock OUT (Deduct)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Adjust Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={qty || ''}
                    onChange={(e) => setQty(parseInt(e.target.value, 10) || 0)}
                    placeholder="100"
                    className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                  />
                </div>

                <div className="sm:col-span-2 flex gap-3 items-end">
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                      Reason for Change
                    </label>
                    <input
                      type="text"
                      required
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="e.g. Audit correction / restock shipment"
                      className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={adjustLoading}
                    className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-lg text-sm transition h-[38px] shrink-0"
                  >
                    {adjustLoading ? 'Updating...' : 'Commit'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Movements audit ledger table */}
          <div className="space-y-4">
            <h3 className="font-bold text-slate-800 text-sm">
              Stock Movement History (Audit Ledger)
            </h3>
            
            <DataTable
              columns={columns}
              data={movements}
              loading={movementsLoading}
              pagination={pagination}
              onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
              emptyMessage="No stock movements recorded for this item."
            />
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
                  Edit Catalog Product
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

              <ProductForm
                initialData={product}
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
