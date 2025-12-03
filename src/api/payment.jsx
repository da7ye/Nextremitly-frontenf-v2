// src/api/payment.js
import api from "./axios";
import axios from 'axios'; // Add this import

export const paymentService = {
  // Wallet Providers
  getWalletProviders: async () => {
    return api.get("api/merchants/wallets/providers/");
  },

  // Merchant Wallets
  getMerchantWallets: async () => {
    return api.get("api/merchants/wallets/");
  },

  createMerchantWallet: async (data) => {
    return api.post("api/merchants/wallets/", data);
  },

  updateMerchantWallet: async (id, data) => {
    return api.patch(`api/merchants/wallets/${id}/`, data);
  },

  deleteMerchantWallet: async (id) => {
    return api.delete(`api/merchants/wallets/${id}/`);
  },

  // Payment Sessions (for testing ecommerce integration)
  createPaymentSession: async (data, apiKey) => {
    // Don't use the default api instance for this call since it adds user token
    // return axios.post('https://medbbh.pythonanywhere.com/api/payment/sessions/', data, {
    return axios.post('http://localhost:8000//api/payment/sessions/', data, {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });
  },

  getPaymentSession: async (sessionId) => {
    return api.get(`api/payment/sessions/${sessionId}/`);
  },

  // Payment Flow
  authenticatePayment: async (sessionId) => {
    return api.post(`api/payment/${sessionId}/authenticate/`);
  },

  selectWallet: async (sessionId, walletId) => {
    return api.post(`api/payment/${sessionId}/select-wallet/`, {
      wallet_id: walletId,
    });
  },

  initiatePayment: async (sessionId, phoneNumber) => {
    return api.post(`api/payment/${sessionId}/initiate/`, {
      phone_number: phoneNumber,
    });
  },

  confirmPayment: async (sessionId, otpCode, phoneNumber) => {
    return api.post(`api/payment/${sessionId}/confirm/`, {
      otp_code: otpCode,
      phone_number: phoneNumber,
    });
  },

  // Dashboard
  getMerchantDashboard: async () => {
    return api.get("api/merchants/dashboard/");
  },

  getBuyerDashboard: async () => {
    return api.get("api/buyers/dashboard/");
  },

  // Transactions
  getTransactions: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return api.get(`api/transactions/?${queryString}`);
  },

  // getTransaction: async (transactionId) => {
  //   return api.get(`api/transactions/${transactionId}/`);
  // },
  getTransactionDetails: async (transactionId) => {
    return api.get(`/api/transactions/${transactionId}/`);
  },

  // API Keys (for merchants)
  getAPIKeys: async () => {
    return api.get("api/merchants/api-keys/");
  },

  createAPIKey: async (data) => {
    return api.post("api/merchants/api-keys/", data);
  },

  updateAPIKey: async (id, data) => {
    return api.patch(`api/merchants/api-keys/${id}/`, data);
  },

  deleteAPIKey: async (id) => {
    return api.delete(`api/merchants/api-keys/${id}/`);
  },

  // Widget Configuration
  getPaymentWidgetConfig: async (sessionId) => {
    return api.get(`api/payment/sessions/${sessionId}/config/`);
  },

  // Wallet Verification
  initiateWalletVerification: async (data) => {
    return api.post("api/merchants/wallets/verify/initiate/", data);
  },

  confirmWalletVerification: async (data) => {
    return api.post("api/merchants/wallets/verify/confirm/", data);
  },

  getWalletVerificationStatus: async () => {
    return api.get("api/merchants/wallets/verify/status/");
  },
};