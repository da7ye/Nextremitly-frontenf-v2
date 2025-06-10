import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import OTPForm from '../../components/auth/OTPForm';
import { authService } from '../../api/auth';

const VerifyEmail = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email;

  if (!email) {
    navigate('/register');
    return null;
  }

  const handleVerify = async (email, otp) => {
    try {
      const response = await authService.verifyEmail(email, otp);
      if (response.status === 200) {
        navigate('/login', { state: { email, verified: true } });
      }
      return response;
    } catch (error) {
      return error.response;
    }
  };

  const handleResend = async (email) => {
    try {
      const response = await authService.resendOTP(email, 'verification');
      return response;
    } catch (error) {
      return error.response;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <OTPForm 
        email={email} 
        purpose="verification" 
        onVerify={handleVerify} 
        onResend={handleResend} 
      />
    </div>
  );
};

export default VerifyEmail;