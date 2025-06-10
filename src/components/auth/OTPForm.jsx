import React, { useState } from 'react';
import Alert from '../ui/Alert';

const OTPForm = ({ email, purpose = 'verification', onVerify, onResend }) => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const result = await onVerify(email, otp);
      if (result.success) {
        setSuccess(result.data.message || 'Verification successful!');
      } else {
        setError(result.error || 'Verification failed');
      }
    } catch (err) {
      setError('An error occurred during verification');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await onResend(email, purpose);
      if (result.success) {
        setSuccess(result.data.message || 'New OTP sent successfully!');
      } else {
        setError(result.error || 'Failed to resend OTP');
      }
    } catch (err) {
      setError('An error occurred while resending OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-center">
        {purpose === 'verification' ? 'Email Verification' : 'Password Reset'}
      </h2>
      
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess(null)} />}
      
      <p className="mb-4 text-gray-600">
        We've sent a 6-digit OTP to {email}. Please enter it below to verify your email.
      </p>
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="otp" className="block text-gray-700 font-medium mb-2">
            OTP Code
          </label>
          <input
            type="text"
            id="otp"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter 6-digit code"
            maxLength="6"
            required
          />
        </div>
        
        <button
          type="submit"
          disabled={loading}
          className={`w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {loading ? 'Verifying...' : 'Verify'}
        </button>
      </form>
      
      <div className="mt-4 text-center">
        <button
          onClick={handleResend}
          disabled={loading}
          className="text-blue-600 hover:text-blue-800 focus:outline-none"
        >
          Resend OTP
        </button>
      </div>
    </div>
  );
};

export default OTPForm;