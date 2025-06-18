// src/pages/APIKeysManagement.jsx
import React, { useState, useEffect } from 'react';
import { paymentService } from '../api/payment';
import Alert from '../components/ui/Alert';

const APIKeysManagement = () => {
  const [apiKeys, setApiKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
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

  // In your APIKeysManagement.jsx, update the fetchAPIKeys function:

const fetchAPIKeys = async () => {
    try {
      setLoading(true);
      const response = await paymentService.getAPIKeys();
      
      // Log the actual data to see the structure
      console.log('API Keys response:', response);
      console.log('API Keys data:', response.data);
      
      // Handle different response structures
      const apiKeysData = response.data.results || response.data || [];
      
      console.log('Processed API keys:', apiKeysData);
      
      setApiKeys(Array.isArray(apiKeysData) ? apiKeysData : []);
    } catch (error) {
      setError('Failed to load API keys');
      console.error('Error fetching API keys:', error);
      setApiKeys([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };
  // In APIKeysManagement.jsx, update the handleSubmit function:
const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
  
    try {
      const response = await paymentService.createAPIKey(formData);
      console.log('API key creation response:', response.data);
      
      setSuccess('API key created successfully');
      setShowKey(response.data.key);
      
      // Store the key temporarily for other components to access
      if (response.data.key) {
        localStorage.setItem('newApiKey', JSON.stringify({
          id: response.data.id,
          key: response.data.key,
          name: response.data.name
        }));
      }
      
      setShowForm(false);
      resetForm();
      fetchAPIKeys();
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create API key');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (keyId) => {
    if (!window.confirm('Are you sure you want to delete this API key? This action cannot be undone.')) return;

    try {
      await paymentService.deleteAPIKey(keyId);
      setSuccess('API key deleted successfully');
      fetchAPIKeys();
    } catch (error) {
      setError('Failed to delete API key');
    }
  };

  const handleToggleActive = async (key) => {
    try {
      await paymentService.updateAPIKey(key.id, { is_active: !key.is_active });
      setSuccess(`API key ${key.is_active ? 'deactivated' : 'activated'} successfully`);
      fetchAPIKeys();
    } catch (error) {
      setError('Failed to update API key');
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
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setSuccess('API key copied to clipboard');
  };

  if (loading && apiKeys.length === 0) {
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
              <h1 className="text-2xl font-bold text-white">API Keys Management</h1>
              <p className="mt-1 text-blue-100">Generate and manage API keys for your ecommerce integration</p>
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50"
            >
              Generate New API Key
            </button>
          </div>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess(null)} />}

        {/* Show Generated Key */}
        {showKey && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-medium text-green-800 mb-2">API Key Generated Successfully!</h3>
            <p className="text-sm text-green-700 mb-4">
              Please copy this API key now. You won't be able to see it again for security reasons.
            </p>
            <div className="bg-white border border-green-300 rounded-md p-3 font-mono text-sm break-all">
              {showKey}
            </div>
            <div className="mt-4 flex space-x-3">
              <button
                onClick={() => copyToClipboard(showKey)}
                className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700"
              >
                Copy to Clipboard
              </button>
              <button
                onClick={() => setShowKey(null)}
                className="px-4 py-2 border border-green-300 text-green-700 rounded-md text-sm font-medium hover:bg-green-50"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* API Key Form */}
        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Generate New API Key</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API Key Name
                  </label>
                  <input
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
                      <input
                        type="radio"
                        value={true}
                        checked={formData.is_test_mode === true}
                        onChange={(e) => setFormData(prev => ({ ...prev, is_test_mode: true }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                      />
                      <span className="ml-2 text-sm text-gray-700">Test Mode</span>
                    </label>
                    <label className="flex items-center">
                      <input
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
                      <input
                        type="checkbox"
                        checked={formData.can_create_sessions}
                        onChange={(e) => setFormData(prev => ({ ...prev, can_create_sessions: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">Create Payment Sessions</span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.can_view_transactions}
                        onChange={(e) => setFormData(prev => ({ ...prev, can_view_transactions: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-2 text-sm text-gray-700">View Transactions</span>
                    </label>
                    
                    <label className="flex items-center">
                      <input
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
                  {loading ? 'Generating...' : 'Generate API Key'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* API Keys List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Your API Keys</h2>
          </div>

          {apiKeys.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No API keys</h3>
              <p className="mt-1 text-sm text-gray-500">Generate your first API key to start integrating</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-200">
              {apiKeys.map(key => (
                <div key={key.id} className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center">
                        <h3 className="text-sm font-medium text-gray-900">{key.name}</h3>
                        <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          key.is_test_mode ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {key.is_test_mode ? 'Test' : 'Live'}
                        </span>
                        {!key.is_active && (
                          <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            Inactive
                          </span>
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
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            Create Sessions
                          </span>
                        )}
                        {key.can_view_transactions && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            View Transactions
                          </span>
                        )}
                        {key.can_refund && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                            Refunds
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleToggleActive(key)}
                        className={`text-sm font-medium ${
                          key.is_active ? 'text-red-600 hover:text-red-800' : 'text-green-600 hover:text-green-800'
                        }`}
                      >
                        {key.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => handleDelete(key.id)}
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

        {/* Integration Documentation */}
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Integration Guide</h2>
          <div className="prose max-w-none">
            <h3 className="text-md font-medium text-gray-800">Creating a Payment Session</h3>
            <div className="bg-gray-50 rounded-md p-4 mt-2">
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
            </div>
            
            <h3 className="text-md font-medium text-gray-800 mt-6">Response</h3>
            <div className="bg-gray-50 rounded-md p-4 mt-2">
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
            </div>

            <h3 className="text-md font-medium text-gray-800 mt-6">Webhook Events</h3>
            <p className="text-sm text-gray-600 mt-2">
              Your webhook URL will receive POST requests when payment status changes:
            </p>
            <div className="bg-gray-50 rounded-md p-4 mt-2">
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
            </div>

            <h3 className="text-md font-medium text-gray-800 mt-6">Security Best Practices</h3>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600 mt-2">
              <li>Always use HTTPS for webhook URLs</li>
              <li>Verify webhook signatures (when available)</li>
              <li>Store API keys securely as environment variables</li>
              <li>Use test keys for development and staging</li>
              <li>Regularly rotate your API keys</li>
              <li>Monitor API key usage and deactivate unused keys</li>
            </ul>

            <h3 className="text-md font-medium text-gray-800 mt-6">Error Codes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
              <div className="border border-gray-200 rounded p-3">
                <h4 className="font-medium text-gray-800 text-sm">400 - Bad Request</h4>
                <p className="text-xs text-gray-600">Invalid request parameters</p>
              </div>
              <div className="border border-gray-200 rounded p-3">
                <h4 className="font-medium text-gray-800 text-sm">401 - Unauthorized</h4>
                <p className="text-xs text-gray-600">Invalid or missing API key</p>
              </div>
              <div className="border border-gray-200 rounded p-3">
                <h4 className="font-medium text-gray-800 text-sm">403 - Forbidden</h4>
                <p className="text-xs text-gray-600">Insufficient permissions</p>
              </div>
              <div className="border border-gray-200 rounded p-3">
                <h4 className="font-medium text-gray-800 text-sm">429 - Rate Limited</h4>
                <p className="text-xs text-gray-600">Too many requests</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default APIKeysManagement;