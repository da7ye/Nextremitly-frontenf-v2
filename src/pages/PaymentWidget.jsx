// src/pages/PaymentWidget.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { paymentService } from '../api/payment';
import { useAuth } from '../contexts.jsx/AuthContext';
import Alert from '../components/ui/Alert';

const PaymentWidget = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [paymentSession, setPaymentSession] = useState(null);
  const [availableWallets, setAvailableWallets] = useState([]);
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [currentStep, setCurrentStep] = useState('loading'); // loading, auth, wallet, phone, otp, processing, completed, failed
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (sessionId) {
      loadPaymentSession();
    }
  }, [sessionId]);

  useEffect(() => {
    if (isAuthenticated && currentStep === 'auth') {
      authenticateUser();
    }
  }, [isAuthenticated, currentStep]);

  const loadPaymentSession = async () => {
    try {
      const response = await paymentService.getPaymentSession(sessionId);
      setPaymentSession(response.data);
      
      if (response.data.status === 'pending') {
        setCurrentStep(isAuthenticated ? 'auth' : 'auth');
      } else if (response.data.status === 'authenticated') {
        setCurrentStep('wallet');
      } else if (response.data.status === 'wallet_selected') {
        setCurrentStep('phone');
      } else if (response.data.status === 'otp_sent') {
        setCurrentStep('otp');
      } else if (response.data.status === 'completed') {
        setCurrentStep('completed');
      } else if (response.data.status === 'failed') {
        setCurrentStep('failed');
      }
    } catch (error) {
      setError('Failed to load payment session');
      console.error('Error loading payment session:', error);
    }
  };

  const authenticateUser = async () => {
    if (!isAuthenticated) {
      setCurrentStep('auth');
      return;
    }

    try {
      setLoading(true);
      const response = await paymentService.authenticatePayment(sessionId);
      setAvailableWallets(response.data.available_wallets);
      setCurrentStep('wallet');
    } catch (error) {
      setError('Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWalletSelection = async (walletId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await paymentService.selectWallet(sessionId, walletId);
      setSelectedWallet(response.data.selected_wallet);
      setCurrentStep('phone');
    } catch (error) {
      setError('Failed to select wallet');
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      const response = await paymentService.initiatePayment(sessionId, phoneNumber);
      setSuccess(response.data.message);
      setCurrentStep('otp');
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to initiate payment');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      setCurrentStep('processing');
      
      const response = await paymentService.confirmPayment(sessionId, otpCode, phoneNumber);
      
      if (response.data.status === 'completed') {
        setCurrentStep('completed');
        setSuccess('Payment completed successfully!');
        
        // Redirect to success URL if provided
        if (response.data.redirect_url) {
          setTimeout(() => {
            window.location.href = response.data.redirect_url;
          }, 3000);
        }
      } else {
        setCurrentStep('failed');
        setError(response.data.error || 'Payment failed');
      }
    } catch (error) {
      setCurrentStep('failed');
      setError(error.response?.data?.error || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  const renderAuthStep = () => (
    <div className="text-center">
      <div className="mb-6">
        <svg className="mx-auto h-12 w-12 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Authentication Required</h2>
      <p className="text-gray-600 mb-6">Please sign in to continue with your payment</p>
      <button
        onClick={() => navigate('/login', { state: { returnTo: `/payment/${sessionId}` } })}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
      >
        Sign In
      </button>
    </div>
  );

  const renderWalletStep = () => (
    <div>
      <h2 className="text-xl font-semibold text-gray-900 mb-4 text-center">Select Payment Wallet</h2>
      <p className="text-gray-600 mb-6 text-center">Choose a wallet to complete your payment</p>
      
      <div className="space-y-3">
        {availableWallets.map(wallet => (
          <button
            key={wallet.id}
            onClick={() => handleWalletSelection(wallet.id)}
            disabled={loading}
            className="w-full p-4 border border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 flex items-center justify-between transition-colors disabled:opacity-50"
          >
            <div className="flex items-center">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div className="text-left">
                <p className="font-medium text-gray-900">{wallet.wallet_name}</p>
                <p className="text-sm text-gray-500">{wallet.provider.display_name}</p>
              </div>
            </div>
            {wallet.is_primary && (
              <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                Primary
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );

  const renderPhoneStep = () => (
    <div>
      <h2 className="text-xl font-semibold text-gray-900 mb-4 text-center">Enter Your Phone Number</h2>
      <p className="text-gray-600 mb-6 text-center">
        Enter your {selectedWallet?.provider.display_name} wallet phone number
      </p>
      
      <form onSubmit={handlePhoneSubmit} className="space-y-4">
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            id="phone"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            placeholder="+222 XX XX XX XX"
            required
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Sending OTP...' : 'Continue'}
        </button>
      </form>
    </div>
  );

  const renderOtpStep = () => (
    <div>
      <h2 className="text-xl font-semibold text-gray-900 mb-4 text-center">Enter OTP Code</h2>
      <p className="text-gray-600 mb-6 text-center">
        We've sent a 6-digit code to {phoneNumber}
      </p>
      
      <form onSubmit={handleOtpSubmit} className="space-y-4">
        <div>
          <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">
            OTP Code
          </label>
          <input
            type="text"
            id="otp"
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-center text-lg tracking-widest"
            placeholder="000000"
            maxLength="6"
            required
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Confirming...' : 'Confirm Payment'}
        </button>
      </form>
    </div>
  );

  const renderProcessingStep = () => (
    <div className="text-center">
      <div className="mb-6">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto"></div>
      </div>
      <h2 className="text-xl font-semibold text-gray-900 mb-2">Processing Payment</h2>
      <p className="text-gray-600">Please wait while we process your payment...</p>
    </div>
  );

  const renderCompletedStep = () => (
    <div className="text-center">
      <div className="mb-6">
        <svg className="mx-auto h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-green-900 mb-2">Payment Successful!</h2>
      <p className="text-gray-600 mb-4">Your payment has been processed successfully.</p>
      {paymentSession && (
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <div className="text-sm text-gray-600 space-y-1">
            <p><span className="font-medium">Amount:</span> {paymentSession.amount} {paymentSession.currency}</p>
            <p><span className="font-medium">Merchant:</span> {paymentSession.merchant_name}</p>
          </div>
        </div>
      )}
      <p className="text-sm text-gray-500">You will be redirected shortly...</p>
    </div>
  );

  const renderFailedStep = () => (
    <div className="text-center">
      <div className="mb-6">
        <svg className="mx-auto h-12 w-12 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
        </svg>
      </div>
      <h2 className="text-xl font-semibold text-red-900 mb-2">Payment Failed</h2>
      <p className="text-gray-600 mb-4">Unfortunately, your payment could not be processed.</p>
      <button
        onClick={() => {
          setCurrentStep('wallet');
          setError(null);
          setOtpCode('');
        }}
        className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700"
      >
        Try Again
      </button>
    </div>
  );

  if (currentStep === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-blue-600">Nextremitly</h1>
          {paymentSession && (
            <div className="mt-4 bg-white rounded-lg shadow p-4">
              <p className="text-sm text-gray-600">Payment to</p>
              <p className="font-semibold text-gray-900">{paymentSession.merchant_name}</p>
              <p className="text-lg font-bold text-blue-600">
                {paymentSession.amount} {paymentSession.currency}
              </p>
              {paymentSession.description && (
                <p className="text-sm text-gray-500 mt-1">{paymentSession.description}</p>
              )}
            </div>
          )}
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess(null)} />}

        {/* Payment Steps */}
        <div className="bg-white py-8 px-6 shadow rounded-lg">
          {currentStep === 'auth' && renderAuthStep()}
          {currentStep === 'wallet' && renderWalletStep()}
          {currentStep === 'phone' && renderPhoneStep()}
          {currentStep === 'otp' && renderOtpStep()}
          {currentStep === 'processing' && renderProcessingStep()}
          {currentStep === 'completed' && renderCompletedStep()}
          {currentStep === 'failed' && renderFailedStep()}
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-gray-500">
          <p>Powered by Nextremitly</p>
          <p>Secure payment processing</p>
        </div>
      </div>
    </div>
  );
};

export default PaymentWidget;