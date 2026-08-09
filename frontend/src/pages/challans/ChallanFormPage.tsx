import React, { useState, useEffect } from 'react';
import { challansApi } from '../../api/challans.api';
import { customersApi } from '../../api/customers.api';
import { productsApi } from '../../api/products.api';
import { Customer, Product, ChallanStatus } from '../../types';
import { ChallanLineItemBuilder } from '../../components/forms/ChallanLineItemBuilder';
import { SearchableSelect } from '../../components/common/SearchableSelect';
import { ArrowLeft, Save, AlertCircle, FileText } from 'lucide-react';

interface ChallanFormPageProps {
  id?: number; // Present when editing
}

interface LineItem {
  productId: number;
  quantity: number;
}

export const ChallanFormPage: React.FC<ChallanFormPageProps> = ({ id }) => {
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form Fields
  const [customerId, setCustomerId] = useState<number>(0);
  const [items, setItems] = useState<LineItem[]>([]);
  const [challanNumber, setChallanNumber] = useState<string | null>(null);

  // Catalogs State
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load customers and products catalogues
        const [custRes, prodRes] = await Promise.all([
          customersApi.findAll({ limit: 100 }), // Load up to 100 for selectors
          productsApi.findAll({ limit: 100 }),
        ]);
        setCustomers(custRes.data);
        setProducts(prodRes.data);

        // If editing, load draft data
        if (id) {
          const challan = await challansApi.findById(id);
          if (challan.status !== ChallanStatus.DRAFT) {
            window.location.hash = '#challans';
            return;
          }
          setCustomerId(challan.customerId);
          setChallanNumber(challan.challanNumber);
          setItems(
            challan.items?.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
            })) || []
          );
        }
      } catch (err: any) {
        setError(err.response?.data?.error?.message || 'Failed to load form dependencies.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id]);

  const handleSave = async (e: React.FormEvent, shouldConfirm: boolean) => {
    e.preventDefault();
    if (customerId === 0) {
      setError('Please select a customer.');
      return;
    }
    if (items.length === 0) {
      setError('Please add at least one line item product.');
      return;
    }

    setError(null);
    setSaveLoading(true);
    try {
      let savedChallan;
      if (id) {
        savedChallan = await challansApi.update(id, { customerId, items });
      } else {
        savedChallan = await challansApi.create({ customerId, items });
      }

      if (shouldConfirm) {
        // Run confirmation action immediately after saving
        await challansApi.confirm(savedChallan.id);
      }
      window.location.hash = '#challans';
    } catch (err: any) {
      // Surface exact backend stock shortage or validation errors inline
      setError(err.response?.data?.error?.message || 'Failed to process challan document.');
    } finally {
      setSaveLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-xs font-semibold">Scaffolding challan draft...</span>
      </div>
    );
  }

  // Map customers for the SearchableSelect component
  const customerOptions = customers.map((c) => ({
    value: c.id,
    label: `${c.businessName} (Contact: ${c.name})`,
  }));

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <a
          href="#challans"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-slate-800 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Challans Listing</span>
        </a>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
        <h2 className="text-lg font-black text-slate-800 mb-6 border-b border-slate-100 pb-4">
          {id ? 'Modify Draft Challan' : 'Draft New Sales Challan'}
        </h2>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-750 text-xs rounded-xl flex items-start gap-2.5 leading-relaxed shadow-sm">
            <AlertCircle className="w-4.5 h-4.5 text-rose-500 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-bold text-rose-900 block mb-0.5">Operational Blocked</span>
              <span className="font-medium text-rose-700">{error}</span>
            </div>
          </div>
        )}

        <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
          {/* Read-Only Challan Number (Visible in Edit Mode) */}
          {challanNumber && (
            <div className="max-w-md">
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Challan Number
              </label>
              <div className="flex items-center gap-2 px-3 py-2 border border-slate-200 bg-slate-50 text-slate-700 font-mono text-sm font-bold rounded-lg w-fit">
                <FileText className="w-4 h-4 text-slate-400" />
                <span>{challanNumber}</span>
              </div>
            </div>
          )}

          {/* Customer picker (Searchable Dropdown) */}
          <div className="max-w-md">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Select Customer *
            </label>
            <SearchableSelect
              options={customerOptions}
              value={customerId}
              onChange={(value) => {
                setCustomerId(value);
                setError(null);
              }}
              placeholder="-- Choose Customer --"
            />
          </div>

          {/* Builder */}
          <ChallanLineItemBuilder items={items} onChange={setItems} products={products} />

          {/* Form Actions Footer */}
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5 mt-8">
            <a
              href="#challans"
              className="px-4 py-2 border border-slate-200 text-slate-700 font-semibold rounded-lg text-sm bg-white hover:bg-slate-50 transition"
            >
              Discard
            </a>
            
            <button
              type="button"
              onClick={(e) => handleSave(e, false)}
              disabled={saveLoading}
              className="px-4.5 py-2 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 font-bold text-sm rounded-lg transition disabled:opacity-50"
            >
              Save as Draft
            </button>
            
            <button
              type="button"
              onClick={(e) => handleSave(e, true)}
              disabled={saveLoading}
              className="px-5 py-2 bg-primary-600 hover:bg-primary-500 text-white font-bold text-sm rounded-lg transition flex items-center gap-1.5 shadow-md shadow-primary-950/10 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{id ? 'Save & Confirm' : 'Confirm & Dispatch'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
