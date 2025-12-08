// Updated App.jsx with Toast Integration and QR Routes
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Profile from './pages/profile/Profile';
import Layout from './components/Layout';

// Import new payment-related pages
import MerchantWallets from './pages/MerchantWallets';
import APIKeysManagement from './pages/APIKeysManagement';
import PaymentWidget from './pages/PaymentWidget';
import PaymentTest from './pages/PaymentTest';
import Documentation from './pages/Documentation';

// Import QR-related pages
import QRCodeManagement from './pages/QRCodeManagement';
import PublicQRPaymentPage from './pages/PublicQRPaymentPage';

// Import components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatBot from './components/ChatBot';

// Import context and private route
import { AuthProvider, useAuth } from './contexts/AuthContext';
import PrivateRoute from './pages/auth/PrivateRoute';
import TransactionHistory from './pages/TransactionHistory';
import PersonnelProfile from './pages/PersonnelProfile';

// Separate component to access auth context
function AppContent() {
  return (
    <Router>
      <AuthProvider>
        <AppWithAuth />
      </AuthProvider>
    </Router>
  );
}

function AppWithAuth() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow">
        <Routes>
          {/* ✅ 1. PUBLIC QR ROUTES - DOIT ÊTRE EN PREMIER */}
          <Route path="/qr/:qrId" element={<PublicQRPaymentPage />} />
          
          <Route path="/public/qr/:qrId" element={<PublicQRPaymentPage />} />
          <Route path="/qr-codes/qr/:qrId" element={<PublicQRPaymentPage />} />
          <Route path="/qr/:qrId" element={<PublicQRPaymentPage />} />


          {/* ✅ 2. Public routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/history" element={<TransactionHistory />} />
          <Route path="/personelprofile" element={<PersonnelProfile />} />
          
          {/* ✅ 3. Authentication routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          
          {/* ✅ 4. Payment Widget (accessible without auth for customer payments) */}
          <Route path="/payment/:sessionId" element={<PaymentWidget />} />
          
          {/* ✅ 5. Protected routes */}
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route path="profile" element={<Profile />} />
            <Route path="wallets" element={<MerchantWallets />} />
            <Route path="api-keys" element={<APIKeysManagement />} />
            <Route path="test-payment" element={<PaymentTest />} />
            <Route path="documentation" element={<Documentation />} />
            {/* ✅ QR Codes management - protected routes */}
            <Route path="qr-codes" element={<QRCodeManagement />} />
            <Route path="merchant/qr-codes" element={<QRCodeManagement />} />
          </Route>
          
          {/* ✅ Catch all route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
      
      {/* ChatBot Component - Available on all pages */}
      <ChatBot 
        user={user}
        isAuthenticated={isAuthenticated}
        onNavigate={(path) => {
          window.location.href = path;
        }}
      />
      
      {/* Toast Notifications - Modern notification system */}
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        containerClassName=""
        containerStyle={{
          top: 20,
          right: 20,
        }}
        toastOptions={{
          // Default toast options
          className: '',
          duration: 4000,
          style: {
            background: '#ffffff',
            color: '#374151',
            padding: '16px 20px',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: '500',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            border: '1px solid rgba(229, 231, 235, 0.8)',
            backdropFilter: 'blur(8px)',
            maxWidth: '400px',
          },
          
          // Success toast styles
          success: {
            duration: 4000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#ffffff',
            },
          },
          
          // Error toast styles  
          error: {
            duration: 6000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#ffffff',
            },
          },
          
          // Loading toast styles
          loading: {
            iconTheme: {
              primary: '#6b7280',
              secondary: '#ffffff',
            },
          },
        }}
      />
    </div>
  );
}

function App() {
  return <AppContent />;
}

export default App;