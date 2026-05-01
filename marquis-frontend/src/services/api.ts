import axios from 'axios';
import type { 
  Utilisateur, 
  Caisse, 
  SessionCaisse, 
  Produit, 
  Transaction, 
  MouvementStock,
  AlerteStock,
  DashboardStats 
} from '@types/index';

const API_BASE_URL = '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour ajouter le token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour gérer les erreurs
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('utilisateur');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authService = {
  login: async (email: string, motDePasse: string) => {
    const response = await api.post('/auth/login', { email, mot_de_passe: motDePasse });
    return response.data;
  },
  logout: async () => {
    await api.post('/auth/logout');
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

// Sessions Caisse
export const sessionService = {
  ouvrir: async (caisseId: string, fondOuverture: number) => {
    const response = await api.post('/sessions', { caisse_id: caisseId, fond_ouverture: fondOuverture });
    return response.data;
  },
  cloturer: async (sessionId: string, data: any) => {
    const response = await api.put(`/sessions/${sessionId}/cloture`, data);
    return response.data;
  },
  getActives: async () => {
    const response = await api.get('/sessions/actives');
    return response.data;
  },
  getRapport: async (sessionId: string) => {
    const response = await api.get(`/sessions/${sessionId}/rapport`);
    return response.data;
  },
};

// Transactions
export const transactionService = {
  create: async (data: Partial<Transaction>) => {
    const response = await api.post('/transactions', data);
    return response.data;
  },
  annuler: async (transactionId: string, raison: string) => {
    const response = await api.put(`/transactions/${transactionId}/annuler`, { raison });
    return response.data;
  },
  getAll: async (filters?: any) => {
    const response = await api.get('/transactions', { params: filters });
    return response.data;
  },
  getTicket: async (transactionId: string) => {
    const response = await api.get(`/transactions/${transactionId}/ticket`);
    return response.data;
  },
};

// Produits
export const produitService = {
  getAll: async (filters?: any) => {
    const response = await api.get('/produits', { params: filters });
    return response.data;
  },
  getById: async (id: string) => {
    const response = await api.get(`/produits/${id}`);
    return response.data;
  },
  create: async (data: Partial<Produit>) => {
    const response = await api.post('/produits', data);
    return response.data;
  },
  update: async (id: string, data: Partial<Produit>) => {
    const response = await api.put(`/produits/${id}`, data);
    return response.data;
  },
  getMouvements: async (id: string) => {
    const response = await api.get(`/produits/${id}/mouvements`);
    return response.data;
  },
};

// Stock
export const stockService = {
  addMouvement: async (data: Partial<MouvementStock>) => {
    const response = await api.post('/mouvements-stock', data);
    return response.data;
  },
  getAlertes: async () => {
    const response = await api.get('/alertes-stock');
    return response.data;
  },
};

// Dashboard
export const dashboardService = {
  getSynthese: async () => {
    const response = await api.get('/dashboard/synthese');
    return response.data;
  },
  getVentes: async (periode?: string) => {
    const response = await api.get('/dashboard/ventes', { params: { periode } });
    return response.data;
  },
  getStock: async () => {
    const response = await api.get('/dashboard/stock');
    return response.data;
  },
  getTopProduits: async (limit?: number) => {
    const response = await api.get('/dashboard/top-produits', { params: { limit } });
    return response.data;
  },
  getCaParMode: async () => {
    const response = await api.get('/dashboard/ca-par-mode');
    return response.data;
  },
};

export default api;
