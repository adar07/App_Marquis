-- ============================================
-- SCRIPT D'INITIALISATION DE LA BASE DE DONNÉES
-- Marquis Gestion - Système de Caisse
-- ============================================

-- Extension pour les UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- MODULE AUTHENTIFICATION
-- ============================================
CREATE TABLE IF NOT EXISTS utilisateurs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    mot_de_passe_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) CHECK (role IN ('admin', 'caissier', 'manager')),
    telephone VARCHAR(20),
    actif BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index pour les recherches fréquentes
CREATE INDEX IF NOT EXISTS idx_utilisateurs_email ON utilisateurs(email);
CREATE INDEX IF NOT EXISTS idx_utilisateurs_role ON utilisateurs(role);
CREATE INDEX IF NOT EXISTS idx_utilisateurs_actif ON utilisateurs(actif);

-- ============================================
-- MODULE CAISSE
-- ============================================
CREATE TABLE IF NOT EXISTS caisses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(50) NOT NULL,
    emplacement VARCHAR(100),
    actif BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS sessions_caisse (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    caisse_id UUID REFERENCES caisses(id) ON DELETE RESTRICT,
    caissier_id UUID REFERENCES utilisateurs(id) ON DELETE RESTRICT,
    
    -- OUVERTURE
    ouverture_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    fond_ouverture DECIMAL(12,2) NOT NULL DEFAULT 0,
    
    -- CLÔTURE
    cloture_at TIMESTAMP WITH TIME ZONE,
    fond_theorique DECIMAL(12,2),
    fond_reel DECIMAL(12,2),
    ecart DECIMAL(12,2),
    
    statut VARCHAR(20) DEFAULT 'ouverte' CHECK (statut IN ('ouverte', 'cloturee', 'annulee')),
    commentaire_cloture TEXT,
    
    -- Détails de clôture par mode de paiement
    total_especes DECIMAL(12,2) DEFAULT 0,
    total_carte DECIMAL(12,2) DEFAULT 0,
    total_mobile DECIMAL(12,2) DEFAULT 0,
    total_cheques DECIMAL(12,2) DEFAULT 0,
    total_remboursements DECIMAL(12,2) DEFAULT 0,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_sessions_caisse_statut ON sessions_caisse(statut);
CREATE INDEX IF NOT EXISTS idx_sessions_caisse_caissier ON sessions_caisse(caissier_id);
CREATE INDEX IF NOT EXISTS idx_sessions_caisse_ouverture ON sessions_caisse(ouverture_at);

CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES sessions_caisse(id) ON DELETE RESTRICT,
    caissier_id UUID REFERENCES utilisateurs(id) ON DELETE RESTRICT,
    
    type VARCHAR(20) CHECK (type IN ('vente', 'remboursement', 'retrait', 'depot')),
    numero_ticket VARCHAR(20) UNIQUE NOT NULL,
    
    montant_total DECIMAL(12,2) NOT NULL,
    montant_ht DECIMAL(12,2),
    tva_total DECIMAL(12,2),
    remise DECIMAL(12,2) DEFAULT 0,
    
    mode_paiement VARCHAR(20) CHECK (mode_paiement IN ('especes', 'carte', 'mobile_money', 'cheque', 'mixte')),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    annulee BOOLEAN DEFAULT false,
    raison_annulation TEXT
);

CREATE INDEX IF NOT EXISTS idx_transactions_session ON transactions(session_id);
CREATE INDEX IF NOT EXISTS idx_transactions_numero ON transactions(numero_ticket);
CREATE INDEX IF NOT EXISTS idx_transactions_created ON transactions(created_at);
CREATE INDEX IF NOT EXISTS idx_transactions_annulee ON transactions(annulee);

CREATE TABLE IF NOT EXISTS lignes_transaction (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    transaction_id UUID REFERENCES transactions(id) ON DELETE CASCADE,
    produit_id UUID REFERENCES produits(id) ON DELETE RESTRICT,
    quantite INTEGER NOT NULL CHECK (quantite > 0),
    prix_unitaire DECIMAL(12,2) NOT NULL,
    remise_ligne DECIMAL(12,2) DEFAULT 0,
    total_ligne DECIMAL(12,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_lignes_transaction ON lignes_transaction(transaction_id);
CREATE INDEX IF NOT EXISTS idx_lignes_produit ON lignes_transaction(produit_id);

-- ============================================
-- MODULE STOCK
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(100) NOT NULL,
    description TEXT,
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    couleur VARCHAR(7) DEFAULT '#3B82F6',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_id);

CREATE TABLE IF NOT EXISTS produits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code_sku VARCHAR(50) UNIQUE NOT NULL,
    nom VARCHAR(200) NOT NULL,
    description TEXT,
    categorie_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    
    -- Prix
    prix_achat DECIMAL(12,2),
    prix_vente DECIMAL(12,2) NOT NULL,
    prix_promo DECIMAL(12,2),
    
    -- Stock
    stock_actuel INTEGER DEFAULT 0,
    stock_min INTEGER DEFAULT 5,
    stock_max INTEGER DEFAULT 100,
    unite VARCHAR(20) DEFAULT 'unité',
    
    -- Gestion
    gestion_stock BOOLEAN DEFAULT true,
    actif BOOLEAN DEFAULT true,
    image_url VARCHAR(255),
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_produits_sku ON produits(code_sku);
CREATE INDEX IF NOT EXISTS idx_produits_categorie ON produits(categorie_id);
CREATE INDEX IF NOT EXISTS idx_produits_actif ON produits(actif);
CREATE INDEX IF NOT EXISTS idx_produits_stock ON produits(stock_actuel);

CREATE TABLE IF NOT EXISTS mouvements_stock (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    produit_id UUID REFERENCES produits(id) ON DELETE RESTRICT,
    type_mouvement VARCHAR(20) CHECK (type_mouvement IN ('entree', 'sortie', 'ajustement', 'inventaire')),
    quantite INTEGER NOT NULL,
    stock_avant INTEGER NOT NULL,
    stock_apres INTEGER NOT NULL,
    
    reference VARCHAR(100),
    motif TEXT,
    utilisateur_id UUID REFERENCES utilisateurs(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_mouvements_produit ON mouvements_stock(produit_id);
CREATE INDEX IF NOT EXISTS idx_mouvements_type ON mouvements_stock(type_mouvement);
CREATE INDEX IF NOT EXISTS idx_mouvements_created ON mouvements_stock(created_at);

-- ============================================
-- MODULE ALERTES & RAPPORTS
-- ============================================
CREATE TABLE IF NOT EXISTS alertes_stock (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    produit_id UUID REFERENCES produits(id) ON DELETE CASCADE,
    type_alerte VARCHAR(20) CHECK (type_alerte IN ('rupture', 'seuil_bas', 'surstock')),
    message TEXT,
    lue BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolue_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_alertes_produit ON alertes_stock(produit_id);
CREATE INDEX IF NOT EXISTS idx_alertes_lue ON alertes_stock(lue);

-- ============================================
-- VUE MATÉRIALISÉE POUR LE DASHBOARD
-- ============================================
CREATE MATERIALIZED VIEW IF NOT EXISTS stats_journalieres AS
SELECT 
    DATE(t.created_at) as date,
    COUNT(*) as nb_transactions,
    SUM(t.montant_total) as chiffre_affaires,
    SUM(CASE WHEN t.mode_paiement = 'especes' THEN t.montant_total ELSE 0 END) as ca_especes,
    SUM(CASE WHEN t.mode_paiement = 'carte' THEN t.montant_total ELSE 0 END) as ca_carte,
    SUM(CASE WHEN t.mode_paiement = 'mobile_money' THEN t.montant_total ELSE 0 END) as ca_mobile,
    SUM(t.remise) as total_remises
FROM transactions t
WHERE t.annulee = false
GROUP BY DATE(t.created_at)
ORDER BY date DESC;

CREATE UNIQUE INDEX IF NOT EXISTS idx_stats_journalieres_date ON stats_journalieres(date);

-- ============================================
-- TRIGGER POUR METTRE À JOUR stats_journalieres
-- ============================================
CREATE OR REPLACE FUNCTION refresh_stats_journalieres()
RETURNS TRIGGER AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY stats_journalieres;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_refresh_stats ON transactions;
CREATE TRIGGER trg_refresh_stats
AFTER INSERT OR UPDATE OR DELETE ON transactions
EXECUTE FUNCTION refresh_stats_journalieres();

-- ============================================
-- DONNÉES DE DÉMONSTRATION
-- ============================================

-- Utilisateur admin par défaut (mot de passe: admin123)
INSERT INTO utilisateurs (nom, email, mot_de_passe_hash, role, telephone) VALUES
('Administrateur', 'admin@marquis.sn', '$2b$10$rQZ8vXJxLzK9h5qN3mP7uOwY6tR4sE2dF1gH8iJ0kL3mN5oP7qR9s', 'admin', '+221 77 000 00 00'),
('Caissier Demo', 'caissier@marquis.sn', '$2b$10$rQZ8vXJxLzK9h5qN3mP7uOwY6tR4sE2dF1gH8iJ0kL3mN5oP7qR9s', 'caissier', '+221 77 111 11 11'),
('Manager Demo', 'manager@marquis.sn', '$2b$10$rQZ8vXJxLzK9h5qN3mP7uOwY6tR4sE2dF1gH8iJ0kL3mN5oP7qR9s', 'manager', '+221 77 222 22 22');

-- Caisses
INSERT INTO caisses (nom, emplacement) VALUES
('Caisse Principale', 'Entrée magasin'),
('Caisse Secondaire', 'Rayon boissons');

-- Catégories
INSERT INTO categories (nom, description, couleur) VALUES
('Alimentation', 'Produits alimentaires de base', '#22C55E'),
('Boissons', 'Boissons chaudes et froides', '#3B82F6'),
('Hygiène', 'Produits d''hygiène et beauté', '#EC4899'),
('Entretien', 'Produits d''entretien maison', '#F59E0B');

-- Produits de démonstration
INSERT INTO produits (code_sku, nom, description, categorie_id, prix_achat, prix_vente, stock_actuel, stock_min, stock_max) VALUES
('EAU-15L-001', 'Eau Minérale 1.5L', 'Eau minérale naturelle 1.5 litre', (SELECT id FROM categories WHERE nom = 'Boissons'), 200, 300, 50, 10, 200),
('PAIN-BAG-001', 'Pain de Mie', 'Pain de mie complet 500g', (SELECT id FROM categories WHERE nom = 'Alimentation'), 400, 600, 30, 15, 100),
('LAIT-ENT-001', 'Lait Entier 1L', 'Lait entier UHT 1 litre', (SELECT id FROM categories WHERE nom = 'Alimentation'), 500, 750, 25, 10, 80),
('RIZ-5KG-001', 'Riz Parfumé 5kg', 'Riz parfumé importé 5 kilogrammes', (SELECT id FROM categories WHERE nom = 'Alimentation'), 2500, 3500, 20, 5, 50),
('HUILE-1L-001', 'Huile de Tournesol 1L', 'Huile de tournesol raffinée 1 litre', (SELECT id FROM categories WHERE nom = 'Alimentation'), 800, 1200, 40, 10, 100),
('SAVON-MAR-001', 'Savon Marseille 400g', 'Savon de Marseille traditionnel', (SELECT id FROM categories WHERE nom = 'Hygiène'), 300, 500, 35, 10, 80),
('SHAMP-DOU-001', 'Shampoing Doux 250ml', 'Shampoing doux usage quotidien', (SELECT id FROM categories WHERE nom = 'Hygiène'), 600, 900, 20, 8, 60),
('LESS-PDR-001', 'Lessive Poudre 1kg', 'Lessive en poudre multi-usages', (SELECT id FROM categories WHERE nom = 'Entretien'), 700, 1000, 25, 8, 60),
('CAF-SOL-001', 'Café Soluble 200g', 'Café soluble instantané 200 grammes', (SELECT id FROM categories WHERE nom = 'Boissons'), 1500, 2200, 15, 5, 40),
('JUS-ORA-001', 'Jus d''Orange 1L', 'Jus d''orange naturel 1 litre', (SELECT id FROM categories WHERE nom = 'Boissons'), 600, 900, 30, 10, 80);

-- ============================================
-- FONCTIONS UTILITAIRES
-- ============================================

-- Fonction pour générer un numéro de ticket unique
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS VARCHAR(20) AS $$
DECLARE
    ticket_num VARCHAR(20);
BEGIN
    SELECT 'TKT-' || TO_CHAR(CURRENT_TIMESTAMP, 'YYYYMMDD') || '-' || LPAD(CAST(FLOOR(RANDOM() * 10000) AS TEXT), 4, '0')
    INTO ticket_num;
    RETURN ticket_num;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mise à jour automatique de updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_utilisateurs_updated_at
BEFORE UPDATE ON utilisateurs
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER trg_update_produits_updated_at
BEFORE UPDATE ON produits
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- COMMENTAIRES SUR LES TABLES
-- ============================================
COMMENT ON TABLE utilisateurs IS 'Table des utilisateurs du système avec gestion des rôles';
COMMENT ON TABLE caisses IS 'Caisses physiques du point de vente';
COMMENT ON TABLE sessions_caisse IS 'Sessions d''ouverture/fermeture de caisse';
COMMENT ON TABLE transactions IS 'Transactions commerciales (ventes, remboursements)';
COMMENT ON TABLE lignes_transaction IS 'Détail des articles par transaction';
COMMENT ON TABLE produits IS 'Catalogue des produits vendus';
COMMENT ON TABLE mouvements_stock IS 'Historique des mouvements de stock';
COMMENT ON TABLE alertes_stock IS 'Alertes automatiques sur le stock';
COMMENT ON MATERIALIZED VIEW stats_journalieres IS 'Statistiques journalières agrégées pour le dashboard';
