import React, { useState, useEffect } from 'react';
import { authService } from '../../api/auth';
import { useAuth } from '../../contexts/AuthContext';
import { notifications } from '../../services/notifications'; // Import notifications
import { motion, AnimatePresence } from 'framer-motion';

const Profile = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Form state
  const [formData, setFormData] = useState({
    nom_complet: '',
    adrese: '',
    numero_telephone: '',
    preferred_payment_method: '',
    date_of_birth: '',
    business_name: '',
    website: '',
    category: '',
    bank_account_number: '',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await authService.getProfile();
        setProfile(response.data);
        setFormData(response.data);
        setLoading(false);
      } catch (error) {
        notifications.apiError(error, 'Failed to load profile');
        setLoading(false);
      }
    };
    
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      // Use promise notification for profile update
      const response = await notifications.promise(
        authService.updateProfile(formData),
        {
          loading: 'Updating your profile...',
          success: 'Profile updated successfully! ✅',
          error: 'Failed to update profile'
        }
      );
      
      setProfile(response.data);
      setEditMode(false);
      
      // Show additional helpful info
      notifications.info('Your changes have been saved and are now active 📝', {
        duration: 4000,
      });
      
    } catch (error) {
      // Error already handled by promise notification
      console.error('Profile update failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.target);
    const oldPassword = formData.get('oldPassword');
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmPassword');

    if (newPassword !== confirmPassword) {
      notifications.error('New passwords do not match 🔐');
      setLoading(false);
      return;
    }

    if (newPassword.length < 8) {
      notifications.warning('Password must be at least 8 characters long 🔒');
      setLoading(false);
      return;
    }

    try {
      await notifications.promise(
        authService.changePassword({
          old_password: oldPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
        {
          loading: 'Updating your password...',
          success: 'Password changed successfully! 🔐 Your account is now more secure.',
          error: 'Failed to change password'
        }
      );
      
      setShowPasswordForm(false);
      e.target.reset();
      
      // Show security advice
      notifications.info('Remember to use your new password for future logins 🔑', {
        duration: 5000,
      });
      
    } catch (error) {
      if (error.response?.status === 400) {
        const errorData = error.response.data;
        if (errorData.old_password) {
          notifications.error('Current password is incorrect 🚫');
        } else if (errorData.new_password) {
          const message = Array.isArray(errorData.new_password) 
            ? errorData.new_password.join(' ') 
            : errorData.new_password;
          notifications.error(`Password error: ${message}`);
        } else if (errorData.non_field_errors) {
          const message = Array.isArray(errorData.non_field_errors)
            ? errorData.non_field_errors.join(' ')
            : errorData.non_field_errors;
          notifications.error(message);
        } else {
          notifications.error('Invalid password information provided. Please check your passwords.');
        }
      } else {
        notifications.apiError(error, 'Failed to change password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && !profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex justify-center items-center">
        <motion.div 
          className="flex flex-col items-center space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-200 rounded-full"></div>
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin absolute top-0"></div>
          </div>
          <p className="text-gray-600 font-medium">Loading your profile...</p>
        </motion.div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex justify-center items-center">
        <div className="text-center py-8 text-gray-600">Profile not found</div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: 'M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2H5a2 2 0 00-2-2z' },
    { id: 'personal', label: 'Personal Info', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { id: 'security', label: 'Security', icon: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' },
    ...(user.user_type === 'merchant' ? [{ id: 'business', label: 'Business', icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' }] : [])
  ];

  const profileStats = [
    {
      label: 'Account Created',
      value: new Date(profile.date_joined).toLocaleDateString(),
      icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2v16a2 2 0 002 2z'
    },
    {
      label: 'Last Login',
      value: profile.last_login ? new Date(profile.last_login).toLocaleDateString() : 'N/A',
      icon: 'M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1'
    },
    {
      label: 'Verification Status',
      value: profile.is_verified ? 'Verified' : 'Pending',
      icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    {
      label: 'Account Status',
      value: profile.activation_status ? 'Active' : 'Inactive',
      icon: 'M13 10V3L4 14h7v7l9-11h-7z'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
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
      </div>

      <div className="relative z-10">
        {/* Header Section */}
        <motion.div 
          className="relative overflow-hidden"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Hero Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-800">
            <div className="absolute inset-0 bg-black/20"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/90 to-transparent"></div>
          </div>
          
          {/* Floating Elements */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 bg-white/30 rounded-full"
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

          <div className="relative px-6 py-16 sm:px-8 lg:px-16">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between space-y-6 lg:space-y-0">
                {/* Profile Header */}
                <div className="flex items-center space-x-6">
                  <motion.div 
                    className="relative"
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="w-24 h-24 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl flex items-center justify-center shadow-2xl">
                      <svg className="w-12 h-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        {user.user_type === 'merchant' ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        )}
                      </svg>
                    </div>
                    {profile.is_verified && (
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 border-4 border-white rounded-full flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    )}
                  </motion.div>
                  
                  <div className="text-white">
                    <h1 className="text-3xl lg:text-4xl font-bold mb-2">
                      {user.user_type === 'merchant' ? (
                        profile.business_name || profile.nom_complet || 'Business Profile'
                      ) : (
                        profile.nom_complet || 'Personal Profile'
                      )}
                    </h1>
                    <p className="text-blue-100 text-lg mb-3">{profile.email}</p>
                    <div className="flex flex-wrap gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        user.user_type === 'merchant' 
                          ? 'bg-green-500/20 text-green-200 border border-green-400/30' 
                          : 'bg-blue-500/20 text-blue-200 border border-blue-400/30'
                      }`}>
                        {user.user_type === 'merchant' ? 'Business Account' : 'Personal Account'}
                      </span>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        profile.activation_status 
                          ? 'bg-green-500/20 text-green-200 border border-green-400/30' 
                          : 'bg-red-500/20 text-red-200 border border-red-400/30'
                      }`}>
                        {profile.activation_status ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3">
                  <motion.button
                    onClick={() => {
                      setEditMode(!editMode);
                      if (!editMode) {
                        notifications.info('Edit mode activated! Make your changes and save 📝');
                      } else {
                        notifications.info('Edit mode cancelled 👋');
                      }
                    }}
                    className="px-6 py-3 bg-white/10 backdrop-blur-md border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all duration-300 font-medium flex items-center space-x-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <span>{editMode ? 'Cancel Edit' : 'Edit Profile'}</span>
                  </motion.button>
                  
                  <motion.button
                    onClick={() => {
                      setShowPasswordForm(!showPasswordForm);
                      if (!showPasswordForm) {
                        notifications.info('Security settings opened! Keep your account safe 🔐');
                      }
                    }}
                    className="px-6 py-3 bg-white text-blue-600 rounded-xl hover:bg-blue-50 transition-all duration-300 font-medium flex items-center space-x-2"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                    <span>Security</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-16 py-8">
          {/* Tab Navigation */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="border-b border-gray-200 bg-white/60 backdrop-blur-lg rounded-t-2xl">
              <nav className="flex space-x-8 px-6">
                {tabs.map((tab) => (
                  <motion.button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      notifications.info(`Switched to ${tab.label} tab 📂`);
                    }}
                    className={`py-4 px-2 border-b-2 font-medium text-sm flex items-center space-x-2 transition-all duration-300 ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                    whileHover={{ y: -2 }}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={tab.icon} />
                    </svg>
                    <span>{tab.label}</span>
                  </motion.button>
                ))}
              </nav>
            </div>
          </motion.div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Stats Cards */}
                  <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {profileStats.map((stat, index) => (
                      <motion.div
                        key={index}
                        className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/20"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ y: -5, scale: 1.02 }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                          </div>
                          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                            <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={stat.icon} />
                            </svg>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Quick Actions */}
                  <motion.div 
                    className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 shadow-lg border border-white/20"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="space-y-3">
                      <button 
                        onClick={() => {
                          setActiveTab('personal');
                          notifications.info('Opening personal information tab 👤');
                        }}
                        className="w-full text-left px-4 py-3 rounded-xl bg-gray-50 hover:bg-blue-50 transition-colors duration-200 flex items-center space-x-3"
                      >
                        <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="font-medium text-gray-700">Update Personal Info</span>
                      </button>
                      
                      <button 
                        onClick={() => {
                          setActiveTab('security');
                          notifications.info('Opening security settings 🔐');
                        }}
                        className="w-full text-left px-4 py-3 rounded-xl bg-gray-50 hover:bg-blue-50 transition-colors duration-200 flex items-center space-x-3"
                      >
                        <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        <span className="font-medium text-gray-700">Change Password</span>
                      </button>

                      {user.user_type === 'merchant' && (
                        <button 
                          onClick={() => {
                            setActiveTab('business');
                            notifications.info('Opening business settings 🏢');
                          }}
                          className="w-full text-left px-4 py-3 rounded-xl bg-gray-50 hover:bg-blue-50 transition-colors duration-200 flex items-center space-x-3"
                        >
                          <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                          </svg>
                          <span className="font-medium text-gray-700">Business Settings</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                </div>
              )}

              {/* Personal Info Tab */}
              {activeTab === 'personal' && (
                <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 overflow-hidden">
                  {editMode ? (
                    <form onSubmit={handleSubmit} className="p-8">
                      <h3 className="text-xl font-semibold text-gray-900 mb-6">Edit Personal Information</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                          <input
                            type="text"
                            name="nom_complet"
                            value={formData.nom_complet || ''}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            placeholder="Enter your full name"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                          <input
                            type="tel"
                            name="numero_telephone"
                            value={formData.numero_telephone || ''}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            placeholder="Enter your phone number"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                          <textarea
                            name="adrese"
                            value={formData.adrese || ''}
                            onChange={handleChange}
                            rows="3"
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            placeholder="Enter your address"
                          />
                        </div>

                        {user.user_type === 'buyer' && (
                          <>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                              <input
                                type="date"
                                name="date_of_birth"
                                value={formData.date_of_birth || ''}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                              />
                            </div>
                          </>
                        )}
                      </div>

                      <div className="flex justify-end space-x-4 mt-8">
                        <button
                          type="button"
                          onClick={() => {
                            setEditMode(false);
                            notifications.info('Changes cancelled 👋');
                          }}
                          className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium flex items-center space-x-2"
                        >
                          {loading && (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          )}
                          <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-8">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-semibold text-gray-900">Personal Information</h3>
                        <button
                          onClick={() => {
                            setEditMode(true);
                            notifications.info('Edit mode activated! Make your changes ✏️');
                          }}
                          className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 font-medium flex items-center space-x-2"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span>Edit</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-gray-500">Full Name</p>
                          <p className="text-gray-900 font-medium">{profile.nom_complet || 'Not provided'}</p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-medium text-gray-500">Email</p>
                          <p className="text-gray-900 font-medium">{profile.email}</p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-medium text-gray-500">Phone Number</p>
                          <p className="text-gray-900 font-medium">{profile.numero_telephone || 'Not provided'}</p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-medium text-gray-500">User Type</p>
                          <p className="text-gray-900 font-medium capitalize">{user.user_type}</p>
                        </div>

                        <div className="md:col-span-2 space-y-1">
                          <p className="text-sm font-medium text-gray-500">Address</p>
                          <p className="text-gray-900 font-medium">{profile.adrese || 'Not provided'}</p>
                        </div>

                        {user.user_type === 'buyer' && (
                          <>
                            <div className="space-y-1">
                              <p className="text-sm font-medium text-gray-500">Date of Birth</p>
                              <p className="text-gray-900 font-medium">
                                {profile.date_of_birth ? new Date(profile.date_of_birth).toLocaleDateString() : 'Not provided'}
                              </p>
                            </div>

                            <div className="space-y-1">
                              <p className="text-sm font-medium text-gray-500">Preferred Payment Method</p>
                              <p className="text-gray-900 font-medium capitalize">{profile.preferred_payment_method || 'Not set'}</p>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Security Tab */}
              {activeTab === 'security' && (
                <div className="space-y-6">
                  {/* Password Change Section */}
                  <motion.div 
                    className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 overflow-hidden"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="p-8">
                      <div className="flex items-center justify-between mb-6">
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900">Password Settings</h3>
                          <p className="text-gray-600 mt-1">Keep your account secure with a strong password</p>
                        </div>
                        <button
                          onClick={() => {
                            setShowPasswordForm(!showPasswordForm);
                            if (!showPasswordForm) {
                              notifications.info('Password change form opened 🔐');
                            }
                          }}
                          className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 font-medium flex items-center space-x-2"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          <span>{showPasswordForm ? 'Cancel' : 'Change Password'}</span>
                        </button>
                      </div>

                      <AnimatePresence>
                        {showPasswordForm && (
                          <motion.form 
                            onSubmit={handlePasswordChange}
                            className="space-y-6"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.3 }}
                          >
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">Current Password</label>
                              <input
                                type="password"
                                name="oldPassword"
                                required
                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                placeholder="Enter your current password"
                              />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                                <input
                                  type="password"
                                  name="newPassword"
                                  required
                                  minLength="8"
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                  placeholder="At least 8 characters"
                                />
                              </div>

                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm New Password</label>
                                <input
                                  type="password"
                                  name="confirmPassword"
                                  required
                                  minLength="8"
                                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                  placeholder="Confirm your new password"
                                />
                              </div>
                            </div>

                            <div className="flex justify-end">
                              <button
                                type="submit"
                                disabled={loading}
                                className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium flex items-center space-x-2"
                              >
                                {loading && (
                                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                )}
                                <span>{loading ? 'Updating...' : 'Update Password'}</span>
                              </button>
                            </div>
                          </motion.form>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>

                  {/* Security Overview */}
                  <motion.div 
                    className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 p-8"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <h3 className="text-xl font-semibold text-gray-900 mb-6">Security Overview</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          profile.is_verified ? 'bg-green-100' : 'bg-yellow-100'
                        }`}>
                          <svg className={`w-6 h-6 ${
                            profile.is_verified ? 'text-green-600' : 'text-yellow-600'
                          }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Email Verification</p>
                          <p className={`text-sm ${profile.is_verified ? 'text-green-600' : 'text-yellow-600'}`}>
                            {profile.is_verified ? 'Verified' : 'Pending Verification'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          profile.activation_status ? 'bg-green-100' : 'bg-red-100'
                        }`}>
                          <svg className={`w-6 h-6 ${
                            profile.activation_status ? 'text-green-600' : 'text-red-600'
                          }`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Account Status</p>
                          <p className={`text-sm ${profile.activation_status ? 'text-green-600' : 'text-red-600'}`}>
                            {profile.activation_status ? 'Active' : 'Inactive'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* Business Tab (for merchants only) */}
              {activeTab === 'business' && user.user_type === 'merchant' && (
                <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-lg border border-white/20 overflow-hidden">
                  {editMode ? (
                    <form onSubmit={handleSubmit} className="p-8">
                      <h3 className="text-xl font-semibold text-gray-900 mb-6">Edit Business Information</h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Business Name</label>
                          <input
                            type="text"
                            name="business_name"
                            value={formData.business_name || ''}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            placeholder="Enter your business name"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
                          <input
                            type="url"
                            name="website"
                            value={formData.website || ''}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            placeholder="https://your-website.com"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Business Category</label>
                          <select
                            name="category"
                            value={formData.category || ''}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          >
                            <option value="">Select a category</option>
                            <option value="ecommerce">E-commerce</option>
                            <option value="retail">Retail</option>
                            <option value="services">Services</option>
                            <option value="technology">Technology</option>
                            <option value="healthcare">Healthcare</option>
                            <option value="education">Education</option>
                            <option value="other">Other</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Bank Account Number</label>
                          <input
                            type="text"
                            name="bank_account_number"
                            value={formData.bank_account_number || ''}
                            onChange={handleChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                            placeholder="Enter your bank account number"
                          />
                        </div>
                      </div>

                      <div className="flex justify-end space-x-4 mt-8">
                        <button
                          type="button"
                          onClick={() => {
                            setEditMode(false);
                            notifications.info('Changes cancelled 👋');
                          }}
                          className="px-6 py-3 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-all duration-200 font-medium"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium flex items-center space-x-2"
                        >
                          {loading && (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          )}
                          <span>{loading ? 'Saving...' : 'Save Changes'}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-8">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-xl font-semibold text-gray-900">Business Information</h3>
                        <button
                          onClick={() => {
                            setEditMode(true);
                            notifications.info('Business edit mode activated! 🏢');
                          }}
                          className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 font-medium flex items-center space-x-2"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span>Edit</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1">
                          <p className="text-sm font-medium text-gray-500">Business Name</p>
                          <p className="text-gray-900 font-medium">{profile.business_name || 'Not provided'}</p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-medium text-gray-500">Website</p>
                          <p className="text-gray-900 font-medium">
                            {profile.website ? (
                              <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                                {profile.website}
                              </a>
                            ) : (
                              'Not provided'
                            )}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-medium text-gray-500">Category</p>
                          <p className="text-gray-900 font-medium capitalize">{profile.category || 'Not specified'}</p>
                        </div>

                        <div className="space-y-1">
                          <p className="text-sm font-medium text-gray-500">Bank Account</p>
                          <p className="text-gray-900 font-medium">
                            {profile.bank_account_number ? '****' + profile.bank_account_number.slice(-4) : 'Not provided'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Profile;