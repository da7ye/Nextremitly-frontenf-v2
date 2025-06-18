// Updated Navbar.jsx
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts.jsx/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  const handleLogout = () => {
    logout();
    window.location.href = '/login';
  };

  return (
    <nav className="bg-gray-800 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="font-bold">
          <span className="ml-2 text-4xl font-bold">
            <span className="text-blue-600">Next</span>
            <span className="text-green-600">remitly</span>
          </span>
        </Link>

        <div className="hidden md:flex space-x-6">
          {isAuthenticated && (
            <>
              <Link to="/" className="hover:text-gray-300">Dashboard</Link>
              <Link to="/history" className="hover:text-gray-300">Transactions</Link>
              {user?.user_type === 'merchant' && (
                <>
                  <Link to="/wallets" className="hover:text-gray-300">Wallets</Link>
                  <Link to="/api-keys" className="hover:text-gray-300">API Keys</Link>
                  <Link to="/test-payment" className="hover:text-gray-300">Test Payment</Link>
                  <Link to="/documentation" className="hover:text-gray-300">Docs</Link>
                </>
              )}
            </>
          )}
        </div>
        
        <div className="space-x-4 flex items-center">
          {isAuthenticated ? (
            <>
              <div className="hidden md:flex items-center space-x-2">
                <span className="text-sm text-gray-300">
                  {user?.email} ({user?.user_type})
                </span>
              </div>
              <Link to="/profile" className="hover:text-gray-300">Profile</Link>
              <button 
                onClick={handleLogout}
                className="hover:text-gray-300 bg-red-600 px-3 py-1 rounded"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="hover:text-gray-300">Login</Link>
              <Link to="/register" className="hover:text-gray-300">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}