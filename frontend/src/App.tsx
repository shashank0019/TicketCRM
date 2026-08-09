import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { ProtectedRoute } from './auth/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { CustomerListPage } from './pages/customers/CustomerListPage';
import { CustomerDetailPage } from './pages/customers/CustomerDetailPage';
import { ProductListPage } from './pages/products/ProductListPage';
import { ProductDetailPage } from './pages/products/ProductDetailPage';
import { ChallanListPage } from './pages/challans/ChallanListPage';
import { ChallanFormPage } from './pages/challans/ChallanFormPage';
import { ChallanDetailPage } from './pages/challans/ChallanDetailPage';

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [currentHash, setCurrentHash] = useState(window.location.hash || '#dashboard');

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash || '#dashboard');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-slate-400 text-sm font-medium">Checking Credentials...</span>
        </div>
      </div>
    );
  }

  // If not logged in, force Login screen
  if (!user) {
    return <Login />;
  }

  // Parse route parameters manually from hash
  const parseRoute = (hash: string) => {
    const cleanHash = hash.replace(/^#/, '');

    if (!cleanHash || cleanHash === 'dashboard') {
      return { page: 'dashboard', title: 'Operational Overview Dashboard' };
    }
    if (cleanHash === 'customers') {
      return { page: 'customers', title: 'CRM Customer Directory' };
    }
    if (cleanHash.startsWith('customers/')) {
      const id = parseInt(cleanHash.split('/')[1], 10);
      return { page: 'customer-detail', params: { id }, title: 'Customer Profile details' };
    }
    if (cleanHash === 'products') {
      return { page: 'products', title: 'Product Inventory Catalog' };
    }
    if (cleanHash.startsWith('products/')) {
      const id = parseInt(cleanHash.split('/')[1], 10);
      return { page: 'product-detail', params: { id }, title: 'Product Inventory Ledger' };
    }
    if (cleanHash === 'challans') {
      return { page: 'challans', title: 'Outbound Sales Challans' };
    }
    if (cleanHash === 'challans/new') {
      return { page: 'challan-new', title: 'Draft Sales Challan' };
    }
    if (cleanHash.startsWith('challans/')) {
      const parts = cleanHash.split('/');
      const id = parseInt(parts[1], 10);
      if (parts[2] === 'edit') {
        return { page: 'challan-edit', params: { id }, title: 'Edit Draft Challan' };
      }
      return { page: 'challan-detail', params: { id }, title: 'Sales Challan Summary' };
    }

    return { page: 'dashboard', title: 'Overview Dashboard' };
  };

  const route = parseRoute(currentHash);

  const renderPage = () => {
    switch (route.page) {
      case 'dashboard':
        return <Dashboard />;
      
      case 'customers':
        return (
          <ProtectedRoute>
            <CustomerListPage />
          </ProtectedRoute>
        );
      
      case 'customer-detail':
        return (
          <ProtectedRoute>
            <CustomerDetailPage id={route.params!.id} />
          </ProtectedRoute>
        );

      case 'products':
        return (
          <ProtectedRoute>
            <ProductListPage />
          </ProtectedRoute>
        );
      
      case 'product-detail':
        return (
          <ProtectedRoute>
            <ProductDetailPage id={route.params!.id} />
          </ProtectedRoute>
        );

      case 'challans':
        return (
          <ProtectedRoute>
            <ChallanListPage />
          </ProtectedRoute>
        );
      
      case 'challan-new':
        return (
          <ProtectedRoute>
            <ChallanFormPage />
          </ProtectedRoute>
        );

      case 'challan-edit':
        return (
          <ProtectedRoute>
            <ChallanFormPage id={route.params!.id} />
          </ProtectedRoute>
        );

      case 'challan-detail':
        return (
          <ProtectedRoute>
            <ChallanDetailPage id={route.params!.id} />
          </ProtectedRoute>
        );

      default:
        return <Dashboard />;
    }
  };

  return (
    <AppLayout title={route.title} currentPath={currentHash}>
      {renderPage()}
    </AppLayout>
  );
};

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
