import api from "./axios";

export const authService = {
  // Buyer Registration
  registerBuyer: async (data) => {
    return api.post("user/auth/buyer/register/", data);
  },

  // Merchant Registration
  registerMerchant: async (data) => {
    return api.post("user/auth/merchant/register/", data);
  },

  // Login
  login: async (email, password) => {
    return api.post("user/auth/login/", { email, password });
  },

  // Logout
  logout: async () => {
    return api.post("user/auth/logout/");
  },

  // Get User Profile
  getProfile: async () => {
    return api.get("user/auth/profile/");
  },

  // Update Profile
  updateProfile: async (data) => {
    return api.patch("user/auth/profile/", data);
  },

  //   // Change Password
  //   changePassword: async (oldPassword, newPassword) => {
  //     return api.post('user/auth/password/change/', { old_password: oldPassword, new_password: newPassword });
  //   },

  // Change Password - Updated to include confirmation
  changePassword: async (oldPassword, newPassword) => {
    return api.post("user/auth/password/change/", {
      old_password: oldPassword,
      new_password: newPassword,
      new_password_confirm: newPassword,
    });
  },

  // Request Password Reset
  requestPasswordReset: async (email) => {
    return api.post("user/auth/password/reset/request/", { email });
  },

  // Confirm Password Reset
  confirmPasswordReset: async (email, otpCode, newPassword) => {
    return api.post("user/auth/password/reset/confirm/", {
      email,
      otp_code: otpCode,
      new_password: newPassword,
      new_password_confirm: newPassword,
    });
  },

  // Verify Email
  verifyEmail: async (email, otpCode) => {
    return api.post("user/auth/email/verify/", { email, otp_code: otpCode });
  },

  // Resend OTP
  resendOTP: async (email, purpose = "verification") => {
    return api.post("user/auth/email/resend-otp/", { email, purpose });
  },

  // Check User Status
  getUserStatus: async () => {
    return api.get("user/auth/status/");
  },
};
