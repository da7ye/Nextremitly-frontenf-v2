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
      notifications.apiError(error, 'Failed to load wallets and providers');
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
      handleWalletUpdate();
    } else {
      handleWalletVerification();
    }
  };

  const handleWalletUpdate = async () => {
    // Use promise-based notification for seamless UX
    const updatePromise = paymentService.updateMerchantWallet(editingWallet.id, formData);
    
    try {
      await notifications.promise(
        updatePromise,
        {
          loading: 'Updating wallet...',
          success: 'Wallet updated successfully! ✅',
          error: 'Failed to update wallet'
        }
      );
      
      setShowForm(false);
      setEditingWallet(null);
      resetForm();
      fetchData();
    } catch (error) {
      // Error is already handled by the promise notification
      console.error('Update failed:', error);
    }
  };

  const handleWalletVerification = async () => {
    setLoading(true);
    setVerificationStep('verifying');
    setProgress(0);

    try {
      setLoadingMessage('Connecting to bank API...');
      setProgress(20);
      
      // Show progress notification
      const progressToast = notifications.loading('Connecting to payment provider...');
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoadingMessage('Verifying account details...');
      setProgress(40);
      
      // Update progress notification
      notifications.dismiss(progressToast);
      const verifyToast = notifications.loading('Verifying account details...');
      
      await new Promise(resolve => setTimeout(resolve, 1500));
      setLoadingMessage('Checking account status...');
      setProgress(60);
      
      notifications.dismiss(verifyToast);
      const checkToast = notifications.loading('Checking account status...');
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      setLoadingMessage('Preparing verification...');
      setProgress(80);
      
      notifications.dismiss(checkToast);
      const prepToast = notifications.loading('Preparing verification...');
      
      const response = await paymentService.initiateWalletVerification(formData);
      
      notifications.dismiss(prepToast);
      setProgress(100);
      setLoadingMessage('Verification successful!');
      
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setVerificationData(response.data);
      setVerificationStep('sending-otp');
      setLoadingMessage('Sending verification code...');
      setProgress(0);
      
      // Show OTP sending notification
      const otpToast = notifications.loading('Sending verification code to your phone...');
      
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      notifications.dismiss(otpToast);
      setVerificationStep('otp');
      
      // Show success notification for OTP sent
      notifications.success(`Verification code sent to ${response.data.masked_phone} 📱`, {
        duration: 5000,
      });
      
    } catch (error) {
      notifications.apiError(error, 'Failed to initiate wallet verification');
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

      // Get provider name for success message
      const provider = providers.find(p => p.id === formData.provider_id);
      const providerName = provider?.display_name || 'Wallet';
      
      // Show custom wallet success notification
      notifications.walletSuccess(providerName);
      
      setVerificationStep('success');
      
      setTimeout(() => {
        fetchData();
        resetVerificationForm();
        setShowForm(false);
      }, 2000);

    } catch (error) {
      notifications.apiError(error, 'Failed to verify wallet. Please check your OTP code.');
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
    
    // Show info notification
    notifications.info(`Editing ${wallet.wallet_name} settings`, {
      duration: 3000,
    });
  };

  const handleDelete = async (wallet) => {
    // Use custom notification with action button for confirmation
    notifications.custom(
      `Are you sure you want to delete "${wallet.wallet_name}"?`,
      'Delete',
      async () => {
        try {
          // Use promise notification for the delete operation
          await notifications.promise(
            paymentService.deleteMerchantWallet(wallet.id),
            {
              loading: 'Deleting wallet...',
              success: `${wallet.wallet_name} deleted successfully 🗑️`,
              error: 'Failed to delete wallet'
            }
          );
          
          fetchData();
        } catch (error) {
          // Error already handled by promise notification
          console.error('Delete failed:', error);
        }
      },
      {
        duration: 8000,
      }
    );
  };

  const handleToggleActive = async (key) => {
    const action = key.is_active ? 'deactivate' : 'activate';
    const actionText = key.is_active ? 'deactivated' : 'activated';
    
    try {
      await notifications.promise(
        paymentService.updateAPIKey(key.id, { is_active: !key.is_active }),
        {
          loading: `${action.charAt(0).toUpperCase() + action.slice(1)}ing wallet...`,
          success: `Wallet ${actionText} successfully! ${key.is_active ? '⏸️' : '▶️'}`,
          error: `Failed to ${action} wallet`
        }
      );
      
      fetchData();
    } catch (error) {
      // Error already handled by promise notification
      console.error('Toggle failed:', error);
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
    
    // Show friendly cancellation message
    notifications.info('Operation cancelled 👋');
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
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              disabled={loading}
            >
              Cancel
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Starting Verification...' : 'Verify & Add Wallet'}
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
              {verificationStep === 'verifying' ? 'Verifying Your Wallet' : 'Sending Verification Code'}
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
              This may take a few moments...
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
              Confirming Verification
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
              Creating your wallet account...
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
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                disabled={loading || otpCode.length !== 6}
                className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Verify Wallet'}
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
          <h3 className="text-lg font-medium text-green-900 mb-2">Wallet Verified Successfully!</h3>
          <p className="text-sm text-gray-600 mb-4">
            Your {verificationData?.provider} wallet has been verified and added to your account.
          </p>
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-green-50 border border-green-200 rounded-lg p-4"
          >
            <p className="text-sm text-green-800">
              You can now use this wallet to receive payments from your customers.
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
        {/* Header */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 mb-6"
        >
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <motion.h1 variants={textVariant(0.1)} className="text-2xl font-bold text-white">
                Wallet Management
              </motion.h1>
              <motion.p variants={textVariant(0.2)} className="mt-1 text-blue-100">
                Manage your payment wallets for receiving customer payments
              </motion.p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setShowForm(true);
                notifications.info('Fill out the form to add a new wallet 📝');
              }}
              className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50"
            >
              Add New Wallet
            </motion.button>
          </div>
        </motion.div>

        {/* Wallet Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-lg shadow p-6 mb-6"
          >
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              {editingWallet ? 'Edit Wallet' : 'Add New Wallet'}
            </h2>
            
            {renderVerificationForm()}
          </motion.div>
        )}

        {/* Wallets List */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.4, 0.75)}
          initial="hidden"
          animate="show"
          className="bg-white rounded-lg shadow overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Your Wallets</h2>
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
              <h3 className="mt-2 text-sm font-medium text-gray-900">No wallets</h3>
              <p className="mt-1 text-sm text-gray-500">Generate your first wallet to start receiving payments</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowForm(true);
                  notifications.info('Let\'s add your first wallet! 🚀');
                }}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
              >
                Add Your First Wallet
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
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h3 className="text-sm font-medium text-gray-900">{wallet.wallet_name}</h3>
                        {wallet.is_primary && (
                          <motion.span 
                            whileHover={{ scale: 1.05 }}
                            className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            Primary
                          </motion.span>
                        )}
                        {!wallet.is_active && (
                          <motion.span 
                            whileHover={{ scale: 1.05 }}
                            className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"
                          >
                            Inactive
                          </motion.span>
                        )}
                        <motion.span 
                          whileHover={{ scale: 1.05 }}
                          className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
                        >
                          Verified
                        </motion.span>
                      </div>
                      <div className="mt-1 text-sm text-gray-500">
                        {wallet.provider.display_name} - {wallet.wallet_id}
                      </div>
                      <div className="mt-1 text-xs text-gray-400">
                        Created: {new Date(wallet.created_at).toLocaleDateString()}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleEdit(wallet)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                      >
                        Edit
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDelete(wallet)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium"
                      >
                        Delete
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </motion.div>

        {/* Information Section */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.5, 0.75)}
          initial="hidden"
          animate="show"
          className="mt-6 bg-white rounded-lg shadow p-6"
        >
          <h2 className="text-lg font-medium text-gray-900 mb-4">Wallet Verification Process</h2>
          <motion.div 
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {[
              {
                step: 1,
                title: "Fill Wallet Details",
                description: "Enter your wallet provider, phone number, and custom name",
                color: "blue"
              },
              {
                step: 2,
                title: "Bank Verification",
                description: "We verify your account exists with the selected provider",
                color: "yellow"
              },
              {
                step: 3,
                title: "OTP Confirmation",
                description: "Enter the verification code sent to your phone",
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
            <h4 className="text-sm font-medium text-gray-900 mb-2">Test Scenarios:</h4>
            <ul className="text-xs text-gray-600 space-y-1">
              <motion.li whileHover={{ x: 5 }}>• Use numbers ending in <code>0000</code> to simulate "account not found"</motion.li>
              <motion.li whileHover={{ x: 5 }}>• Use numbers ending in <code>1111</code> to simulate "account suspended"</motion.li>
              <motion.li whileHover={{ x: 5 }}>• Any other number will simulate successful verification</motion.li>
              <motion.li whileHover={{ x: 5 }}>• Use OTP code <code>123456</code> for testing</motion.li>
            </ul>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default MerchantWallets;