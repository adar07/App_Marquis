export interface Utilisateur {
  id: string;
  nom: string;
  email: string;
  role: 'admin' | 'caissier' | 'manager';
  telephone?: string;
  actif: boolean;
  created_at: string;
}

export interface Caisse {
  id: string;
  nom: string;
  emplacement?: string;
  actif: boolean;
}

export interface SessionCaisse {
  id: string;
  caisse_id: string;
  caissier_id: string;
  ouverture_at: string;
  fond_ouverture: number;
  cloture_at?: string;
  fond_theorique?: number;
  fond_reel?: number;
  ecart?: number;
  statut: 'ouverte' | 'cloturee' | 'annulee';
  commentaire_cloture?: string;
  total_especes: number;
  total_carte: number;
  total_mobile: number;
  total_cheques: number;
  total_remboursements: number;
  caisse?: Caisse;
  caissier?: Utilisateur;
}

export interface Produit {
  id: string;
  code_sku: string;
  nom: string;
  description?: string;
  categorie_id?: string;
  prix_achat?: number;
  prix_vente: number;
  prix_promo?: number;
  stock_actuel: number;
  stock_min: number;
  stock_max: number;
  unite: string;
  gestion_stock: boolean;
  actif: boolean;
  image_url?: string;
  created_at: string;
  updated_at: string;
  categorie?: Categorie;
}

export interface Categorie {
  id: string;
  nom: string;
  description?: string;
  parent_id?: string;
  couleur: string;
}

export interface Transaction {
  id: string;
  session_id: string;
  caissier_id: string;
  type: 'vente' | 'remboursement' | 'retrait' | 'depot';
  numero_ticket: string;
  montant_total: number;
  montant_ht?: number;
  tva_total?: number;
  remise: number;
  mode_paiement: 'especes' | 'carte' | 'mobile_money' | 'cheque' | 'mixte';
  created_at: string;
  annulee: boolean;
  raison_annulation?: string;
  lignes?: LigneTransaction[];
  caissier?: Utilisateur;
}

export interface LigneTransaction {
  id: string;
  transaction_id: string;
  produit_id: string;
  quantite: number;
  prix_unitaire: number;
  remise_ligne: number;
  total_ligne: number;
  produit?: Produit;
}

export interface MouvementStock {
  id: string;
  produit_id: string;
  type_mouvement: 'entree' | 'sortie' | 'ajustement' | 'inventaire';
  quantite: number;
  stock_avant: number;
  stock_apres: number;
  reference?: string;
  motif?: string;
  utilisateur_id?: string;
  created_at: string;
  produit?: Produit;
  utilisateur?: Utilisateur;
}

export interface AlerteStock {
  id: string;
  produit_id: string;
  type_alerte: 'rupture' | 'seuil_bas' | 'surstock';
  message: string;
  lue: boolean;
  created_at: string;
  produit?: Produit;
}

export interface DashboardStats {
  chiffre_affaires_jour: number;
  nb_transactions_jour: number;
  panier_moyen: number;
  evolution_ca: number;
  evolution_transactions: number;
  ecarts_caisse: number;
  alertes_stock: number;
}

export interface AuthState {
  utilisateur: Utilisateur | null;
  token: string | null;
  isAuthenticated: boolean;
}

export interface PanierItem {
  produit: Produit;
  quantite: number;
  remise: number;
}
