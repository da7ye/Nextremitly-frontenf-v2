// src/pages/About.jsx - Public landing page accessible to everyone
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  staggerContainer,
  fadeIn,
  slideIn,
  textVariant,
  zoomIn
} from '../utils/motion';

const About = () => {
  const { isAuthenticated } = useAuth();
  const [activeFeature, setActiveFeature] = useState(0);

  // Enhanced features with detailed information
  const features = [
    {
      icon: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
      title: "Multiple Wallets",
      description: "Accept payments from Bankily, Sedad, Bimbank, PayPal, and more",
      bgColor: "bg-blue-100",
      textColor: "text-blue-600",
      details: "Support for 15+ payment methods including local and international options"
    },
    {
      icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
      title: "Bank-Level Security",
      description: "Enterprise-grade security with OTP verification and encryption",
      bgColor: "bg-green-100",
      textColor: "text-green-600",
      details: "PCI DSS compliant with advanced fraud detection and 99.9% uptime"
    },
    {
      icon: 'M13 10V3L4 14h7v7l9-11h-7z',
      title: "Lightning Fast",
      description: "Process payments in seconds with real-time notifications",
      bgColor: "bg-purple-100",
      textColor: "text-purple-600",
      details: "Average transaction time under 3 seconds with instant confirmations"
    },
    {
      icon: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z',
      title: "Easy Integration",
      description: "Simple API integration with comprehensive documentation",
      bgColor: "bg-orange-100",
      textColor: "text-orange-600",
      details: "RESTful API with SDKs for popular programming languages"
    }
  ];

  // Company values
  const values = [
    {
      title: "Security First",
      description: "We prioritize the security of your transactions and personal information above all else.",
      icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
      color: 'blue'
    },
    {
      title: "Reliability",
      description: "Our platform is built to provide consistent, dependable service 24/7.",
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
      color: 'green'
    },
    {
      title: "Innovation",
      description: "We continuously improve our services to meet evolving customer needs.",
      icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z',
      color: 'purple'
    }
  ];

  // Stats for the platform
  const publicStats = [
    { number: '50K+', label: 'Happy Users', icon: '👥' },
    { number: '99.9%', label: 'Uptime', icon: '⚡' },
    { number: '2 sec', label: 'Avg. Transaction Time', icon: '⏱️' },
    { number: '15+', label: 'Payment Methods', icon: '💳' }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 relative overflow-hidden"
    >
      {/* Animated Background Elements */}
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
        
        {/* Floating Elements */}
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

      <div className="relative z-10">
        {/* Hero Section */}
        <motion.div 
          className="relative overflow-hidden"
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          {/* Hero Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-transparent"></div>
          </div>
          
          {/* Floating Elements */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(8)].map((_, i) => (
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

          <div className="relative px-6 py-20 sm:px-8 lg:px-16">
            <div className="max-w-7xl mx-auto">
              <div className="text-center">
                <motion.h1 
                  variants={textVariant(0.1)}
                  className="text-4xl font-bold text-white sm:text-6xl lg:text-7xl mb-6"
                >
                  <motion.span 
                    className="text-blue-200"
                    initial={{ x: -100, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.5 }}
                  >
                    Next
                  </motion.span>
                  <motion.span 
                    className="text-green-400"
                    initial={{ x: 100, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.6, delay: 0.7 }}
                  >
                    remitly
                  </motion.span>
                </motion.h1>
                
                <motion.p 
                  variants={textVariant(0.2)}
                  className="mt-6 text-xl text-blue-100 max-w-3xl mx-auto lg:text-2xl"
                >
                  Simplify your online payments with our secure payment gateway. 
                  Accept payments from multiple wallets and banks across Mauritania.
                </motion.p>
                
                <motion.div 
                  variants={textVariant(0.3)}
                  className="mt-10 flex flex-col sm:flex-row justify-center gap-4"
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link
                      to={isAuthenticated ? "/dashboard" : "/register"}
                      className="bg-white text-blue-600 px-8 py-4 rounded-xl font-medium hover:bg-blue-50 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      {isAuthenticated ? "Go to Dashboard" : "Get Started Free"}
                    </Link>
                  </motion.div>
                  
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Link
                      to={isAuthenticated ? "/about" : "/login"}
                      className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-xl font-medium hover:bg-white/20 transition-all duration-300"
                    >
                      {isAuthenticated ? "Learn More" : "Sign In"}
                    </Link>
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 py-16">
          
          {/* Features Section */}
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="mb-20"
          >
            <motion.div 
              variants={textVariant(0.1)}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Why Choose Nextremitly?
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                Powerful features designed to simplify your payment processing and enhance security
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  variants={fadeIn('up', 'spring', index * 0.1, 0.75)}
                  whileHover={{ y: -10, scale: 1.02 }}
                  onHoverStart={() => setActiveFeature(index)}
                  className="bg-white/80 backdrop-blur-lg rounded-2xl p-8 shadow-lg border border-white/20 text-center group cursor-pointer"
                >
                  <motion.div 
                    whileHover={{ scale: 1.1, rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className={`w-16 h-16 ${feature.bgColor} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:shadow-lg`}
                  >
                    <svg className={`w-8 h-8 ${feature.textColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={feature.icon} />
                    </svg>
                  </motion.div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{feature.title}</h3>
                  <p className="text-gray-600 mb-4">{feature.description}</p>
                  <AnimatePresence>
                    {activeFeature === index && (
                      <motion.p 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-sm text-gray-500 border-t border-gray-200 pt-4"
                      >
                        {feature.details}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Stats Section */}
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            className="mb-20"
          >
            <div className="bg-gradient-to-r from-blue-600 to-green-600 rounded-3xl p-12 text-white relative overflow-hidden">
              {/* Background Pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0" style={{
                  backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(255,255,255,.1) 2px, rgba(255,255,255,.1) 4px)`
                }}></div>
              </div>
              
              <div className="relative z-10">
                <div className="text-center mb-12">
                  <motion.h2 
                    variants={textVariant(0.1)}
                    className="text-3xl font-bold mb-4"
                  >
                    Trusted by Thousands
                  </motion.h2>
                  <motion.p 
                    variants={textVariant(0.2)}
                    className="text-xl text-blue-100"
                  >
                    Join the growing community of businesses using Nextremitly
                  </motion.p>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  {publicStats.map((stat, index) => (
                    <motion.div
                      key={index}
                      variants={fadeIn('up', 'spring', index * 0.1, 0.75)}
                      className="text-center"
                    >
                      <div className="text-4xl mb-2">{stat.icon}</div>
                      <motion.div 
                        className="text-3xl font-bold mb-2"
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: 0.5 + index * 0.1, type: "spring", stiffness: 200 }}
                      >
                        {stat.number}
                      </motion.div>
                      <div className="text-blue-100">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Values Section */}
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            className="mb-20"
          >
            <motion.div 
              variants={textVariant(0.1)}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Core Values</h2>
              <p className="text-xl text-gray-600">
                The principles that guide everything we do at Nextremitly
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {values.map((value, index) => (
                <motion.div
                  key={index}
                  variants={fadeIn('up', 'spring', index * 0.1, 0.75)}
                  whileHover={{ y: -5, scale: 1.02 }}
                  className="text-center p-8 bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20"
                >
                  <motion.div 
                    whileHover={{ scale: 1.1, rotate: 360 }}
                    transition={{ duration: 0.6 }}
                    className={`w-16 h-16 bg-${value.color}-100 rounded-2xl flex items-center justify-center mx-auto mb-6`}
                  >
                    <svg className={`w-8 h-8 text-${value.color}-600`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={value.icon} />
                    </svg>
                  </motion.div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{value.description}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Mission & Vision Section */}
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20"
          >
            <motion.div 
              variants={fadeIn('right', 'spring', 0.1, 0.75)}
              className="bg-white/80 backdrop-blur-lg rounded-2xl p-8 shadow-lg border border-white/20"
            >
              <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
              <p className="text-gray-600 leading-relaxed">
                To revolutionize digital payments in Mauritania by providing secure, reliable, 
                and easy-to-use payment solutions for businesses and individuals. We aim to 
                bridge the gap between traditional financial services and modern digital needs.
              </p>
            </motion.div>

            <motion.div 
              variants={fadeIn('left', 'spring', 0.2, 0.75)}
              className="bg-white/80 backdrop-blur-lg rounded-2xl p-8 shadow-lg border border-white/20"
            >
              <div className="w-16 h-16 bg-green-100 rounded-2xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Vision</h2>
              <p className="text-gray-600 leading-relaxed">
                To become the leading payment gateway in West Africa, enabling seamless 
                financial transactions across the region. We envision a future where 
                digital payments are accessible, secure, and trusted by everyone.
              </p>
            </motion.div>
          </motion.div>

          {/* Call to Action */}
          <motion.div 
            variants={fadeIn('up', 'spring', 0.1, 0.75)}
            initial="hidden"
            whileInView="show"
            className="bg-gradient-to-r from-blue-600 to-green-600 rounded-2xl p-8 text-white text-center"
          >
            <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join thousands of businesses already using Nextremitly for their payment needs
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to={isAuthenticated ? "/dashboard" : "/register"}
                  className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg shadow-lg hover:bg-gray-50 transition-all"
                >
                  {isAuthenticated ? "Go to Dashboard" : "Create Free Account"}
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/about"
                  className="px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-blue-600 transition-all"
                >
                  Learn More
                </Link>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default About;