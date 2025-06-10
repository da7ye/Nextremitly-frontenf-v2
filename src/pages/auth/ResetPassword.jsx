import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Alert from '../../components/ui/Alert';
import OTPForm from '../../components/auth/OTPForm';
import { authService } from '../../api/auth';

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  if (!email) {
    navigate('/forgot-password');
    return null;
  }

  const handleVerify = async (email, otp) => {
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match");
      return { success: false };
    }
    
    try {
      const response = await authService.confirmPasswordReset(email, otp, newPassword);
      if (response.status === 200) {
        setSuccess('Password reset successfully. You can now login with your new password.');
        navigate('/login', { state: { email } });
      }
      return response;
    } catch (error) {
      setError(error.response?.data?.error || 'Password reset failed');
      return error.response;
    }
  };

  const handleResend = async (email) => {
    try {
      const response = await authService.resendOTP(email, 'password_reset');
      return response;
    } catch (error) {
      return error.response;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Reset your password</h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Enter the OTP sent to your email and your new password
          </p>
        </div>
        
        {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
        {success && <Alert type="success" message={success} onClose={() => setSuccess(null)} />}
        
        <div className="bg-white py-8 px-6 shadow rounded-lg">
          <div className="mb-6">
            <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">
              New Password
            </label>
            <input
              type="password"
              id="newPassword"
              name="newPassword"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
          
          <div className="mb-6">
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
              Confirm New Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            />
          </div>
          
          <OTPForm 
            email={email} 
            purpose="password_reset" 
            onVerify={handleVerify} 
            onResend={handleResend} 
          />
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;