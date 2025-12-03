// src/pages/Documentation.jsx - Modern Professional Design
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const Documentation = () => {
  const [activeTab, setActiveTab] = useState('getting-started');
  const [language, setLanguage] = useState('en');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const translations = {
    en: {
      tabs: [
        { id: 'getting-started', label: 'Getting Started', icon: '🚀' },
        { id: 'authentication', label: 'Authentication', icon: '🔑' },
        { id: 'payment-sessions', label: 'Payment Sessions', icon: '💳' },
        { id: 'webhooks', label: 'Webhooks', icon: '🔔' },
        { id: 'examples', label: 'Code Examples', icon: '💻' },
        { id: 'best-practices', label: 'Best Practices', icon: '⭐' }
      ],
      header: {
        title: 'Developer Documentation',
        subtitle: 'Complete guide to integrate Nextremitly payment gateway'
      },
      gettingStarted: {
        title: 'Getting Started',
        overview: {
          title: 'Overview',
          content: 'Nextremitly provides a secure, reliable payment gateway for Mauritania with support for multiple wallet providers including Bankily, Sedad, Bimbank, and international options like PayPal.'
        },
        quickStart: {
          title: 'Quick Start',
          steps: [
            'Sign up for a merchant account',
            'Get your API keys from the dashboard',
            'Integrate using our SDK or direct API calls',
            'Test with sandbox environment',
            'Go live and start accepting payments'
          ]
        },
        baseUrl: {
          title: 'Base URL',
          content: 'All API requests should be made to:'
        },
        supportedCurrencies: {
          title: 'Supported Currencies',
          // currencies: ['MRU - Mauritanian Ouguiya', 'USD - US Dollar', 'EUR - Euro']
          currencies: ['MRU - Mauritanian Ouguiya'] 
        }
      },
      authentication: {
        title: 'Authentication',
        apiKeys: {
          title: 'API Keys',
          content: 'Authenticate all API requests using your secret API key in the Authorization header.'
        },
        headers: {
          title: 'Request Headers'
        },
        rateLimiting: {
          title: 'Rate Limiting',
          content: 'API requests are limited to prevent abuse:',
          limits: [
            'Test environment: 100 requests/minute',
            'Production: 1000 requests/minute',
            'Payment creation: 50 requests/minute'
          ]
        }
      },
      examples: {
        title: 'Code Examples',
        nodejs: 'Node.js',
        php: 'PHP',
        python: 'Python',
        frontend: 'Frontend'
      }
    },
    fr: {
      tabs: [
        { id: 'getting-started', label: 'Démarrage', icon: '🚀' },
        { id: 'authentication', label: 'Authentification', icon: '🔑' },
        { id: 'payment-sessions', label: 'Sessions de Paiement', icon: '💳' },
        { id: 'webhooks', label: 'Webhooks', icon: '🔔' },
        { id: 'examples', label: 'Exemples de Code', icon: '💻' },
        { id: 'best-practices', label: 'Bonnes Pratiques', icon: '⭐' }
      ],
      header: {
        title: 'Documentation Développeur',
        subtitle: 'Guide complet pour intégrer la passerelle de paiement Nextremitly'
      },
      gettingStarted: {
        title: 'Démarrage',
        overview: {
          title: 'Aperçu',
          content: 'Nextremitly fournit une passerelle de paiement sécurisée et fiable pour la Mauritanie avec support pour plusieurs fournisseurs de portefeuille.'
        },
        quickStart: {
          title: 'Démarrage Rapide',
          steps: [
            'Inscrivez-vous pour un compte marchand',
            'Obtenez vos clés API depuis le tableau de bord',
            'Intégrez en utilisant notre SDK ou appels API directs',
            'Testez avec environnement sandbox',
            'Passez en production et acceptez les paiements'
          ]
        },
        baseUrl: {
          title: 'URL de Base',
          content: 'Toutes les requêtes API doivent être envoyées à :'
        },
        supportedCurrencies: {
          title: 'Devises Supportées',
          currencies: ['MRU - Ouguiya mauritanienne', 'USD - Dollar américain', 'EUR - Euro']
        }
      },
      authentication: {
        title: 'Authentification',
        apiKeys: {
          title: 'Clés API',
          content: 'Authentifiez toutes les requêtes API en utilisant votre clé API secrète dans l\'en-tête Authorization.'
        },
        headers: {
          title: 'En-têtes de Requête'
        },
        rateLimiting: {
          title: 'Limitation de Débit',
          content: 'Les requêtes API sont limitées pour prévenir les abus :',
          limits: [
            'Environnement test : 100 requêtes/minute',
            'Production : 1000 requêtes/minute',
            'Création de paiement : 50 requêtes/minute'
          ]
        }
      },
      examples: {
        title: 'Exemples de Code',
        nodejs: 'Node.js',
        php: 'PHP',
        python: 'Python',
        frontend: 'Frontend'
      }
    }
  };

  const t = translations[language];

  const CodeBlock = ({ code, language = 'javascript' }) => (
    <div className="bg-gray-900 rounded-xl p-6 overflow-x-auto">
      <div className="flex items-center justify-between mb-4">
        <span className="text-gray-400 text-sm font-mono">{language}</span>
        <button
          onClick={() => navigator.clipboard.writeText(code)}
          className="text-gray-400 hover:text-white transition-colors"
        >
          📋
        </button>
      </div>
      <pre className="text-gray-100 text-sm leading-relaxed font-mono">
        {code}
      </pre>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <section className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between">
            <div className="flex-1">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl md:text-4xl font-bold mb-4"
              >
                {t.header.title}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="text-xl text-blue-100 mb-6"
              >
                {t.header.subtitle}
              </motion.p>
              <div className="flex flex-wrap gap-3">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-1 text-sm">
                  🚀 Easy Integration
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-1 text-sm">
                  🔒 Secure & Reliable
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-1 text-sm">
                  💳 Multi-Wallet Support
                </div>
              </div>
            </div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="mt-6 lg:mt-0 flex items-center space-x-4"
            >
              <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                <button
                  onClick={() => setLanguage('en')}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    language === 'en' 
                      ? 'bg-white text-blue-600' 
                      : 'text-white hover:bg-white/20'
                  }`}
                >
                  EN
                </button>
                <button
                  onClick={() => setLanguage('fr')}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    language === 'fr' 
                      ? 'bg-white text-blue-600' 
                      : 'text-white hover:bg-white/20'
                  }`}
                >
                  FR
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Mobile Menu Button */}
          <div className="lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="w-full bg-white rounded-xl p-4 shadow-lg flex items-center justify-between"
            >
              <span className="font-semibold text-gray-900">
                {t.tabs.find(tab => tab.id === activeTab)?.label}
              </span>
              <span className="text-gray-500">
                {mobileMenuOpen ? '▲' : '▼'}
              </span>
            </button>
          </div>

          {/* Sidebar */}
          <AnimatePresence>
            {(mobileMenuOpen || window.innerWidth >= 1024) && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="lg:w-80 flex-shrink-0"
              >
                <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-8">
                  <nav className="space-y-2">
                    {t.tabs.map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => {
                          setActiveTab(tab.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 flex items-center space-x-3 ${
                          activeTab === tab.id
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                        }`}
                      >
                        <span className="text-lg">{tab.icon}</span>
                        <span>{tab.label}</span>
                      </button>
                    ))}
                  </nav>

                  <div className="mt-8 pt-6 border-t border-gray-200">
                    <h3 className="text-sm font-semibold text-gray-900 mb-3">Resources</h3>
                    <div className="space-y-2">
                      <Link
                        to="/about"
                        className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                      >
                        <span>📚</span>
                        <span>About Nextremitly</span>
                      </Link>
                      <Link
                        to="/contact"
                        className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                      >
                        <span>💬</span>
                        <span>Support & Contact</span>
                      </Link>
                      <a
                        href="#"
                        className="flex items-center space-x-3 px-4 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                      >
                        <span>📱</span>
                        <span>Mobile SDK</span>
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
              {/* Content Header */}
              <div className="border-b border-gray-200 px-6 py-4 bg-gray-50">
                <h2 className="text-xl font-semibold text-gray-900">
                  {t[activeTab]?.title || t.gettingStarted.title}
                </h2>
              </div>

              <div className="p-6 lg:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* Getting Started */}
                    {activeTab === 'getting-started' && (
                      <div className="space-y-8">
                        <section>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            {t.gettingStarted.overview.title}
                          </h3>
                          <p className="text-gray-600 leading-relaxed">
                            {t.gettingStarted.overview.content}
                          </p>
                        </section>

                        <section>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            {t.gettingStarted.quickStart.title}
                          </h3>
                          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
                            <ol className="space-y-3">
                              {t.gettingStarted.quickStart.steps.map((step, index) => (
                                <li key={index} className="flex items-start space-x-3">
                                  <span className="w-6 h-6 bg-blue-600 text-white rounded-full text-sm flex items-center justify-center flex-shrink-0 mt-0.5">
                                    {index + 1}
                                  </span>
                                  <span className="text-gray-700">{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>
                        </section>

                        <section>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            {t.gettingStarted.baseUrl.title}
                          </h3>
                          <div className="bg-gray-900 rounded-xl p-4">
                            <code className="text-green-400 font-mono text-sm">
                              https://api.nextremitly.com/v1
                            </code>
                          </div>
                          <p className="text-gray-600 mt-2 text-sm">
                            {t.gettingStarted.baseUrl.content}
                          </p>
                        </section>

                        <section>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            {t.gettingStarted.supportedCurrencies.title}
                          </h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            {t.gettingStarted.supportedCurrencies.currencies.map((currency, index) => (
                              <div key={index} className="bg-gray-50 rounded-lg p-4 text-center">
                                <div className="text-gray-900 font-medium">{currency}</div>
                              </div>
                            ))}
                          </div>
                        </section>
                      </div>
                    )}

                    {/* Authentication */}
                    {activeTab === 'authentication' && (
                      <div className="space-y-8">
                        <section>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            {t.authentication.apiKeys.title}
                          </h3>
                          <p className="text-gray-600 leading-relaxed mb-6">
                            {t.authentication.apiKeys.content}
                          </p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
                              <h4 className="font-semibold text-yellow-800 mb-2">Test Environment</h4>
                              <p className="text-yellow-700 text-sm">
                                Use for development and testing
                              </p>
                              <code className="text-yellow-800 text-xs mt-2 block">
                                nxt_test_sk_...
                              </code>
                            </div>
                            <div className="bg-green-50 border border-green-200 rounded-xl p-4">
                              <h4 className="font-semibold text-green-800 mb-2">Production</h4>
                              <p className="text-green-700 text-sm">
                                Use for live transactions
                              </p>
                              <code className="text-green-800 text-xs mt-2 block">
                                nxt_live_sk_...
                              </code>
                            </div>
                          </div>

                          <h4 className="font-semibold text-gray-900 mb-3">
                            {t.authentication.headers.title}
                          </h4>
                          <CodeBlock
                            code={`Authorization: Bearer YOUR_SECRET_KEY\nContent-Type: application/json\nAccept: application/json`}
                            language="http"
                          />
                        </section>

                        <section>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            {t.authentication.rateLimiting.title}
                          </h3>
                          <p className="text-gray-600 mb-4">
                            {t.authentication.rateLimiting.content}
                          </p>
                          <div className="bg-gray-50 rounded-xl p-6">
                            <ul className="space-y-2">
                              {t.authentication.rateLimiting.limits.map((limit, index) => (
                                <li key={index} className="flex items-center space-x-3">
                                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                                  <span className="text-gray-700">{limit}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </section>
                      </div>
                    )}

                    {/* Payment Sessions */}
                    {activeTab === 'payment-sessions' && (
                      <div className="space-y-8">
                        <section>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Create Payment Session
                          </h3>
                          <p className="text-gray-600 mb-6">
                            Create a new payment session when a customer is ready to pay.
                          </p>

                          <CodeBlock
                            code={`// Create payment session
POST /v1/payment/sessions

{
  "amount": 100.00,
  "currency": "MRU",
  "description": "Order #12345",
  "customer_email": "customer@example.com",
  "customer_phone": "+22212345678",
  "success_url": "https://yoursite.com/success",
  "cancel_url": "https://yoursite.com/cancel",
  "metadata": {
    "order_id": "12345"
  }
}`}
                            language="javascript"
                          />

                          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-xl p-4">
                            <h4 className="font-semibold text-blue-800 mb-2">Response</h4>
                            <CodeBlock
                              code={`{
  "session_id": "sess_123456789",
  "payment_url": "https://pay.nextremitly.com/sess_123456789",
  "status": "pending",
  "expires_at": "2024-01-01T12:00:00Z"
}`}
                              language="javascript"
                            />
                          </div>
                        </section>
                      </div>
                    )}

                    {/* Webhooks */}
                    {activeTab === 'webhooks' && (
                      <div className="space-y-8">
                        <section>
                          <h3 className="text-lg font-semibold text-gray-900 mb-4">
                            Webhook Events
                          </h3>
                          <p className="text-gray-600 mb-6">
                            Receive real-time notifications about payment status changes.
                          </p>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            {[
                              { event: 'payment.completed', description: 'Payment successfully completed' },
                              { event: 'payment.failed', description: 'Payment failed or was cancelled' },
                              { event: 'payment.pending', description: 'Payment is being processed' },
                              { event: 'refund.processed', description: 'Refund has been processed' }
                            ].map((webhook, index) => (
                              <div key={index} className="bg-gray-50 rounded-lg p-4">
                                <div className="font-mono text-sm text-gray-900 mb-1">
                                  {webhook.event}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {webhook.description}
                                </div>
                              </div>
                            ))}
                          </div>

                          <CodeBlock
                            code={`// Webhook payload example
{
  "event": "payment.completed",
  "session_id": "sess_123456789",
  "amount": 100.00,
  "currency": "MRU",
  "transaction_id": "txn_987654321",
  "completed_at": "2024-01-01T12:05:00Z"
}`}
                            language="javascript"
                          />
                        </section>
                      </div>
                    )}

                    {/* Code Examples */}
                    {activeTab === 'examples' && (
                      <div className="space-y-8">
                        <section>
                          <h3 className="text-lg font-semibold text-gray-900 mb-6">
                            {t.examples.title}
                          </h3>

                          <div className="space-y-8">
                            {/* Node.js */}
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-4">{t.examples.nodejs}</h4>
                              <CodeBlock
                                code={`const axios = require('axios');

// Create payment session
async function createPaymentSession(amount, email, description) {
  try {
    const response = await axios.post(
      'https://api.nextremitly.com/v1/payment/sessions',
      {
        amount: amount,
        currency: 'MRU',
        description: description,
        customer_email: email,
        success_url: 'https://yoursite.com/success',
        cancel_url: 'https://yoursite.com/cancel'
      },
      {
        headers: {
          'Authorization': \`Bearer \${process.env.NEXTREMITLY_SECRET_KEY}\`,
          'Content-Type': 'application/json'
        }
      }
    );
    return response.data;
  } catch (error) {
    console.error('Payment session creation failed:', error.response.data);
    throw error;
  }
}

// Usage
const session = await createPaymentSession(100.00, 'customer@example.com', 'Order #123');`}
                                language="javascript"
                              />
                            </div>

                            {/* PHP */}
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-4">{t.examples.php}</h4>
                              <CodeBlock
                                code={`<?php

function createPaymentSession($amount, $email, $description) {
    $data = [
        'amount' => $amount,
        'currency' => 'MRU',
        'description' => $description,
        'customer_email' => $email,
        'success_url' => 'https://yoursite.com/success',
        'cancel_url' => 'https://yoursite.com/cancel'
    ];

    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, 'https://api.nextremitly.com/v1/payment/sessions');
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
    curl_setopt($ch, CURLOPT_POST, 1);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        'Authorization: Bearer ' . $_ENV['NEXTREMITLY_SECRET_KEY'],
        'Content-Type: application/json'
    ]);

    $response = curl_exec($ch);
    curl_close($ch);

    return json_decode($response, true);
}

// Usage
$session = createPaymentSession(100.00, 'customer@example.com', 'Order #123');
?>`}
                                language="php"
                              />
                            </div>

                            {/* Frontend */}
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-4">{t.examples.frontend}</h4>
                              <CodeBlock
                                code={`// Frontend integration example
async function initiatePayment(amount, description) {
  try {
    // Call your backend to create payment session
    const response = await fetch('/api/create-payment', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amount,
        description: description
      })
    });

    const session = await response.json();
    
    // Redirect to Nextremitly payment page
    window.location.href = session.payment_url;
    
  } catch (error) {
    console.error('Payment initiation failed:', error);
    alert('Payment initiation failed. Please try again.');
  }
}

// Or open in popup
function openPaymentPopup(paymentUrl) {
  const popup = window.open(
    paymentUrl,
    'nextremitly-payment',
    'width=600,height=700,scrollbars=yes'
  );
}`}
                                language="javascript"
                              />
                            </div>
                          </div>
                        </section>
                      </div>
                    )}

                    {/* Best Practices */}
                    {activeTab === 'best-practices' && (
                      <div className="space-y-8">
                        <section>
                          <h3 className="text-lg font-semibold text-gray-900 mb-6">
                            Security Best Practices
                          </h3>
                          
                          <div className="space-y-6">
                            {[
                              {
                                title: "Protect Your API Keys",
                                description: "Never expose secret keys in client-side code. Always keep them secure on your server.",
                                icon: "🔐"
                              },
                              {
                                title: "Verify Webhook Signatures",
                                description: "Always verify webhook signatures to ensure they come from Nextremitly.",
                                icon: "✅"
                              },
                              {
                                title: "Use HTTPS",
                                description: "Always use HTTPS in production to encrypt data in transit.",
                                icon: "🔒"
                              },
                              {
                                title: "Handle Errors Gracefully",
                                description: "Implement proper error handling for failed payments and network issues.",
                                icon: "⚠️"
                              }
                            ].map((practice, index) => (
                              <div key={index} className="flex items-start space-x-4 p-4 bg-gray-50 rounded-xl">
                                <div className="text-2xl flex-shrink-0">{practice.icon}</div>
                                <div>
                                  <h4 className="font-semibold text-gray-900 mb-1">
                                    {practice.title}
                                  </h4>
                                  <p className="text-gray-600 text-sm">
                                    {practice.description}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </section>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Quick Help Section */}
            <div className="mt-8 bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-8 text-white">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Need Help?</h3>
                <p className="text-blue-100 mb-6">
                  Our support team is here to help you with integration and any questions.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    to="/contact"
                    className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
                  >
                    Contact Support
                  </Link>
                  <button className="border-2 border-white text-white px-6 py-3 rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors">
                    Join Discord
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Documentation;