import api from "./axios";

export const authService = {
  // Buyer Registration
  registerBuyer: async (data) => {
    return api.post("auth/buyer/register/", data);
  },

  // Merchant Registration
  registerMerchant: async (data) => {
    return api.post("auth/merchant/register/", data);
  },

  // Login
  login: async (email, password) => {
    return api.post("auth/login/", { email, password });
  },

  // Logout
  logout: async () => {
    return api.post("auth/logout/");
  },

  // Get User Profile
  getProfile: async () => {
    return api.get("auth/profile/");
  },

  // Update Profile
  updateProfile: async (data) => {
    return api.patch("auth/profile/", data);
  },

  //   // Change Password
  //   changePassword: async (oldPassword, newPassword) => {
  //     return api.post('auth/password/change/', { old_password: oldPassword, new_password: newPassword });
  //   },

  // Change Password - Updated to include confirmation
  changePassword: async (oldPassword, newPassword) => {
    return api.post("auth/password/change/", {
      old_password: oldPassword,
      new_password: newPassword,
      new_password_confirm: newPassword,
    });
  },

  // Request Password Reset
  requestPasswordReset: async (email) => {
    return api.post("auth/password/reset/request/", { email });
  },

  // Confirm Password Reset
  confirmPasswordReset: async (email, otpCode, newPassword) => {
    return api.post("auth/password/reset/confirm/", {
      email,
      otp_code: otpCode,
      new_password: newPassword,
      new_password_confirm: newPassword,
    });
  },

  // Verify Email
  verifyEmail: async (email, otpCode) => {
    return api.post("auth/email/verify/", { email, otp_code: otpCode });
  },

  // Resend OTP
  resendOTP: async (email, purpose = "verification") => {
    return api.post("auth/email/resend-otp/", { email, purpose });
  },

  // Check User Status
  getUserStatus: async () => {
    return api.get("auth/status/");
  },
};
