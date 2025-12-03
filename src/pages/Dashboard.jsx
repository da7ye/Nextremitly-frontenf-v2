// Fixed Dashboard.jsx - Completely in French
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { paymentService } from '../api/payment';
import Alert from '../components/ui/Alert';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = user.user_type === 'merchant' 
        ? await paymentService.getMerchantDashboard()
        : await paymentService.getBuyerDashboard();
      
      setDashboardData(response.data);
    } catch (error) {
      console.error('Erreur lors du chargement des données du tableau de bord:', error);
      // Utiliser des données fictives comme solution de secours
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

  // Fonction de formatage sécurisée des montants
  const formatAmount = (amount) => {
    if (amount === null || amount === undefined) return '0.00';
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return isNaN(num) ? '0.00' : num.toFixed(2);
  };

  // Conversion sécurisée des nombres pour les calculs
  const getNumber = (value) => {
    if (value === null || value === undefined) return 0;
    const num = typeof value === 'string' ? parseFloat(value) : value;
    return isNaN(num) ? 0 : num;
  };

  // Variantes d'animation
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15
      }
    }
  };

  const cardVariants = {
    hidden: { scale: 0.8, opacity: 0, y: 50 },
    visible: {
      scale: 1,
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 120,
        damping: 20
      }
    },
    hover: {
      scale: 1.05,
      y: -10,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 25
      }
    }
  };

  const heroVariants = {
    hidden: { scale: 0.9, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: {
        duration: 0.8,
        ease: "easeOut"
      }
    }
  };

  if (loading) {
    return (
      <motion.div 
        className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex justify-center items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <motion.div 
          className="flex flex-col items-center space-y-4"
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0"></div>
          </div>
          <p className="text-gray-600 font-medium">Chargement de votre tableau de bord...</p>
        </motion.div>
      </motion.div>
    );
  }

  const userType = user?.user_type;

  return (
    <motion.div 
      className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Éléments d'arrière-plan animés */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute -top-40 -right-40 w-80 h-80 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-20"
          animate={{
            x: [0, 100, 0],
            y: [0, -100, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <motion.div
          className="absolute -bottom-40 -left-40 w-80 h-80 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20"
          animate={{
            x: [0, -100, 0],
            y: [0, 100, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        {/* Éléments flottants */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-blue-300/40 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [-20, 20],
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 2,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <Alert type="error" message={error} onClose={() => setError(null)} />
          </motion.div>
        )}

        {/* En-tête Hero */}
        <motion.div 
          className="relative overflow-hidden rounded-3xl mb-8"
          variants={heroVariants}
        >
          {/* Arrière-plan avec dégradé */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-transparent"></div>
          </div>
          
          {/* Éléments d'arrière-plan flottants */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-3 h-3 bg-white/30 rounded-full"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                }}
                animate={{
                  y: [-20, 20],
                  opacity: [0.3, 0.8, 0.3],
                }}
                transition={{
                  duration: 4 + Math.random() * 2,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: Math.random() * 2,
                }}
              />
            ))}
          </div>

          <div className="relative px-8 py-12">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between space-y-6 lg:space-y-0">
              <motion.div 
                className="text-white"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
              >
                <h1 className="text-3xl lg:text-4xl font-bold mb-3">
                  Bienvenue {user?.nom_complet || user?.email?.split('@')[0] || 'Utilisateur'} {' '}
                  <span className="text-blue-200">
                    {userType === 'merchant' ? '(Marchand)' : '(Personnel)'}
                  </span>
                </h1>
                <p className="text-blue-100 text-lg">
                  {userType === 'merchant'
                    ? 'Votre tableau de bord de passerelle de paiement avec suivi des transactions en temps réel'
                    : 'Gérez vos paiements et transactions avec différents portefeuilles'}
                </p>
              </motion.div>
              
              <motion.div 
                className="flex flex-col sm:flex-row gap-3"
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
              >
                {userType === 'merchant' ? (
                  <>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Link
                        to="/test-payment"
                        className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-xl font-medium hover:bg-white/20 transition-all duration-300 flex items-center space-x-2"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>Test de Paiement</span>
                      </Link>
                    </motion.div>
                    
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Link
                        to="/wallets"
                        className="bg-white text-blue-600 px-6 py-3 rounded-xl font-medium hover:bg-blue-50 transition-all duration-300 flex items-center space-x-2"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        <span>Gérer les Portefeuilles</span>
                      </Link>
                    </motion.div>
                  </>
                ) : (
                  <>
                    <motion.button 
                      className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-6 py-3 rounded-xl font-medium hover:bg-white/20 transition-all duration-300"
                      whileHover={{ scale: 1.05 }} 
                      whileTap={{ scale: 0.95 }}
                    >
                      Envoyer de l'argent
                    </motion.button>
                    
                    <motion.button 
                      className="bg-white text-blue-600 px-6 py-3 rounded-xl font-medium hover:bg-blue-50 transition-all duration-300"
                      whileHover={{ scale: 1.05 }} 
                      whileTap={{ scale: 0.95 }}
                    >
                      Demander un paiement
                    </motion.button>
                  </>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Cartes de Statistiques */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          variants={containerVariants}
        >
          {/* Carte Revenu/Reçu */}
          <motion.div 
            className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/20"
            variants={cardVariants}
            whileHover="hover"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {userType === 'merchant' ? 'Revenu Total' : 'Argent Reçu'}
                </p>
                <motion.p 
                  className="mt-1 text-2xl font-semibold text-gray-900"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                >
                  {userType === 'merchant' 
                    ? `${formatAmount(dashboardData?.total_revenue)} MRU`
                    : `${formatAmount(dashboardData?.total_received)} MRU`
                  }
                </motion.p>
                <p className="mt-1 text-sm text-gray-500">
                  {userType === 'merchant' 
                    ? `+${formatAmount(dashboardData?.daily_revenue)} MRU aujourd'hui`
                    : 'Total reçu ce mois'
                  }
                </p>
              </div>
              <motion.div 
                className={userType === 'merchant' ? "bg-green-100 p-3 rounded-full" : "bg-blue-100 p-3 rounded-full"}
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <svg className={`h-6 w-6 ${userType === 'merchant' ? "text-green-600" : "text-blue-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </motion.div>
            </div>
          </motion.div>

          {/* Carte Revenu Quotidien/Dépensé */}
          <motion.div 
            className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/20"
            variants={cardVariants}
            whileHover="hover"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {userType === 'merchant' ? 'Revenu Quotidien' : 'Argent Dépensé'}
                </p>
                <motion.p 
                  className="mt-1 text-2xl font-semibold text-gray-900"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.6, type: "spring", stiffness: 200 }}
                >
                  {userType === 'merchant' 
                    ? `${formatAmount(dashboardData?.daily_revenue)} MRU`
                    : `${formatAmount(dashboardData?.total_spent)} MRU`
                  }
                </motion.p>
                <p className="mt-1 text-sm text-gray-500">
                  {userType === 'merchant' 
                    ? `${dashboardData?.successful_transactions || 0} transactions`
                    : `${dashboardData?.completed_transactions || 0} transactions`
                  }
                </p>
              </div>
              <motion.div 
                className={userType === 'merchant' ? "bg-green-100 p-3 rounded-full" : "bg-orange-100 p-3 rounded-full"}
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <svg className={`h-6 w-6 ${userType === 'merchant' ? "text-green-600" : "text-orange-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
              </motion.div>
            </div>
          </motion.div>

          {/* Carte Transactions en Attente */}
          <motion.div 
            className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/20"
            variants={cardVariants}
            whileHover="hover"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Transactions en Attente</p>
                <motion.p 
                  className="mt-1 text-2xl font-semibold text-gray-900"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.7, type: "spring", stiffness: 200 }}
                >
                  {userType === 'merchant' 
                    ? `${formatAmount(dashboardData?.pending_amount)} MRU`
                    : dashboardData?.pending_transactions || 0
                  }
                </motion.p>
                <p className="mt-1 text-sm text-gray-500">
                  {userType === 'merchant' 
                    ? 'En attente de confirmation OTP' 
                    : 'En attente de votre confirmation'}
                </p>
              </div>
              <motion.div 
                className="bg-yellow-100 p-3 rounded-full"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </motion.div>
            </div>
          </motion.div>

          {/* Carte Portefeuilles Actifs */}
          <motion.div 
            className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/20"
            variants={cardVariants}
            whileHover="hover"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Portefeuilles Actifs</p>
                <motion.p 
                  className="mt-1 text-2xl font-semibold text-gray-900"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.8, type: "spring", stiffness: 200 }}
                >
                  {userType === 'merchant' 
                    ? `${dashboardData?.active_wallets_count || 0} intégrés`
                    : '3 connectés'
                  }
                </motion.p>
                <p className="mt-1 text-sm text-gray-500">
                  {userType === 'merchant' 
                    ? 'Méthodes de paiement disponibles'
                    : 'Bankily, PayPal, Sedad'
                }
                </p>
              </div>
              <motion.div 
                className="bg-indigo-100 p-3 rounded-full"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <svg className="h-6 w-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>

        {/* Transactions Récentes */}
        <motion.div 
          className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 overflow-hidden mb-8"
          variants={itemVariants}
        >
          <div className="px-6 py-4 border-b border-gray-200/50 flex justify-between items-center">
            <motion.h2 
              className="text-lg font-medium text-gray-900"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              Transactions Récentes
            </motion.h2>
            <motion.div 
              className="flex space-x-2"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 1.0 }}
            >
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/history"
                  className="px-4 py-2 border border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200"
                >
                  Voir tout
                </Link>
              </motion.div>
            </motion.div>
          </div>
          
          <div className="divide-y divide-gray-200/50">
            <AnimatePresence>
              {dashboardData?.recent_transactions?.slice(0, 5).map((transaction, index) => (
                <motion.div 
                  key={transaction.transaction_id || index} 
                  className="px-6 py-4 flex items-center justify-between hover:bg-gray-50/50 transition-all duration-200"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.1 + index * 0.1 }}
                  whileHover={{ x: 5 }}
                >
                  <div className="flex items-center">
                    <motion.div 
                      className={`p-3 rounded-full mr-4 ${
                        transaction.status === 'completed' ? 'bg-green-100' : 
                        transaction.status === 'pending' ? 'bg-yellow-100' : 
                        'bg-blue-100'
                      }`}
                      whileHover={{ scale: 1.1, rotate: 360 }}
                      transition={{ duration: 0.3 }}
                    >
                      <svg className={`h-6 w-6 ${
                        transaction.status === 'completed' ? 'text-green-600' : 
                        transaction.status === 'pending' ? 'text-yellow-600' : 
                        'text-blue-600'
                      }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={
                          transaction.status === 'completed' ? "M5 13l4 4L19 7" :
                          transaction.status === 'pending' ? "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" :
                          "M13 10V3L4 14h7v7l9-11h-7z"
                        } />
                      </svg>
                    </motion.div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{transaction.description}</p>
                      <p className="text-sm text-gray-500">
                        {transaction.sender_wallet_provider_name} • {new Date(transaction.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <motion.p 
                      className={`text-sm font-medium ${
                        getNumber(transaction.amount) > 0 ? 'text-green-600' : 'text-red-600'
                      }`}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 1.2 + index * 0.1, type: "spring" }}
                    >
                      {getNumber(transaction.amount) > 0 ? '+' : ''}{formatAmount(transaction.amount)} {transaction.currency}
                    </motion.p>
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      transaction.status === 'completed' ? 'bg-green-100 text-green-800' :
                      transaction.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {transaction.status === 'completed' ? 'Complété' : 
                       transaction.status === 'pending' ? 'En attente' : 'En cours'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {!dashboardData?.recent_transactions?.length && (
              <motion.div 
                className="px-6 py-12 text-center text-gray-500"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.1 }}
              >
                <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <p>Aucune transaction récente</p>
              </motion.div>
            )}
          </div>
        </motion.div>

        {/* Grille d'Actions Rapides */}
        <motion.div 
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
          variants={containerVariants}
        >
          {[
            {
              to: "/history",
              icon: "M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
              label: "Historique",
              bgColor: "bg-blue-100",
              iconColor: "text-blue-600"
            },
            {
              to: userType === 'merchant' ? "/wallets" : "/profile",
              icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z",
              label: userType === 'merchant' ? 'Gérer Portefeuilles' : 'Mes Portefeuilles',
              bgColor: "bg-green-100",
              iconColor: "text-green-600"
            },
            {
              to: "/profile",
              icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z",
              label: "Paramètres",
              bgColor: "bg-yellow-100",
              iconColor: "text-yellow-600"
            },
            {
              to: userType === 'merchant' ? "/api-keys" : "/about",
              icon: userType === 'merchant' ? "M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" : "M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
              label: userType === 'merchant' ? 'Clés API' : 'À propos',
              bgColor: "bg-purple-100",
              iconColor: "text-purple-600"
            }
          ].map((action, index) => (
            <motion.div
              key={index}
              variants={cardVariants}
              whileHover="hover"
            >
              <Link
                to={action.to}
                className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 p-6 flex flex-col items-center hover:shadow-xl transition-all duration-300"
              >
                <motion.div 
                  className={`${action.bgColor} p-3 rounded-xl mb-3`}
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.6 }}
                >
                  <svg className={`h-6 w-6 ${action.iconColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={action.icon} />
                  </svg>
                </motion.div>
                <span className="text-sm font-medium text-gray-700 text-center">{action.label}</span>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
};

export default Dashboard;