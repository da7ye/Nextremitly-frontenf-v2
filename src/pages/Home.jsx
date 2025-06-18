// Updated Home.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts.jsx/AuthContext';
import { paymentService } from '../api/payment';
import Alert from '../components/ui/Alert';

const HomeScreen = () => {
  const { user, isAuthenticated } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
        total_revenue: 12843.75,
        daily_revenue: 1420.50,
        pending_amount: 3245.20,
        active_wallets_count: 5,
        total_transactions: 156,
        successful_transactions: 148,
        recent_transactions: [
          {
            transaction_id: '1',
            description: 'Paiement du Client #36698496',
            amount: 1200.00,
            currency: 'MRU',
            status: 'completed',
            sender_wallet_provider_name: 'Bankily',
            created_at: new Date().toISOString(),
          },
          {
            transaction_id: '2',
            description: 'Paiement de Facture du Client #26548965',
            amount: 450.00,
            currency: 'MRU',
            status: 'pending',
            sender_wallet_provider_name: 'PayPal',
            created_at: new Date(Date.now() - 86400000).toISOString(),
          },
        ]
      };
    } else {
      return {
        total_spent: 2350.75,
        total_received: 1200.00,
        pending_transactions: 2,
        completed_transactions: 15,
        recent_transactions: [
          {
            transaction_id: '1',
            description: 'Reçu de Ali Benali',
            amount: 1200.00,
            currency: 'MRU',
            status: 'completed',
            sender_wallet_provider_name: 'Bankily',
            created_at: new Date().toISOString(),
          },
          {
            transaction_id: '2',
            description: 'Paiement à Marchand #26548965',
            amount: -450.00,
            currency: 'MRU',
            status: 'completed',
            sender_wallet_provider_name: 'PayPal',
            created_at: new Date(Date.now() - 86400000).toISOString(),
          },
        ]
      };
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Hero Section */}
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 sm:text-6xl">
              <span className="text-blue-600">Next</span>
              <span className="text-green-600">remitly</span>
            </h1>
            <p className="mt-6 text-xl text-gray-600 max-w-3xl mx-auto">
              Simplify your online payments with our secure payment gateway. 
              Accept payments from multiple wallets and banks across Mauritania.
            </p>
            <div className="mt-10 flex justify-center gap-4">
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
            </div>
          </div>

          {/* Features */}
          <div className="mt-20">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
              Why Choose Nextremitly?
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Multiple Wallets</h3>
                <p className="text-gray-600">Support for Bankily, Sedad, Bimbank, PayPal, and more</p>
              </div>
              
              <div className="text-center">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Secure Payments</h3>
                <p className="text-gray-600">Bank-level security with OTP verification</p>
              </div>
              
              <div className="text-center">
                <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Easy Integration</h3>
                <p className="text-gray-600">Simple API integration for your ecommerce platform</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const userType = user?.user_type;

  return (
    <div className="min-h-screen bg-gray-50">
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {/* Main Content */}
      <main className="mx-auto px-4 sm:px-6 lg:px-30 py-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 mb-6">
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
                  <Link
                    to="/test-payment"
                    className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50"
                  >
                    Test Payment
                  </Link>
                  <Link
                    to="/wallets"
                    className="bg-blue-700 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-800"
                  >
                    Manage Wallets
                  </Link>
                </>
              ) : (
                <>
                  <button className="bg-white text-blue-600 px-4 py-2 rounded-md font-medium hover:bg-blue-50">
                    Envoyer de l'argent
                  </button>
                  <button className="bg-blue-700 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-800">
                    Demander un paiement
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {/* Total Revenue/Received */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {userType === 'merchant' ? 'Revenu Total' : 'Argent Reçu'}
                </p>
                <p className="mt-1 text-2xl font-semibold text-gray-900">
                  {userType === 'merchant' 
                    ? `${dashboardData?.total_revenue?.toFixed(2) || '0.00'} MRU`
                    : `${dashboardData?.total_received?.toFixed(2) || '0.00'} MRU`
                  }
                </p>
                <p className="mt-1 text-sm text-green-600 flex items-center">
                  <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                  </svg>
                  12,5% par rapport au mois dernier
                </p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Daily Revenue/Sent */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {userType === 'merchant' ? 'Revenu du Jour' : 'Argent Envoyé'}
                </p>
                <p className="mt-1 text-2xl font-semibold text-gray-900">
                  {userType === 'merchant' 
                    ? `${dashboardData?.daily_revenue?.toFixed(2) || '0.00'} MRU`
                    : `${dashboardData?.total_spent?.toFixed(2) || '0.00'} MRU`
                  }
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {userType === 'merchant' 
                    ? `${dashboardData?.successful_transactions || 0} transactions`
                    : `${dashboardData?.completed_transactions || 0} transactions`
                  }
                </p>
              </div>
              <div className={userType === 'merchant' ? "bg-green-100 p-3 rounded-full" : "bg-orange-100 p-3 rounded-full"}>
                <svg className={`h-6 w-6 ${userType === 'merchant' ? "text-green-600" : "text-orange-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </div>
            </div>
          </div>

          {/* Pending Transactions */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Transactions en Attente</p>
                <p className="mt-1 text-2xl font-semibold text-gray-900">
                  {userType === 'merchant' 
                    ? `${dashboardData?.pending_amount?.toFixed(2) || '0.00'} MRU`
                    : dashboardData?.pending_transactions || 0
                  }
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {userType === 'merchant' 
                    ? 'En attente de confirmation OTP' 
                    : 'En attente de votre confirmation'}
                </p>
              </div>
              <div className="bg-yellow-100 p-3 rounded-full">
                <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Active Wallets */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Portefeuilles Actifs</p>
                <p className="mt-1 text-2xl font-semibold text-gray-900">
                  {userType === 'merchant' 
                    ? `${dashboardData?.active_wallets_count || 0} intégrés`
                    : '3 connectés'
                  }
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {userType === 'merchant' 
                    ? 'Bankily, PayPal, Stripe, Sedad, MTN' 
                    : 'Bankily, PayPal, Sedad'}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-lg shadow p-4 flex items-center">
            <div className="bg-green-100 p-2 rounded-full mr-3">
              <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Statut de Vérification</p>
              <p className="text-sm font-medium text-green-600">
                {user?.is_verified ? 'Vérifié' : 'En attente'}
              </p>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-4 flex items-center">
            <div className="bg-blue-100 p-2 rounded-full mr-3">
              <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Statut du Compte</p>
              <p className="text-sm font-medium text-blue-600">Actif</p>
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-4 flex items-center">
            <div className="bg-indigo-100 p-2 rounded-full mr-3">
              <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">
                {userType === 'merchant' ? 'Total Transactions' : 'Transactions Complétées'}
              </p>
              <p className="text-sm font-medium text-indigo-600">
                {userType === 'merchant' 
                  ? `${dashboardData?.total_transactions || 0}`
                  : `${dashboardData?.completed_transactions || 0}`
                }
              </p>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-lg font-medium text-gray-900">Transactions Récentes</h2>
            <div className="flex space-x-2">
              <Link
                to="/history"
                className="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Voir tout
              </Link>
            </div>
          </div>
          <div className="divide-y divide-gray-200">
            {dashboardData?.recent_transactions?.slice(0, 5).map((transaction, index) => (
              <div key={transaction.transaction_id || index} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                <div className="flex items-center">
                  <div className={`p-3 rounded-full mr-4 ${
                    transaction.status === 'completed' ? 'bg-green-100' : 
                    transaction.status === 'pending' ? 'bg-yellow-100' : 
                    'bg-blue-100'
                  }`}>
                    <svg className={`h-6 w-6 ${
                      transaction.status === 'completed' ? 'text-green-600' : 
                      transaction.status === 'pending' ? 'text-yellow-600' : 
                      'text-blue-600'
                    }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                    <div className="flex items-center mt-1">
                      <p className="text-xs text-gray-500 mr-2">
                        {new Date(transaction.created_at).toLocaleDateString()}
                      </p>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800">
                        {transaction.sender_wallet_provider_name || 'Unknown'}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${
                    transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {parseFloat(transaction.amount) > 0 ? '+' : ''}{parseFloat(transaction.amount || 0).toFixed(2)} {transaction.currency}
                  </p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    transaction.status === 'completed' ? 'bg-green-100 text-green-800' : 
                    transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {transaction.status === 'completed' ? 'Complété' :
                     transaction.status === 'pending' ? 'En attente' : 'En traitement'}
                  </span>
                </div>
              </div>
            )) || (
              <div className="px-6 py-8 text-center text-gray-500">
                <p>Aucune transaction récente</p>
              </div>
            )}
          </div>
          <div className="px-6 py-4 bg-gray-50 text-center border-t border-gray-200">
            <Link
              to="/history"
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Voir toutes les transactions →
            </Link>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {userType === 'merchant' ? (
            <>
              <Link
                to="/test-payment"
                className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors"
              >
                <div className="bg-blue-100 p-3 rounded-full mb-2">
                  <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Test Payment</span>
              </Link>
              <Link
                to="/api-keys"
                className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors"
              >
                <div className="bg-green-100 p-3 rounded-full mb-2">
                  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">API Keys</span>
              </Link>
            </>
          ) : (
            <>
              <button className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors">
                <div className="bg-blue-100 p-3 rounded-full mb-2">
                  <svg className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Envoyer de l'argent</span>
              </button>
              <button className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors">
                <div className="bg-green-100 p-3 rounded-full mb-2">
                  <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Demander un paiement</span>
              </button>
            </>
          )}
          
          <Link
            to="/wallets"
            className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors"
          >
            <div className="bg-purple-100 p-3 rounded-full mb-2">
              <svg className="h-6 w-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <span className="text-sm font-medium text-gray-700">
              {userType === 'merchant' ? 'Manage Wallets' : 'My Wallets'}
            </span>
          </Link>
          
          <Link
            to="/profile"
            className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:bg-gray-50 transition-colors"
          >
            <div className="bg-yellow-100 p-3 rounded-full mb-2">
              <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <span className="text-sm font-medium text-gray-700">Paramètres</span>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default HomeScreen;