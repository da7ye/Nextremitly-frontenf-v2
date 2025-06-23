// src/pages/PaymentTest.jsx
import React, { useState, useEffect } from "react";
import { paymentService } from "../api/payment";
import { useAuth } from "../contexts/AuthContext";
import { notifications } from '../services/notifications'; // Import notifications
import { motion } from 'framer-motion';
import { 
  staggerContainer,
  fadeIn,
  slideIn,
  textVariant,
  zoomIn
} from '../utils/motion';

const PaymentTest = () => {
  const { user } = useAuth();
  const [apiKeys, setApiKeys] = useState([]);
  const [selectedApiKey, setSelectedApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionResult, setSessionResult] = useState(null);
  const [recentlyCreatedKeys, setRecentlyCreatedKeys] = useState([]);

  const [formData, setFormData] = useState({
    amount: "100.00",
    currency: "MRU",
    description: "Test Payment",
    customer_email: "customer@example.com",
    customer_phone: "+22212345678",
    success_url: "https://example.com/success",
    cancel_url: "https://example.com/cancel",
    webhook_url: "https://example.com/webhook",
    metadata: '{"order_id": "test_123"}',
  });

  useEffect(() => {
    if (user?.user_type === "merchant") {
      fetchApiKeys();
    }
  }, [user]);

  const fetchApiKeys = async () => {
    try {
      const response = await paymentService.getAPIKeys();

      console.log("API Keys response:", response.data);

      const apiKeysData = response.data.results || response.data || [];
      const activeKeys = Array.isArray(apiKeysData)
        ? apiKeysData.filter((key) => key.is_active)
        : [];

      // Merge with recently created keys that have the actual key value
      const mergedKeys = activeKeys.map((key) => {
        const recentKey = recentlyCreatedKeys.find(
          (recent) => recent.id === key.id
        );
        return recentKey ? { ...key, key: recentKey.key } : key;
      });

      setApiKeys(mergedKeys);

      // Set the first key that has an actual key value
      const keyWithValue = mergedKeys.find(
        (key) => key.key && key.key.startsWith("nxt_")
      );
      if (keyWithValue) {
        setSelectedApiKey(keyWithValue.key);
        console.log("Selected API key:", keyWithValue.key);
      }
    } catch (error) {
      notifications.apiError(error, 'Failed to load API keys');
      console.error("Error fetching API keys:", error);
      setApiKeys([]);
    }
  };

  useEffect(() => {
    const handleStorageChange = () => {
      const newKey = localStorage.getItem("newApiKey");
      if (newKey) {
        const keyData = JSON.parse(newKey);
        setRecentlyCreatedKeys((prev) => [...prev, keyData]);
        localStorage.removeItem("newApiKey");
        fetchApiKeys();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedApiKey) {
      notifications.warning('Please select or enter an API key first 🔑');
      return;
    }

    setLoading(true);
    setSessionResult(null);

    try {
      let metadata = {};
      if (formData.metadata.trim()) {
        try {
          metadata = JSON.parse(formData.metadata);
        } catch (e) {
          notifications.error('Invalid JSON in metadata field. Please check your syntax 📝');
          setLoading(false);
          return;
        }
      }

      const paymentData = {
        amount: parseFloat(formData.amount),
        currency: formData.currency,
        description: formData.description,
        customer_email: formData.customer_email,
        customer_phone: formData.customer_phone,
        success_url: formData.success_url,
        cancel_url: formData.cancel_url,
        webhook_url: formData.webhook_url,
        metadata,
      };

      // Use promise notification for payment session creation
      const response = await notifications.promise(
        paymentService.createPaymentSession(paymentData, selectedApiKey),
        {
          loading: 'Creating payment session...',
          success: 'Payment session created successfully! 🎉',
          error: 'Failed to create payment session'
        }
      );
      
      setSessionResult(response.data);
      
      // Show additional helpful notification
      notifications.info('Payment session ready! You can now test the payment widget 💳', {
        duration: 6000,
      });
      
    } catch (error) {
      // Error already handled by promise notification
      console.error('Payment session creation failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const openPaymentWidget = () => {
    if (sessionResult?.session_id) {
      const url = `/payment/${sessionResult.session_id}`;
      window.open(
        url,
        "payment",
        "width=600,height=800,scrollbars=yes,resizable=yes"
      );
      
      // Show helpful notification
      notifications.info('Payment widget opened! Complete the test payment to see the flow 🔄');
    } else {
      notifications.warning('No payment session available. Please create one first!');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    notifications.success('Payment URL copied to clipboard! 📋', {
      duration: 3000,
    });
  };

  if (user?.user_type !== "merchant") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gray-50 flex items-center justify-center"
      >
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600">
            This page is only accessible to merchants.
          </p>
        </div>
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
                Payment Integration Test
              </motion.h1>
              <motion.p variants={textVariant(0.2)} className="mt-1 text-blue-100">
                Test your payment integration with simulated transactions
              </motion.p>
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 lg:grid-cols-2 gap-6"
        >
          {/* Test Form */}
          <motion.div
            variants={fadeIn('right', 'spring', 0.2, 0.75)}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Create Test Payment Session
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Or paste API key directly:
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  type="text"
                  value={selectedApiKey}
                  onChange={(e) => setSelectedApiKey(e.target.value)}
                  placeholder="Paste your API key here (nxt_test_...)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
                <p className="text-xs text-gray-500 mt-1">
                  💡 Get your API key from the API Keys section
                </p>
              </div>
              
              <motion.div 
                variants={staggerContainer}
                className="grid grid-cols-2 gap-4"
              >
                <motion.div variants={fadeIn('up', 'spring', 0.1, 0.75)}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01 }}
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    step="0.01"
                    min="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </motion.div>

                <motion.div variants={fadeIn('up', 'spring', 0.15, 0.75)}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Currency
                  </label>
                  <motion.select
                    whileFocus={{ scale: 1.01 }}
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="MRU">MRU - Mauritanian Ouguiya</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                  </motion.select>
                </motion.div>
              </motion.div>

              <motion.div variants={fadeIn('up', 'spring', 0.2, 0.75)}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Payment description"
                  required
                />
              </motion.div>

              <motion.div 
                variants={staggerContainer}
                className="grid grid-cols-2 gap-4"
              >
                <motion.div variants={fadeIn('up', 'spring', 0.25, 0.75)}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Email
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01 }}
                    type="email"
                    name="customer_email"
                    value={formData.customer_email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="customer@example.com"
                    required
                  />
                </motion.div>

                <motion.div variants={fadeIn('up', 'spring', 0.3, 0.75)}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Phone
                  </label>
                  <motion.input
                    whileFocus={{ scale: 1.01 }}
                    type="tel"
                    name="customer_phone"
                    value={formData.customer_phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="+22212345678"
                  />
                </motion.div>
              </motion.div>

              <motion.div variants={fadeIn('up', 'spring', 0.35, 0.75)}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Success URL
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  type="url"
                  name="success_url"
                  value={formData.success_url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/success"
                  required
                />
              </motion.div>

              <motion.div variants={fadeIn('up', 'spring', 0.4, 0.75)}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cancel URL
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  type="url"
                  name="cancel_url"
                  value={formData.cancel_url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/cancel"
                  required
                />
              </motion.div>

              <motion.div variants={fadeIn('up', 'spring', 0.45, 0.75)}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Webhook URL
                </label>
                <motion.input
                  whileFocus={{ scale: 1.01 }}
                  type="url"
                  name="webhook_url"
                  value={formData.webhook_url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/webhook"
                />
              </motion.div>

              <motion.div variants={fadeIn('up', 'spring', 0.5, 0.75)}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Metadata (JSON)
                </label>
                <motion.textarea
                  whileFocus={{ scale: 1.01 }}
                  name="metadata"
                  value={formData.metadata}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder='{"order_id": "123", "product": "Test Item"}'
                />
              </motion.div>

              <motion.button
                variants={fadeIn('up', 'spring', 0.55, 0.75)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading || !selectedApiKey}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Creating Session..." : "Create Payment Session"}
              </motion.button>
              
              {!selectedApiKey && (
                <p className="text-xs text-red-500 text-center">
                  ⚠️ Please enter an API key above to create a payment session
                </p>
              )}
            </form>
          </motion.div>

          {/* Result Display */}
          <motion.div
            variants={fadeIn('left', 'spring', 0.2, 0.75)}
            className="bg-white rounded-lg shadow p-6"
          >
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Session Result
            </h2>

            {sessionResult ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-4"
              >
                <motion.div 
                  whileHover={{ scale: 1.01 }}
                  className="bg-green-50 border border-green-200 rounded-lg p-4"
                >
                  <h3 className="text-md font-medium text-green-800 mb-2">
                    Payment Session Created
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium text-green-700">
                        Session ID:
                      </span>
                      <code className="ml-2 bg-green-100 px-2 py-1 rounded">
                        {sessionResult.session_id}
                      </code>
                    </div>
                    <div>
                      <span className="font-medium text-green-700">
                        Status:
                      </span>
                      <span className="ml-2 capitalize">
                        {sessionResult.status}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-green-700">
                        Amount:
                      </span>
                      <span className="ml-2">
                        {sessionResult.amount} {sessionResult.currency}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-green-700">
                        Expires At:
                      </span>
                      <span className="ml-2">
                        {new Date(sessionResult.expires_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.01 }}
                  className="bg-blue-50 border border-blue-200 rounded-lg p-4"
                >
                  <h4 className="font-medium text-blue-800 mb-2">
                    Payment URL
                  </h4>
                  <div className="bg-white border border-blue-300 rounded p-2 font-mono text-sm break-all">
                    {sessionResult.payment_url}
                  </div>
                  <div className="mt-3 flex space-x-2">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={openPaymentWidget}
                      className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                    >
                      Test Payment Widget
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => copyToClipboard(sessionResult.payment_url)}
                      className="border border-blue-300 text-blue-700 px-4 py-2 rounded text-sm hover:bg-blue-50"
                    >
                      Copy URL
                    </motion.button>
                  </div>
                </motion.div>

                <motion.div 
                  whileHover={{ scale: 1.01 }}
                  className="bg-gray-50 border border-gray-200 rounded-lg p-4"
                >
                  <h4 className="font-medium text-gray-800 mb-2">
                    Full Response
                  </h4>
                  <pre className="bg-white border border-gray-300 rounded p-3 text-xs overflow-auto max-h-40">
                    {JSON.stringify(sessionResult, null, 2)}
                  </pre>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-gray-500 py-8"
              >
                <motion.svg
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="mx-auto h-12 w-12 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </motion.svg>
                <p className="mt-2">
                  Create a payment session to see the result here
                </p>
              </motion.div>
            )}
          </motion.div>
        </motion.div>

        {/* Test Scenarios */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.3, 0.75)}
          initial="hidden"
          animate="show"
          className="mt-6 bg-white rounded-lg shadow p-6"
        >
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Test Scenarios
          </h2>
          <motion.div 
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
          >
            {[
              {
                title: "Successful Payment",
                description: "Test a successful payment flow",
                points: [
                  "• Use any phone number",
                  "• Use OTP: 123456",
                  "• Payment will be approved"
                ],
                color: "green"
              },
              {
                title: "Failed Payment",
                description: "Test a failed payment scenario",
                points: [
                  "• Use phone: +22299999999",
                  "• Use any OTP",
                  "• Payment will fail (insufficient funds)"
                ],
                color: "red"
              },
              {
                title: "Invalid OTP",
                description: "Test invalid OTP handling",
                points: [
                  "• Use any phone number",
                  "• Use wrong OTP",
                  "• Will show OTP error"
                ],
                color: "yellow"
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                variants={fadeIn('up', 'spring', index * 0.1, 0.75)}
                whileHover={{ y: -5 }}
                className={`border border-${item.color}-200 rounded-lg p-4`}
              >
                <h3 className="font-medium text-gray-900 mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  {item.description}
                </p>
                <ul className="text-xs text-gray-500 space-y-1">
                  {item.points.map((point, i) => (
                    <motion.li 
                      key={i}
                      whileHover={{ x: 5 }}
                    >
                      {point}
                    </motion.li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Integration Code Example */}
        <motion.div
          variants={fadeIn('up', 'spring', 0.4, 0.75)}
          initial="hidden"
          animate="show"
          className="mt-6 bg-white rounded-lg shadow p-6"
        >
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Integration Example
          </h2>
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="bg-gray-50 rounded-lg p-4"
          >
            <h3 className="text-sm font-medium text-gray-800 mb-2">
              JavaScript/Node.js Example
            </h3>
            <pre className="text-xs overflow-x-auto">
              {`// Create payment session
const response = await fetch('/api/payment/sessions/', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_API_KEY'
  },
  body: JSON.stringify({
    amount: 100.00,
    currency: 'MRU',
    description: 'Order #12345',
    customer_email: 'customer@example.com',
    success_url: 'https://yoursite.com/success',
    cancel_url: 'https://yoursite.com/cancel',
    webhook_url: 'https://yoursite.com/webhook'
  })
});

const session = await response.json();

// Redirect user to payment URL
window.location.href = session.payment_url;`}
            </pre>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default PaymentTest;