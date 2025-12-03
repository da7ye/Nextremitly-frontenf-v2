// src/pages/PaymentTest.jsx
import React, { useState, useEffect } from "react";
import { paymentService } from "../api/payment";
import { useAuth } from "../contexts/AuthContext";
import { notifications } from '../services/notifications'; // Import notifications
import { motion } from 'framer-motion';
import { 
  staggerContainer,
  fadeIn,
  slideIn,
  textVariant,
  zoomIn
} from '../utils/motion';

const PaymentTest = () => {
  const { user } = useAuth();
  const [apiKeys, setApiKeys] = useState([]);
  const [selectedApiKey, setSelectedApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionResult, setSessionResult] = useState(null);
  const [recentlyCreatedKeys, setRecentlyCreatedKeys] = useState([]);

  const [formData, setFormData] = useState({
    amount: "100.00",
    currency: "MRU",
    description: "Paiement Test",
    customer_email: "client@exemple.com",
    customer_phone: "+22212345678",
    success_url: "https://exemple.com/success",
    cancel_url: "https://exemple.com/cancel",
    webhook_url: "https://exemple.com/webhook",
    metadata: '{"order_id": "test_123"}',
  });

  useEffect(() => {
    if (user?.user_type === "merchant") {
      fetchApiKeys();
    }
  }, [user]);

  const fetchApiKeys = async () => {
    try {
      const response = await paymentService.getAPIKeys();

      console.log("Réponse des clés API:", response.data);

      const apiKeysData = response.data.results || response.data || [];
      const activeKeys = Array.isArray(apiKeysData)
        ? apiKeysData.filter((key) => key.is_active)
        : [];

      // Fusionner avec les clés récemment créées qui ont la valeur réelle de la clé
      const mergedKeys = activeKeys.map((key) => {
        const recentKey = recentlyCreatedKeys.find(
          (recent) => recent.id === key.id
        );
        return recentKey ? { ...key, key: recentKey.key } : key;
      });

      setApiKeys(mergedKeys);

      // Définir la première clé qui a une valeur réelle
      const keyWithValue = mergedKeys.find(
        (key) => key.key && key.key.startsWith("nxt_")
      );
      if (keyWithValue) {
        setSelectedApiKey(keyWithValue.key);
        console.log("Clé API sélectionnée:", keyWithValue.key);
      }
    } catch (error) {
      notifications.apiError(error, 'Échec du chargement des clés API');
      console.error("Erreur lors du chargement des clés API:", error);
      setApiKeys([]);
    }
  };

  useEffect(() => {
    const handleStorageChange = () => {
      const newKey = localStorage.getItem("newApiKey");
      if (newKey) {
        const keyData = JSON.parse(newKey);
        setRecentlyCreatedKeys((prev) => [...prev, keyData]);
        localStorage.removeItem("newApiKey");
        fetchApiKeys();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedApiKey) {
      notifications.warning('Veuillez sélectionner ou entrer une clé API d\'abord 🔑');
      return;
    }

    setLoading(true);
    setSessionResult(null);

    try {
      let metadata = {};
      if (formData.metadata.trim()) {
        try {
          metadata = JSON.parse(formData.metadata);
        } catch (e) {
          notifications.error('JSON invalide dans le champ metadata. Veuillez vérifier votre syntaxe 📝');
          setLoading(false);
          return;
        }
      }

      const paymentData = {
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        description: formData.description,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone,
        success_url: formData.success_url,
        cancel_url: formData.cancel_url,
        webhook_url: formData.webhook_url,
        metadata,
      };

      // Utiliser la notification de promesse pour la création de session de paiement
      const response = await notifications.promise(
        paymentService.createPaymentSession(paymentData, selectedApiKey),
        {
          loading: 'Création de la session de paiement...',
          success: 'Session de paiement créée avec succès ! 🎉',
          error: 'Échec de la création de la session de paiement'
        }
      );
      
      setSessionResult(response.data);
      
      // Afficher une notification d'aide supplémentaire
      notifications.info('Session de paiement prête ! Vous pouvez maintenant tester le widget de paiement 💳', {
        duration: 6000,
      });
      
    } catch (error) {
      // Erreur déjà gérée par la notification de promesse
      console.error('Échec de la création de la session de paiement:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const openPaymentWidget = () => {
    if (sessionResult?.session_id) {
      const url = `/payment/${sessionResult.session_id}`;
      window.open(
        url,
        "payment",
        "width=600,height=800,scrollbars=yes,resizable=yes"
      );
      
      // Afficher une notification utile
      notifications.info('Widget de paiement ouvert ! Complétez le paiement test pour voir le flux 🔄');
    } else {
      notifications.warning('Aucune session de paiement disponible. Veuillez en créer une d\'abord !');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    notifications.success('URL de paiement copiée dans le presse-papiers ! 📋', {
      duration: 3000,
    });
  };

  if (user?.user_type !== "merchant") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gray-50 flex items-center justify-center"
      >
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Accès Refusé
          </h2>
          <p className="text-gray-600">
            Cette page n'est accessible qu'aux marchands.
          </p>
        </div>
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
                Test d'Intégration de Paiement
              </motion.h1>
              <motion.p variants={textVariant(0.2)} className="mt-1 text-blue-100">
                Testez votre intégration de paiement avec des transactions simulées
              </motion.p>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Formulaire de Test */}
          <motion.div
            variants={fadeIn('right', 'spring', 0.2, 0.75)}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Créer une Session de Paiement Test
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ou collez la clé API directement :
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  type="text"
                  value={selectedApiKey}
                  onChange={(e) => setSelectedApiKey(e.target.value)}
                  placeholder="Collez votre clé API ici (nxt_test_...)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                <p className="text-xs text-gray-500 mt-1">
                  💡 Obtenez votre clé API depuis la section Clés API
                </p>
              </div>
              
              <motion.div 
                variants={staggerContainer}
                className="grid grid-cols-2 gap-4"
              >
                <motion.div variants={fadeIn('up', 'spring', 0.1, 0.75)}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Montant
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01 }}
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    step="0.01"
                    min="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </motion.div>

                <motion.div variants={fadeIn('up', 'spring', 0.15, 0.75)}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Devise
                  </label>
                  <motion.select
                    whileFocus={{ scale: 1.01 }}
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="MRU">MRU - Ouguiya mauritanienne</option>
                    <option value="USD">USD - Dollar américain</option>
                    <option value="EUR">EUR - Euro</option>
                  </motion.select>
                </motion.div>
              </motion.div>

              <motion.div variants={fadeIn('up', 'spring', 0.2, 0.75)}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Description du paiement"
                  required
                />
              </motion.div>

              <motion.div 
                variants={staggerContainer}
                className="grid grid-cols-2 gap-4"
              >
                <motion.div variants={fadeIn('up', 'spring', 0.25, 0.75)}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email du Client
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01 }}
                    type="email"
                    name="customer_email"
                    value={formData.customer_email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="client@exemple.com"
                    required
                  />
                </motion.div>

                <motion.div variants={fadeIn('up', 'spring', 0.3, 0.75)}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Téléphone du Client
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01 }}
                    type="tel"
                    name="customer_phone"
                    value={formData.customer_phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="+22212345678"
                  />
                </motion.div>
              </motion.div>

              <motion.div variants={fadeIn('up', 'spring', 0.35, 0.75)}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL de Succès
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  type="url"
                  name="success_url"
                  value={formData.success_url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://exemple.com/success"
                  required
                />
              </motion.div>

              <motion.div variants={fadeIn('up', 'spring', 0.4, 0.75)}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL d'Annulation
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  type="url"
                  name="cancel_url"
                  value={formData.cancel_url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://exemple.com/cancel"
                  required
                />
              </motion.div>

              <motion.div variants={fadeIn('up', 'spring', 0.45, 0.75)}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  URL Webhook
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  type="url"
                  name="webhook_url"
                  value={formData.webhook_url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://exemple.com/webhook"
                />
              </motion.div>

              <motion.div variants={fadeIn('up', 'spring', 0.5, 0.75)}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Métadonnées (JSON)
                </label>
                <motion.textarea
                  whileFocus={{ scale: 1.01 }}
                  name="metadata"
                  value={formData.metadata}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder='{"order_id": "123", "product": "Article Test"}'
                />
              </motion.div>

              <motion.button
                variants={fadeIn('up', 'spring', 0.55, 0.75)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading || !selectedApiKey}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Création de Session..." : "Créer une Session de Paiement"}
              </motion.button>
              
              {!selectedApiKey && (
                <p className="text-xs text-red-500 text-center">
                  ⚠️ Veuillez entrer une clé API ci-dessus pour créer une session de paiement
                </p>
              )}
            </form>
          </motion.div>

          {/* Affichage du Résultat */}
          <motion.div
            variants={fadeIn('left', 'spring', 0.2, 0.75)}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Résultat de la Session
            </h2>

            {sessionResult ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <motion.div 
                  whileHover={{ scale: 1.01 }}
                  className="bg-green-50 border border-green-200 rounded-lg p-4"
                >
                  <h3 className="text-md font-medium text-green-800 mb-2">
                    Session de Paiement Créée
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium text-green-700">
                        ID de Session:
                      </span>
                      <code className="ml-2 bg-green-100 px-2 py-1 rounded">
                        {sessionResult.session_id}
                      </code>
                    </div>
                    <div>
                      <span className="font-medium text-green-700">
                        Statut:
                      </span>
                      <span className="ml-2 capitalize">
                        {sessionResult.status}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-green-700">
                        Montant:
                      </span>
                      <span className="ml-2">
                        {sessionResult.amount} {sessionResult.currency}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-green-700">
                        Expire le:
                      </span>
                      <span className="ml-2">
                        {new Date(sessionResult.expires_at).toLocaleString('fr-FR')}
                      </span>
                    </div>
                  </div>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.01 }}
                  className="bg-blue-50 border border-blue-200 rounded-lg p-4"
                >
                  <h4 className="font-medium text-blue-800 mb-2">
                    URL de Paiement
                  </h4>
                  <div className="bg-white border border-blue-300 rounded p-2 font-mono text-sm break-all">
                    {sessionResult.payment_url}
                  </div>
                  <div className="mt-3 flex space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={openPaymentWidget}
                      className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                    >
                      Tester le Widget de Paiement
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => copyToClipboard(sessionResult.payment_url)}
                      className="border border-blue-300 text-blue-700 px-4 py-2 rounded text-sm hover:bg-blue-50"
                    >
                      Copier l'URL
                    </motion.button>
                  </div>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.01 }}
                  className="bg-gray-50 border border-gray-200 rounded-lg p-4"
                >
                  <h4 className="font-medium text-gray-800 mb-2">
                    Réponse Complète
                  </h4>
                  <pre className="bg-white border border-gray-300 rounded p-3 text-xs overflow-auto max-h-40">
                    {JSON.stringify(sessionResult, null, 2)}
                  </pre>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-gray-500 py-8"
              >
                <motion.svg
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </motion.svg>
                <p className="mt-2">
                  Créez une session de paiement pour voir le résultat ici
                </p>
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        {/* Scénarios de Test */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.3, 0.75)}
          initial="hidden"
          animate="show"
          className="mt-6 bg-white rounded-lg shadow p-6"
        >
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Scénarios de Test
          </h2>
          <motion.div 
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {[
              {
                title: "Paiement Réussi",
                description: "Testez un flux de paiement réussi",
                points: [
                  "• Utilisez n'importe quel numéro de téléphone",
                  "• Utilisez OTP : 123456",
                  "• Le paiement sera approuvé"
                ],
                color: "green"
              },
              {
                title: "Paiement Échoué",
                description: "Testez un scénario de paiement échoué",
                points: [
                  "• Utilisez téléphone : +22299999999",
                  "• Utilisez n'importe quel OTP",
                  "• Le paiement échouera (fonds insuffisants)"
                ],
                color: "red"
              },
              {
                title: "OTP Invalide",
                description: "Testez la gestion des OTP invalides",
                points: [
                  "• Utilisez n'importe quel numéro de téléphone",
                  "• Utilisez un mauvais OTP",
                  "• Affichera une erreur OTP"
                ],
                color: "yellow"
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                variants={fadeIn('up', 'spring', index * 0.1, 0.75)}
                whileHover={{ y: -5 }}
                className={`border border-${item.color}-200 rounded-lg p-4`}
              >
                <h3 className="font-medium text-gray-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  {item.description}
                </p>
                <ul className="text-xs text-gray-500 space-y-1">
                  {item.points.map((point, i) => (
                    <motion.li 
                      key={i}
                      whileHover={{ x: 5 }}
                    >
                      {point}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Exemple de Code d'Intégration */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.4, 0.75)}
          initial="hidden"
          animate="show"
          className="mt-6 bg-white rounded-lg shadow p-6"
        >
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Exemple d'Intégration
          </h2>
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="bg-gray-50 rounded-lg p-4"
          >
            <h3 className="text-sm font-medium text-gray-800 mb-2">
              Exemple JavaScript/Node.js
            </h3>
            <pre className="text-xs overflow-x-auto">
              {`// Créer une session de paiement
const response = await fetch('/api/payment/sessions/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer VOTRE_CLÉ_API'
  },
  body: JSON.stringify({
    amount: 100.00,
    currency: 'MRU',
    description: 'Commande #12345',
    customer_email: 'client@exemple.com',
    success_url: 'https://votresite.com/success',
    cancel_url: 'https://votresite.com/cancel',
    webhook_url: 'https://votresite.com/webhook'
  })
});

const session = await response.json();

// Rediriger l'utilisateur vers l'URL de paiement
window.location.href = session.payment_url;`}
            </pre>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default PaymentTest;