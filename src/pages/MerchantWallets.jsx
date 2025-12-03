import React, { useState, useEffect } from 'react';
import { paymentService } from '../api/payment';
import { motion } from 'framer-motion';
import { notifications } from '../services/notifications'; // Import our notification service
import { 
  staggerContainer,
  fadeIn,
  slideIn,
  textVariant,
  zoomIn
} from '../utils/motion';

const MerchantWallets = () => {
  const [wallets, setWallets] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingWallet, setEditingWallet] = useState(null);
  const [showVerificationForm, setShowVerificationForm] = useState(false);
  const [verificationStep, setVerificationStep] = useState('form');
  const [verificationData, setVerificationData] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [loadingMessage, setLoadingMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [formData, setFormData] = useState({
    provider_id: '',
    wallet_id: '',
    wallet_name: '',
    is_active: true,
    is_primary: false,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [walletsResponse, providersResponse] = await Promise.all([
        paymentService.getMerchantWallets(),
        paymentService.getWalletProviders(),
      ]);
      
      const walletsData = walletsResponse.data.results || walletsResponse.data || [];
      const providersData = providersResponse.data.results || providersResponse.data || [];
      
      setWallets(Array.isArray(walletsData) ? walletsData : []);
      setProviders(Array.isArray(providersData) ? providersData : []);
    } catch (error) {
      notifications.apiError(error, 'Échec du chargement des portefeuilles et fournisseurs');
      console.error('Erreur lors du chargement des données:', error);
      setWallets([]);
      setProviders([]);
    } finally {
      setLoading(false);
    }
  };

  const getProviderImage = (provider) => {
    // Utiliser image_url si disponible, sinon fallback sur logo_url
    return provider.image_url || provider.logo_url || null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (editingWallet) {
      handleWalletUpdate();
    } else {
      handleWalletVerification();
    }
  };

  const handleWalletUpdate = async () => {
    // Utiliser la notification basée sur les promesses pour une UX transparente
    const updatePromise = paymentService.updateMerchantWallet(editingWallet.id, formData);
    
    try {
      await notifications.promise(
        updatePromise,
        {
          loading: 'Mise à jour du portefeuille...',
          success: 'Portefeuille mis à jour avec succès ! ✅',
          error: 'Échec de la mise à jour du portefeuille'
        }
      );
      
      setShowForm(false);
      setEditingWallet(null);
      resetForm();
      fetchData();
    } catch (error) {
      // L'erreur est déjà gérée par la notification de promesse
      console.error('Échec de la mise à jour:', error);
    }
  };

  const handleWalletVerification = async () => {
    setLoading(true);
    setVerificationStep('verifying');
    setProgress(0);

    try {
      setLoadingMessage('Connexion à l\'API bancaire...');
      setProgress(20);
      
      // Afficher la notification de progression
      const progressToast = notifications.loading('Connexion au fournisseur de paiement...');
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoadingMessage('Vérification des détails du compte...');
      setProgress(40);
      
      // Mettre à jour la notification de progression
      notifications.dismiss(progressToast);
      const verifyToast = notifications.loading('Vérification des détails du compte...');
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      setLoadingMessage('Vérification du statut du compte...');
      setProgress(60);
      
      notifications.dismiss(verifyToast);
      const checkToast = notifications.loading('Vérification du statut du compte...');
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoadingMessage('Préparation de la vérification...');
      setProgress(80);
      
      notifications.dismiss(checkToast);
      const prepToast = notifications.loading('Préparation de la vérification...');
      
      const response = await paymentService.initiateWalletVerification(formData);
      
      notifications.dismiss(prepToast);
      setProgress(100);
      setLoadingMessage('Vérification réussie !');
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setVerificationData(response.data);
      setVerificationStep('sending-otp');
      setLoadingMessage('Envoi du code de vérification...');
      setProgress(0);
      
      // Afficher la notification d'envoi OTP
      const otpToast = notifications.loading('Envoi du code de vérification sur votre téléphone...');
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      notifications.dismiss(otpToast);
      setVerificationStep('otp');
      
      // Afficher la notification de succès pour l'OTP envoyé
      notifications.success(`Code de vérification envoyé à ${response.data.masked_phone} 📱`, {
        duration: 5000,
      });
      
    } catch (error) {
      notifications.apiError(error, 'Échec de la vérification du portefeuille');
      setVerificationStep('form');
    } finally {
      setLoading(false);
      setLoadingMessage('');
      setProgress(0);
    }
  };

  const handleOTPSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setVerificationStep('confirming');
    setProgress(0);

    try {
      setLoadingMessage('Vérification du code OTP...');
      setProgress(30);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoadingMessage('Création du compte portefeuille...');
      setProgress(60);
      
      const response = await paymentService.confirmWalletVerification({
        verification_id: verificationData.verification_id,
        otp_code: otpCode
      });

      setProgress(90);
      setLoadingMessage('Finalisation de la configuration...');
      
      await new Promise(resolve => setTimeout(resolve, 800));
      setProgress(100);
      setLoadingMessage('Portefeuille créé avec succès !');

      // Obtenir le nom du fournisseur pour le message de succès
      const provider = providers.find(p => p.id === formData.provider_id);
      const providerName = provider?.display_name || 'Portefeuille';
      
      // Afficher la notification de succès personnalisée pour le portefeuille
      notifications.walletSuccess(providerName);
      
      setVerificationStep('success');
      
      setTimeout(() => {
        fetchData();
        resetVerificationForm();
        setShowForm(false);
      }, 2000);

    } catch (error) {
      notifications.apiError(error, 'Échec de la vérification du portefeuille. Veuillez vérifier votre code OTP.');
      setVerificationStep('otp');
    } finally {
      setLoading(false);
      setLoadingMessage('');
      setProgress(0);
    }
  };

  const handleEdit = (wallet) => {
    setEditingWallet(wallet);
    setFormData({
      provider_id: wallet.provider.id,
      wallet_id: wallet.wallet_id,
      wallet_name: wallet.wallet_name,
      is_active: wallet.is_active,
      is_primary: wallet.is_primary,
    });
    setShowForm(true);
    
    // Afficher la notification d'information
    notifications.info(`Modification des paramètres de ${wallet.wallet_name}`, {
      duration: 3000,
    });
  };

  const handleDelete = async (wallet) => {
    // Utiliser une notification personnalisée avec bouton d'action pour confirmation
    notifications.custom(
      `Êtes-vous sûr de vouloir supprimer "${wallet.wallet_name}" ?`,
      'Supprimer',
      async () => {
        try {
          // Utiliser la notification de promesse pour l'opération de suppression
          await notifications.promise(
            paymentService.deleteMerchantWallet(wallet.id),
            {
              loading: 'Suppression du portefeuille...',
              success: `${wallet.wallet_name} supprimé avec succès 🗑️`,
              error: 'Échec de la suppression du portefeuille'
            }
          );
          
          fetchData();
        } catch (error) {
          // Erreur déjà gérée par la notification de promesse
          console.error('Échec de la suppression:', error);
        }
      },
      {
        duration: 8000,
      }
    );
  };

  const handleToggleActive = async (key) => {
    const action = key.is_active ? 'désactiver' : 'activer';
    const actionText = key.is_active ? 'désactivé' : 'activé';
    
    try {
      await notifications.promise(
        paymentService.updateAPIKey(key.id, { is_active: !key.is_active }),
        {
          loading: `${action.charAt(0).toUpperCase() + action.slice(1)} le portefeuille...`,
          success: `Portefeuille ${actionText} avec succès ! ${key.is_active ? '⏸️' : '▶️'}`,
          error: `Échec de ${action} le portefeuille`
        }
      );
      
      fetchData();
    } catch (error) {
      // Erreur déjà gérée par la notification de promesse
      console.error('Échec de la bascule:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      provider_id: '',
      wallet_id: '',
      wallet_name: '',
      is_active: true,
      is_primary: false,
    });
  };

  const resetVerificationForm = () => {
    setVerificationStep('form');
    setVerificationData(null);
    setOtpCode('');
    setLoadingMessage('');
    setProgress(0);
    resetForm();
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingWallet(null);
    resetVerificationForm();
    
    // Afficher un message d'annulation amical
    notifications.info('Opération annulée 👋');
  };

  const renderVerificationForm = () => {
    if (verificationStep === 'form') {
      return (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fournisseur de Portefeuille
              </label>
              <div className="relative">
                <select
                  value={formData.provider_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, provider_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 appearance-none bg-white"
                  required
                  disabled={loading}
                >
                  <option value="">Sélectionner un fournisseur</option>
                  {providers.map(provider => (
                    <option key={provider.id} value={provider.id}>
                      {provider.display_name}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
              
              {/* Aperçu du Fournisseur */}
              {formData.provider_id && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex items-center space-x-3">
                    {(() => {
                      const selectedProvider = providers.find(p => p.id === parseInt(formData.provider_id));
                      if (!selectedProvider) return null;
                      
                      const providerImage = getProviderImage(selectedProvider);
                      return (
                        <>
                          {providerImage && (
                            <img 
                              src={providerImage} 
                              alt={selectedProvider.display_name}
                              className="h-8 w-8 rounded-full object-contain border border-gray-300 bg-white"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {selectedProvider.display_name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {selectedProvider.supports_otp ? 'Vérification OTP' : 'Configuration Directe'}
                            </p>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </motion.div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ID/Téléphone du Portefeuille
              </label>
              <input
                type="text"
                value={formData.wallet_id}
                onChange={(e) => setFormData(prev => ({ ...prev, wallet_id: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Entrez l'ID ou le numéro de téléphone du portefeuille"
                disabled={loading}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom du Portefeuille
              </label>
              <input
                type="text"
                value={formData.wallet_name}
                onChange={(e) => setFormData(prev => ({ ...prev, wallet_name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Nom personnalisé pour ce portefeuille"
                disabled={loading}
                required
              />
            </div>

            <div className="flex items-center space-x-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <span className="ml-2 text-sm text-gray-700">Actif</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_primary}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_primary: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <span className="ml-2 text-sm text-gray-700">Portefeuille Principal</span>
              </label>
            </div>
          </div>

          {/* Grille des Fournisseurs Disponibles */}
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fournisseurs Disponibles
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {providers.map((provider) => (
                <motion.button
                  key={provider.id}
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFormData(prev => ({ ...prev, provider_id: provider.id.toString() }))}
                  className={`p-3 border rounded-lg text-center transition-all duration-200 ${
                    formData.provider_id === provider.id.toString()
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200'
                      : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-25'
                  }`}
                >
                  {getProviderImage(provider) ? (
                    <img 
                      src={getProviderImage(provider)} 
                      alt={provider.display_name}
                      className="h-10 w-10 mx-auto mb-2 object-contain rounded-lg"
                      onError={(e) => {
                        // Fallback au nom d'affichage si l'image ne se charge pas
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                  ) : null}
                  <div 
                    className={`text-xs font-medium text-gray-700 truncate ${
                      getProviderImage(provider) ? '' : 'hidden'
                    }`}
                    style={{ display: getProviderImage(provider) ? 'none' : 'block' }}
                  >
                    {provider.display_name}
                  </div>
                  {getProviderImage(provider) && (
                    <div className="text-xs text-gray-600 truncate">
                      {provider.display_name}
                    </div>
                  )}
                  {formData.provider_id === provider.id.toString() && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="mt-1"
                    >
                      <svg className="h-4 w-4 text-blue-600 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              disabled={loading}
            >
              Annuler
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={loading || !formData.provider_id}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Début de la Vérification...' : 'Vérifier & Ajouter le Portefeuille'}
            </motion.button>
          </div>
        </form>
      );
    }

    if (verificationStep === 'verifying' || verificationStep === 'sending-otp') {
      return (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <div className="text-center">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="relative mx-auto w-16 h-16 mb-6"
            >
              <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent"></div>
            </motion.div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {verificationStep === 'verifying' ? 'Vérification de Votre Portefeuille' : 'Envoi du Code de Vérification'}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {loadingMessage}
            </p>
            
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <motion.div 
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
                className="bg-blue-600 h-2 rounded-full"
              ></motion.div>
            </div>
            
            <p className="text-xs text-gray-500">
              Cela peut prendre quelques instants...
            </p>
          </div>
        </motion.div>
      );
    }

    if (verificationStep === 'confirming') {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-6"
        >
          <div className="text-center">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="relative mx-auto w-16 h-16 mb-6"
            >
              <div className="absolute inset-0 border-4 border-green-200 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-green-600 rounded-full border-t-transparent"></div>
            </motion.div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Confirmation de la Vérification
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {loadingMessage}
            </p>
            
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <motion.div 
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.5 }}
                className="bg-green-600 h-2 rounded-full"
              ></motion.div>
            </div>
            
            <p className="text-xs text-gray-500">
              Création de votre compte portefeuille...
            </p>
          </div>
        </motion.div>
      );
    }

    if (verificationStep === 'otp') {
      return (
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="space-y-4"
        >
          <div className="text-center">
            <motion.div 
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5 }}
              className="mb-4"
            >
              <svg className="mx-auto h-12 w-12 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </motion.div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Vérifiez Votre Portefeuille</h3>
            <p className="text-sm text-gray-600 mb-4">
              Nous avons envoyé un code de vérification à 6 chiffres à {verificationData?.masked_phone}
            </p>
          </div>

          <form onSubmit={handleOTPSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Code de Vérification
              </label>
              <motion.input
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                type="text"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-center text-lg tracking-widest"
                placeholder="000000"
                maxLength="6"
                required
              />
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
                disabled={loading || otpCode.length !== 6}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Vérification...' : 'Vérifier le Portefeuille'}
              </motion.button>
            </div>
          </form>
        </motion.div>
      );
    }

    if (verificationStep === 'success') {
      return (
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center space-y-4"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <svg className="mx-auto h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </motion.div>
          <h3 className="text-lg font-medium text-green-900 mb-2">Portefeuille Vérifié avec Succès !</h3>
          <p className="text-sm text-gray-600 mb-4">
            Votre portefeuille {verificationData?.provider} a été vérifié et ajouté à votre compte.
          </p>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-green-50 border border-green-200 rounded-lg p-4"
          >
            <p className="text-sm text-green-800">
              Vous pouvez maintenant utiliser ce portefeuille pour recevoir des paiements de vos clients.
            </p>
          </motion.div>
        </motion.div>
      );
    }

    return null;
  };

  if (loading && wallets.length === 0) {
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
                Gestion des Portefeuilles
              </motion.h1>
              <motion.p variants={textVariant(0.2)} className="mt-1 text-blue-100">
                Gérez vos portefeuilles de paiement pour recevoir les paiements des clients
              </motion.p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setShowForm(true);
                notifications.info('Remplissez le formulaire pour ajouter un nouveau portefeuille 📝');
              }}
              className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50"
            >
              Ajouter un Nouveau Portefeuille
            </motion.button>
          </div>
        </motion.div>

        {/* Formulaire de Portefeuille */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-lg shadow p-6 mb-6"
          >
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              {editingWallet ? 'Modifier le Portefeuille' : 'Ajouter un Nouveau Portefeuille'}
            </h2>
            
            {renderVerificationForm()}
          </motion.div>
        )}

        {/* Liste des Portefeuilles */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.4, 0.75)}
          initial="hidden"
          animate="show"
          className="bg-white rounded-lg shadow overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Vos Portefeuilles</h2>
          </div>

          {wallets.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-6 py-12 text-center"
            >
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun portefeuille</h3>
              <p className="mt-1 text-sm text-gray-500">Générez votre premier portefeuille pour commencer à recevoir des paiements</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowForm(true);
                  notifications.info('Ajoutons votre premier portefeuille ! 🚀');
                }}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
              >
                Ajouter Votre Premier Portefeuille
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="divide-y divide-gray-200"
            >
              {Array.isArray(wallets) && wallets.map((wallet, index) => (
                <motion.div
                  key={wallet.id}
                  variants={fadeIn('up', 'spring', index * 0.05, 0.75)}
                  whileHover={{ scale: 1.01 }}
                  className="px-6 py-4 hover:bg-gray-50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 flex-1">
                      {/* Image du Fournisseur */}
                      {getProviderImage(wallet.provider) && (
                        <motion.div
                          whileHover={{ scale: 1.1 }}
                          className="flex-shrink-0"
                        >
                          <img 
                            src={getProviderImage(wallet.provider)} 
                            alt={wallet.provider.display_name}
                            className="h-10 w-10 rounded-full object-contain border border-gray-200 bg-white p-1"
                            onError={(e) => {
                              // Fallback si l'image ne se charge pas
                              e.target.style.display = 'none';
                            }}
                          />
                        </motion.div>
                      )}
                      
                      <div className="flex-1">
                        <div className="flex items-center">
                          <h3 className="text-sm font-medium text-gray-900">{wallet.wallet_name}</h3>
                          {wallet.is_primary && (
                            <motion.span 
                              whileHover={{ scale: 1.05 }}
                              className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              Principal
                            </motion.span>
                          )}
                          {!wallet.is_active && (
                            <motion.span 
                              whileHover={{ scale: 1.05 }}
                              className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"
                            >
                              Inactif
                            </motion.span>
                          )}
                          <motion.span 
                            whileHover={{ scale: 1.05 }}
                            className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
                          >
                            Vérifié
                          </motion.span>
                        </div>
                        <div className="mt-1 text-sm text-gray-500">
                          <span className="font-medium">{wallet.provider.display_name}</span> - {wallet.wallet_id}
                        </div>
                        <div className="mt-1 text-xs text-gray-400">
                          Créé le: {new Date(wallet.created_at).toLocaleDateString('fr-FR')}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleEdit(wallet)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Modifier
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDelete(wallet)}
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

        {/* Section des Fournisseurs Disponibles */}
        {providers.length > 0 && (
          <motion.div
            variants={fadeIn('up', 'spring', 0.5, 0.75)}
            initial="hidden"
            animate="show"
            className="mt-6 bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-medium text-gray-900 mb-4">Fournisseurs de Portefeuilles Disponibles</h2>
            <motion.div 
              variants={staggerContainer}
              className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4"
            >
              {providers.map((provider, index) => (
                <motion.div
                  key={provider.id}
                  variants={fadeIn('up', 'spring', index * 0.05, 0.75)}
                  whileHover={{ y: -5, scale: 1.05 }}
                  className="text-center p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
                >
                  {getProviderImage(provider) ? (
                    <img 
                      src={getProviderImage(provider)} 
                      alt={provider.display_name}
                      className="h-12 w-12 mx-auto mb-2 object-contain rounded-lg"
                      onError={(e) => {
                        // Fallback au nom d'affichage si l'image ne se charge pas
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                    />
                  ) : null}
                  <div 
                    className={`text-sm font-medium text-gray-700 ${getProviderImage(provider) ? '' : 'hidden'}`}
                    style={{ display: getProviderImage(provider) ? 'none' : 'block' }}
                  >
                    {provider.display_name}
                  </div>
                  {getProviderImage(provider) && (
                    <div className="text-xs text-gray-500 mt-1 truncate">
                      {provider.display_name}
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}

        {/* Section d'Information */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.6, 0.75)}
          initial="hidden"
          animate="show"
          className="mt-6 bg-white rounded-lg shadow p-6"
        >
          <h2 className="text-lg font-medium text-gray-900 mb-4">Processus de Vérification des Portefeuilles</h2>
          <motion.div 
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              {
                step: 1,
                title: "Remplir les Détails",
                description: "Entrez votre fournisseur, numéro de téléphone et nom personnalisé",
                color: "blue"
              },
              {
                step: 2,
                title: "Vérification Bancaire",
                description: "Nous vérifions que votre compte existe chez le fournisseur sélectionné",
                color: "yellow"
              },
              {
                step: 3,
                title: "Confirmation OTP",
                description: "Entrez le code de vérification envoyé sur votre téléphone",
                color: "green"
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                variants={fadeIn('up', 'spring', index * 0.1, 0.75)}
                whileHover={{ y: -5 }}
                className="text-center"
              >
                <div className={`bg-${item.color}-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3`}>
                  <motion.span
                    whileHover={{ scale: 1.2 }}
                    className={`text-${item.color}-600 font-semibold`}
                  >
                    {item.step}
                  </motion.span>
                </div>
                <h3 className="text-sm font-medium text-gray-900 mb-2">{item.title}</h3>
                <p className="text-xs text-gray-600">{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 p-4 bg-gray-50 rounded-lg"
          >
            <h4 className="text-sm font-medium text-gray-900 mb-2">Scénarios de Test:</h4>
            <ul className="text-xs text-gray-600 space-y-1">
              <motion.li whileHover={{ x: 5 }}>• Utilisez les numéros se terminant par <code>0000</code> pour simuler "compte non trouvé"</motion.li>
              <motion.li whileHover={{ x: 5 }}>• Utilisez les numéros se terminant par <code>1111</code> pour simuler "compte suspendu"</motion.li>
              <motion.li whileHover={{ x: 5 }}>• Tout autre numéro simulera une vérification réussie</motion.li>
              <motion.li whileHover={{ x: 5 }}>• Utilisez le code OTP <code>123456</code> pour les tests</motion.li>
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default MerchantWallets;