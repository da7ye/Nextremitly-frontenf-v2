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
        <Link to="/" className="font-bold"><span className="ml-2 text-4xl font-bold">
                <span className="text-blue-600">Next</span>
                <span className="text-green-600">remitly</span>
                </span></Link>


        
        
        <div className="space-x-4 flex items-center">
          {isAuthenticated ? (
            <>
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