import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Utilisateur, PanierItem, Produit } from '@types/index';

interface AuthStore {
  utilisateur: Utilisateur | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (utilisateur: Utilisateur, token: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      utilisateur: null,
      token: null,
      isAuthenticated: false,
      login: (utilisateur, token) => set({ utilisateur, token, isAuthenticated: true }),
      logout: () => set({ utilisateur: null, token: null, isAuthenticated: false }),
    }),
    {
      name: 'auth-storage',
    }
  )
);

interface PanierStore {
  items: PanierItem[];
  sessionCaisseId: string | null;
  addItem: (produit: Produit, quantite?: number) => void;
  removeItem: (produitId: string) => void;
  updateQuantity: (produitId: string, quantite: number) => void;
  clearPanier: () => void;
  setSessionCaisse: (sessionId: string) => void;
  getTotal: () => number;
}

export const usePanierStore = create<PanierStore>((set, get) => ({
  items: [],
  sessionCaisseId: null,
  addItem: (produit, quantite = 1) =>
    set((state) => {
      const existingItem = state.items.find((item) => item.produit.id === produit.id);
      if (existingItem) {
        return {
          items: state.items.map((item) =>
            item.produit.id === produit.id
              ? { ...item, quantite: item.quantite + quantite }
              : item
          ),
        };
      }
      return {
        items: [...state.items, { produit, quantite, remise: 0 }],
      };
    }),
  removeItem: (produitId) =>
    set((state) => ({
      items: state.items.filter((item) => item.produit.id !== produitId),
    })),
  updateQuantity: (produitId, quantite) =>
    set((state) => ({
      items: state.items.map((item) =>
        item.produit.id === produitId ? { ...item, quantite } : item
      ).filter((item) => item.quantite > 0),
    })),
  clearPanier: () => set({ items: [] }),
  setSessionCaisse: (sessionId) => set({ sessionCaisseId: sessionId }),
  getTotal: () =>
    get().items.reduce(
      (total, item) => total + item.produit.prix_vente * item.quantite - item.remise,
      0
    ),
}));

interface CaisseStore {
  sessionActive: any | null;
  setSessionActive: (session: any) => void;
  clearSession: () => void;
}

export const useCaisseStore = create<CaisseStore>((set) => ({
  sessionActive: null,
  setSessionActive: (session) => set({ sessionActive: session }),
  clearSession: () => set({ sessionActive: null }),
}));
