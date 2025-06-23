// src/services/notifications.js
import toast from 'react-hot-toast';

// Custom notification service with enhanced features
export const notifications = {
  // Success notifications
  success: (message, options = {}) => {
    return toast.success(message, {
      duration: 4000,
      position: 'top-right',
      style: {
        background: '#10b981',
        color: '#ffffff',
        padding: '16px 20px',
        borderRadius: '12px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.25), 0 8px 10px -6px rgba(16, 185, 129, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
      },
      iconTheme: {
        primary: '#ffffff',
        secondary: '#10b981',
      },
      ...options,
    });
  },

  // Error notifications
  error: (message, options = {}) => {
    return toast.error(message, {
      duration: 6000,
      position: 'top-right',
      style: {
        background: '#ef4444',
        color: '#ffffff',
        padding: '16px 20px',
        borderRadius: '12px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(239, 68, 68, 0.25), 0 8px 10px -6px rgba(239, 68, 68, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
      },
      iconTheme: {
        primary: '#ffffff',
        secondary: '#ef4444',
      },
      ...options,
    });
  },

  // Warning notifications
  warning: (message, options = {}) => {
    return toast(message, {
      duration: 5000,
      position: 'top-right',
      icon: '⚠️',
      style: {
        background: '#f59e0b',
        color: '#ffffff',
        padding: '16px 20px',
        borderRadius: '12px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(245, 158, 11, 0.25), 0 8px 10px -6px rgba(245, 158, 11, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
      },
      ...options,
    });
  },

  // Info notifications
  info: (message, options = {}) => {
    return toast(message, {
      duration: 4000,
      position: 'top-right',
      icon: 'ℹ️',
      style: {
        background: '#3b82f6',
        color: '#ffffff',
        padding: '16px 20px',
        borderRadius: '12px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(59, 130, 246, 0.25), 0 8px 10px -6px rgba(59, 130, 246, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
      },
      ...options,
    });
  },

  // Loading notifications
  loading: (message, options = {}) => {
    return toast.loading(message, {
      position: 'top-right',
      style: {
        background: '#6b7280',
        color: '#ffffff',
        padding: '16px 20px',
        borderRadius: '12px',
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 10px 25px -5px rgba(107, 114, 128, 0.25), 0 8px 10px -6px rgba(107, 114, 128, 0.1)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(8px)',
      },
      ...options,
    });
  },

  // Promise-based notifications (great for API calls)
  promise: (promise, messages, options = {}) => {
    return toast.promise(
      promise,
      {
        loading: messages.loading || 'Loading...',
        success: messages.success || 'Success!',
        error: messages.error || 'Something went wrong',
      },
      {
        position: 'top-right',
        style: {
          padding: '16px 20px',
          borderRadius: '12px',
          fontSize: '14px',
          fontWeight: '500',
          backdropFilter: 'blur(8px)',
        },
        success: {
          style: {
            background: '#10b981',
            color: '#ffffff',
            boxShadow: '0 10px 25px -5px rgba(16, 185, 129, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
          iconTheme: {
            primary: '#ffffff',
            secondary: '#10b981',
          },
        },
        error: {
          style: {
            background: '#ef4444',
            color: '#ffffff',
            boxShadow: '0 10px 25px -5px rgba(239, 68, 68, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
          iconTheme: {
            primary: '#ffffff',
            secondary: '#ef4444',
          },
        },
        loading: {
          style: {
            background: '#6b7280',
            color: '#ffffff',
            boxShadow: '0 10px 25px -5px rgba(107, 114, 128, 0.25)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
          },
        },
        ...options,
      }
    );
  },

  // Custom notification with action button
  custom: (message, actionText, actionHandler, options = {}) => {
    return toast.custom((t) => (
      <div
        className={`${
          t.visible ? 'animate-enter' : 'animate-leave'
        } max-w-md w-full bg-white shadow-lg rounded-xl pointer-events-auto flex ring-1 ring-black ring-opacity-5 border border-gray-100`}
        style={{
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        }}
      >
        <div className="flex-1 w-0 p-4">
          <div className="flex items-start">
            <div className="ml-3 flex-1">
              <p className="text-sm font-medium text-gray-900">{message}</p>
            </div>
          </div>
        </div>
        <div className="flex border-l border-gray-200">
          <button
            onClick={() => {
              actionHandler();
              toast.dismiss(t.id);
            }}
            className="w-full border border-transparent rounded-none rounded-r-xl p-4 flex items-center justify-center text-sm font-medium text-blue-600 hover:text-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {actionText}
          </button>
        </div>
        <div className="flex border-l border-gray-200">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="w-full border border-transparent rounded-none rounded-r-xl p-4 flex items-center justify-center text-sm font-medium text-gray-400 hover:text-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500"
          >
            ✕
          </button>
        </div>
      </div>
    ), {
      duration: 8000,
      position: 'top-right',
      ...options,
    });
  },

  // Dismiss specific toast
  dismiss: (toastId) => {
    toast.dismiss(toastId);
  },

  // Dismiss all toasts
  dismissAll: () => {
    toast.dismiss();
  },

  // Special notification types for your app
  apiError: (error, fallbackMessage = 'An error occurred') => {
    let message = fallbackMessage;
    
    if (error.response?.data?.message) {
      message = error.response.data.message;
    } else if (error.response?.data?.error) {
      message = error.response.data.error;
    } else if (error.message) {
      message = error.message;
    }
    
    return notifications.error(message);
  },

  walletSuccess: (walletName) => {
    return notifications.success(`${walletName} wallet connected successfully! 🎉`);
  },

  paymentSuccess: (amount, currency = 'MRU') => {
    return notifications.success(`Payment of ${amount} ${currency} completed successfully! 💳`);
  },

  verificationSuccess: () => {
    return notifications.success('Account verified successfully! Welcome to Nextremitly! ✨');
  },

  loginSuccess: (userName) => {
    return notifications.success(`Welcome back, ${userName}! 👋`);
  },

  logoutSuccess: () => {
    return notifications.info('You have been logged out successfully. See you soon! 👋');
  },
};