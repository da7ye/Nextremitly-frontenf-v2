// src/pages/APIKeysManagement.jsx
import React, { useState, useEffect } from 'react';
import { paymentService } from '../api/payment';
import { notifications } from '../services/notifications'; // Import notifications
import { motion } from 'framer-motion';
import { 
  staggerContainer,
  fadeIn,
  slideIn,
  textVariant,
  zoomIn
} from '../utils/motion';

const APIKeysManagement = () => {
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showKey, setShowKey] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    is_test_mode: true,
    can_create_sessions: true,
    can_view_transactions: true,
    can_refund: false,
  });

  useEffect(() => {
    fetchAPIKeys();
  }, []);

  const fetchAPIKeys = async () => {
    try {
      setLoading(true);
      const response = await paymentService.getAPIKeys();
      
      console.log('Réponse des clés API:', response);
      console.log('Données des clés API:', response.data);
      
      const apiKeysData = response.data.results || response.data || [];
      console.log('Clés API traitées:', apiKeysData);
      
      setApiKeys(Array.isArray(apiKeysData) ? apiKeysData : []);
    } catch (error) {
      notifications.apiError(error, 'Échec du chargement des clés API');
      console.error('Erreur lors du chargement des clés API:', error);
      setApiKeys([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
  
    try {
      // Utiliser la notification de promesse pour une UX transparente
      const response = await notifications.promise(
        paymentService.createAPIKey(formData),
        {
          loading: 'Génération de votre clé API...',
          success: 'Clé API générée avec succès ! 🔑',
          error: 'Échec de la création de la clé API'
        }
      );
      
      console.log('Réponse de création de clé API:', response.data);
      
      setShowKey(response.data.key);
      
      // Stocker la clé temporairement pour que d'autres composants y aient accès
      if (response.data.key) {
        localStorage.setItem('newApiKey', JSON.stringify({
          id: response.data.id,
          key: response.data.key,
          name: response.data.name
        }));
      }
      
      // Afficher des informations supplémentaires sur la clé
      notifications.info('⚠️ Sauvegardez cette clé maintenant ! Vous ne pourrez plus la voir pour des raisons de sécurité.', {
        duration: 8000,
      });
      
      setShowForm(false);
      resetForm();
      fetchAPIKeys();
    } catch (error) {
      // Erreur déjà gérée par la notification de promesse
      console.error('Échec de la création de la clé API:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (keyData) => {
    // Utiliser une notification personnalisée avec confirmation
    notifications.custom(
      `Êtes-vous sûr de vouloir supprimer "${keyData.name}" ? Cette action ne peut pas être annulée.`,
      'Supprimer',
      async () => {
        try {
          await notifications.promise(
            paymentService.deleteAPIKey(keyData.id),
            {
              loading: 'Suppression de la clé API...',
              success: `${keyData.name} supprimée avec succès 🗑️`,
              error: 'Échec de la suppression de la clé API'
            }
          );
          
          fetchAPIKeys();
        } catch (error) {
          console.error('Échec de la suppression:', error);
        }
      },
      {
        duration: 10000,
      }
    );
  };

  const handleToggleActive = async (key) => {
    const action = key.is_active ? 'désactiver' : 'activer';
    const actionText = key.is_active ? 'désactivée' : 'activée';
    
    try {
      await notifications.promise(
        paymentService.updateAPIKey(key.id, { is_active: !key.is_active }),
        {
          loading: `${action.charAt(0).toUpperCase() + action.slice(1)} la clé API...`,
          success: `Clé API ${actionText} avec succès ! ${key.is_active ? '⏸️' : '▶️'}`,
          error: `Échec de ${action} la clé API`
        }
      );
      
      fetchAPIKeys();
    } catch (error) {
      console.error('Échec de la bascule:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      is_test_mode: true,
      can_create_sessions: true,
      can_view_transactions: true,
      can_refund: false,
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    resetForm();
    notifications.info('Création de clé API annulée 👋');
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    notifications.success('Clé API copiée dans le presse-papiers ! 📋', {
      duration: 3000,
    });
  };

  if (loading && apiKeys.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex justify-center items-center h-64"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"
        ></motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gray-50"
    >
      <div className="lg:px-30 py-6">
        {/* En-tête */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 mb-6"
        >
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <motion.h1 variants={textVariant(0.1)} className="text-2xl font-bold text-white">
                Gestion des API KEYS
              </motion.h1>
              <motion.p variants={textVariant(0.2)} className="mt-1 text-blue-100">
                Générez et gérez les clés API pour votre intégration e-commerce
              </motion.p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setShowForm(true);
                notifications.info('Remplissez le formulaire pour générer une nouvelle clé API 🔑');
              }}
              className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50"
            >
              Générer une Nouvelle Clé API
            </motion.button>
          </div>
        </motion.div>

        {/* Afficher la Clé Générée */}
        {showKey && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6"
          >
            <h3 className="text-lg font-medium text-green-800 mb-2">Clé API Générée avec Succès !</h3>
            <p className="text-sm text-green-700 mb-4">
              Veuillez copier cette clé API maintenant. Vous ne pourrez plus la voir pour des raisons de sécurité.
            </p>
            <motion.div 
              whileHover={{ scale: 1.01 }}
              className="bg-white border border-green-300 rounded-md p-3 font-mono text-sm break-all"
            >
              {showKey}
            </motion.div>
            <div className="mt-4 flex space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => copyToClipboard(showKey)}
                className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700"
              >
                Copier dans le Presse-papiers
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowKey(null);
                  notifications.info('Clé masquée. N\'oubliez pas de la sauvegarder en sécurité ! 🔒');
                }}
                className="px-4 py-2 border border-green-300 text-green-700 rounded-md text-sm font-medium hover:bg-green-50"
              >
                Fermer
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Formulaire de Clé API */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-lg shadow p-6 mb-6"
          >
            <h2 className="text-lg font-medium text-gray-900 mb-4">Générer une Nouvelle Clé API</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nom de la Clé API
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01 }}
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="ex: Clé API Production, Intégration Test"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Environnement</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <motion.input
                        whileTap={{ scale: 0.95 }}
                        type="radio"
                        value={true}
                        checked={formData.is_test_mode === true}
                        onChange={(e) => setFormData(prev => ({ ...prev, is_test_mode: true }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-700">Mode Test</span>
                    </label>
                    <label className="flex items-center">
                      <motion.input
                        whileTap={{ scale: 0.95 }}
                        type="radio"
                        value={false}
                        checked={formData.is_test_mode === false}
                        onChange={(e) => setFormData(prev => ({ ...prev, is_test_mode: false }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-700">Mode Production</span>
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Permissions</label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <motion.input
                        whileTap={{ scale: 0.95 }}
                        type="checkbox"
                        checked={formData.can_create_sessions}
                        onChange={(e) => setFormData(prev => ({ ...prev, can_create_sessions: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Créer des Sessions de Paiement</span>
                    </label>
                    
                    <label className="flex items-center">
                      <motion.input
                        whileTap={{ scale: 0.95 }}
                        type="checkbox"
                        checked={formData.can_view_transactions}
                        onChange={(e) => setFormData(prev => ({ ...prev, can_view_transactions: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Voir les Transactions</span>
                    </label>
                    
                    <label className="flex items-center">
                      <motion.input
                        whileTap={{ scale: 0.95 }}
                        type="checkbox"
                        checked={formData.can_refund}
                        onChange={(e) => setFormData(prev => ({ ...prev, can_refund: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Traiter les Remboursements</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Annuler
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Génération...' : 'Générer la Clé API'}
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Liste des Clés API */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.4, 0.75)}
          initial="hidden"
          animate="show"
          className="bg-white rounded-lg shadow overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Vos Clés API</h2>
          </div>

          {apiKeys.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-6 py-12 text-center"
            >
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune clé API</h3>
              <p className="mt-1 text-sm text-gray-500">Générez votre première clé API pour commencer l'intégration</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowForm(true);
                  notifications.info('Créons votre première clé API ! 🚀');
                }}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
              >
                Générer Votre Première Clé API
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="divide-y divide-gray-200"
            >
              {apiKeys.map((key, index) => (
                <motion.div
                  key={key.id}
                  variants={fadeIn('up', 'spring', index * 0.05, 0.75)}
                  whileHover={{ scale: 1.01 }}
                  className="px-6 py-4 hover:bg-gray-50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h3 className="text-sm font-medium text-gray-900">{key.name}</h3>
                        <motion.span 
                          whileHover={{ scale: 1.05 }}
                          className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            key.is_test_mode ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {key.is_test_mode ? 'Test' : 'Production'}
                        </motion.span>
                        {!key.is_active && (
                          <motion.span 
                            whileHover={{ scale: 1.05 }}
                            className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"
                          >
                            Inactive
                          </motion.span>
                        )}
                      </div>
                      <div className="mt-1 text-sm text-gray-500 font-mono">
                        {key.key_prefix}...
                      </div>
                      <div className="mt-1 flex items-center space-x-4 text-xs text-gray-400">
                        <span>Créée le: {new Date(key.created_at).toLocaleDateString('fr-FR')}</span>
                        {key.last_used_at && (
                          <span>Dernière utilisation: {new Date(key.last_used_at).toLocaleDateString('fr-FR')}</span>
                        )}
                      </div>
                      <div className="mt-2 flex items-center space-x-2">
                        {key.can_create_sessions && (
                          <motion.span 
                            whileHover={{ scale: 1.1 }}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            Créer Sessions
                          </motion.span>
                        )}
                        {key.can_view_transactions && (
                          <motion.span 
                            whileHover={{ scale: 1.1 }}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            Voir Transactions
                          </motion.span>
                        )}
                        {key.can_refund && (
                          <motion.span 
                            whileHover={{ scale: 1.1 }}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            Remboursements
                          </motion.span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleToggleActive(key)}
                        className={`text-sm font-medium ${
                          key.is_active ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800'
                        }`}
                      >
                        {key.is_active ? 'Désactiver' : 'Activer'}
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDelete(key)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Supprimer
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>

        {/* Documentation d'Intégration */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.5, 0.75)}
          initial="hidden"
          animate="show"
          className="mt-6 bg-white rounded-lg shadow p-6"
        >
          <h2 className="text-lg font-medium text-gray-900 mb-4">Guide d'Intégration</h2>
          <motion.div 
            variants={staggerContainer}
            className="prose max-w-none"
          >
            <motion.div variants={fadeIn('up', 'spring', 0.1, 0.75)}>
              <h3 className="text-md font-medium text-gray-800">Création d'une Session de Paiement</h3>
              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gray-50 rounded-md p-4 mt-2"
              >
                <pre className="text-sm overflow-x-auto">
{`POST /api/payment/sessions/
Authorization: Bearer VOTRE_CLÉ_API
Content-Type: application/json

{
  "amount": 100.00,
  "currency": "MRU",
  "description": "Commande #12345",
  "customer_email": "client@exemple.com",
  "customer_phone": "+222XXXXXXXX",
  "success_url": "https://votresite.com/success",
  "cancel_url": "https://votresite.com/cancel",
  "webhook_url": "https://votresite.com/webhook",
  "metadata": {
    "order_id": "12345"
  }
}`}
                </pre>
              </motion.div>
            </motion.div>
            
            <motion.div variants={fadeIn('up', 'spring', 0.2, 0.75)}>
              <h3 className="text-md font-medium text-gray-800 mt-6">Réponse</h3>
              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gray-50 rounded-md p-4 mt-2"
              >
                <pre className="text-sm overflow-x-auto">
{`{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "payment_url": "https://nextremitly.com/payment/550e8400-e29b-41d4-a716-446655440000",
  "status": "pending",
  "expires_at": "2023-12-01T12:30:00Z",
  "amount": 100.00,
  "currency": "MRU"
}`}
                </pre>
              </motion.div>
            </motion.div>

            <motion.div variants={fadeIn('up', 'spring', 0.3, 0.75)}>
              <h3 className="text-md font-medium text-gray-800 mt-6">Événements Webhook</h3>
              <p className="text-sm text-gray-600 mt-2">
                Votre URL webhook recevra des requêtes POST lorsque le statut du paiement change :
              </p>
              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gray-50 rounded-md p-4 mt-2"
              >
                <pre className="text-sm overflow-x-auto">
{`{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "amount": 100.00,
  "currency": "MRU",
  "transaction_id": "txn_123456789",
  "external_transaction_id": "BNK_987654",
  "completed_at": "2023-12-01T12:35:00Z",
  "metadata": {
    "order_id": "12345"
  }
}`}
                </pre>
              </motion.div>
            </motion.div>

            <motion.div variants={fadeIn('up', 'spring', 0.4, 0.75)}>
              <h3 className="text-md font-medium text-gray-800 mt-6">Bonnes Pratiques de Sécurité</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-600 mt-2">
                <motion.li whileHover={{ x: 5 }}>• Utilisez toujours HTTPS pour les URLs webhook</motion.li>
                <motion.li whileHover={{ x: 5 }}>• Vérifiez les signatures webhook (quand disponible)</motion.li>
                <motion.li whileHover={{ x: 5 }}>• Stockez les clés API en sécurité comme variables d'environnement</motion.li>
                <motion.li whileHover={{ x: 5 }}>• Utilisez les clés de test pour le développement et la pré-production</motion.li>
                <motion.li whileHover={{ x: 5 }}>• Faites régulièrement tourner vos clés API</motion.li>
                <motion.li whileHover={{ x: 5 }}>• Surveillez l'utilisation des clés API et désactivez les clés inutilisées</motion.li>
              </ul>
            </motion.div>

            <motion.div variants={fadeIn('up', 'spring', 0.5, 0.75)}>
              <h3 className="text-md font-medium text-gray-800 mt-6">Codes d'Erreur</h3>
              <motion.div 
                variants={staggerContainer}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2"
              >
                {[
                  { code: '400', name: 'Requête Incorrecte', desc: 'Paramètres de requête invalides' },
                  { code: '401', name: 'Non Autorisé', desc: 'Clé API invalide ou manquante' },
                  { code: '403', name: 'Interdit', desc: 'Permissions insuffisantes' },
                  { code: '429', name: 'Limite de Débit', desc: 'Trop de requêtes' }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    variants={fadeIn('up', 'spring', index * 0.1, 0.75)}
                    whileHover={{ y: -3 }}
                    className="border border-gray-200 rounded p-3"
                  >
                    <h4 className="font-medium text-gray-800 text-sm">{item.code} - {item.name}</h4>
                    <p className="text-xs text-gray-600">{item.desc}</p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default APIKeysManagement;