import { BrowserRouter as Router, Routes, Route,Navigate  } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';


import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import VerifyEmail from './pages/auth/VerifyEmail';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';
import Profile from './pages/profile/Profile';
import Layout from './components/Layout';
// Import other pages as you create them

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { AuthProvider } from './contexts.jsx/AuthContext';
import PrivateRoute from './pages/auth/PrivateRoute';
import TransactionHistory from './pages/TransactionHistory';
import PersonnelProfile from './pages/PersonnelProfile';


function App() {
  return (
    <Router>
            <AuthProvider>
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/history" element={<TransactionHistory />} />
            <Route path="/personelprofile" element={<PersonnelProfile />} />
            {/* Add more routes here as you create new pages */}

             {/* Public routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          

          {/* Protected routes */}
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            {/* <Route index element={<Home />} /> */}
            <Route path="profile" element={<Profile />} />
          </Route>

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
        <Footer />
      </div>
      </AuthProvider>
    </Router>
  );
}

export default App;

