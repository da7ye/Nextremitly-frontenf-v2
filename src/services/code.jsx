// services/publicQrApi.js - Version corrigée pour compatibilité
import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/user';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Intercepteur pour l'authentification et le logging
api.interceptors.request.use(config => {
  // ✅ Pour les routes publiques, pas besoin de token obligatoire
  const token = localStorage.getItem('authToken') || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Token ${token}`;
  }
  
  console.log(`[PublicQR API] ${config.method?.toUpperCase()} ${config.baseURL}${config.url}`);
  return config;
});

api.interceptors.response.use(
  response => {
    console.log(`[PublicQR API] ✅ Success: ${response.status} ${response.config.url}`);
    return response;
  },
  error => {
    const errorData = error.response?.data || {};
    console.error(`[PublicQR API] ❌ Error: ${error.config?.url}`, {
      status: error.response?.status,
      error: errorData
    });
    
    // Formatage des erreurs Django
    if (errorData.detail) {
      error.formattedMessage = errorData.detail;
    } else if (errorData.error) {
      error.formattedMessage = errorData.error;
    } else if (errorData.non_field_errors) {
      error.formattedMessage = errorData.non_field_errors.join(', ');
    } else if (typeof errorData === 'string') {
      error.formattedMessage = errorData;
    } else {
      error.formattedMessage = "Erreur serveur";
    }
    
    return Promise.reject(error);
  }
);
// Ajoutez cette méthode à votre objet publicQrApi
deleteQR: async (qrId) => {
  try {
    const token = localStorage.getItem('authToken') || localStorage.getItem('token');
    if (!token) {
      throw new Error('Authentification requise');
    }

    const response = await api.delete(`/qr-codes/${qrId}/`, {
      headers: {
        Authorization: `Token ${token}`
      }
    });

    return response.data;
  } catch (error) {
    console.error('API Error - deleteQR:', error);
    const formattedMessage = error.response?.data?.error || 
                            error.response?.data?.message || 
                            'Erreur lors de la suppression du QR code';
    throw { 
      ...error, 
      formattedMessage 
    };
  }
}

export const publicQrApi = {
  // ✅ Correspondant à public_qr_detail dans views.py
  validateQR: async (qrId) => {
    try {
      console.log('🔍 Validation QR Code:', qrId);
      const response = await api.get(`/public/qr/${qrId}/`);
      
      console.log('✅ Réponse validation QR:', response.data);
      
      return {
        isValid: response.data.is_valid,
        isActive: response.data.is_active,
        merchantName: response.data.merchant_name,
        merchantId: response.data.merchant_id
      };
    } catch (error) {
      console.error('❌ QR validation error:', error);
      if (error.response?.status === 404) {
        return { isValid: false, isActive: false };
      }
      throw error;
    }
  },

  // ✅ Alias pour compatibilité avec le nouveau composant
  getQRDetails: async (qrId) => {
    try {
      console.log('🔍 Récupération détails QR:', qrId);
      const response = await api.get(`/public/qr/${qrId}/`);
      
      return {
        id: qrId,
        merchant_name: response.data.merchant_name,
        merchant_id: response.data.merchant_id,
        is_valid: response.data.is_valid,
        is_active: response.data.is_active,
        description: `Paiement pour ${response.data.merchant_name}`,
        qr_url: `${window.location.origin}/qr/${qrId}`
      };
    } catch (error) {
      console.error('❌ Erreur récupération QR:', error);
      throw new Error(error.formattedMessage || "QR Code introuvable");
    }
  },

  // ✅ Correspondant à initiate_qr_payment dans views.py
  initiatePayment: async (paymentData) => {
    try {
      console.log('💳 Initiation paiement:', paymentData);
      const response = await api.post(`/public/qr/${paymentData.qrId}/pay/`, {
        amount: parseFloat(paymentData.amount),
        wallet_type: paymentData.walletType,
        phone_number: paymentData.phoneNumber,
        customer_name: paymentData.customerName || ''
      });
      
      return {
        session_id: response.data.session_id,
        payment_id: response.data.session_id,
        otp_sent: response.data.otp_sent,
        message: response.data.message,
        expires_in: response.data.expires_in || 15
      };
    } catch (error) {
      console.error('❌ Payment initiation error:', error);
      throw error;
    }
  },

  // ✅ Alias pour compatibilité - Créer une session de paiement
  createPaymentSession: async (data) => {
    try {
      console.log('📝 Création session paiement:', data);
      
      // Mapper les données vers le format backend attendu
      const paymentData = {
        qrId: data.qr_code_id,
        amount: data.amount,
        walletType: data.payment_method === 'mobile' ? 'mtn_mobile_money' : 'bankily',
        phoneNumber: data.customer_phone || '22123456', // Numéro par défaut pour test
        customerName: data.customer_email || ''
      };
      
      const response = await this.initiatePayment(paymentData);
      
      return {
        session_id: response.session_id,
        status: 'pending',
        expires_at: new Date(Date.now() + (response.expires_in * 60 * 1000)).toISOString()
      };
    } catch (error) {
      console.error('❌ Erreur création session:', error);
      throw new Error(error.formattedMessage || "Erreur lors de la création de la session");
    }
  },

  // ✅ Correspondant à verify_qr_otp_and_pay dans views.py
  verifyOTP: async (sessionId, otp) => {
    try {
      console.log('🔐 Vérification OTP:', { sessionId, otp });
      const response = await api.post(`/public/qr-sessions/${sessionId}/verify/`, {
        otp_code: otp
      });
      
      return {
        success: response.data.success,
        transaction_id: response.data.transaction_id,
        session_id: response.data.session_id,
        amount: response.data.amount,
        currency: response.data.currency,
        merchant_name: response.data.merchant_name,
        message: response.data.message
      };
    } catch (error) {
      console.error('❌ OTP verification error:', error);
      throw error;
    }
  },

  // ✅ Traitement de paiement pour compatibilité avec le nouveau composant
  processPayment: async (sessionId, method, payload) => {
    try {
      console.log('💸 Traitement paiement:', { sessionId, method, payload });
      
      // Simulation d'envoi OTP basée sur la méthode
      let otp = '1234'; // OTP par défaut pour test
      
      if (method === 'mobile' && payload.phone_number) {
        // Dans un vrai système, l'OTP serait envoyé par SMS
        console.log(`📱 OTP envoyé au ${payload.phone_number}: ${otp}`);
      }
      
      // Simulation de vérification automatique pour les tests
      const result = await this.verifyOTP(sessionId, otp);
      
      return {
        status: 'completed',
        transaction_id: result.transaction_id,
        amount: result.amount,
        payment_method: method,
        message: result.message
      };
    } catch (error) {
      console.error('❌ Erreur traitement paiement:', error);
      throw new Error(error.formattedMessage || "Erreur lors du traitement du paiement");
    }
  },

  // 🔄 Renvoyer l'OTP
  resendOTP: async (sessionId) => {
    try {
      console.log('🔄 Renvoi OTP pour session:', sessionId);
      // Simulation pour l'instant
      await new Promise(resolve => setTimeout(resolve, 1000));
      return {
        success: true,
        message: 'Nouveau code OTP envoyé',
        expires_in: 15
      };
    } catch (error) {
      console.error('❌ Resend OTP error:', error);
      throw error;
    }
  },

  // 💳 Récupérer les portefeuilles supportés
  getWalletProviders: async () => {
    try {
      const response = await api.get('/public/wallet-providers/');
      return response.data.map(provider => ({
        id: provider.id,
        name: provider.name,
        display_name: provider.display_name || provider.name,
        logo_url: provider.logo_url,
        supports_otp: provider.supports_otp
      }));
    } catch (error) {
      console.error('❌ Error fetching wallet providers:', error);
      // Fallback data si l'API n'est pas disponible
      return [
        { id: 'bankily', name: 'bankily', display_name: 'Bankily', supports_otp: true },
        { id: 'sedad', name: 'sedad', display_name: 'Sadad', supports_otp: true },
        { id: 'bimbank', name: 'bimbank', display_name: 'BIM Bank', supports_otp: true },
        { id: 'mtn_mobile_money', name: 'mtn_mobile_money', display_name: 'MTN Mobile Money', supports_otp: true }
      ];
    }
  }
};

// ============================================================================
// FONCTIONS UTILITAIRES
// ============================================================================

// 💰 Fonction utilitaire pour formater les montants
export const formatAmount = (amount) => {
  if (!amount) return '0 MRU';
  
  const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  return new Intl.NumberFormat('fr-MR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(numAmount) + ' MRU';
};

// 📱 Fonction utilitaire pour valider les numéros de téléphone mauritaniens
export const validateMauritanianPhone = (phone) => {
  const cleanPhone = phone.replace(/\s+/g, '').replace(/^\+222/, '');
  const phoneRegex = /^[2-4]\d{7}$/;
  return phoneRegex.test(cleanPhone);
};

// 🔐 Fonction utilitaire pour formater les numéros de téléphone
export const formatPhoneNumber = (phone) => {
  if (!phone) return '';
  
  const cleanPhone = phone.replace(/\D/g, '');
  
  if (cleanPhone.length === 8) {
    return cleanPhone.replace(/(\d{2})(\d{2})(\d{2})(\d{2})/, '$1 $2 $3 $4');
  }
  
  return cleanPhone;
};

// 🛡️ Fonction utilitaire pour masquer les numéros de téléphone
export const maskPhoneNumber = (phone) => {
  if (!phone || phone.length < 4) return phone;
  
  const visibleDigits = phone.slice(-4);
  const maskedPart = '*'.repeat(phone.length - 4);
  
  return maskedPart + visibleDigits;
};

export default api;