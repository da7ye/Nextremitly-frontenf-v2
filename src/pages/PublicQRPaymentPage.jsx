import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  Loader2, CheckCircle, XCircle, DollarSign, 
  CreditCard, Smartphone, User, ArrowLeft,
  Shield, QrCode, Copy, ChevronDown, AlertCircle
} from 'lucide-react';
import { publicQrApi, formatAmount, validateMauritanianPhone } from '../services/publicQrApi';

const PublicQRPaymentPage = () => {
  const { qrId: paramQrId } = useParams();
  const navigate = useNavigate();
  const loadingRef = useRef(false); // ✅ Empêcher les doubles appels
  
  // ✅ MÉTHODE ROBUSTE pour extraire le QR ID
  const getQRId = () => {
    // 1. Depuis les paramètres de route
    if (paramQrId) {
      console.log('🔍 QR ID depuis params:', paramQrId);
      return paramQrId;
    }
    
    // 2. Depuis l'URL (plusieurs formats possibles)
    const path = window.location.pathname;
    console.log('🔍 Path actuel:', path);
    
    const patterns = [
      /\/qr\/([^\/]+)$/,           // /qr/qr_123
      /\/payment\/([^\/]+)$/,      // /payment/qr_123
      /\/public\/qr\/([^\/]+)$/,   // /public/qr/qr_123
      /\/qr-codes\/qr\/([^\/]+)$/, // /qr-codes/qr/qr_123
    ];
    
    for (const pattern of patterns) {
      const match = path.match(pattern);
      if (match && match[1]) {
        console.log('✅ QR ID trouvé via pattern:', match[1]);
        return match[1];
      }
    }
    
    // 3. Depuis le dernier segment s'il commence par 'qr_'
    const segments = path.split('/').filter(Boolean);
    const lastSegment = segments[segments.length - 1];
    
    if (lastSegment && lastSegment.startsWith('qr_')) {
      console.log('✅ QR ID depuis dernier segment:', lastSegment);
      return lastSegment;
    }
    
    // 4. Fallback pour les tests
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
    selectedWallet: 'bankily',
    step: 'amount',
    otp: '',
    sessionId: null,
    processing: false,
    paymentSuccess: false,
    paymentDetails: null
  });

  // ✅ Wallets disponibles (correspondant au backend)
  const wallets = [
    { 
      id: 'bankily', 
      name: 'Bankily', 
      icon: <CreditCard size={20} />,
      color: 'bg-blue-500'
    },
    { 
      id: 'sedad', 
      name: 'Sadad', 
      icon: <CreditCard size={20} />,
      color: 'bg-green-500'
    },
    { 
      id: 'bimbank', 
      name: 'BIM Bank', 
      icon: <CreditCard size={20} />,
      color: 'bg-purple-500'
    },
    { 
      id: 'mtn_mobile_money',
      name: 'MTN Mobile Money', 
      icon: <Smartphone size={20} />,
      color: 'bg-yellow-500'
    }
  ];

  // ✅ Chargement des données QR avec protection contre les doubles appels
  useEffect(() => {
    const loadQRData = async () => {
      // ✅ Protection contre les appels multiples
      if (loadingRef.current) {
        console.log('⚠️ Chargement déjà en cours, ignoré');
        return;
      }

      console.log('🔍 === DÉBUT CHARGEMENT QR CODE ===');
      console.log('QR ID final:', qrId);
      console.log('URL complète:', window.location.href);
      console.log('Pathname:', window.location.pathname);
      console.log('Params depuis useParams:', paramQrId);
      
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
        loadingRef.current = true; // ✅ Marquer comme en cours
        
        console.log('📤 Appel API validateQR...');
        const data = await publicQrApi.validateQR(qrId);
        console.log('✅ Données QR reçues:', data);
        
        if (!data.isValid) {
          throw new Error('QR Code invalide ou expiré');
        }

        setState(prev => ({
          ...prev,
          qrData: data,
          loading: false,
          error: null
        }));

        console.log('✅ État mis à jour avec succès');

      } catch (error) {
        console.error('❌ Erreur validation QR:', error);
        console.error('❌ Message d\'erreur:', error.formattedMessage || error.message);
        
        const errorMessage = error.formattedMessage || error.message || 'Erreur lors du chargement du QR Code';
        
        setState(prev => ({
          ...prev,
          loading: false,
          error: errorMessage
        }));
        
        toast.error(errorMessage);
      } finally {
        loadingRef.current = false; // ✅ Libérer le verrou
      }
    };

    // ✅ Délai pour éviter les appels rapides multiples
    const timeoutId = setTimeout(loadQRData, 100);
    
    return () => {
      clearTimeout(timeoutId);
      loadingRef.current = false;
    };
  }, [qrId]); // ✅ Supprimer paramQrId des dépendances pour éviter double trigger

  // ✅ Soumission du montant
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

  // ✅ Soumission du téléphone et initiation du paiement
  const handlePhoneSubmit = async () => {
    console.log('📱 Soumission téléphone:', state.phoneNumber);
    console.log('💳 Wallet sélectionné:', state.selectedWallet);
    
    if (!state.phoneNumber.trim()) {
      toast.error('Veuillez saisir votre numéro de téléphone');
      return;
    }
    
    if (!validateMauritanianPhone(state.phoneNumber)) {
      toast.error('Numéro de téléphone invalide. Format: 2XXXXXXX, 3XXXXXXX, ou 4XXXXXXX');
      return;
    }

    try {
      setState(prev => ({ ...prev, processing: true }));
      
      console.log('📤 Initiation paiement avec:', {
        qrId,
        amount: state.amount,
        walletType: state.selectedWallet,
        phoneNumber: state.phoneNumber
      });
      
      const response = await publicQrApi.initiatePayment({
        qrId,
        amount: state.amount,
        walletType: state.selectedWallet,
        phoneNumber: state.phoneNumber
      });
      
      console.log('✅ Réponse initiation:', response);
      
      setState(prev => ({
        ...prev,
        sessionId: response.session_id,
        step: 'otp',
        processing: false
      }));
      
      toast.success('Code OTP envoyé avec succès');
    } catch (error) {
      console.error('❌ Erreur initiation paiement:', error);
      setState(prev => ({ ...prev, processing: false }));
      toast.error(error.formattedMessage || 'Erreur lors de l\'envoi du code OTP');
    }
  };

  // ✅ Vérification OTP et finalisation
  const handleOtpSubmit = async () => {
    console.log('🔐 Soumission OTP:', state.otp);
    console.log('🆔 Session ID:', state.sessionId);
    
    if (state.otp.length !== 4 && state.otp.length !== 6) {
      toast.error('Veuillez saisir le code OTP complet');
      return;
    }

    try {
      setState(prev => ({ ...prev, processing: true }));
      
      const result = await publicQrApi.verifyOTP(state.sessionId, state.otp);
      console.log('✅ Résultat paiement:', result);
      
      setState(prev => ({
        ...prev,
        paymentSuccess: true,
        paymentDetails: result,
        processing: false,
        step: 'success'
      }));
      
      toast.success('Paiement effectué avec succès!');
    } catch (error) {
      console.error('❌ Erreur vérification OTP:', error);
      setState(prev => ({ ...prev, processing: false }));
      toast.error(error.formattedMessage || 'Code OTP invalide');
    }
  };

  // ✅ Retour en arrière
  const goBack = () => {
    setState(prev => {
      const newStep = prev.step === 'phone' ? 'amount' : prev.step === 'otp' ? 'phone' : prev.step;
      console.log('⬅️ Retour vers étape:', newStep);
      return { ...prev, step: newStep };
    });
  };

  // ✅ Reset pour nouveau paiement
  const resetPayment = () => {
    console.log('🔄 Reset paiement');
    setState(prev => ({
      ...prev,
      amount: '',
      phoneNumber: '',
      otp: '',
      step: 'amount',
      sessionId: null,
      paymentDetails: null,
      paymentSuccess: false
    }));
  };

  // ✅ RENDU - Loading
  if (state.loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-4">
          <Loader2 className="animate-spin h-12 w-12 mx-auto mb-4 text-blue-500" />
          <h2 className="text-xl font-bold mb-2">Chargement du QR Code...</h2>
          <div className="bg-white p-4 rounded-lg shadow-sm border">
            <p className="text-sm text-gray-600 mb-1"><strong>QR ID:</strong> {qrId}</p>
            <p className="text-sm text-gray-600 mb-1"><strong>URL:</strong> {window.location.href}</p>
            <p className="text-sm text-gray-600"><strong>Params:</strong> {paramQrId || 'Aucun'}</p>
          </div>
        </div>
      </div>
    );
  }

  // ✅ RENDU - Erreur
  if (state.error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-sm p-6 text-center">
          <XCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h2 className="text-xl font-bold mb-2 text-red-600">Erreur de chargement</h2>
          <p className="text-gray-700 mb-4">{state.error}</p>
          
          <div className="bg-gray-100 p-3 rounded text-sm mb-4 text-left">
            <p><strong>QR ID:</strong> {qrId}</p>
            <p><strong>URL:</strong> {window.location.href}</p>
            <p><strong>Pathname:</strong> {window.location.pathname}</p>
            <p><strong>Params:</strong> {paramQrId || 'Aucun'}</p>
          </div>
          
          <div className="space-y-2">
            <button
              onClick={() => window.location.reload()}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Réessayer
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ✅ RENDU - Succès
  if (state.paymentSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-sm p-6 text-center">
          <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500" />
          <h2 className="text-2xl font-bold mb-4 text-green-600">Paiement Réussi!</h2>
          
          <div className="bg-green-50 p-4 rounded-lg mb-6 text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Montant:</span>
              <span className="font-medium">{formatAmount(state.paymentDetails?.amount || state.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Commerçant:</span>
              <span className="font-medium">{state.qrData?.merchantName || 'NextRemitly'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Transaction:</span>
              <span className="font-mono text-xs">{state.paymentDetails?.transaction_id || 'TXN_SUCCESS'}</span>
            </div>
          </div>
          
          <div className="space-y-3">
            <button
              onClick={resetPayment}
              className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Nouveau paiement
            </button>
            <button
              onClick={() => navigate('/')}
              className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ✅ RENDU - Interface principale
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto bg-white min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-emerald-600 text-white p-6">
          <div className="flex justify-between items-center mb-4">
            <button 
              onClick={() => navigate('/')} 
              className="text-blue-100 hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <div className="text-xs bg-black bg-opacity-20 px-2 py-1 rounded">
              ID: {qrId}
            </div>
          </div>
          
          <div className="text-center">
            <QrCode className="h-16 w-16 mx-auto mb-3" />
            <h1 className="text-2xl font-bold">NextRemitly</h1>
            <p className="text-blue-100">{state.qrData?.merchantName || 'Chargement...'}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white border-b px-6 py-4">
          <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
            <span>Étape {state.step === 'amount' ? '1' : state.step === 'phone' ? '2' : '3'} sur 3</span>
            <span className="font-medium text-gray-700">
              {state.step === 'amount' ? 'Montant' : 
               state.step === 'phone' ? 'Informations' : 
               'Vérification'}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
              style={{ 
                width: state.step === 'amount' ? '33%' : 
                       state.step === 'phone' ? '66%' : '100%'
              }}
            ></div>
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

              {/* Sélection du portefeuille */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Portefeuille de paiement
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {wallets.map((wallet) => (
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
                  disabled={state.phoneNumber.length < 8 || state.processing}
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
                  via {wallets.find(w => w.id === state.selectedWallet)?.name}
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
    </div>
  );
};

export default PublicQRPaymentPage;
