// src/pages/PaymentTest.jsx
import React, { useState, useEffect } from "react";
import { paymentService } from "../api/payment";
import { useAuth } from "../contexts.jsx/AuthContext";
import Alert from "../components/ui/Alert";

const PaymentTest = () => {
  const { user } = useAuth();
  const [apiKeys, setApiKeys] = useState([]);
  const [selectedApiKey, setSelectedApiKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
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
      console.error("Error fetching API keys:", error);
      setApiKeys([]);
    }
  };

  // Add a function to handle when a key is created from the API Keys page:
  useEffect(() => {
    // Listen for newly created API keys from localStorage or other components
    const handleStorageChange = () => {
      const newKey = localStorage.getItem("newApiKey");
      if (newKey) {
        const keyData = JSON.parse(newKey);
        setRecentlyCreatedKeys((prev) => [...prev, keyData]);
        localStorage.removeItem("newApiKey"); // Clean up
        fetchApiKeys(); // Refresh the list
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedApiKey) {
      setError("Please select an API key");
      return;
    }

    setLoading(true);
    setError(null);
    setSessionResult(null);

    try {
      // Parse metadata
      let metadata = {};
      if (formData.metadata.trim()) {
        try {
          metadata = JSON.parse(formData.metadata);
        } catch (e) {
          setError("Invalid JSON in metadata field");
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

      const response = await paymentService.createPaymentSession(
        paymentData,
        selectedApiKey
      );
      setSessionResult(response.data);
      setSuccess("Payment session created successfully!");
    } catch (error) {
      setError(
        error.response?.data?.error || "Failed to create payment session"
      );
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
    }
  };

  if (user?.user_type !== "merchant") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Access Denied
          </h2>
          <p className="text-gray-600">
            This page is only accessible to merchants.
          </p>
        </div>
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
              <h1 className="text-2xl font-bold text-white">
                Payment Integration Test
              </h1>
              <p className="mt-1 text-blue-100">
                Test your payment integration with simulated transactions
              </p>
            </div>
          </div>
        </div>

        {error && (
          <Alert type="error" message={error} onClose={() => setError(null)} />
        )}
        {success && (
          <Alert
            type="success"
            message={success}
            onClose={() => setSuccess(null)}
          />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Test Form */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Create Test Payment Session
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Temporary solution - add this above your dropdown in PaymentTest.jsx: */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Or paste API key directly:
                </label>
                <input
                  type="text"
                  value={selectedApiKey}
                  onChange={(e) => setSelectedApiKey(e.target.value)}
                  placeholder="Paste your API key here (nxt_test_...)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
              

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Amount
                  </label>
                  <input
                    type="number"
                    name="amount"
                    value={formData.amount}
                    onChange={handleChange}
                    step="0.01"
                    min="0.01"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Currency
                  </label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="MRU">MRU - Mauritanian Ouguiya</option>
                    <option value="USD">USD - US Dollar</option>
                    <option value="EUR">EUR - Euro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Payment description"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Email
                  </label>
                  <input
                    type="email"
                    name="customer_email"
                    value={formData.customer_email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="customer@example.com"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Customer Phone
                  </label>
                  <input
                    type="tel"
                    name="customer_phone"
                    value={formData.customer_phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    placeholder="+22212345678"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Success URL
                </label>
                <input
                  type="url"
                  name="success_url"
                  value={formData.success_url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/success"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cancel URL
                </label>
                <input
                  type="url"
                  name="cancel_url"
                  value={formData.cancel_url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/cancel"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Webhook URL
                </label>
                <input
                  type="url"
                  name="webhook_url"
                  value={formData.webhook_url}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="https://example.com/webhook"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Metadata (JSON)
                </label>
                <textarea
                  name="metadata"
                  value={formData.metadata}
                  onChange={handleChange}
                  rows="3"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder='{"order_id": "123", "product": "Test Item"}'
                />
              </div>

              <button
                type="submit"
                disabled={loading || apiKeys.length === 0}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? "Creating Session..." : "Create Payment Session"}
              </button>
            </form>
          </div>

          {/* Result Display */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Session Result
            </h2>

            {sessionResult ? (
              <div className="space-y-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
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
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-800 mb-2">
                    Payment URL
                  </h4>
                  <div className="bg-white border border-blue-300 rounded p-2 font-mono text-sm break-all">
                    {sessionResult.payment_url}
                  </div>
                  <div className="mt-3 flex space-x-2">
                    <button
                      onClick={openPaymentWidget}
                      className="bg-blue-600 text-white px-4 py-2 rounded text-sm hover:bg-blue-700"
                    >
                      Test Payment Widget
                    </button>
                    <button
                      onClick={() =>
                        navigator.clipboard.writeText(sessionResult.payment_url)
                      }
                      className="border border-blue-300 text-blue-700 px-4 py-2 rounded text-sm hover:bg-blue-50"
                    >
                      Copy URL
                    </button>
                  </div>
                </div>

                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <h4 className="font-medium text-gray-800 mb-2">
                    Full Response
                  </h4>
                  <pre className="bg-white border border-gray-300 rounded p-3 text-xs overflow-auto max-h-40">
                    {JSON.stringify(sessionResult, null, 2)}
                  </pre>
                </div>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-8">
                <svg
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
                </svg>
                <p className="mt-2">
                  Create a payment session to see the result here
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Test Scenarios */}
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Test Scenarios
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">
                Successful Payment
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                Test a successful payment flow
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• Use any phone number</li>
                <li>• Use OTP: 123456</li>
                <li>• Payment will be approved</li>
              </ul>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Failed Payment</h3>
              <p className="text-sm text-gray-600 mb-3">
                Test a failed payment scenario
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• Use phone: +22299999999</li>
                <li>• Use any OTP</li>
                <li>• Payment will fail (insufficient funds)</li>
              </ul>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Invalid OTP</h3>
              <p className="text-sm text-gray-600 mb-3">
                Test invalid OTP handling
              </p>
              <ul className="text-xs text-gray-500 space-y-1">
                <li>• Use any phone number</li>
                <li>• Use wrong OTP</li>
                <li>• Will show OTP error</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Integration Code Example */}
        <div className="mt-6 bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Integration Example
          </h2>
          <div className="bg-gray-50 rounded-lg p-4">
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentTest;
