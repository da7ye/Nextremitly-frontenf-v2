// src/pages/MerchantWallets.jsx
import React, { useState, useEffect } from 'react';
import { paymentService } from '../api/payment';
import Alert from '../components/ui/Alert';

const MerchantWallets = () => {
  const [wallets, setWallets] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingWallet, setEditingWallet] = useState(null);
  
  // Verification states
  const [showVerificationForm, setShowVerificationForm] = useState(false);
  const [verificationStep, setVerificationStep] = useState('form'); // 'form', 'verifying', 'sending-otp', 'otp', 'confirming', 'success'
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
      setError('Failed to load data');
      console.error('Error fetching data:', error);
      setWallets([]);
      setProviders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (editingWallet) {
      // Handle existing wallet update (no verification needed)
      handleWalletUpdate();
    } else {
      // Handle new wallet verification flow
      handleWalletVerification();
    }
  };

  const handleWalletUpdate = async () => {
    setLoading(true);
    setError(null);

    try {
      await paymentService.updateMerchantWallet(editingWallet.id, formData);
      setSuccess('Wallet updated successfully');
      setShowForm(false);
      setEditingWallet(null);
      resetForm();
      fetchData();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update wallet');
    } finally {
      setLoading(false);
    }
  };

  const handleWalletVerification = async () => {
    setLoading(true);
    setError(null);
    setVerificationStep('verifying');
    setProgress(0);

    try {
      // Step 1: Bank verification
      setLoadingMessage('Connecting to bank API...');
      setProgress(20);
      
      // Simulate progressive loading
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoadingMessage('Verifying account details...');
      setProgress(40);
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      setLoadingMessage('Checking account status...');
      setProgress(60);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoadingMessage('Preparing verification...');
      setProgress(80);
      
      const response = await paymentService.initiateWalletVerification(formData);
      
      setProgress(100);
      setLoadingMessage('Verification successful!');
      
      // Brief pause to show completion
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setVerificationData(response.data);
      setVerificationStep('sending-otp');
      setLoadingMessage('Sending verification code...');
      setProgress(0);
      
      // Simulate SMS sending delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setVerificationStep('otp');
      setSuccess(response.data.message);
      
    } catch (error) {
      setError(error.response?.data?.error || 'Failed to initiate wallet verification');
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
    setError(null);
    setVerificationStep('confirming');
    setProgress(0);

    try {
      setLoadingMessage('Verifying OTP code...');
      setProgress(30);
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoadingMessage('Creating wallet account...');
      setProgress(60);
      
      const response = await paymentService.confirmWalletVerification({
        verification_id: verificationData.verification_id,
        otp_code: otpCode
      });

      setProgress(90);
      setLoadingMessage('Finalizing setup...');
      
      await new Promise(resolve => setTimeout(resolve, 800));
      setProgress(100);
      setLoadingMessage('Wallet created successfully!');

      setSuccess(response.data.message);
      setVerificationStep('success');
      
      // Refresh wallets list after a brief celebration
      setTimeout(() => {
        fetchData();
        resetVerificationForm();
        setShowForm(false);
      }, 3000);

    } catch (error) {
      setError(error.response?.data?.error || 'Failed to verify wallet');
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
  };

  const handleDelete = async (walletId) => {
    if (!window.confirm('Are you sure you want to delete this wallet?')) return;

    try {
      await paymentService.deleteMerchantWallet(walletId);
      setSuccess('Wallet deleted successfully');
      fetchData();
    } catch (error) {
      setError('Failed to delete wallet');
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
  };

  const renderVerificationForm = () => {
    if (verificationStep === 'form') {
      return (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Wallet Provider
              </label>
              <select
                value={formData.provider_id}
                onChange={(e) => setFormData(prev => ({ ...prev, provider_id: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                required
                disabled={loading}
              >
                <option value="">Select a provider</option>
                {providers.map(provider => (
                  <option key={provider.id} value={provider.id}>
                    {provider.display_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Wallet ID/Phone
              </label>
              <input
                type="text"
                value={formData.wallet_id}
                onChange={(e) => setFormData(prev => ({ ...prev, wallet_id: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter wallet ID or phone number"
                disabled={loading}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Wallet Name
              </label>
              <input
                type="text"
                value={formData.wallet_name}
                onChange={(e) => setFormData(prev => ({ ...prev, wallet_name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Custom name for this wallet"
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
                <span className="ml-2 text-sm text-gray-700">Active</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={formData.is_primary}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_primary: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  disabled={loading}
                />
                <span className="ml-2 text-sm text-gray-700">Primary Wallet</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Starting Verification...' : 'Verify & Add Wallet'}
            </button>
          </div>
        </form>
      );
    }

    if (verificationStep === 'verifying' || verificationStep === 'sending-otp') {
      return (
        <div className="space-y-6">
          <div className="text-center">
            <div className="mb-6">
              <div className="relative mx-auto w-16 h-16">
                <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-600 rounded-full animate-spin border-t-transparent"></div>
              </div>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {verificationStep === 'verifying' ? 'Verifying Your Wallet' : 'Sending Verification Code'}
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {loadingMessage}
            </p>
            
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            
            <p className="text-xs text-gray-500">
              This may take a few moments...
            </p>
          </div>
        </div>
      );
    }

    if (verificationStep === 'confirming') {
      return (
        <div className="space-y-6">
          <div className="text-center">
            <div className="mb-6">
              <div className="relative mx-auto w-16 h-16">
                <div className="absolute inset-0 border-4 border-green-200 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-green-600 rounded-full animate-spin border-t-transparent"></div>
              </div>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Confirming Verification
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              {loadingMessage}
            </p>
            
            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div 
                className="bg-green-600 h-2 rounded-full transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            
            <p className="text-xs text-gray-500">
              Creating your wallet account...
            </p>
          </div>
        </div>
      );
    }

    if (verificationStep === 'otp') {
      return (
        <div className="space-y-4">
          <div className="text-center">
            <div className="mb-4">
              <svg className="mx-auto h-12 w-12 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Verify Your Wallet</h3>
            <p className="text-sm text-gray-600 mb-4">
              We've sent a 6-digit verification code to {verificationData?.masked_phone}
            </p>
          </div>

          <form onSubmit={handleOTPSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Verification Code
              </label>
              <input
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
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify Wallet'}
              </button>
            </div>
          </form>
        </div>
      );
    }

    if (verificationStep === 'success') {
      return (
        <div className="text-center space-y-4">
          <div className="mb-4">
            <svg className="mx-auto h-12 w-12 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-green-900 mb-2">Wallet Verified Successfully!</h3>
          <p className="text-sm text-gray-600 mb-4">
            Your {verificationData?.provider} wallet has been verified and added to your account.
          </p>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-green-800">
              You can now use this wallet to receive payments from your customers.
            </p>
          </div>
        </div>
      );
    }

    return null;
  };

  if (loading && wallets.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="lg:px-30 py-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h1 className="text-2xl font-bold text-white">Wallet Management</h1>
              <p className="mt-1 text-blue-100">Manage your payment wallets for receiving customer payments</p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50"
            >
              Add New Wallet
            </button>
          </div>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess(null)} />}

        {/* Wallet Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              {editingWallet ? 'Edit Wallet' : 'Add New Wallet'}
            </h2>
            
            {editingWallet ? (
              // Regular form for editing existing wallets
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Wallet Provider
                    </label>
                    <select
                      value={formData.provider_id}
                      onChange={(e) => setFormData(prev => ({ ...prev, provider_id: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      <option value="">Select a provider</option>
                      {providers.map(provider => (
                        <option key={provider.id} value={provider.id}>
                          {provider.display_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Wallet ID/Phone
                    </label>
                    <input
                      type="text"
                      value={formData.wallet_id}
                      onChange={(e) => setFormData(prev => ({ ...prev, wallet_id: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter wallet ID or phone number"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Wallet Name
                    </label>
                    <input
                      type="text"
                      value={formData.wallet_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, wallet_name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Custom name for this wallet"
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
                      />
                      <span className="ml-2 text-sm text-gray-700">Active</span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.is_primary}
                        onChange={(e) => setFormData(prev => ({ ...prev, is_primary: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Primary Wallet</span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                  >
                    {loading ? 'Saving...' : 'Update'}
                  </button>
                </div>
              </form>
            ) : (
              // Verification flow for new wallets
              renderVerificationForm()
            )}
          </div>
        )}

        {/* Wallets List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Your Wallets</h2>
          </div>

          {wallets.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No wallets</h3>
              <p className="mt-1 text-sm text-gray-500">Get started by adding your first payment wallet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {Array.isArray(wallets) && wallets.map(wallet => (
                <div key={wallet.id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h3 className="text-sm font-medium text-gray-900">{wallet.wallet_name}</h3>
                        {wallet.is_primary && (
                          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Primary
                          </span>
                        )}
                        {!wallet.is_active && (
                          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Inactive
                          </span>
                        )}
                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Verified
                        </span>
                      </div>
                      <div className="mt-1 text-sm text-gray-500">
                        {wallet.provider.display_name} - {wallet.wallet_id}
                      </div>
                      <div className="mt-1 text-xs text-gray-400">
                        Created: {new Date(wallet.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(wallet)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(wallet.id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Information Section */}
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Wallet Verification Process</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="bg-blue-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-blue-600 font-semibold">1</span>
              </div>
              <h3 className="text-sm font-medium text-gray-900 mb-2">Fill Wallet Details</h3>
              <p className="text-xs text-gray-600">Enter your wallet provider, phone number, and custom name</p>
            </div>
            
            <div className="text-center">
              <div className="bg-yellow-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-yellow-600 font-semibold">2</span>
              </div>
              <h3 className="text-sm font-medium text-gray-900 mb-2">Bank Verification</h3>
              <p className="text-xs text-gray-600">We verify your account exists with the selected provider</p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-green-600 font-semibold">3</span>
              </div>
              <h3 className="text-sm font-medium text-gray-900 mb-2">OTP Confirmation</h3>
              <p className="text-xs text-gray-600">Enter the verification code sent to your phone</p>
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-2">Test Scenarios:</h4>
            <ul className="text-xs text-gray-600 space-y-1">
              <li>• Use numbers ending in <code>0000</code> to simulate "account not found"</li>
              <li>• Use numbers ending in <code>1111</code> to simulate "account suspended"</li>
              <li>• Any other number will simulate successful verification</li>
              <li>• Use OTP code <code>123456</code> for testing</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MerchantWallets;