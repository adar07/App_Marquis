import React, { useState, useEffect } from 'react';
import { Sidebar, Header, Button, Input, Card, Modal } from '@components/index';
import { useCaisseStore, usePanierStore } from '@store/index';
import { formatCurrency } from '@utils/index';
import { Plus, Minus, ShoppingCart, CreditCard, Smartphone, Banknote, X } from 'lucide-react';
import { sessionService, transactionService, produitService } from '@services/api';
import type { Produit, SessionCaisse } from '@types/index';

const CaissePage: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { sessionActive, setSessionActive, clearSession } = useCaisseStore();
  const { items, addItem, removeItem, updateQuantity, clearPanier, getTotal } = usePanierStore();
  const [showOuvertureModal, setShowOuvertureModal] = useState(false);
  const [showPaiementModal, setShowPaiementModal] = useState(false);
  const [showClotureModal, setShowClotureModal] = useState(false);
  const [modePaiement, setModePaiement] = useState('especes');
  const [montantRecu, setMontantRecu] = useState('');
  const [produits, setProduits] = useState<Produit[]>([]);
  const [fondOuverture, setFondOuverture] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Charger les produits au montage
  useEffect(() => {
    chargerProduits();
    verifierSessionActive();
  }, []);

  const chargerProduits = async () => {
    try {
      const data = await produitService.getAll();
      setProduits(data);
    } catch (error) {
      console.error('Erreur chargement produits:', error);
    }
  };

  const verifierSessionActive = async () => {
    try {
      const sessions = await sessionService.getActives();
      if (sessions && sessions.length > 0) {
        setSessionActive(sessions[0]);
      }
    } catch (error) {
      console.error('Erreur vérification session:', error);
    }
  };

  const ouvrirSession = async () => {
    setIsLoading(true);
    try {
      const session = await sessionService.ouvrirSession('caisse-1', parseFloat(fondOuverture));
      setSessionActive(session);
      setShowOuvertureModal(false);
      setFondOuverture('');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Erreur lors de l\'ouverture de la session');
    } finally {
      setIsLoading(false);
    }
  };

  const addToPanier = (produit: Produit) => {
    addItem(produit, 1);
  };

  const handlePaiement = () => {
    setShowPaiementModal(true);
  };

  const validerPaiement = async () => {
    setIsLoading(true);
    try {
      const transactionData = {
        session_id: sessionActive.id,
        type: 'vente' as const,
        montant_total: getTotal(),
        mode_paiement: modePaiement as any,
        lignes: items.map((item) => ({
          produit_id: item.produit.id,
          quantite: item.quantite,
          prix_unitaire: item.produit.prix_vente,
          remise_ligne: item.remise,
        })),
      };

      await transactionService.create(transactionData);
      clearPanier();
      setShowPaiementModal(false);
      setMontantRecu('');
      alert('Transaction validée avec succès !');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Erreur lors de la transaction');
    } finally {
      setIsLoading(false);
    }
  };

  const cloturerSession = async () => {
    setIsLoading(true);
    try {
      const fondReel = parseFloat(montantRecu);
      await sessionService.cloturerSession(sessionActive.id, {
        fond_reel: fondReel,
        commentaire_cloture: 'Clôture normale',
      });
      clearSession();
      clearPanier();
      setShowClotureModal(false);
      setMontantRecu('');
      alert('Session clôturée avec succès !');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Erreur lors de la clôture');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />
      
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex-1 flex flex-col lg:ml-64">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} title="Caisse" />
        
        <main className="flex-1 p-6 overflow-auto">
          {!sessionActive ? (
            <Card className="max-w-md mx-auto mt-20">
              <div className="text-center py-8">
                <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucune session ouverte</h3>
                <p className="text-gray-600 mb-6">Vous devez ouvrir une session de caisse pour commencer à vendre.</p>
                <Button size="lg" onClick={() => setShowOuvertureModal(true)}>
                  Ouvrir une session
                </Button>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {/* Barre d'information session */}
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">Session active</p>
                  <p className="font-medium text-gray-900">
                    Ouverte à {new Date(sessionActive.ouverture_at).toLocaleTimeString()}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setShowClotureModal(true)}>
                  <X className="w-4 h-4 mr-2" />
                  Clôturer
                </Button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                {/* Produits */}
                <div className="lg:col-span-2">
                  <Card title="Produits" className="h-full">
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                      {produits.map((produit) => (
                        <button
                          key={produit.id}
                          onClick={() => addToPanier(produit)}
                          className="p-4 border border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-colors text-left"
                        >
                          <p className="font-medium text-gray-900">{produit.nom}</p>
                          <p className="text-sm text-gray-500 mt-1">{formatCurrency(produit.prix_vente)}</p>
                          <p className={`text-xs mt-2 ${produit.stock_actuel < 5 ? 'text-danger-600' : 'text-gray-400'}`}>
                            Stock: {produit.stock_actuel}
                          </p>
                        </button>
                      ))}
                    </div>
                  </Card>
                </div>

                {/* Panier */}
                <div className="lg:col-span-1">
                  <Card title="Panier" className="h-full flex flex-col">
                    <div className="flex-1 overflow-auto">
                      {items.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">Panier vide</p>
                      ) : (
                        <div className="space-y-3">
                          {items.map((item) => (
                            <div key={item.produit.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex-1">
                                <p className="font-medium text-gray-900">{item.produit.nom}</p>
                                <p className="text-sm text-gray-500">{formatCurrency(item.produit.prix_vente)}</p>
                              </div>
                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => updateQuantity(item.produit.id, -1)}
                                  className="p-1 bg-gray-200 rounded hover:bg-gray-300"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="w-8 text-center font-medium">{item.quantite}</span>
                                <button
                                  onClick={() => updateQuantity(item.produit.id, 1)}
                                  className="p-1 bg-gray-200 rounded hover:bg-gray-300"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => removeItem(item.produit.id)}
                                  className="p-1 text-danger-600 hover:bg-danger-50 rounded"
                                >
                                  <span className="text-lg">×</span>
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-gray-200 pt-4 mt-4">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-lg font-semibold text-gray-900">Total</span>
                        <span className="text-2xl font-bold text-primary-600">{formatCurrency(getTotal())}</span>
                      </div>
                      <Button 
                        className="w-full" 
                        size="lg" 
                        onClick={handlePaiement}
                        disabled={items.length === 0}
                      >
                        Encaisser
                      </Button>
                    </div>
                  </Card>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modal Ouverture Session */}
      <Modal
        isOpen={showOuvertureModal}
        onClose={() => setShowOuvertureModal(false)}
        title="Ouverture de Caisse"
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Fond d'ouverture (XOF)"
            type="number"
            value={fondOuverture}
            onChange={(e) => setFondOuverture(e.target.value)}
            placeholder="50000"
          />
          <div className="flex space-x-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowOuvertureModal(false)}>
              Annuler
            </Button>
            <Button className="flex-1" onClick={ouvrirSession} isLoading={isLoading}>
              Ouvrir
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal Paiement */}
      <Modal
        isOpen={showPaiementModal}
        onClose={() => setShowPaiementModal(false)}
        title="Paiement"
        size="md"
      >
        <div className="space-y-4">
          <div className="text-center py-4">
            <p className="text-gray-600">Total à payer</p>
            <p className="text-3xl font-bold text-primary-600">{formatCurrency(getTotal())}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Mode de paiement</label>
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => setModePaiement('especes')}
                className={`p-3 border rounded-lg flex flex-col items-center ${
                  modePaiement === 'especes' ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                }`}
              >
                <Banknote className="w-6 h-6 mb-1" />
                <span className="text-sm">Espèces</span>
              </button>
              <button
                onClick={() => setModePaiement('carte')}
                className={`p-3 border rounded-lg flex flex-col items-center ${
                  modePaiement === 'carte' ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                }`}
              >
                <CreditCard className="w-6 h-6 mb-1" />
                <span className="text-sm">Carte</span>
              </button>
              <button
                onClick={() => setModePaiement('mobile_money')}
                className={`p-3 border rounded-lg flex flex-col items-center ${
                  modePaiement === 'mobile_money' ? 'border-primary-500 bg-primary-50' : 'border-gray-200'
                }`}
              >
                <Smartphone className="w-6 h-6 mb-1" />
                <span className="text-sm">Mobile</span>
              </button>
            </div>
          </div>

          {modePaiement === 'especes' && (
            <Input
              label="Montant reçu"
              type="number"
              value={montantRecu}
              onChange={(e) => setMontantRecu(e.target.value)}
              placeholder="0"
            />
          )}

          <div className="flex space-x-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowPaiementModal(false)}>
              Annuler
            </Button>
            <Button className="flex-1" onClick={validerPaiement} isLoading={isLoading}>
              Valider
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal Clôture */}
      <Modal
        isOpen={showClotureModal}
        onClose={() => setShowClotureModal(false)}
        title="Clôture de Caisse"
        size="md"
      >
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600">Fond théorique</p>
            <p className="text-xl font-bold text-gray-900">
              {formatCurrency(sessionActive?.fond_ouverture || 0)}
            </p>
          </div>
          <Input
            label="Fond réel compté (XOF)"
            type="number"
            value={montantRecu}
            onChange={(e) => setMontantRecu(e.target.value)}
            placeholder="0"
          />
          <div className="flex space-x-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => setShowClotureModal(false)}>
              Annuler
            </Button>
            <Button className="flex-1" onClick={cloturerSession} isLoading={isLoading}>
              Clôturer
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CaissePage;
