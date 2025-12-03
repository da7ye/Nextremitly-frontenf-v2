// Home.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { paymentService } from '../api/payment';
import Alert from '../components/ui/Alert';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MotionDiv,
  MotionButton,
  MotionLink,
  staggerContainer,
  fadeIn,
  textVariant 
} from '../utils/motion';

// Updated Home.jsx with Framer Motion animations
const HomeScreen = () => {
  const { user, isAuthenticated } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showServiceMessage, setShowServiceMessage] = useState(false);
  const [serviceMessage, setServiceMessage] = useState('');

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchDashboardData();
    } else {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = user.user_type === 'merchant' 
        ? await paymentService.getMerchantDashboard()
        : await paymentService.getBuyerDashboard();
      
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Use mock data as fallback
      setDashboardData(getMockData());
    } finally {
      setLoading(false);
    }
  };

  const getMockData = () => {
    if (user?.user_type === 'merchant') {
      return {
        total_revenue: 12500.75,
        daily_revenue: 450.25,
        pending_amount: 1200.50,
        active_wallets_count: 5,
        total_transactions: 156,
        successful_transactions: 142,
        recent_transactions: [
          {
            transaction_id: 'txn_001',
            description: 'Paiement en ligne',
            amount: 125.99,
            currency: 'MRU',
            status: 'completed',
            created_at: '2023-12-15T10:30:00Z',
            sender_wallet_provider_name: 'Bankily'
          },
          {
            transaction_id: 'txn_002',
            description: 'Abonnement mensuel',
            amount: 29.99,
            currency: 'MRU',
            status: 'pending',
            created_at: '2023-12-14T14:45:00Z',
            sender_wallet_provider_name: 'PayPal'
          }
        ]
      };
    } else {
      return {
        total_received: 8500.25,
        total_spent: 3200.75,
        completed_transactions: 45,
        pending_transactions: 3,
        recent_transactions: [
          {
            transaction_id: 'txn_001',
            description: 'Achat en ligne',
            amount: -125.99,
            currency: 'MRU',
            status: 'completed',
            created_at: '2023-12-15T10:30:00Z',
            sender_wallet_provider_name: 'Bankily'
          },
          {
            transaction_id: 'txn_002',
            description: 'Reçu de paiement',
            amount: 200.00,
            currency: 'MRU',
            status: 'completed',
            created_at: '2023-12-14T14:45:00Z',
            sender_wallet_provider_name: 'Sedad'
          }
        ]
      };
    }
  };

  const handleServiceClick = (serviceName) => {
    setServiceMessage(`Le service "${serviceName}" sera bientôt disponible !`);
    setShowServiceMessage(true);
    
    // Auto hide after 3 seconds
    setTimeout(() => {
      setShowServiceMessage(false);
    }, 3000);
  };

  if (!isAuthenticated) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen bg-gray-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Hero Section */}
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="text-center"
          >
            <motion.h1 
              variants={textVariant(0.1)}
              className="text-4xl font-bold text-gray-900 sm:text-6xl"
            >
              <span className="text-blue-600">Next</span>
              <span className="text-green-600">remitly</span>
            </motion.h1>
            
            <motion.p 
              variants={textVariant(0.2)}
              className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto"
            >
              Simplify your online payments with our secure payment gateway. 
              Accept payments from multiple wallets and banks across Mauritania.
            </motion.p>
            
            <motion.div 
              variants={textVariant(0.3)}
              className="mt-10 flex justify-center gap-4"
            >
              <Link
                to="/register"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
              >
                Get Started
              </Link>
              <Link
                to="/login"
                className="border border-gray-300 text-gray-700 px-8 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Sign In
              </Link>
            </motion.div>
          </motion.div>

          {/* Features */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-20"
          >
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              Why Choose Nextremitly?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: (
                    <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                  ),
                  title: "Multiple Wallets",
                  description: "Support for Bankily, Sedad, Bimbank, PayPal, and more",
                  bgColor: "bg-blue-100"
                },
                {
                  icon: (
                    <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  ),
                  title: "Secure Payments",
                  description: "Bank-level security with OTP verification",
                  bgColor: "bg-green-100"
                },
                {
                  icon: (
                    <svg className="w-8 h-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  ),
                  title: "Easy Integration",
                  description: "Simple API integration for your ecommerce platform",
                  bgColor: "bg-purple-100"
                }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  variants={fadeIn('right', 'spring', index * 0.1, 0.75)}
                  className="text-center"
                >
                  <motion.div 
                    whileHover={{ scale: 1.05 }}
                    className={`${feature.bgColor} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}
                  >
                    {feature.icon}
                  </motion.div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  if (loading) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-gray-50 flex items-center justify-center"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
          className="rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"
        ></motion.div>
      </motion.div>
    );
  }

  const userType = user?.user_type;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gray-50"
    >
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {/* Service Availability Message */}
      <AnimatePresence>
        {showServiceMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50"
          >
            <div className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="font-medium">{serviceMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="mx-auto px-4 sm:px-6 lg:px-30 py-6">
        {/* Welcome Banner */}
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 mb-6"
        >
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-4 md:mb-0">
              <h1 className="text-2xl font-bold text-white">
                Bienvenue, {user?.email} {userType === 'merchant' ? '(Marchand)' : '(Personnel)'}
              </h1>
              <p className="mt-1 text-blue-100">
                {userType === 'merchant'
                  ? 'Votre tableau de bord de passerelle de paiement avec suivi des transactions en temps réel'
                  : 'Gérez vos paiements et transactions avec différents portefeuilles'}
              </p>
            </div>
            <div className="flex space-x-3">
              {userType === 'merchant' ? (
                <>
                  <motion.div whileHover={{ scale: 1.05 }}>
                    <Link
                      to="/test-payment"
                      className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50"
                    >
                      Test Payment
                    </Link>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.05 }}>
                    <Link
                      to="/wallets"
                      className="bg-blue-700 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-800"
                    >
                      Manage Wallets
                    </Link>
                  </motion.div>
                </>
              ) : (
                <>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    onClick={() => handleServiceClick("Envoyer de l'argent")}
                    className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50"
                  >
                    Envoyer de l'argent
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    onClick={() => handleServiceClick("Demander un paiement")}
                    className="bg-blue-700 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-800"
                  >
                    Demander un paiement
                  </motion.button>
                </>
              )}
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6"
        >
          {[
            {
              title: userType === 'merchant' ? 'Revenu Total' : 'Argent Reçu',
              value: userType === 'merchant' 
                ? `${dashboardData?.total_revenue?.toFixed(2) || '0.00'} MRU`
                : `${dashboardData?.total_received?.toFixed(2) || '0.00'} MRU`,
              change: "12,5% par rapport au mois dernier",
              icon: (
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              bgColor: "bg-blue-100",
              changeColor: "text-green-600"
            },
            {
              title: userType === 'merchant' ? 'Revenu du Jour' : 'Argent Envoyé',
              value: userType === 'merchant' 
                ? `${dashboardData?.daily_revenue?.toFixed(2) || '0.00'} MRU`
                : `${dashboardData?.total_spent?.toFixed(2) || '0.00'} MRU`,
              change: userType === 'merchant' 
                ? `${dashboardData?.successful_transactions || 0} transactions`
                : `${dashboardData?.completed_transactions || 0} transactions`,
              icon: (
                <svg className={`h-6 w-6 ${userType === 'merchant' ? "text-green-600" : "text-orange-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              ),
              bgColor: userType === 'merchant' ? "bg-green-100" : "bg-orange-100",
              changeColor: "text-gray-500"
            },
            {
              title: "Transactions en Attente",
              value: userType === 'merchant' 
                ? `${dashboardData?.pending_amount?.toFixed(2) || '0.00'} MRU`
                : dashboardData?.pending_transactions || 0,
              change: userType === 'merchant' 
                ? 'En attente de confirmation OTP' 
                : 'En attente de votre confirmation',
              icon: (
                <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              bgColor: "bg-yellow-100",
              changeColor: "text-gray-500"
            },
            // {
            //   title: "Portefeuilles Actifs",
            //   value: userType === 'merchant' 
            //     ? `${dashboardData?.active_wallets_count || 0} intégrés`
            //     : '3 connectés',
            //   change: userType === 'merchant' 
            //     ? 'Bankily, PayPal, Stripe, Sedad, MTN' 
            //     : 'Bankily, PayPal, Sedad',
            //   icon: (
            //     <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            //       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
            //     </svg>
            //   ),
            //   bgColor: "bg-purple-100",
            //   changeColor: "text-gray-500"
            // }
          ].map((stat, index) => (
            <motion.div
              key={index}
              variants={fadeIn('right', 'spring', index * 0.1, 0.75)}
              className="bg-white rounded-lg shadow p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                  <p className="mt-1 text-2xl font-semibold text-gray-900">
                    {stat.value}
                  </p>
                  <p className={`mt-1 text-sm ${stat.changeColor} flex items-center`}>
                    {index === 0 && (
                      <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                      </svg>
                    )}
                    {stat.change}
                  </p>
                </div>
                <motion.div 
                  whileHover={{ rotate: 10 }}
                  className={`${stat.bgColor} p-3 rounded-full`}
                >
                  {stat.icon}
                </motion.div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Quick Stats */}
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6"
        >
          {[
            {
              icon: (
                <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
              title: "Statut de Vérification",
              value: user?.is_verified ? 'Vérifié' : 'En attente',
              color: "text-green-600",
              bgColor: "bg-green-100"
            },
            {
              icon: (
                <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ),
              title: "Statut du Compte",
              value: "Actif",
              color: "text-blue-600",
              bgColor: "bg-blue-100"
            },
            {
              icon: (
                <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              ),
              title: userType === 'merchant' ? 'Total Transactions' : 'Transactions Complétées',
              value: userType === 'merchant' 
                ? `${dashboardData?.total_transactions || 0}`
                : `${dashboardData?.completed_transactions || 0}`,
              color: "text-indigo-600",
              bgColor: "bg-indigo-100"
            }
          ].map((stat, index) => (
            <motion.div
              key={index}
              variants={fadeIn('up', 'spring', index * 0.1, 0.75)}
              className="bg-white rounded-lg shadow p-4 flex items-center"
            >
              <div className={`${stat.bgColor} p-2 rounded-full mr-3`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className={`text-sm font-medium ${stat.color}`}>
                  {stat.value}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Recent Transactions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-lg shadow overflow-hidden mb-6"
        >
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">Transactions Récentes</h2>
            <div className="flex space-x-2">
              <motion.div whileHover={{ scale: 1.05 }}>
                <Link
                  to="/history"
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Voir tout
                </Link>
              </motion.div>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {dashboardData?.recent_transactions?.slice(0, 5).map((transaction, index) => (
              <motion.div 
                key={transaction.transaction_id || index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div className="flex items-center">
                  <motion.div 
                    whileHover={{ scale: 1.1 }}
                    className={`p-3 rounded-full mr-4 ${
                      transaction.status === 'completed' ? 'bg-green-100' : 
                      transaction.status === 'pending' ? 'bg-yellow-100' : 
                      'bg-blue-100'
                    }`}
                  >
                    <svg className={`h-6 w-6 ${
                      transaction.status === 'completed' ? 'text-green-600' : 
                      transaction.status === 'pending' ? 'text-yellow-600' : 
                      'text-blue-600'
                    }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </motion.div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                    <div className="flex items-center mt-1">
                      <p className="text-xs text-gray-500 mr-2">
                        {new Date(transaction.created_at).toLocaleDateString()}
                      </p>
                      <motion.span 
                        whileHover={{ scale: 1.05 }}
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
                      >
                        {transaction.sender_wallet_provider_name || 'Unknown'}
                      </motion.span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${
                    transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {parseFloat(transaction.amount) > 0 ? '+' : ''}{parseFloat(transaction.amount || 0).toFixed(2)} {transaction.currency}
                  </p>
                  <motion.span 
                    whileHover={{ scale: 1.05 }}
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      transaction.status === 'completed' ? 'bg-green-100 text-green-800' : 
                      transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                      'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {transaction.status === 'completed' ? 'Complété' :
                     transaction.status === 'pending' ? 'En attente' : 'En traitement'}
                  </motion.span>
                </div>
              </motion.div>
            )) || (
              <div className="px-6 py-8 text-center text-gray-500">
                <p>Aucune transaction récente</p>
              </div>
            )}
          </div>
          <div className="px-6 py-4 bg-gray-50 text-center border-t border-gray-200">
            <motion.div whileHover={{ scale: 1.05 }}>
              <Link
                to="/history"
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Voir toutes les transactions →
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          animate="show"
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"
        >
          {userType === 'merchant' ? (
            <>
              <motion.div variants={fadeIn('right', 'spring', 0.1, 0.75)}>
                <Link
                  to="/test-payment"
                  className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors"
                >
                  <motion.div 
                    whileHover={{ scale: 1.1 }}
                    className="bg-blue-100 p-3 rounded-full mb-2"
                  >
                    <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </motion.div>
                  <span className="text-sm font-medium text-gray-700">Test Payment</span>
                </Link>
              </motion.div>
              <motion.div variants={fadeIn('right', 'spring', 0.2, 0.75)}>
                <Link
                  to="/api-keys"
                  className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors"
                >
                  <motion.div 
                    whileHover={{ scale: 1.1 }}
                    className="bg-green-100 p-3 rounded-full mb-2"
                  >
                    <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                    </svg>
                  </motion.div>
                  <span className="text-sm font-medium text-gray-700">API Keys</span>
                </Link>
              </motion.div>
            </>
          ) : (
            <>
              <motion.div variants={fadeIn('right', 'spring', 0.1, 0.75)}>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  onClick={() => handleServiceClick("Envoyer de l'argent")}
                  className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors w-full"
                >
                  <div className="bg-blue-100 p-3 rounded-full mb-2">
                    <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-gray-700">Envoyer de l'argent</span>
                </motion.button>
              </motion.div>
              <motion.div variants={fadeIn('right', 'spring', 0.2, 0.75)}>
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  onClick={() => handleServiceClick("Demander un paiement")}
                  className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors w-full"
                >
                  <div className="bg-green-100 p-3 rounded-full mb-2">
                    <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                  </div>
                  <span className="text-sm font-medium text-gray-700">Demander un paiement</span>
                </motion.button>
              </motion.div>
            </>
          )}
          
          <motion.div variants={fadeIn('right', 'spring', 0.3, 0.75)}>
          
            <Link
                  onClick={() => handleServiceClick("My wallets")}
              // to="/wallets"
              className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors"
            >
              <motion.div 
                whileHover={{ scale: 1.1 }}
                className="bg-purple-100 p-3 rounded-full mb-2"
              >
                <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </motion.div>
              <span className="text-sm font-medium text-gray-700">
                {userType === 'merchant' ? 'Manage Wallets' : 'My Wallets'}
              </span>
            </Link>
          </motion.div>
          
          <motion.div variants={fadeIn('right', 'spring', 0.4, 0.75)}>
            <Link
              to="/profile"
              className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors"
            >
              <motion.div 
                whileHover={{ scale: 1.1 }}
                className="bg-yellow-100 p-3 rounded-full mb-2"
              >
                <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </motion.div>
              <span className="text-sm font-medium text-gray-700">Paramètres</span>
            </Link>
          </motion.div>
        </motion.div>
      </main>
    </motion.div>
  );
};

export default HomeScreen;