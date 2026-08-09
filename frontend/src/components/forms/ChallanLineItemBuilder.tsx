import React, { useState } from 'react';
import { Product } from '../../types';
import { PlusCircle, Trash2, AlertTriangle } from 'lucide-react';

interface LineItem {
  productId: number;
  quantity: number;
}

interface ChallanLineItemBuilderProps {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
  products: Product[];
}

export const ChallanLineItemBuilder: React.FC<ChallanLineItemBuilderProps> = ({
  items,
  onChange,
  products,
}) => {
  const [selectedProductId, setSelectedProductId] = useState<number>(0);
  const [quantity, setQuantity] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);

  // Map products for fast lookup
  const productMap = new Map(products.map((p) => [p.id, p]));
  const selectedProduct = productMap.get(selectedProductId);

  // Calculate live running total
  const runningTotal = items.reduce((sum, item) => {
    const prod = productMap.get(item.productId);
    return sum + (prod ? prod.unitPrice * item.quantity : 0);
  }, 0);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProductId === 0) {
      setError('Please select a product.');
      return;
    }
    if (quantity <= 0) {
      setError('Quantity must be at least 1.');
      return;
    }

    // Check if product is already added
    const existingIndex = items.findIndex((i) => i.productId === selectedProductId);
    
    if (existingIndex > -1) {
      // Update quantity
      const newItems = [...items];
      newItems[existingIndex].quantity += quantity;
      onChange(newItems);
    } else {
      // Add new item
      onChange([...items, { productId: selectedProductId, quantity }]);
    }

    // Reset picker inputs
    setSelectedProductId(0);
    setQuantity(1);
    setError(null);
  };

  const handleRemoveItem = (index: number) => {
    const newItems = items.filter((_, idx) => idx !== index);
    onChange(newItems);
  };

  const handleQuantityEdit = (index: number, newQty: number) => {
    if (newQty <= 0) return;
    const newItems = [...items];
    newItems[index].quantity = newQty;
    onChange(newItems);
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
        Challan Line Items Builder
      </h3>

      {/* Picker Row */}
      <form onSubmit={handleAddItem} className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end bg-slate-50 border border-slate-200/60 rounded-xl p-4">
        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
            Select Catalog Product
          </label>
          <select
            value={selectedProductId || ''}
            onChange={(e) => {
              setSelectedProductId(parseInt(e.target.value, 10) || 0);
              setError(null);
            }}
            className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">-- Choose Product --</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} (SKU: {p.sku}) - ${p.unitPrice.toFixed(2)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 flex justify-between">
            <span>Quantity</span>
            {selectedProduct && (
              <span className={`font-semibold ${selectedProduct.currentStock < quantity ? 'text-rose-600' : 'text-slate-500'}`}>
                Stock: {selectedProduct.currentStock}
              </span>
            )}
          </label>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value, 10) || 0)}
            className="block w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-1 focus:ring-primary-500"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-lg text-sm transition flex items-center justify-center gap-1.5 h-[38px]"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Add Item</span>
        </button>
      </form>

      {error && (
        <div className="p-2.5 bg-rose-50 border border-rose-250 text-rose-700 text-xs rounded-lg flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Selected Items Table */}
      <div className="border border-slate-200 rounded-xl overflow-hidden bg-white">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold text-[10px] uppercase tracking-wider">
              <th className="px-5 py-3">Product (SKU)</th>
              <th className="px-5 py-3">Unit Price</th>
              <th className="px-5 py-3">Quantity</th>
              <th className="px-5 py-3">Line Price</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-6 text-center text-slate-400 font-medium">
                  No products added to challan draft. Build your items above.
                </td>
              </tr>
            ) : (
              items.map((item, idx) => {
                const prod = productMap.get(item.productId);
                if (!prod) return null;
                const isOverStock = prod.currentStock < item.quantity;
                const lineTotal = prod.unitPrice * item.quantity;

                return (
                  <tr key={item.productId} className={`hover:bg-slate-50/50 transition ${isOverStock ? 'bg-amber-50/20' : ''}`}>
                    <td className="px-5 py-3">
                      <div className="font-semibold text-slate-850">{prod.name}</div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5 uppercase tracking-wide flex items-center gap-1.5">
                        <span>SKU: {prod.sku}</span>
                        {isOverStock && (
                          <span className="text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded flex items-center gap-0.5 font-bold">
                            <AlertTriangle className="w-2.5 h-2.5 text-rose-500" />
                            Stock Shortage (Available: {prod.currentStock})
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-650">
                      ${prod.unitPrice.toFixed(2)}
                    </td>
                    <td className="px-5 py-3">
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => handleQuantityEdit(idx, parseInt(e.target.value, 10) || 0)}
                        className="w-16 px-2 py-1 border border-slate-200 rounded text-center focus:outline-none focus:ring-1 focus:ring-primary-500"
                      />
                    </td>
                    <td className="px-5 py-3 font-bold text-slate-800">
                      ${lineTotal.toFixed(2)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                        title="Remove product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
          {items.length > 0 && (
            <tfoot className="bg-slate-50 border-t border-slate-200 font-bold text-slate-800">
              <tr>
                <td colSpan={3} className="px-5 py-3 text-right text-xs uppercase tracking-wider text-slate-500">
                  Total Estimated Value
                </td>
                <td className="px-5 py-3 font-black text-sm text-primary-600">
                  ${runningTotal.toFixed(2)}
                </td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
};
