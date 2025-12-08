import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { notifications } from '../../services/notifications';

const Register = () => {
  const [userType, setUserType] = useState('buyer');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Merchant specific fields
  const [businessName, setBusinessName] = useState('');
  const [website, setWebsite] = useState('');
  const [category, setCategory] = useState('');
  const [bankAccount, setBankAccount] = useState('');
  
  // Buyer specific fields
  const [paymentMethod, setPaymentMethod] = useState('');
  const [dob, setDob] = useState('');
  
  const { registerBuyer, registerMerchant } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      notifications.warning('Veuillez saisir une adresse e-mail valide 📧');
      return false;
    }

    // Password validation
    if (password.length < 8) {
      notifications.warning('Le mot de passe doit contenir au moins 8 caractères 🔒');
      return false;
    }

    if (password !== confirmPassword) {
      notifications.error("Les mots de passe ne correspondent pas 🔐");
      return false;
    }

    // Phone validation (basic)
    if (phone && phone.length < 8) {
      notifications.warning('Veuillez saisir un numéro de téléphone valide 📱');
      return false;
    }

    // Merchant specific validations
    if (userType === 'merchant') {
      if (!businessName.trim()) {
        notifications.warning('Le nom de l’entreprise est requis pour les comptes marchands 🏢');
        return false;
      }
      if (!category.trim()) {
        notifications.warning('La catégorie de l’entreprise est obligatoire 📊');
        return false;
      }
      if (!bankAccount.trim()) {
        notifications.warning('Le numéro de compte bancaire est requis pour les comptes marchands 🏦');
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form before submission
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      let result;
      const baseData = {
        email,
        nom_complet: fullName,
        adrese: address,
        numero_telephone: phone,
        password,
        password_confirm: confirmPassword,
      };

      if (userType === 'buyer') {
        const buyerData = {
          ...baseData,
          preferred_payment_method: paymentMethod,
          date_of_birth: dob,
        };
        
        // Use promise notification for registration
        result = await notifications.promise(
          registerBuyer(buyerData),
          {
            loading: 'Création de votre compte personne... 👤',
            success: 'Compte personnel créé avec succès ! Veuillez vérifier votre e-mail 📧',
            error: 'Échec de la création du compte'
          }
        );
      } else {
        const merchantData = {
          ...baseData,
          business_name: businessName,
          website,
          category,
          bank_account_number: bankAccount,
        };
        
        // Use promise notification for registration
        result = await notifications.promise(
          registerMerchant(merchantData),
          {
            loading: 'Configuration de votre compte professionnel... 🏢',
            success: 'Compte professionnel créé avec succès ! Veuillez vérifier votre e-mail 📧',
            error: 'Échec de la création du compte marchand'
          }
        );
      }
      
      if (result.success) {
        // Show additional success information
        notifications.info('Vérifiez votre e-mail pour les instructions de vérification📬', {
          duration: 6000,
        });
        
        // Navigate after a short delay to show success message
        setTimeout(() => {
          navigate('/verify-email', { state: { email } });
        }, 2000);
      } else {
        // Handle specific validation errors
        if (result.error && typeof result.error === 'object') {
          const errors = result.error;
          
          // Show specific field errors
          if (errors.email) {
            notifications.error(`Email: ${Array.isArray(errors.email) ? errors.email[0] : errors.email}`);
          } else if (errors.password) {
            notifications.error(`Password: ${Array.isArray(errors.password) ? errors.password[0] : errors.password}`);
          } else if (errors.nom_complet) {
            notifications.error(`Name: ${Array.isArray(errors.nom_complet) ? errors.nom_complet[0] : errors.nom_complet}`);
          } else if (errors.business_name) {
            notifications.error(`Business Name: ${Array.isArray(errors.business_name) ? errors.business_name[0] : errors.business_name}`);
          } else {
            // Generic error for other fields
            const firstError = Object.values(errors)[0];
            notifications.error(Array.isArray(firstError) ? firstError[0] : firstError);
          }
        } else {
          notifications.error(result.error || 'Échec de l’inscription');
        }
      }
    } catch (err) {
      notifications.apiError(err, 'Une erreur inattendue est survenue lors de l’inscription');
    } finally {
      setLoading(false);
    }
  };

  const handleUserTypeChange = (newType) => {
    setUserType(newType);
    
    // Show helpful message about account types
    if (newType === 'merchant') {
      notifications.info('Excellent choix ! Les comptes marchands peuvent accepter les paiements et s’intégrer aux API 💼', {
        duration: 4000,
      });
    } else {
      notifications.info('Parfait ! Les comptes personnels sont idéaux pour envoyer et recevoir des paiements 👤', {
        duration: 4000,
      });
    }
  };

  // Animation variants (keeping your existing animations)
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { 
        duration: 0.6,
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5 }
    }
  };

  const slideVariants = {
    enter: (direction) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        x: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.3 },
        scale: { duration: 0.3 }
      }
    },
    exit: (direction) => ({
      x: direction < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
      transition: {
        x: { type: "spring", stiffness: 300, damping: 30 },
        opacity: { duration: 0.2 },
        scale: { duration: 0.2 }
      }
    })
  };

  const backgroundVariants = {
    buyer: {
      background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 50%, #7c3aed 100%)",
      transition: { duration: 0.8, ease: "easeInOut" }
    },
    merchant: {
      background: "linear-gradient(135deg, #059669 0%, #047857 50%, #2563eb 100%)",
      transition: { duration: 0.8, ease: "easeInOut" }
    }
  };

  // Dynamic content based on user type
  const getLeftSideContent = () => {
    if (userType === 'buyer') {
      return {
        title: "Commencez à gérer vos paiements facilement",
        subtitle: "Rejoignez des milliers d’utilisateurs qui font confiance à Nextremitly pour leurs transactions quotidiennes",
        features: [
          {
            icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
            title: 'Paiements simplifiés',
            description: 'Transférez et recevez de l’argent en un instant, en quelques clics'
          },
          {
            icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
            title: 'Portefeuilles multiples',
            description: 'Connectez tous vos moyens de paiement préférés en un seul endroit'
          },
          {
            icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
            title: 'Suivre les dépenses',
            description: 'Obtenez des informations détaillées sur l’historique de vos transactions'
          }
        ],
        stats: [
          { label: '', value: '' },
          { label: '', value: '' },
          { label: '', value: '' },
          { label: '', value: '' }
        ]
      };
    } else {
      return {
        title: "Développez votre entreprise grâce à des solutions de paiement performantes",
        subtitle: "Rejoignez les entreprises prospères qui utilisent Nextremitly pour développer leurs activités",
        features: [
          {
            icon: 'M13 10V3L4 14h7v7l9-11h-7z',
            title: 'Intégration rapide',
            description: 'Commencez en quelques minutes grâce à notre API simple et notre documentation'
          },
          {
            icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
            title: 'Analyse en temps réel',
            description: 'Surveillez vos revenus et transactions grâce à des rapports détaillés'
          },
          {
            icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
            title: 'Sécurité entreprise',
            description: 'Conforme à la norme PCI DSS avec protection avancée contre la fraude'
          }
        ],
        stats: [
          { label: 'Marchands actifs', value: '10K+' },
          { label: 'Volume de transactions', value: '$50M+' },
          { label: 'Disponibilité de l’API', value: '99.9%' },
          { label: 'Réponse du support', value: '<1hr' }
        ]
      };
    }
  };

  const content = getLeftSideContent();

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Dynamic Content with Framer Motion */}
      <motion.div 
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
        variants={backgroundVariants}
        animate={userType}
        initial="buyer"
      >
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='7'/%3E%3Ccircle cx='53' cy='7' r='7'/%3E%3Ccircle cx='7' cy='53' r='7'/%3E%3Ccircle cx='53' cy='53' r='7'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }} />
        </div>

        {/* Floating shapes animation */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div 
            className="absolute top-20 left-20 w-32 h-32 bg-white/5 rounded-full blur-xl"
            animate={{
              y: [-10, 10, -10],
              rotate: [0, 180, 360],
              scale: [1, 1.1, 1],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div 
            className="absolute bottom-20 right-20 w-24 h-24 bg-white/5 rounded-full blur-xl"
            animate={{
              y: [-15, 15, -15],
              rotate: [360, 180, 0],
              scale: [1.1, 1, 1.1],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 2
            }}
          />
          <motion.div 
            className="absolute top-1/2 right-10 w-16 h-16 bg-white/5 rounded-full blur-xl"
            animate={{
              y: [-20, 20, -20],
              x: [-10, 10, -10],
              scale: [1, 1.2, 1],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 4
            }}
          />
        </div>

        <motion.div 
          className="flex flex-col justify-center px-12 py-12 text-white relative z-10"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Logo */}
          <motion.div className="mb-12" variants={itemVariants}>
            <motion.div 
              className="flex items-center space-x-3 mb-6"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <motion.div 
                className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center"
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.6 }}
              >
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </motion.div>
              <span className="text-2xl font-bold">
                <span className="text-white">Next</span>
                <span className="text-green-300">remitly</span>
              </span>
            </motion.div>
            
            <AnimatePresence mode="wait">
              <motion.div
                key={userType}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <h1 className="text-4xl font-bold mb-4 leading-tight">
                  {content.title}
                </h1>
                <p className="text-xl text-blue-100 leading-relaxed">
                  {content.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* Features with staggered animation */}
          <motion.div className="space-y-6 mb-12">
            <AnimatePresence mode="wait">
              {content.features.map((feature, index) => (
                <motion.div 
                  key={`${userType}-${index}`}
                  className="flex items-start space-x-4"
                  initial={{ opacity: 0, x: -50 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 50 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  whileHover={{ x: 10 }}
                >
                  <motion.div 
                    className="flex-shrink-0 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center"
                    whileHover={{ scale: 1.2, rotate: 5 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  >
                    <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
                    </svg>
                  </motion.div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">{feature.title}</h3>
                    <p className="text-blue-100 text-sm leading-relaxed">{feature.description}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>

          {/* Stats with animation */}
          <motion.div className="grid grid-cols-2 gap-6">
            <AnimatePresence mode="wait">
              {content.stats.map((stat, index) => (
                <motion.div 
                  key={`${userType}-stat-${index}`}
                  className="text-center"
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
                  whileHover={{ scale: 1.1 }}
                >
                  <motion.div 
                    className="text-2xl font-bold text-white mb-1"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.1 + 0.5 }}
                  >
                    {stat.value}
                  </motion.div>
                  <div className="text-blue-200 text-sm">{stat.label}</div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </motion.div>

      {/* Right Side - Registration Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 bg-gray-50 overflow-y-auto">
        <motion.div 
          className="w-full max-w-md"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <motion.div 
              className="inline-flex items-center space-x-2 mb-4"
              whileHover={{ scale: 1.05 }}
            >
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-green-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <span className="text-xl font-bold">
                <span className="text-blue-600">Next</span>
                <span className="text-green-600">remitly</span>
              </span>
            </motion.div>
          </div>

          <motion.div 
            className="bg-white rounded-2xl shadow-xl p-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            <motion.div 
              className="text-center mb-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Créez votre compte</h2>
              <p className="text-gray-600">Commencez avec Nextremitly dès aujourd’hui</p>
            </motion.div>

            {/* User Type Selection with Enhanced Animation */}
            <motion.div 
              className="mb-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <label className="block text-sm font-medium text-gray-700 mb-3">Type de compte</label>
              <div className="grid grid-cols-2 gap-3">
                <motion.button
                  type="button"
                  onClick={() => handleUserTypeChange('buyer')}
                  className={`p-4 rounded-xl border-2 ${
                    userType === 'buyer'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-white text-gray-700'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  animate={{
                    scale: userType === 'buyer' ? 1.02 : 1,
                    boxShadow: userType === 'buyer' ? "0 10px 25px rgba(37, 99, 235, 0.2)" : "0 4px 6px rgba(0, 0, 0, 0.1)"
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <motion.div
                      animate={{ scale: userType === 'buyer' ? 1.1 : 1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </motion.div>
                    <span className="font-medium text-sm">Envoyer et recevoir</span>
                    <span className="text-xs text-center">Paiements personnels</span>
                  </div>
                </motion.button>
                
                <motion.button
                  type="button"
                  onClick={() => handleUserTypeChange('merchant')}
                  className={`p-4 rounded-xl border-2 ${
                    userType === 'merchant'
                      ? 'border-blue-500 bg-blue-50 text-blue-700'
                      : 'border-gray-200 bg-white text-gray-700'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  animate={{
                    scale: userType === 'merchant' ? 1.02 : 1,
                    boxShadow: userType === 'merchant' ? "0 10px 25px rgba(37, 99, 235, 0.2)" : "0 4px 6px rgba(0, 0, 0, 0.1)"
                  }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <motion.div
                      animate={{ scale: userType === 'merchant' ? 1.1 : 1 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </motion.div>
                    <span className="font-medium text-sm">Accepter les paiements</span>
                    <span className="text-xs text-center">Compte entreprise</span>
                  </div>
                </motion.button>
              </div>
            </motion.div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Basic Information */}
              <motion.div 
                className="grid grid-cols-1 gap-4"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                <motion.div variants={itemVariants} whileHover={{ scale: 1.02 }}>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                    Adresse e-mail *
                  </label>
                  <motion.input
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    placeholder="your@email.com"
                    whileFocus={{ scale: 1.02 }}
                  />
                </motion.div>

                <motion.div variants={itemVariants} whileHover={{ scale: 1.02 }}>
                  <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
                    Nom complet*
                  </label>
                  <motion.input
                    type="text"
                    id="fullName"
                    name="fullName"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                    placeholder="John Doe"
                    whileFocus={{ scale: 1.02 }}
                  />
                </motion.div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <motion.div variants={itemVariants} whileHover={{ scale: 1.02 }}>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                      Numéro de téléphone
                    </label>
                    <motion.input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                      placeholder="+222 XX XX XX XX"
                      whileFocus={{ scale: 1.02 }}
                    />
                  </motion.div>

                  <motion.div variants={itemVariants} whileHover={{ scale: 1.02 }}>
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                      Address *
                    </label>
                    <motion.input
                      type="text"
                      id="address"
                      name="address"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                      placeholder="Your address"
                      whileFocus={{ scale: 1.02 }}
                    />
                  </motion.div>
                </div>

                {/* Password fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <motion.div variants={itemVariants} whileHover={{ scale: 1.02 }}>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                      Mot de passe*
                    </label>
                    <div className="relative">
                      <motion.input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                        placeholder="••••••••"
                        whileFocus={{ scale: 1.02 }}
                      />
                      <motion.button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                      >
                        <svg className="h-4 w-4 text-gray-400 hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         {showPassword ? (
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.757 6.757M9.878 9.878a3 3 0 00-.007 4.243m4.242-4.242L15.121 9.878m0 0l3.121-3.121M15.121 9.878a3 3 0 00-4.243.007m6.586 9.586l-8.485-8.485" />
                         ) : (
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                         )}
                       </svg>
                     </motion.button>
                   </div>
                 </motion.div>

                 <motion.div variants={itemVariants} whileHover={{ scale: 1.02 }}>
                   <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                     Confirmer le mot de passe *
                   </label>
                   <div className="relative">
                     <motion.input
                       type={showConfirmPassword ? "text" : "password"}
                       id="confirmPassword"
                       name="confirmPassword"
                       required
                       value={confirmPassword}
                       onChange={(e) => setConfirmPassword(e.target.value)}
                       className="w-full px-4 py-3 pr-10 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                       placeholder="••••••••"
                       whileFocus={{ scale: 1.02 }}
                     />
                     <motion.button
                       type="button"
                       onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                       className="absolute inset-y-0 right-0 pr-3 flex items-center"
                       whileHover={{ scale: 1.1 }}
                       whileTap={{ scale: 0.95 }}
                     >
                       <svg className="h-4 w-4 text-gray-400 hover:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         {showConfirmPassword ? (
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L6.757 6.757M9.878 9.878a3 3 0 00-.007 4.243m4.242-4.242L15.121 9.878m0 0l3.121-3.121M15.121 9.878a3 3 0 00-4.243.007m6.586 9.586l-8.485-8.485" />
                         ) : (
                           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                         )}
                       </svg>
                     </motion.button>
                   </div>
                 </motion.div>
               </div>

               {/* User Type Specific Fields with Animation */}
               <AnimatePresence mode="wait">
                 <motion.div
                   key={userType}
                   variants={slideVariants}
                   initial="enter"
                   animate="center"
                   exit="exit"
                   custom={userType === 'buyer' ? -1 : 1}
                 >
                   {userType === 'buyer' ? (
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                       <motion.div whileHover={{ scale: 1.02 }}>
                         <label htmlFor="paymentMethod" className="block text-sm font-medium text-gray-700 mb-1">
                           Méthode de paiement préférée
                         </label>
                         <motion.select
                           id="paymentMethod"
                           name="paymentMethod"
                           value={paymentMethod}
                           onChange={(e) => setPaymentMethod(e.target.value)}
                           className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                           whileFocus={{ scale: 1.02 }}
                         >
                           <option value="">Sélectionnez une méthode</option>
                           <option value="bankily">Bankily</option>
                           <option value="paypal">PayPal</option>
                           <option value="sedad">Sedad</option>
                           <option value="stripe">Stripe</option>
                           <option value="mtn_mobile_money">MTN Mobile Money</option>
                         </motion.select>
                       </motion.div>

                       <motion.div whileHover={{ scale: 1.02 }}>
                         <label htmlFor="dob" className="block text-sm font-medium text-gray-700 mb-1">
                           Date de naissance
                         </label>
                         <motion.input
                           type="date"
                           id="dob"
                           name="dob"
                           value={dob}
                           onChange={(e) => setDob(e.target.value)}
                           className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                           whileFocus={{ scale: 1.02 }}
                         />
                       </motion.div>
                     </div>
                   ) : (
                     <div className="space-y-4">
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <motion.div whileHover={{ scale: 1.02 }}>
                           <label htmlFor="businessName" className="block text-sm font-medium text-gray-700 mb-1">
                             Nom de l’entreprise *
                           </label>
                           <motion.input
                             type="text"
                             id="businessName"
                             name="businessName"
                             required
                             value={businessName}
                             onChange={(e) => setBusinessName(e.target.value)}
                             className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                             placeholder="Your Business Inc."
                             whileFocus={{ scale: 1.02 }}
                           />
                         </motion.div>

                         <motion.div whileHover={{ scale: 1.02 }}>
                           <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                             Catégorie de l’entreprise *
                           </label>
                           <motion.input
                             type="text"
                             id="category"
                             name="category"
                             required
                             value={category}
                             onChange={(e) => setCategory(e.target.value)}
                             className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                             placeholder="E-commerce, SaaS, etc."
                             whileFocus={{ scale: 1.02 }}
                           />
                         </motion.div>
                       </div>

                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                         <motion.div whileHover={{ scale: 1.02 }}>
                           <label htmlFor="website" className="block text-sm font-medium text-gray-700 mb-1">
                             Site web
                           </label>
                           <motion.input
                             type="url"
                             id="website"
                             name="website"
                             value={website}
                             onChange={(e) => setWebsite(e.target.value)}
                             className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                             placeholder="https://yourbusiness.com"
                             whileFocus={{ scale: 1.02 }}
                           />
                         </motion.div>

                         <motion.div whileHover={{ scale: 1.02 }}>
                           <label htmlFor="bankAccount" className="block text-sm font-medium text-gray-700 mb-1">
                             Numéro de compte bancaire *
                           </label>
                           <motion.input
                             type="text"
                             id="bankAccount"
                             name="bankAccount"
                             required
                             value={bankAccount}
                             onChange={(e) => setBankAccount(e.target.value)}
                             className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                             placeholder="Account number"
                             whileFocus={{ scale: 1.02 }}
                           />
                         </motion.div>
                       </div>
                     </div>
                   )}
                 </motion.div>
               </AnimatePresence>
             </motion.div>

             {/* Terms and Conditions */}
             <motion.div 
               className="flex items-start space-x-3 pt-4"
               initial={{ opacity: 0 }}
               animate={{ opacity: 1 }}
               transition={{ delay: 0.8 }}
               whileHover={{ scale: 1.02 }}
             >
               <motion.input
                 id="terms"
                 name="terms"
                 type="checkbox"
                 required
                 className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                 whileFocus={{ scale: 1.1 }}
               />
               <label htmlFor="terms" className="text-sm text-gray-600 leading-relaxed">
                 J’accepte les{' '}
                 <Link to="/terms" className="text-blue-600 hover:text-blue-500 font-medium transition-colors duration-200">
                   Conditions de service
                 </Link>{' '}
                 et{' '}
                 <Link to="/privacy" className="text-blue-600 hover:text-blue-500 font-medium transition-colors duration-200">
                   Politique de confidentialité
                 </Link>
               </label>
             </motion.div>

             <motion.button
               type="submit"
               disabled={loading}
               className="w-full bg-gradient-to-r from-blue-600 to-green-600 text-white py-3 px-4 rounded-xl font-medium hover:from-blue-700 hover:to-green-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
               whileHover={{ scale: 1.02, boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)" }}
               whileTap={{ scale: 0.98 }}
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.9 }}
               onClick={() => {
                 if (!loading) {
                   // Give immediate feedback
                   notifications.info('Creating your account... 🚀');
                 }
               }}
             >
               <AnimatePresence mode="wait">
                 {loading ? (
                   <motion.div 
                     key="loading"
                     className="flex items-center justify-center"
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     exit={{ opacity: 0 }}
                   >
                     <motion.svg 
                       className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" 
                       xmlns="http://www.w3.org/2000/svg" 
                       fill="none" 
                       viewBox="0 0 24 24"
                       animate={{ rotate: 360 }}
                       transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                     >
                       <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                       <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                     </motion.svg>
                     Création de compte...
                   </motion.div>
                 ) : (
                   <motion.span 
                     key="submit"
                     className="flex items-center justify-center"
                     initial={{ opacity: 0 }}
                     animate={{ opacity: 1 }}
                     exit={{ opacity: 0 }}
                   >
                     <motion.svg 
                       className="w-5 h-5 mr-2" 
                       fill="none" 
                       viewBox="0 0 24 24" 
                       stroke="currentColor"
                       whileHover={{ rotate: 5 }}
                     >
                       {userType === 'buyer' ? (
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                       ) : (
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                       )}
                     </motion.svg>
                     Créer {userType} Compte
                   </motion.span>
                 )}
               </AnimatePresence>
             </motion.button>
           </form>

           <motion.div 
             className="mt-6 text-center"
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             transition={{ delay: 1 }}
           >
             <p className="text-gray-600">
               Vous avez déjà un compte ?{' '}
               <Link 
                 to="/login" 
                 className="font-medium text-blue-600 hover:text-blue-500 transition-colors duration-200"
                 onClick={() => notifications.info('Redirecting to login... 🔐')}
               >
                Se connecter
               </Link>
             </p>
           </motion.div>

           {/* Trust indicators with subtle animation */}
           <motion.div 
             className="mt-6 pt-6 border-t border-gray-200"
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             transition={{ delay: 1.1 }}
           >
             <div className="flex items-center justify-center space-x-6 text-xs text-gray-500">
               {[
                 { icon: 'M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z', text: '256-bit SSL', color: 'text-green-500' },
                 { icon: 'M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z', text: 'GDPR Compliant', color: 'text-blue-500' },
                 { icon: 'M18 8a6 6 0 01-7.743 5.743L10 14l-1 1-1 1H6v2H2v-4l4.257-4.257A6 6 0 1118 8zm-6-4a1 1 0 100 2 2 2 0 012 2 1 1 0 102 0 4 4 0 00-4-4z', text: '', color: 'text-purple-500' }
               ].map((item, index) => (
                 <motion.div 
                   key={index}
                   className="flex items-center"
                   whileHover={{ scale: 1.1 }}
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: 1.2 + index * 0.1 }}
                 >
                   <svg className={`w-4 h-4 mr-1 ${item.color}`} fill="currentColor" viewBox="0 0 20 20">
                     <path fillRule="evenodd" d={item.icon} clipRule="evenodd" />
                   </svg>
                   {item.text}
                 </motion.div>
               ))}
             </div>
           </motion.div>
         </motion.div>
       </motion.div>
     </div>
   </div>
 );
};

export default Register;