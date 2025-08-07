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
  const loadingRef = useRef(false);

  // ✅ Gestion améliorée des QR codes statiques/dynamiques
  const getQRId = () => {
    if (paramQrId) return paramQrId;
    
    const path = window.location.pathname;
    const patterns = [
      /\/qr\/([^\/]+)$/,
      /\/payment\/([^\/]+)$/,
      /\/public\/qr\/([^\/]+)$/,
      /\/qr-codes\/qr\/([^\/]+)$/,
    ];
    
    for (const pattern of patterns) {
      const match = path.match(pattern);
      if (match?.[1]) return match[1];
    }
    
    return 'qr_fallback';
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
    paymentDetails: null,
    isFixedAmount: false // Nouvel état pour gérer les QR fixes
  });

  const wallets = [
    { id: 'bankily', name: 'Bankily', icon: <CreditCard size={20} />, color: 'bg-blue-500' },
    { id: 'sedad', name: 'Sadad', icon: <CreditCard size={20} />, color: 'bg-green-500' },
    { id: 'bimbank', name: 'BIM Bank', icon: <CreditCard size={20} />, color: 'bg-purple-500' },
    { id: 'mtn_mobile_money', name: 'MTN Mobile Money', icon: <Smartphone size={20} />, color: 'bg-yellow-500' }
  ];

  useEffect(() => {
    const loadQRData = async () => {
      if (loadingRef.current) return;

      try {
        loadingRef.current = true;
        console.log('🔍 Chargement des données QR...');

        const data = await publicQrApi.validateQR(qrId);
        console.log('✅ Données QR reçues:', data);

        setState(prev => ({
          ...prev,
          qrData: data,
          loading: false,
          error: null,
          isFixedAmount: data.qrType === 'static' && data.fixedAmount,
          ...(data.qrType === 'static' && data.fixedAmount && { 
            amount: String(data.fixedAmount),
            step: 'phone' // Passe directement à l'étape téléphone pour les QR fixes
          })
        }));

      } catch (error) {
        console.error('❌ Erreur validation QR:', error);
        setState(prev => ({
          ...prev,
          loading: false,
          error: error.formattedMessage || 'Erreur lors du chargement du QR Code'
        }));
        toast.error(error.formattedMessage || 'QR Code invalide');
      } finally {
        loadingRef.current = false;
      }
    };

    const timeoutId = setTimeout(loadQRData, 100);
    return () => clearTimeout(timeoutId);
  }, [qrId]);

  // ✅ Soumission améliorée pour les QR fixes
  const handleAmountSubmit = () => {
    if (state.isFixedAmount) {
      setState(prev => ({ ...prev, step: 'phone' }));
      return;
    }

    const amount = parseFloat(state.amount);
    if (!amount || amount <= 0) {
      toast.error('Montant invalide');
      return;
    }

    setState(prev => ({ ...prev, step: 'phone' }));
  };

  const handlePhoneSubmit = async () => {
    if (!validateMauritanianPhone(state.phoneNumber)) {
      toast.error('Numéro de téléphone invalide');
      return;
    }

    try {
      setState(prev => ({ ...prev, processing: true }));
      
      const response = await publicQrApi.initiatePayment({
        qrId,
        amount: state.amount,
        walletType: state.selectedWallet,
        phoneNumber: state.phoneNumber
      });

      setState(prev => ({
        ...prev,
        sessionId: response.session_id,
        step: 'otp',
        processing: false
      }));
      
      toast.success('Code OTP envoyé');
    } catch (error) {
      setState(prev => ({ ...prev, processing: false }));
      toast.error(error.formattedMessage || 'Erreur lors du paiement');
    }
  };

  const handleOtpSubmit = async () => {
    if (state.otp.length < 4) {
      toast.error('Code OTP incomplet');
      return;
    }

    try {
      setState(prev => ({ ...prev, processing: true }));
      
      const result = await publicQrApi.verifyOTP(state.sessionId, state.otp);
      
      setState(prev => ({
        ...prev,
        paymentSuccess: true,
        paymentDetails: result,
        processing: false
      }));
      
      toast.success('Paiement réussi!');
    } catch (error) {
      setState(prev => ({ ...prev, processing: false }));
      toast.error(error.formattedMessage || 'Erreur de vérification');
    }
  };

  const goBack = () => {
    setState(prev => ({
      ...prev,
      step: prev.step === 'phone' ? 'amount' : 
           prev.step === 'otp' ? 'phone' : prev.step
    }));
  };

  const resetPayment = () => {
    setState(prev => ({
      ...prev,
      amount: prev.isFixedAmount ? String(prev.qrData?.fixedAmount || '') : '',
      phoneNumber: '',
      otp: '',
      step: 'amount',
      paymentDetails: null,
      paymentSuccess: false
    }));
  };

  // Rendu - Loading
  if (state.loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin h-12 w-12 mx-auto mb-4 text-blue-500" />
          <h2 className="text-xl font-bold">Chargement du QR Code...</h2>
        </div>
      </div>
    );
  }

  // Rendu - Erreur
  if (state.error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-sm p-6 text-center">
          <XCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h2 className="text-xl font-bold mb-2 text-red-600">Erreur</h2>
          <p className="text-gray-700 mb-4">{state.error}</p>
          
          <button
            onClick={() => navigate('/')}
            className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            Retour à l'accueil
          </button>
        </div>
      </div>
    );
  }

  // Rendu - Succès
  if (state.paymentSuccess) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-xl shadow-sm p-6 text-center">
          <CheckCircle className="h-16 w-16 mx-auto mb-4 text-green-500" />
          <h2 className="text-2xl font-bold mb-4 text-green-600">Paiement Réussi!</h2>
          
          <div className="bg-green-50 p-4 rounded-lg mb-6 text-left space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Montant:</span>
              <span className="font-medium">{formatAmount(state.amount)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Commerçant:</span>
              <span className="font-medium">{state.qrData?.merchantName}</span>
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

  // Rendu principal
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-md mx-auto bg-white min-h-screen">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-emerald-600 text-white p-6">
          <div className="flex justify-between items-center mb-4">
            <button onClick={() => navigate('/')} className="text-blue-100 hover:text-white">
              <ArrowLeft size={20} />
            </button>
            <div className="text-xs bg-black bg-opacity-20 px-2 py-1 rounded">
              {state.isFixedAmount ? 'QR Fixe' : 'QR Dynamique'}
            </div>
          </div>
          
          <div className="text-center">
            <QrCode className="h-16 w-16 mx-auto mb-3" />
            <h1 className="text-2xl font-bold">NextRemitly</h1>
            <p className="text-blue-100">{state.qrData?.merchantName}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white border-b px-6 py-4">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-gradient-to-r from-blue-500 to-emerald-500 h-2 rounded-full"
              style={{ 
                width: state.step === 'amount' ? '33%' : 
                       state.step === 'phone' ? '66%' : '100%'
              }}
            />
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Étape Montant */}
          {state.step === 'amount' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  {state.isFixedAmount ? 'Montant fixe' : 'Montant à payer'} (MRU)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={state.amount}
                    onChange={(e) => !state.isFixedAmount && 
                      setState(prev => ({ ...prev, amount: e.target.value }))}
                    className="w-full px-4 py-4 border border-gray-300 rounded-xl text-xl text-center font-semibold"
                    placeholder="0.00"
                    readOnly={state.isFixedAmount}
                  />
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-gray-100 px-2 py-1 rounded-md">
                    <span className="text-gray-600 text-sm">MRU</span>
                  </div>
                </div>
              </div>
              
              <button
                onClick={handleAmountSubmit}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl hover:from-blue-700 hover:to-emerald-700 font-semibold text-lg"
              >
                Continuer
              </button>
            </div>
          )}

          {/* Étape Téléphone */}
          {state.step === 'phone' && (
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-800 mb-1">
                  {formatAmount(state.amount)}
                </p>
                <p className="text-gray-600">Saisissez vos informations</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Portefeuille
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {wallets.map((wallet) => (
                    <button
                      key={wallet.id}
                      onClick={() => setState(prev => ({ ...prev, selectedWallet: wallet.id }))}
                      className={`p-4 rounded-xl border-2 ${
                        state.selectedWallet === wallet.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200'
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

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Numéro de téléphone
                </label>
                <div className="relative">
                  <input
                    type="tel"
                    value={state.phoneNumber}
                    onChange={(e) => setState(prev => ({ ...prev, phoneNumber: e.target.value.replace(/\D/g, '') }))}
                    className="w-full px-4 py-4 pl-12 border border-gray-300 rounded-xl text-lg"
                    placeholder="22123456"
                    maxLength="8"
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-gray-100 p-1.5 rounded-lg">
                    <Smartphone className="text-gray-600" size={16} />
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={goBack}
                  className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200"
                >
                  Retour
                </button>
                <button
                  onClick={handlePhoneSubmit}
                  disabled={state.phoneNumber.length < 8 || state.processing}
                  className="flex-2 py-3 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl hover:from-blue-700 hover:to-emerald-700 font-semibold"
                >
                  {state.processing ? 'Envoi...' : 'Envoyer OTP'}
                </button>
              </div>
            </div>
          )}

          {/* Étape OTP */}
          {state.step === 'otp' && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="bg-gradient-to-br from-blue-100 to-emerald-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
                  <Smartphone className="h-8 w-8 text-blue-600" />
                </div>
                <p className="text-xl font-semibold text-gray-800 mb-2">Code de vérification</p>
                <p className="text-gray-600">
                  Envoyé au +222 {state.phoneNumber}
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
                  className="w-full px-4 py-4 border border-gray-300 rounded-xl text-center text-2xl font-bold tracking-widest"
                  placeholder="• • • • • •"
                  maxLength="6"
                />
              </div>

              <button
                onClick={handleOtpSubmit}
                disabled={state.otp.length < 4 || state.processing}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-emerald-600 text-white rounded-xl hover:from-blue-700 hover:to-emerald-700 font-semibold text-lg"
              >
                {state.processing ? 'Vérification...' : 'Confirmer'}
              </button>

              <button
                onClick={goBack}
                className="w-full py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Retour
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 border-t text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
            <Shield size={14} className="text-emerald-500" />
            <span>Sécurisé par NextRemitly</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicQRPaymentPage;