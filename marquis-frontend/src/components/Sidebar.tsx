import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@utils/index';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Settings,
  LogOut,
  TrendingUp,
  FileText,
} from 'lucide-react';

const navigation = [
  { name: 'Tableau de bord', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Caisse', href: '/caisse', icon: ShoppingCart },
  { name: 'Transactions', href: '/transactions', icon: FileText },
  { name: 'Produits', href: '/produits', icon: Package },
  { name: 'Stock', href: '/stock', icon: TrendingUp },
  { name: 'Utilisateurs', href: '/utilisateurs', icon: Users },
  { name: 'Paramètres', href: '/parametres', icon: Settings },
];

interface SidebarProps {
  isOpen?: boolean;
  onNavigate?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen = true, onNavigate }) => {
  const location = useLocation();

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-50 w-64 bg-gray-900 text-white transition-transform duration-300 ease-in-out',
        isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-6 border-b border-gray-800">
        <h1 className="text-xl font-bold">Marquis</h1>
      </div>

      {/* Navigation */}
      <nav className="mt-6 px-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center px-4 py-3 rounded-lg transition-colors',
                isActive
                  ? 'bg-primary-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white'
              )}
            >
              <Icon className="w-5 h-5 mr-3" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800">
        <button
          onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('utilisateur');
            window.location.href = '/login';
          }}
          className="flex items-center w-full px-4 py-3 text-gray-300 rounded-lg hover:bg-gray-800 hover:text-white transition-colors"
        >
          <LogOut className="w-5 h-5 mr-3" />
          <span className="font-medium">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};
