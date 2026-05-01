import React, { useState } from 'react';
import { Sidebar, Header, StatCard } from '@components/index';
import { TrendingUp, ShoppingCart, DollarSign, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '@utils/index';

const DashboardPage: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Données factices pour la démo
  const stats = {
    chiffreAffaires: 2400000,
    transactions: 127,
    panierMoyen: 18897,
    evolutionCA: 12,
    evolutionTransactions: 8,
    ecarts: -500,
    alertesStock: 3,
  };

  const topProduits = [
    { nom: 'Eau 1.5L', ventes: 45 },
    { nom: 'Pain', ventes: 38 },
    { nom: 'Lait', ventes: 32 },
    { nom: 'Riz 5kg', ventes: 28 },
    { nom: 'Huile 1L', ventes: 25 },
  ];

  const alertesStock = [
    { produit: 'Eau 1.5L', stock: 3, type: 'seuil_bas' },
    { produit: 'Pain', stock: 0, type: 'rupture' },
    { produit: 'Savon', stock: 2, type: 'seuil_bas' },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col lg:ml-64">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} title="Tableau de bord" />
        
        <main className="flex-1 p-6 overflow-auto">
          {/* Stats cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <StatCard
              title="CA du Jour"
              value={formatCurrency(stats.chiffreAffaires)}
              trend={stats.evolutionCA}
              trendLabel="vs hier"
              icon={<DollarSign className="w-6 h-6" />}
              color="success"
            />
            <StatCard
              title="Transactions"
              value={stats.transactions}
              trend={stats.evolutionTransactions}
              trendLabel="vs hier"
              icon={<ShoppingCart className="w-6 h-6" />}
              color="primary"
            />
            <StatCard
              title="Panier Moyen"
              value={formatCurrency(stats.panierMoyen)}
              icon={<TrendingUp className="w-6 h-6" />}
              color="warning"
            />
            <StatCard
              title="Écarts Caisse"
              value={formatCurrency(stats.ecarts)}
              icon={<AlertTriangle className="w-6 h-6" />}
              color={stats.ecarts < 0 ? 'danger' : 'success'}
            />
          </div>

          {/* Charts and tables */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top produits */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Top 5 Produits Vendus</h3>
              <div className="space-y-3">
                {topProduits.map((produit, index) => (
                  <div key={produit.nom} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <span className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <span className="font-medium text-gray-900">{produit.nom}</span>
                    </div>
                    <span className="text-sm text-gray-500">{produit.ventes} ventes</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alertes stock */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <AlertTriangle className="w-5 h-5 text-warning-500 mr-2" />
                Stock Critique
              </h3>
              <div className="space-y-3">
                {alertesStock.map((alerte) => (
                  <div 
                    key={alerte.produit} 
                    className={`p-3 rounded-lg ${
                      alerte.type === 'rupture' 
                        ? 'bg-danger-50 border border-danger-200' 
                        : 'bg-warning-50 border border-warning-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{alerte.produit}</span>
                      <span className={`text-sm font-medium ${
                        alerte.type === 'rupture' ? 'text-danger-600' : 'text-warning-600'
                      }`}>
                        {alerte.stock === 0 ? 'Rupture' : `${alerte.stock} u.`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardPage;
