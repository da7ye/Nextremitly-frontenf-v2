import React, { useState, useEffect } from 'react';
import Alert from '../../components/ui/Alert';
import { authService } from '../../api/auth';
import { useAuth } from '../../contexts.jsx/AuthContext';

const Profile = () => {
  const { user, logout } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    nom_complet: '',
    adrese: '',
    numero_telephone: '',
    // Buyer fields
    preferred_payment_method: '',
    date_of_birth: '',
    // Merchant fields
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
        setError('Failed to load profile');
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
    setError(null);
    
    try {
      const response = await authService.updateProfile(formData);
      setProfile(response.data);
      setSuccess('Profile updated successfully');
      setEditMode(false);
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  // Updated handlePasswordChange function for the Profile component

const handlePasswordChange = async (e) => {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const oldPassword = formData.get('oldPassword');
    const newPassword = formData.get('newPassword');
    const confirmPassword = formData.get('confirmPassword');
    
    // Clear previous errors
    setError(null);
    setSuccess(null);
    
    // Client-side validation
    if (!oldPassword || !newPassword || !confirmPassword) {
      setError('All password fields are required');
      return;
    }
    
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      setError("New passwords don't match");
      return;
    }
    
    if (oldPassword === newPassword) {
      setError("New password must be different from current password");
      return;
    }
    
    setLoading(true);
    
    try {
      await authService.changePassword(oldPassword, newPassword);
      
      setSuccess('Password changed successfully. You will be logged out in 3 seconds...');
      
      // Clear the form
      e.target.reset();
      setShowPasswordForm(false);
      
      // Log out after a delay
      setTimeout(() => {
        logout();
      }, 3000);
      
    } catch (error) {
      console.error('Password change error:', error);
      
      // Handle different types of errors
      if (error.response?.status === 400) {
        const errorData = error.response.data;
        
        if (errorData.errors) {
          // Handle serializer errors
          if (errorData.errors.old_password) {
            setError(errorData.errors.old_password[0]);
          } else if (errorData.errors.new_password) {
            setError(errorData.errors.new_password[0]);
          } else if (errorData.errors.non_field_errors) {
            setError(errorData.errors.non_field_errors[0]);
          } else {
            setError('Invalid input. Please check your passwords.');
          }
        } else if (errorData.message) {
          setError(errorData.message);
        } else {
          setError('Invalid password information provided');
        }
      } else if (error.response?.status === 401) {
        setError('Session expired. Please log in again.');
        setTimeout(() => logout(), 2000);
      } else if (error.message) {
        setError(error.message);
      } else {
        setError('Failed to change password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && !profile) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!profile) {
    return <div className="text-center py-8 text-gray-600">Profile not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      

      {/* Main Content */}
      <main className=" mx-auto px-4 sm:px-6 lg:px-30 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">
            {user.user_type === 'merchant' ? 'Business Profile' : 'Personal Profile'}
          </h1>
          {!editMode && (
            <button
              onClick={() => setEditMode(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Edit Profile
            </button>
          )}
        </div>
        
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess(null)} />}
        
        <div className="bg-white shadow rounded-lg overflow-hidden">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6 text-white">
            <div className="flex items-center">
              <div className="bg-white p-2 rounded-full">
                <svg className="h-10 w-10 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {user.user_type === 'merchant' ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  )}
                </svg>
              </div>
              <div className="ml-4">
                <h2 className="text-xl font-bold">
                  {user.user_type === 'merchant' ? profile.business_name : profile.nom_complet}
                </h2>
                <p className="text-blue-100">{profile.email}</p>
              </div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="p-6">
            {editMode ? (
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="nom_complet" className="block text-sm font-medium text-gray-700">
                      Full Name
                    </label>
                    <input
                      type="text"
                      id="nom_complet"
                      name="nom_complet"
                      value={formData.nom_complet}
                      onChange={handleChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="numero_telephone" className="block text-sm font-medium text-gray-700">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      id="numero_telephone"
                      name="numero_telephone"
                      value={formData.numero_telephone}
                      onChange={handleChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                      required
                    />
                  </div>
                  
                  <div className="sm:col-span-2">
                    <label htmlFor="adrese" className="block text-sm font-medium text-gray-700">
                      Address
                    </label>
                    <input
                      type="text"
                      id="adrese"
                      name="adrese"
                      value={formData.adrese}
                      onChange={handleChange}
                      className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    />
                  </div>
                  
                  {user.user_type === 'buyer' ? (
                    <>
                      <div>
                        <label htmlFor="preferred_payment_method" className="block text-sm font-medium text-gray-700">
                          Preferred Payment Method
                        </label>
                        <select
                          id="preferred_payment_method"
                          name="preferred_payment_method"
                          value={formData.preferred_payment_method || ''}
                          onChange={handleChange}
                          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                        >
                          <option value="">Select a method</option>
                          <option value="bankilt">Bankilt</option>
                          <option value="paypal">PayPal</option>
                          <option value="stripe">Stripe</option>
                          <option value="sedad">Sedad</option>
                          <option value="mtn_mobile_money">MTN Mobile Money</option>
                        </select>
                      </div>
                      
                      <div>
                        <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-700">
                          Date of Birth
                        </label>
                        <input
                          type="date"
                          id="date_of_birth"
                          name="date_of_birth"
                          value={formData.date_of_birth || ''}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="sm:col-span-2">
                        <label htmlFor="business_name" className="block text-sm font-medium text-gray-700">
                          Business Name
                        </label>
                        <input
                          type="text"
                          id="business_name"
                          name="business_name"
                          value={formData.business_name || ''}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                          required
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="website" className="block text-sm font-medium text-gray-700">
                          Website
                        </label>
                        <input
                          type="url"
                          id="website"
                          name="website"
                          value={formData.website || ''}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                          placeholder="https://example.com"
                        />
                      </div>
                      
                      <div>
                        <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                          Business Category
                        </label>
                        <input
                          type="text"
                          id="category"
                          name="category"
                          value={formData.category || ''}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        />
                      </div>
                      
                      <div className="sm:col-span-2">
                        <label htmlFor="bank_account_number" className="block text-sm font-medium text-gray-700">
                          Bank Account Number
                        </label>
                        <input
                          type="text"
                          id="bank_account_number"
                          name="bank_account_number"
                          value={formData.bank_account_number || ''}
                          onChange={handleChange}
                          className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                          required
                        />
                      </div>
                    </>
                  )}
                </div>
                
                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setEditMode(false)}
                    className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className={`px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-6">
                {/* Personal Information */}
                <div className="border-b border-gray-200 pb-6">
                  <h2 className="text-lg font-medium text-gray-900">Personal Information</h2>
                  <div className="mt-4 grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Full Name</p>
                      <p className="mt-1 text-sm text-gray-900">{profile.nom_complet}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Email</p>
                      <p className="mt-1 text-sm text-gray-900">{profile.email}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Phone Number</p>
                      <p className="mt-1 text-sm text-gray-900">
                        {profile.numero_telephone || (
                          <span className="text-gray-400">Not provided</span>
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Address</p>
                      <p className="mt-1 text-sm text-gray-900">
                        {profile.adrese || (
                          <span className="text-gray-400">Not provided</span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* User Type Specific Information */}
                {user.user_type === 'buyer' ? (
                  <div className="border-b border-gray-200 pb-6">
                    <h2 className="text-lg font-medium text-gray-900">Payment Preferences</h2>
                    <div className="mt-4 grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Preferred Payment Method</p>
                        <p className="mt-1 text-sm text-gray-900">
                          {profile.preferred_payment_method ? (
                            <span className="capitalize">{profile.preferred_payment_method.replace(/_/g, ' ')}</span>
                          ) : (
                            <span className="text-gray-400">Not specified</span>
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Date of Birth</p>
                        <p className="mt-1 text-sm text-gray-900">
                          {profile.date_of_birth || (
                            <span className="text-gray-400">Not specified</span>
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Account Status</p>
                        <div className="mt-1 flex items-center">
                          <span className={`h-2 w-2 rounded-full ${user.is_verified ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                          <span className="ml-2 text-sm text-gray-900">
                            {user.is_verified ? 'Verified' : 'Pending Verification'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="border-b border-gray-200 pb-6">
                    <h2 className="text-lg font-medium text-gray-900">Business Information</h2>
                    <div className="mt-4 grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Business Name</p>
                        <p className="mt-1 text-sm text-gray-900">{profile.business_name}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Website</p>
                        <p className="mt-1 text-sm text-gray-900">
                          {profile.website ? (
                            <a 
                              href={profile.website.startsWith('http') ? profile.website : `https://${profile.website}`} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-blue-600 hover:underline"
                            >
                              {profile.website}
                            </a>
                          ) : (
                            <span className="text-gray-400">Not provided</span>
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Business Category</p>
                        <p className="mt-1 text-sm text-gray-900">
                          {profile.category || (
                            <span className="text-gray-400">Not specified</span>
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Bank Account</p>
                        <p className="mt-1 text-sm text-gray-900">
                          {profile.bank_account_number ? (
                            <span className="font-mono">•••• •••• •••• {profile.bank_account_number.slice(-4)}</span>
                          ) : (
                            <span className="text-gray-400">Not provided</span>
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Verification Status</p>
                        <div className="mt-1 flex items-center">
                          <span className={`h-2 w-2 rounded-full ${profile.verification_status ? 'bg-green-500' : 'bg-yellow-500'}`}></span>
                          <span className="ml-2 text-sm text-gray-900">
                            {profile.verification_status ? 'Verified' : 'Pending Verification'}
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Account Status</p>
                        <div className="mt-1 flex items-center">
                          <span className={`h-2 w-2 rounded-full ${profile.activation_status ? 'bg-green-500' : 'bg-red-500'}`}></span>
                          <span className="ml-2 text-sm text-gray-900">
                            {profile.activation_status ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Change Password Section */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium text-gray-900">Password Settings</h3>
              <button
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="text-sm font-medium text-blue-600 hover:text-blue-800"
              >
                {showPasswordForm ? 'Hide' : 'Change Password'}
              </button>
            </div>
            
            {showPasswordForm && (
              <form onSubmit={handlePasswordChange} className="mt-4 space-y-4">
                <div>
                  <label htmlFor="oldPassword" className="block text-sm font-medium text-gray-700">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="oldPassword"
                    name="oldPassword"
                    required
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Enter your current password"
                  />
                </div>
                
                <div>
                  <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
                    New Password
                  </label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    required
                    minLength="8"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="At least 8 characters"
                  />
                </div>
                
                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    required
                    minLength="8"
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Confirm your new password"
                  />
                </div>
                
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className={`px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Profile;