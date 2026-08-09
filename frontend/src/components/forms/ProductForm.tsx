import React, { useState } from 'react';
import { Product } from '../../types';
import { AlertCircle } from 'lucide-react';

interface ProductFormProps {
  initialData?: Partial<Product>;
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
  loading: boolean;
}

export const ProductForm: React.FC<ProductFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  loading,
}) => {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    sku: initialData?.sku || '',
    category: initialData?.category || '',
    unitPrice: initialData?.unitPrice || 0,
    minStockAlert: initialData?.minStockAlert || 0,
    warehouseLocation: initialData?.warehouseLocation || '',
  });

  const [validationError, setValidationError] = useState<string | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'unitPrice' || name === 'minStockAlert' ? parseFloat(value) || 0 : value,
    }));
  };

  const validateForm = () => {
    if (!formData.name.trim()) return 'Product name is required';
    if (!formData.sku.trim() || formData.sku.length < 3) return 'SKU is required and must be at least 3 characters';
    if (!formData.category.trim()) return 'Category is required';
    if (formData.unitPrice <= 0) return 'Unit price must be greater than zero';
    if (formData.minStockAlert < 0) return 'Minimum stock alert must be zero or a positive number';
    if (!formData.warehouseLocation.trim()) return 'Warehouse location is required';
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const error = validateForm();
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError(null);
    try {
      await onSubmit({
        ...formData,
        sku: formData.sku.toUpperCase().trim(),
      });
    } catch (err: any) {
      setValidationError(err.response?.data?.error?.message || 'Failed to submit product form.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {validationError && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Product Item Name *
          </label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Copper Cable Roll"
            className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Stock Keeping Unit (SKU Code) *
          </label>
          <input
            type="text"
            name="sku"
            required
            disabled={!!initialData}
            value={formData.sku}
            onChange={handleChange}
            placeholder="e.g. CP-WIRE-002"
            className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition uppercase disabled:bg-slate-100 disabled:text-slate-400"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Inventory Category *
          </label>
          <input
            type="text"
            name="category"
            required
            value={formData.category}
            onChange={handleChange}
            placeholder="e.g. Electrical / Piping"
            className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Unit Base Price ($) *
          </label>
          <input
            type="number"
            name="unitPrice"
            required
            step="0.01"
            min="0.01"
            value={formData.unitPrice}
            onChange={handleChange}
            placeholder="48.00"
            className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Minimum Stock Alert Threshold *
          </label>
          <input
            type="number"
            name="minStockAlert"
            required
            min="0"
            value={formData.minStockAlert}
            onChange={handleChange}
            placeholder="200"
            className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
            Warehouse Storage Location *
          </label>
          <input
            type="text"
            name="warehouseLocation"
            required
            value={formData.warehouseLocation}
            onChange={handleChange}
            placeholder="e.g. Shelf B-04"
            className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg text-sm bg-white hover:bg-slate-50 transition"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-lg text-sm transition shadow-md shadow-primary-950/10"
        >
          {loading ? 'Submitting...' : initialData ? 'Save Product' : 'Register Product'}
        </button>
      </div>
    </form>
  );
};
