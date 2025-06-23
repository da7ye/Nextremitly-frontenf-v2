// src/pages/APIKeysManagement.jsx
import React, { useState, useEffect } from 'react';
import { paymentService } from '../api/payment';
import { notifications } from '../services/notifications'; // Import notifications
import { motion } from 'framer-motion';
import { 
  staggerContainer,
  fadeIn,
  slideIn,
  textVariant,
  zoomIn
} from '../utils/motion';

const APIKeysManagement = () => {
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showKey, setShowKey] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '',
    is_test_mode: true,
    can_create_sessions: true,
    can_view_transactions: true,
    can_refund: false,
  });

  useEffect(() => {
    fetchAPIKeys();
  }, []);

  const fetchAPIKeys = async () => {
    try {
      setLoading(true);
      const response = await paymentService.getAPIKeys();
      
      console.log('API Keys response:', response);
      console.log('API Keys data:', response.data);
      
      const apiKeysData = response.data.results || response.data || [];
      console.log('Processed API keys:', apiKeysData);
      
      setApiKeys(Array.isArray(apiKeysData) ? apiKeysData : []);
    } catch (error) {
      notifications.apiError(error, 'Failed to load API keys');
      console.error('Error fetching API keys:', error);
      setApiKeys([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
  
    try {
      // Use promise notification for seamless UX
      const response = await notifications.promise(
        paymentService.createAPIKey(formData),
        {
          loading: 'Generating your API key...',
          success: 'API key generated successfully! 🔑',
          error: 'Failed to create API key'
        }
      );
      
      console.log('API key creation response:', response.data);
      
      setShowKey(response.data.key);
      
      // Store the key temporarily for other components to access
      if (response.data.key) {
        localStorage.setItem('newApiKey', JSON.stringify({
          id: response.data.id,
          key: response.data.key,
          name: response.data.name
        }));
      }
      
      // Show additional info about the key
      notifications.info('⚠️ Save this key now! You won\'t be able to see it again for security reasons.', {
        duration: 8000,
      });
      
      setShowForm(false);
      resetForm();
      fetchAPIKeys();
    } catch (error) {
      // Error already handled by promise notification
      console.error('API key creation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (keyData) => {
    // Use custom notification with confirmation
    notifications.custom(
      `Are you sure you want to delete "${keyData.name}"? This action cannot be undone.`,
      'Delete',
      async () => {
        try {
          await notifications.promise(
            paymentService.deleteAPIKey(keyData.id),
            {
              loading: 'Deleting API key...',
              success: `${keyData.name} deleted successfully 🗑️`,
              error: 'Failed to delete API key'
            }
          );
          
          fetchAPIKeys();
        } catch (error) {
          console.error('Delete failed:', error);
        }
      },
      {
        duration: 10000,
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
          loading: `${action.charAt(0).toUpperCase() + action.slice(1)}ing API key...`,
          success: `API key ${actionText} successfully! ${key.is_active ? '⏸️' : '▶️'}`,
          error: `Failed to ${action} API key`
        }
      );
      
      fetchAPIKeys();
    } catch (error) {
      console.error('Toggle failed:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      is_test_mode: true,
      can_create_sessions: true,
      can_view_transactions: true,
      can_refund: false,
    });
  };

  const handleCancel = () => {
    setShowForm(false);
    resetForm();
    notifications.info('API key creation cancelled 👋');
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    notifications.success('API key copied to clipboard! 📋', {
      duration: 3000,
    });
  };

  if (loading && apiKeys.length === 0) {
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
                API Keys Management
              </motion.h1>
              <motion.p variants={textVariant(0.2)} className="mt-1 text-blue-100">
                Generate and manage API keys for your ecommerce integration
              </motion.p>
            </div>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                setShowForm(true);
                notifications.info('Fill out the form to generate a new API key 🔑');
              }}
              className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50"
            >
              Generate New API Key
            </motion.button>
          </div>
        </motion.div>

        {/* Show Generated Key */}
        {showKey && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6"
          >
            <h3 className="text-lg font-medium text-green-800 mb-2">API Key Generated Successfully!</h3>
            <p className="text-sm text-green-700 mb-4">
              Please copy this API key now. You won't be able to see it again for security reasons.
            </p>
            <motion.div 
              whileHover={{ scale: 1.01 }}
              className="bg-white border border-green-300 rounded-md p-3 font-mono text-sm break-all"
            >
              {showKey}
            </motion.div>
            <div className="mt-4 flex space-x-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => copyToClipboard(showKey)}
                className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700"
              >
                Copy to Clipboard
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowKey(null);
                  notifications.info('Key hidden. Remember to save it securely! 🔒');
                }}
                className="px-4 py-2 border border-green-300 text-green-700 rounded-md text-sm font-medium hover:bg-green-50"
              >
                Close
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* API Key Form */}
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-lg shadow p-6 mb-6"
          >
            <h2 className="text-lg font-medium text-gray-900 mb-4">Generate New API Key</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API Key Name
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01 }}
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="e.g., Production API Key, Test Integration"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Environment</label>
                  <div className="flex space-x-4">
                    <label className="flex items-center">
                      <motion.input
                        whileTap={{ scale: 0.95 }}
                        type="radio"
                        value={true}
                        checked={formData.is_test_mode === true}
                        onChange={(e) => setFormData(prev => ({ ...prev, is_test_mode: true }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-700">Test Mode</span>
                    </label>
                    <label className="flex items-center">
                      <motion.input
                        whileTap={{ scale: 0.95 }}
                        type="radio"
                        value={false}
                        checked={formData.is_test_mode === false}
                        onChange={(e) => setFormData(prev => ({ ...prev, is_test_mode: false }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-700">Live Mode</span>
                    </label>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-3">Permissions</label>
                  <div className="space-y-2">
                    <label className="flex items-center">
                      <motion.input
                        whileTap={{ scale: 0.95 }}
                        type="checkbox"
                        checked={formData.can_create_sessions}
                        onChange={(e) => setFormData(prev => ({ ...prev, can_create_sessions: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Create Payment Sessions</span>
                    </label>
                    
                    <label className="flex items-center">
                      <motion.input
                        whileTap={{ scale: 0.95 }}
                        type="checkbox"
                        checked={formData.can_view_transactions}
                        onChange={(e) => setFormData(prev => ({ ...prev, can_view_transactions: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">View Transactions</span>
                    </label>
                    
                    <label className="flex items-center">
                      <motion.input
                        whileTap={{ scale: 0.95 }}
                        type="checkbox"
                        checked={formData.can_refund}
                        onChange={(e) => setFormData(prev => ({ ...prev, can_refund: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Process Refunds</span>
                    </label>
                  </div>
                </div>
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
                  disabled={loading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Generating...' : 'Generate API Key'}
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}

        {/* API Keys List */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.4, 0.75)}
          initial="hidden"
          animate="show"
          className="bg-white rounded-lg shadow overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Your API Keys</h2>
          </div>

          {apiKeys.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="px-6 py-12 text-center"
            >
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No API keys</h3>
              <p className="mt-1 text-sm text-gray-500">Generate your first API key to start integrating</p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setShowForm(true);
                  notifications.info('Let\'s create your first API key! 🚀');
                }}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
              >
                Generate Your First API Key
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              animate="show"
              className="divide-y divide-gray-200"
            >
              {apiKeys.map((key, index) => (
                <motion.div
                  key={key.id}
                  variants={fadeIn('up', 'spring', index * 0.05, 0.75)}
                  whileHover={{ scale: 1.01 }}
                  className="px-6 py-4 hover:bg-gray-50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h3 className="text-sm font-medium text-gray-900">{key.name}</h3>
                        <motion.span 
                          whileHover={{ scale: 1.05 }}
                          className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            key.is_test_mode ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {key.is_test_mode ? 'Test' : 'Live'}
                        </motion.span>
                        {!key.is_active && (
                          <motion.span 
                            whileHover={{ scale: 1.05 }}
                            className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800"
                          >
                            Inactive
                          </motion.span>
                        )}
                      </div>
                      <div className="mt-1 text-sm text-gray-500 font-mono">
                        {key.key_prefix}...
                      </div>
                      <div className="mt-1 flex items-center space-x-4 text-xs text-gray-400">
                        <span>Created: {new Date(key.created_at).toLocaleDateString()}</span>
                        {key.last_used_at && (
                          <span>Last used: {new Date(key.last_used_at).toLocaleDateString()}</span>
                        )}
                      </div>
                      <div className="mt-2 flex items-center space-x-2">
                        {key.can_create_sessions && (
                          <motion.span 
                            whileHover={{ scale: 1.1 }}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            Create Sessions
                          </motion.span>
                        )}
                        {key.can_view_transactions && (
                          <motion.span 
                            whileHover={{ scale: 1.1 }}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            View Transactions
                          </motion.span>
                        )}
                        {key.can_refund && (
                          <motion.span 
                            whileHover={{ scale: 1.1 }}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            Refunds
                          </motion.span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleToggleActive(key)}
                        className={`text-sm font-medium ${
                          key.is_active ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800'
                        }`}
                      >
                        {key.is_active ? 'Deactivate' : 'Activate'}
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleDelete(key)}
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

        {/* Integration Documentation */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.5, 0.75)}
          initial="hidden"
          animate="show"
          className="mt-6 bg-white rounded-lg shadow p-6"
        >
          <h2 className="text-lg font-medium text-gray-900 mb-4">Integration Guide</h2>
          <motion.div 
            variants={staggerContainer}
            className="prose max-w-none"
          >
            <motion.div variants={fadeIn('up', 'spring', 0.1, 0.75)}>
              <h3 className="text-md font-medium text-gray-800">Creating a Payment Session</h3>
              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gray-50 rounded-md p-4 mt-2"
              >
                <pre className="text-sm overflow-x-auto">
{`POST /api/payment/sessions/
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json

{
  "amount": 100.00,
  "currency": "MRU",
  "description": "Order #12345",
  "customer_email": "customer@example.com",
  "customer_phone": "+222XXXXXXXX",
  "success_url": "https://yoursite.com/success",
  "cancel_url": "https://yoursite.com/cancel",
  "webhook_url": "https://yoursite.com/webhook",
  "metadata": {
    "order_id": "12345"
  }
}`}
                </pre>
              </motion.div>
            </motion.div>
            
            <motion.div variants={fadeIn('up', 'spring', 0.2, 0.75)}>
              <h3 className="text-md font-medium text-gray-800 mt-6">Response</h3>
              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gray-50 rounded-md p-4 mt-2"
              >
                <pre className="text-sm overflow-x-auto">
{`{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "payment_url": "https://nextremitly.com/payment/550e8400-e29b-41d4-a716-446655440000",
  "status": "pending",
  "expires_at": "2023-12-01T12:30:00Z",
  "amount": 100.00,
  "currency": "MRU"
}`}
                </pre>
              </motion.div>
            </motion.div>

            <motion.div variants={fadeIn('up', 'spring', 0.3, 0.75)}>
              <h3 className="text-md font-medium text-gray-800 mt-6">Webhook Events</h3>
              <p className="text-sm text-gray-600 mt-2">
                Your webhook URL will receive POST requests when payment status changes:
              </p>
              <motion.div 
                whileHover={{ scale: 1.01 }}
                className="bg-gray-50 rounded-md p-4 mt-2"
              >
                <pre className="text-sm overflow-x-auto">
{`{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "amount": 100.00,
  "currency": "MRU",
  "transaction_id": "txn_123456789",
  "external_transaction_id": "BNK_987654",
  "completed_at": "2023-12-01T12:35:00Z",
  "metadata": {
    "order_id": "12345"
  }
}`}
                </pre>
              </motion.div>
            </motion.div>

            <motion.div variants={fadeIn('up', 'spring', 0.4, 0.75)}>
              <h3 className="text-md font-medium text-gray-800 mt-6">Security Best Practices</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-600 mt-2">
                <motion.li whileHover={{ x: 5 }}>• Always use HTTPS for webhook URLs</motion.li>
                <motion.li whileHover={{ x: 5 }}>• Verify webhook signatures (when available)</motion.li>
                <motion.li whileHover={{ x: 5 }}>• Store API keys securely as environment variables</motion.li>
                <motion.li whileHover={{ x: 5 }}>• Use test keys for development and staging</motion.li>
                <motion.li whileHover={{ x: 5 }}>• Regularly rotate your API keys</motion.li>
                <motion.li whileHover={{ x: 5 }}>• Monitor API key usage and deactivate unused keys</motion.li>
              </ul>
            </motion.div>

            <motion.div variants={fadeIn('up', 'spring', 0.5, 0.75)}>
              <h3 className="text-md font-medium text-gray-800 mt-6">Error Codes</h3>
              <motion.div 
                variants={staggerContainer}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2"
              >
                {[
                  { code: '400', name: 'Bad Request', desc: 'Invalid request parameters' },
                  { code: '401', name: 'Unauthorized', desc: 'Invalid or missing API key' },
                  { code: '403', name: 'Forbidden', desc: 'Insufficient permissions' },
                  { code: '429', name: 'Rate Limited', desc: 'Too many requests' }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    variants={fadeIn('up', 'spring', index * 0.1, 0.75)}
                    whileHover={{ y: -3 }}
                    className="border border-gray-200 rounded p-3"
                  >
                    <h4 className="font-medium text-gray-800 text-sm">{item.code} - {item.name}</h4>
                    <p className="text-xs text-gray-600">{item.desc}</p>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default APIKeysManagement;