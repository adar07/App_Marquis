import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from '@store/index';
import LoginPage from '@pages/LoginPage';
import DashboardPage from '@pages/DashboardPage';
import CaissePage from '@pages/CaissePage';

// Placeholder pages
const TransactionsPage = () => <div className="p-6"><h1 className="text-2xl font-bold">Transactions</h1></div>;
const ProduitsPage = () => <div className="p-6"><h1 className="text-2xl font-bold">Produits</h1></div>;
const StockPage = () => <div className="p-6"><h1 className="text-2xl font-bold">Stock</h1></div>;
const UtilisateursPage = () => <div className="p-6"><h1 className="text-2xl font-bold">Utilisateurs</h1></div>;
const ParametresPage = () => <div className="p-6"><h1 className="text-2xl font-bold">Paramètres</h1></div>;

// Protected route wrapper
interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated } = useAuthStore();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/caisse"
          element={
            <ProtectedRoute>
              <CaissePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/transactions"
          element={
            <ProtectedRoute>
              <TransactionsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/produits"
          element={
            <ProtectedRoute>
              <ProduitsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/stock"
          element={
            <ProtectedRoute>
              <StockPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/utilisateurs"
          element={
            <ProtectedRoute>
              <UtilisateursPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/parametres"
          element={
            <ProtectedRoute>
              <ParametresPage />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
