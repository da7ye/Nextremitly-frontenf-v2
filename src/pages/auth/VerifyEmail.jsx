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
      <OTPForm 
        email={email} 
        purpose="verification" 
        onVerify={handleVerify} 
        onResend={handleResend} 
      />
  );
};

export default VerifyEmail;