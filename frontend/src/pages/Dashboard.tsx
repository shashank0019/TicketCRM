import React, { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { customersApi } from '../api/customers.api';
import { productsApi } from '../api/products.api';
import { challansApi } from '../api/challans.api';
import { ChallanStatus } from '../types';
import {
  Users,
  PackageCheck,
  FileText,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalCustomers: 0,
    totalProducts: 0,
    lowStockProducts: 0,
    draftChallans: 0,
    confirmedChallans: 0,
  });

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setLoading(true);
        const [custRes, prodRes, lowStockRes, draftChallansRes, confirmedChallansRes] = await Promise.all([
          customersApi.findAll({ limit: 1 }),
          productsApi.findAll({ limit: 1 }),
          productsApi.findAll({ limit: 1, belowMinStock: true }),
          challansApi.findAll({ limit: 1, status: ChallanStatus.DRAFT }),
          challansApi.findAll({ limit: 1, status: ChallanStatus.CONFIRMED }),
        ]);

        setMetrics({
          totalCustomers: custRes.meta.total,
          totalProducts: prodRes.meta.total,
          lowStockProducts: lowStockRes.meta.total,
          draftChallans: draftChallansRes.meta.total,
          confirmedChallans: confirmedChallansRes.meta.total,
        });
      } catch (error) {
        console.error('Error fetching dashboard statistics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  const cards = [
    {
      title: 'Total CRM Customers',
      value: metrics.totalCustomers,
      icon: Users,
      color: 'bg-blue-50 text-blue-600 border-blue-100',
      description: 'Acquired sales leads and active accounts',
    },
    {
      title: 'Inventory Catalog',
      value: metrics.totalProducts,
      icon: PackageCheck,
      color: 'bg-emerald-50 text-emerald-600 border-emerald-100',
      description: 'Tracked product catalog configurations',
    },
    {
      title: 'Low-Stock Alerts',
      value: metrics.lowStockProducts,
      icon: AlertTriangle,
      color: metrics.lowStockProducts > 0 
        ? 'bg-rose-50 text-rose-600 border-rose-200 animate-pulse' 
        : 'bg-slate-50 text-slate-500 border-slate-200',
      description: 'Products running below minimum threshold',
    },
    {
      title: 'Sales Challans',
      value: `${metrics.draftChallans} Draft / ${metrics.confirmedChallans} OK`,
      icon: FileText,
      color: 'bg-amber-50 text-amber-600 border-amber-100',
      description: 'Operational dispatch documents this month',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-primary-950 rounded-2xl p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute w-80 h-80 rounded-full bg-primary-600/5 blur-[80px] -right-20 -top-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-2xl font-black text-white leading-tight">Welcome back, {user?.name}</h1>
            <p className="text-slate-400 text-sm mt-1.5 max-w-xl">
              You are signed in with <strong className="text-primary-400 font-semibold">{user?.role}</strong> privileges. 
              Review the system KPIs below or use the quick action shortcuts to start operations.
            </p>
          </div>
          <div className="shrink-0 bg-slate-850/50 border border-slate-700/40 rounded-xl px-5 py-4 backdrop-blur-sm">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Operational Status</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-sm font-semibold text-white">Live Node Connected</span>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div key={idx} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                    {c.title}
                  </span>
                  <span className="text-2xl font-black text-slate-800 mt-1 block">
                    {loading ? '...' : c.value}
                  </span>
                </div>
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${c.color}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <p className="text-slate-500 text-xs mt-2 border-t border-slate-100 pt-2 font-medium">
                {c.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Role Shortcuts */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-5">Quick Access Portal Operations</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Sales Shortcuts */}
          <div className="border border-slate-100 rounded-xl p-5 hover:border-primary-100 transition hover:bg-slate-50/50 group">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              Sales Operations
            </h3>
            <p className="text-slate-500 text-xs mb-4">Create sales leads, log client follow-ups, and generate draft challans.</p>
            <div className="space-y-2">
              <a href="#customers" className="flex items-center justify-between text-xs text-primary-600 hover:text-primary-700 font-bold group-hover:translate-x-0.5 transition-transform">
                <span>View CRM Lead Sheets</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a href="#challans" className="flex items-center justify-between text-xs text-primary-600 hover:text-primary-700 font-bold group-hover:translate-x-0.5 transition-transform">
                <span>Issue New Sales Challan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Warehouse Shortcuts */}
          <div className="border border-slate-100 rounded-xl p-5 hover:border-primary-100 transition hover:bg-slate-50/50 group">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              Warehouse & Stock
            </h3>
            <p className="text-slate-500 text-xs mb-4">Manage product quantities, view low inventory, and audit stock movements.</p>
            <div className="space-y-2">
              <a href="#products" className="flex items-center justify-between text-xs text-primary-600 hover:text-primary-700 font-bold group-hover:translate-x-0.5 transition-transform">
                <span>Check Low-Stock Catalog</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a href="#challans" className="flex items-center justify-between text-xs text-primary-600 hover:text-primary-700 font-bold group-hover:translate-x-0.5 transition-transform">
                <span>Confirm Outbound Dispatches</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Finance Shortcuts */}
          <div className="border border-slate-100 rounded-xl p-5 hover:border-primary-100 transition hover:bg-slate-50/50 group">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-purple-500"></span>
              Accounts & Audit
            </h3>
            <p className="text-slate-500 text-xs mb-4">Inspect snapshotted invoices, track customer order volumes, and audit histories.</p>
            <div className="space-y-2">
              <a href="#challans" className="flex items-center justify-between text-xs text-primary-600 hover:text-primary-700 font-bold group-hover:translate-x-0.5 transition-transform">
                <span>Review Confirmed Challans</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
              <a href="#products" className="flex items-center justify-between text-xs text-primary-600 hover:text-primary-700 font-bold group-hover:translate-x-0.5 transition-transform">
                <span>Inspect Stock Movement Logs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
