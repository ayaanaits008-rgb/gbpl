import { useState, useEffect } from 'react';
import Login from './Login';
import { Toaster, toast } from 'react-hot-toast';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/me', {
        credentials: 'include' // Important for sending cookies
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (err) {
      console.error("Auth check failed", err);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const loadingToast = toast.loading('Logging out...');
    try {
      await fetch('http://localhost:5000/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      setIsAuthenticated(false);
      setUser(null);
      toast.success('Logged out successfully', { id: loadingToast });
    } catch (err) {
      toast.error('Logout failed', { id: loadingToast });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
          <p className="text-slate-500 font-medium">Verifying session...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Toaster position="top-right" />
      
      {!isAuthenticated ? (
        <Login onLoginSuccess={checkAuthStatus} />
      ) : (
        <div className="min-h-screen bg-slate-50 text-slate-900 p-8 font-sans">
          <div className="max-w-7xl mx-auto">
            
            {/* Header */}
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm shadow-slate-200/50 mb-8 border border-slate-100">
              <div>
                <h1 className="text-2xl font-bold text-slate-800">ISP Dashboard</h1>
                <p className="text-slate-500 text-sm mt-1">Welcome back, <span className="font-semibold text-blue-600">{user?.username}</span> ({user?.role})</p>
              </div>
              <button 
                onClick={handleLogout}
                className="px-5 py-2.5 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 rounded-xl font-medium transition-colors"
              >
                Logout
              </button>
            </div>
            
            {/* Content Area */}
            <div className="bg-white rounded-2xl shadow-sm shadow-slate-200/50 border border-slate-100 p-8 text-center text-slate-500 min-h-[400px] flex items-center justify-center">
              <p>Dashboard modules will be loaded here based on your role.</p>
            </div>

          </div>
        </div>
      )}
    </>
  );
}

export default App;
