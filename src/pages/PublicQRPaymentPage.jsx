import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  Loader2, CheckCircle, XCircle, DollarSign, 
  CreditCard, Smartphone, User, ArrowLeft,
  Shield, QrCode, Copy, ChevronDown, AlertCircle,
  Eye, Download
} from 'lucide-react';
import { publicQrApi, formatAmount, validateMauritanianPhone } from '../services/publicQrApi';

const PublicQRPaymentPage = () => {
  const { qrId: paramQrId } = useParams();
  const navigate = useNavigate();
  const loadingRef = useRef(false);
  
  // ✅ MÉTHODE ROBUSTE pour extraire le QR ID
  const getQRId = () => {
    if (paramQrId) {
      console.log('🔍 QR ID depuis params:', paramQrId);
      return paramQrId;
    }
    
    const path = window.location.pathname;
    console.log('🔍 Path actuel:', path);
    
    const patterns = [
      /\/qr\/([^\/]+)$/,
      /\/public\/qr\/([^\/]+)$/,
      /\/qr-codes\/qr\/([^\/]+)$/,
    ];
    
    for (const pattern of patterns) {
      const match = path.match(pattern);
      if (match && match[1]) {
        console.log('✅ QR ID trouvé via pattern:', match[1]);
        return match[1];
      }
    }
    
    const segments = path.split('/').filter(Boolean);
    const lastSegment = segments[segments.length - 1];
    
    if (lastSegment && lastSegment.startsWith('qr_')) {
      console.log('✅ QR ID depuis dernier segment:', lastSegment);
      return lastSegment;
    }
    
    console.warn('⚠️ Aucun QR ID trouvé, utilisation du fallback');
    return 'qr_001';
  };
  
  const qrId = getQRId();
  
  const [state, setState] = useState({
    qrData: null,
    loading: true,
    error: null,
    amount: '',
    phoneNumber: '',
    selectedWallet: null, // ✅ Changed to null initially
    step: 'amount',
    otp: '',
    sessionId: null,
    processing: false,
    paymentSuccess: false,
    paymentDetails: null,
    showQRDetails: false
  });

  // ✅ CORRECTION PRINCIPALE: Mapper correctement les données des wallets
  const [merchantWallets, setMerchantWallets] = useState([]);

  useEffect(() => {
    const loadWallets = async () => {
      if (!qrId) return;
      
      try {
        console.log('🔄 Chargement des wallets pour QR:', qrId);
        const wallets = await publicQrApi.getQRWallets(qrId);
        console.log('📥 Wallets reçus du backend:', wallets);
        
        // ✅ CORRECTION: Mapper correctement selon la structure du backend
        const formatted = wallets.map(w => ({
          id: w.provider.name,           // ✅ Utiliser provider.name (ex: "bankily")
          name: w.provider.display_name, // ✅ Utiliser provider.display_name (ex: "Bankily")
          wallet_id: w.wallet_id,        // ✅ Ajouter wallet_id du merchant
          wallet_name: w.wallet_name,    // ✅ Ajouter wallet_name personnalisé
          logo: w.provider.logo_url,     // ✅ Utiliser provider.logo_url
          is_active: w.is_active,        // ✅ Vérifier si actif
          supports_otp: w.provider.supports_otp, // ✅ Support OTP
          color:
            w.provider.name === "bankily" ? "bg-blue-500" :
            w.provider.name === "sedad" ? "bg-green-500" :
            w.provider.name === "bimbank" ? "bg-purple-500" :
            w.provider.name === "mtn_mobile_money" ? "bg-yellow-500" :
            "bg-gray-500",
          icon: <CreditCard size={20} />  
        }));
        
        console.log('✅ Wallets formatés:', formatted);
        setMerchantWallets(formatted);
        
        // ✅ Sélectionner automatiquement le premier wallet
        if (formatted.length > 0) {
          setState(prev => ({ 
            ...prev, 
            selectedWallet: formatted[0].id 
          }));
        }
      } catch (error) {
        console.error('❌ Erreur chargement wallets:', error);
        toast.error('Impossible de charger les moyens de paiement');
      }
    };

    loadWallets();
  }, [qrId]);


  // ✅ Chargement des données QR avec protection
  useEffect(() => {
    const loadQRData = async () => {
      if (loadingRef.current) {
        console.log('⚠️ Chargement déjà en cours, ignoré');
        return;
      }

      console.log('🔍 === DÉBUT CHARGEMENT QR CODE ===');
      console.log('QR ID final:', qrId);
      
      if (!qrId || qrId === 'undefined') {
        const errorMsg = 'QR Code manquant dans l\'URL';
        console.error('❌', errorMsg);
        setState(prev => ({
          ...prev,
          loading: false,
          error: errorMsg
        }));
        return;
      }

      try {
        loadingRef.current = true;
        
        // ✅ FIXED: استدعاء API واحد فقط لتجنب العد المزدوج
        console.log('📤 Chargement des détails du QR Code...');
        const response = await publicQrApi.getQRDetails(qrId);
        console.log('✅ Réponse API reçue:', response);
        
        // ✅ Vérifier la validité
        if (!response.is_valid) {
          throw new Error('QR Code invalide ou expiré');
        }

        // ✅ Stocker les données dans le state
        setState(prev => ({
          ...prev,
          qrData: response, // ✅ Utiliser directement la réponse
          loading: false,
          error: null
        }));

        console.log('✅ État mis à jour avec succès');

      } catch (error) {
        console.error('❌ Erreur validation QR:', error);
        
        const errorMessage = error.formattedMessage || error.message || 'Erreur lors du chargement du QR Code';
        
        setState(prev => ({
          ...prev,
          loading: false,
          error: errorMessage
        }));
        
        toast.error(errorMessage);
      } finally {
        loadingRef.current = false;
      }
    };

    const timeoutId = setTimeout(loadQRData, 100);
    
    return () => {
      clearTimeout(timeoutId);
      loadingRef.current = false;
    };
  }, [qrId]);

  // ✅ Fonctions de paiement
  const handleAmountSubmit = () => {
    console.log('💰 Soumission montant:', state.amount);
    
    const amount = parseFloat(state.amount);
    
    if (!state.amount.trim()) {
      toast.error('Veuillez saisir un montant');
      return;
    }
    
    if (isNaN(amount) || amount <= 0) {
      toast.error('Le montant doit être supérieur à 0');
      return;
    }
    
    if (amount > 1000000) {
      toast.error('Le montant ne peut pas dépasser 1 000 000 MRU');
      return;
    }
    
    setState(prev => ({ ...prev, step: 'phone' }));
    console.log('✅ Passage à l\'étape téléphone');
  };

  const handlePhoneSubmit = async () => {
    console.log('📱 Soumission téléphone:', state.phoneNumber);
    
    if (!state.phoneNumber.trim()) {
      toast.error('Veuillez saisir votre numéro de téléphone');
      return;
    }
    
    if (state.phoneNumber.length !== 8) {
      toast.error('Le numéro doit contenir 8 chiffres');
      return;
    }

    // ✅ CORRECTION: Vérifier qu'un wallet est sélectionné
    if (!state.selectedWallet) {
      toast.error('Veuillez sélectionner un moyen de paiement');
      return;
    }

    setState(prev => ({ ...prev, processing: true }));

    try {
      console.log('🔄 Initiation du paiement...');
      console.log('Données:', {
        qrId,
        amount: state.amount,
        walletType: state.selectedWallet,
        phoneNumber: state.phoneNumber
      });

      const response = await publicQrApi.initiatePayment({
        qrId,
        amount: state.amount,
        walletType: state.selectedWallet, // ✅ Utiliser le wallet sélectionné
        phoneNumber: state.phoneNumber,
        customerName: ''
      });

      console.log('✅ Réponse initiation:', response);

      setState(prev => ({
        ...prev,
        sessionId: response.session_id,
        step: 'otp',
        processing: false
      }));

      toast.success('Code OTP envoyé avec succès!');

    } catch (error) {
      console.error('❌ Erreur initiation:', error);
      setState(prev => ({ ...prev, processing: false }));
      toast.error(error.formattedMessage || 'Erreur lors de l\'envoi du code OTP');
    }
  };

  const handleOtpSubmit = async () => {
    if (!state.otp || (state.otp.length !== 4 && state.otp.length !== 6)) {
      toast.error('Code OTP invalide');
      return;
    }

    setState(prev => ({ ...prev, processing: true }));

    try {
      console.log('🔐 Vérification OTP...');
      
      const response = await publicQrApi.verifyOTP(state.sessionId, state.otp);
      
      console.log('✅ Paiement réussi:', response);

      setState(prev => ({
        ...prev,
        paymentSuccess: true,
        paymentDetails: response,
        processing: false
      }));

      toast.success('Paiement effectué avec succès!');

    } catch (error) {
      console.error('❌ Erreur vérification OTP:', error);
      setState(prev => ({ ...prev, processing: false }));
      toast.error(error.formattedMessage || 'Code OTP incorrect');
    }
  };

  const goBack = () => {
    if (state.step === 'phone') {
      setState(prev => ({ ...prev, step: 'amount' }));
    } else if (state.step === 'otp') {
      setState(prev => ({ ...prev, step: 'phone', otp: '' }));
    }
  };

  const resetPayment = () => {
    setState({
      qrData: state.qrData,
      loading: false,
      error: null,
      amount: '',
      phoneNumber: '',
      selectedWallet: merchantWallets.length > 0 ? merchantWallets[0].id : null,
      step: 'amount',
      otp: '',
      sessionId: null,
      processing: false,
      paymentSuccess: false,
      paymentDetails: null,
      showQRDetails: false
    });
  };

  // Modal détails QR Code
  const QRDetailsModal = () => {
    if (!state.showQRDetails || !state.qrData) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 relative">
          <button
            onClick={() => setState(prev => ({ ...prev, showQRDetails: false }))}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          >
            <XCircle size={24} />
          </button>

          <div className="text-center mb-6">
            <div className="bg-gradient-to-br from-blue-100 to-emerald-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
              <QrCode className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Détails du QR Code</h3>
          </div>

          <div className="space-y-4">
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-600 mb-1">Commerçant</p>
              <p className="text-lg font-semibold text-gray-800">{state.qrData.merchant_name}</p>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-600 mb-1">ID du QR Code</p>
              <div className="flex items-center justify-between">
                <p className="text-sm font-mono text-gray-800">{qrId}</p>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(qrId);
                    toast.success('ID copié!');
                  }}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <Copy size={16} />
                </button>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-600 mb-1">URL de paiement</p>
              <div className="flex items-center justify-between">
                <p className="text-sm font-mono text-gray-800 truncate mr-2">
                  {window.location.href}
                </p>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success('URL copiée!');
                  }}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <Copy size={16} />
                </button>
              </div>
            </div>

            {/* ✅ AJOUT: Afficher les wallets disponibles */}
            <div className="bg-gray-50 rounded-xl p-4">
              <p className="text-sm text-gray-600 mb-2">Moyens de paiement acceptés</p>
              <div className="flex flex-wrap gap-2">
                {merchantWallets.map((wallet) => (
                  <span
                    key={wallet.id}
                    className={`${wallet.color} text-white px-3 py-1 rounded-full text-xs font-medium`}
                  >
                    {wallet.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Shield size={16} className="text-green-500" />
              <span className={state.qrData.is_active ? 'text-green-600 font-medium' : 'text-red-600 font-medium'}>
                {state.qrData.is_active ? 'QR Code actif' : 'QR Code inactif'}
              </span>
            </div>
          </div>

          <button
            onClick={() => setState(prev => ({ ...prev, showQRDetails: false }))}
            className="w-full mt-6 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl hover:from-blue-700 hover:to-emerald-700 font-semibold"
          >
            Fermer
          </button>
        </div>
      </div>
    );
  };

  // États d'affichage
  if (state.loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600 font-medium">Chargement du QR Code...</p>
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center">
          <div className="bg-red-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
            <XCircle className="h-8 w-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">QR Code invalide</h2>
          <p className="text-gray-600 mb-6">{state.error}</p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl hover:from-blue-700 hover:to-emerald-700 font-semibold"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  if (state.paymentSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center">
          <div className="bg-gradient-to-br from-green-100 to-emerald-100 rounded-full p-6 w-24 h-24 mx-auto mb-6 animate-bounce">
            <CheckCircle className="h-12 w-12 text-green-600" />
          </div>
          
          <h2 className="text-3xl font-bold text-gray-800 mb-3">Paiement réussi!</h2>
          <p className="text-gray-600 mb-6">Votre transaction a été effectuée avec succès</p>
          
          {state.paymentDetails && (
            <div className="bg-gray-50 rounded-xl p-6 mb-6 space-y-3 text-left">
              <div className="flex justify-between items-center pb-3 border-b">
                <span className="text-gray-600">Montant</span>
                <span className="text-2xl font-bold text-gray-800">
                  {formatAmount(state.paymentDetails.amount)}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Commerçant</span>
                <span className="font-semibold text-gray-800">{state.paymentDetails.merchant_name}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Transaction ID</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-gray-800">{state.paymentDetails.transaction_id?.slice(0, 8)}...</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(state.paymentDetails.transaction_id);
                      toast.success('ID copié!');
                    }}
                    className="text-blue-600 hover:text-blue-700"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Date</span>
                <span className="font-medium text-gray-800">{new Date().toLocaleDateString('fr-FR')}</span>
              </div>
            </div>
          )}
          
          <div className="space-y-3">
            <button
              onClick={resetPayment}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl hover:from-blue-700 hover:to-emerald-700 font-semibold"
            >
              Nouveau paiement
            </button>
            
            <button
              onClick={() => navigate('/')}
              className="w-full py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-medium"
            >
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ✅ CORRECTION: Afficher message si aucun wallet disponible
  if (merchantWallets.length === 0 && !state.loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-8 text-center">
          <div className="bg-yellow-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
            <AlertCircle className="h-8 w-8 text-yellow-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-3">Aucun moyen de paiement</h2>
          <p className="text-gray-600 mb-6">
            Ce commerçant n'a pas encore configuré de moyens de paiement pour ce QR Code.
          </p>
          <button
            onClick={() => navigate('/')}
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl hover:from-blue-700 hover:to-emerald-700 font-semibold"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 py-8 px-4">
      {/* Header */}
      <div className="max-w-md mx-auto mb-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 font-medium"
          >
            <ArrowLeft size={20} />
            Retour
          </button>
          
          <button
            onClick={() => setState(prev => ({ ...prev, showQRDetails: true }))}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            <Eye size={20} />
            Détails
          </button>
        </div>
      </div>

      {/* Main Card */}
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Merchant Info */}
        <div className="bg-gradient-to-r from-blue-600 to-emerald-600 p-6 text-white">
          {/* Logo centered */}
          <div className="flex flex-col items-center justify-center mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-green-600 rounded-lg flex items-center justify-center shadow-lg mb-3 transform hover:rotate-360 transition-transform duration-600">
              <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-2xl font-bold mb-1">
              <span className="text-white">Next</span>
              <span className="text-blue-200">remitly</span>
            </h1>
            <p className="text-blue-100 text-sm">{state.qrData?.merchant_name || 'Paiement sécurisé'}</p>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-2 text-sm">
              <span className={state.step === 'amount' ? 'font-semibold' : 'opacity-75'}>Montant</span>
              <span className={state.step === 'phone' ? 'font-semibold' : 'opacity-75'}>Infos</span>
              <span className={state.step === 'otp' ? 'font-semibold' : 'opacity-75'}>Confirmation</span>
            </div>
            <div className="bg-white bg-opacity-20 rounded-full h-2 overflow-hidden">
              <div 
                className="bg-white h-full transition-all duration-500 rounded-full"
                style={{ 
                  width: state.step === 'amount' ? '33%' : 
                         state.step === 'phone' ? '66%' : '100%'
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Étape 1: Montant */}
          {state.step === 'amount' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Montant à payer (MRU)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={state.amount}
                    onChange={(e) => setState(prev => ({ ...prev, amount: e.target.value }))}
                    className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-xl text-center font-semibold"
                    placeholder="0.00"
                    min="1"
                    step="0.01"
                  />
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-gray-100 px-2 py-1 rounded-md">
                    <span className="text-gray-600 font-medium text-sm">MRU</span>
                  </div>
                </div>
              </div>
              
              <button
                onClick={handleAmountSubmit}
                disabled={!state.amount}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl hover:from-blue-700 hover:to-emerald-700 disabled:opacity-50 font-semibold text-lg transition-all"
              >
                Continuer
              </button>
            </div>
          )}

          {/* Étape 2: Téléphone et Wallet */}
          {state.step === 'phone' && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-800 mb-1">
                  {formatAmount(state.amount)}
                </p>
                <p className="text-gray-600">Saisissez vos informations</p>
              </div>

              {/* Sélection du portefeuille - ✅ CORRECTION ICI */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Portefeuille de paiement
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {merchantWallets.map((wallet) => (
                    <button
                      key={wallet.id}
                      onClick={() => setState(prev => ({ ...prev, selectedWallet: wallet.id }))}
                      className={`p-4 rounded-xl border-2 transition-all ${
                        state.selectedWallet === wallet.id
                          ? 'border-blue-500 bg-blue-50 shadow-md'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className={`${wallet.color} text-white p-2 rounded-lg mx-auto w-fit mb-2`}>
                        {wallet.icon}
                      </div>
                      <div className="text-sm font-medium text-center">{wallet.name}</div>
                      {wallet.wallet_name && (
                        <div className="text-xs text-gray-500 text-center mt-1">
                          {wallet.wallet_name}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Numéro de téléphone */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Numéro de téléphone
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={state.phoneNumber}
                    onChange={(e) => setState(prev => ({ ...prev, phoneNumber: e.target.value.replace(/\D/g, '') }))}
                    className="w-full px-4 py-4 pl-12 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                    placeholder="22123456"
                    maxLength="8"
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-gray-100 p-1.5 rounded-lg">
                    <Smartphone className="text-gray-600" size={16} />
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  Entrez votre numéro sans l'indicatif (+222)
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={goBack}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 font-medium"
                >
                  Retour
                </button>
                <button
                  onClick={handlePhoneSubmit}
                  disabled={state.phoneNumber.length < 8 || state.processing || !state.selectedWallet}
                  className="flex-2 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl hover:from-blue-700 hover:to-emerald-700 disabled:opacity-50 font-semibold flex items-center justify-center gap-2"
                  style={{ flexGrow: 2 }}
                >
                  {state.processing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Envoi...
                    </>
                  ) : (
                    'Envoyer OTP'
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Étape 3: Vérification OTP */}
          {state.step === 'otp' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="bg-gradient-to-br from-blue-100 to-emerald-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 border border-blue-200">
                  <Smartphone className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-xl font-semibold text-gray-800 mb-2">Code de vérification</p>
                <p className="text-gray-600 mb-1">
                  Code envoyé au <span className="font-semibold text-gray-800">+222 {state.phoneNumber}</span>
                </p>
                <p className="text-sm text-gray-500 mb-2">
                  via {merchantWallets.find(w => w.id === state.selectedWallet)?.name}
                </p>
                <p className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded inline-block">
                  Montant: {formatAmount(state.amount)}
                </p>
              </div>

              <div>
                <input
                  type="text"
                  value={state.otp}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '');
                    if (value.length <= 6) {
                      setState(prev => ({ ...prev, otp: value }));
                    }
                  }}
                  className="w-full px-4 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-center text-2xl font-bold tracking-widest"
                  placeholder="• • • • • •"
                  maxLength="6"
                />
                <div className="text-center mt-2">
                  <p className="text-xs text-gray-500">
                    Code de test: <strong className="text-blue-600">1234</strong>
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleOtpSubmit}
                  disabled={(state.otp.length !== 4 && state.otp.length !== 6) || state.processing}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl hover:from-blue-700 hover:to-emerald-700 disabled:opacity-50 font-semibold text-lg flex items-center justify-center gap-2"
                >
                  {state.processing ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Vérification...
                    </>
                  ) : (
                    'Confirmer le paiement'
                  )}
                </button>

                <div className="flex gap-3">
                  <button
                    onClick={goBack}
                    disabled={state.processing}
                    className="flex-1 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm"
                  >
                    Retour
                  </button>
                  <button
                    onClick={() => toast.info('Nouveau code envoyé!')}
                    disabled={state.processing}
                    className="flex-1 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 text-sm font-medium"
                  >
                    Renvoyer code
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500 mb-2">
            <Shield size={14} className="text-emerald-500" />
            <span>Sécurisé par NextRemitly</span>
          </div>
          <p className="text-xs text-gray-400">
            Transactions protégées par chiffrement de niveau bancaire
          </p>
        </div>
      </div>

      {/* Modal détails QR Code */}
      <QRDetailsModal />
    </div>
  );
};

export default PublicQRPaymentPage;