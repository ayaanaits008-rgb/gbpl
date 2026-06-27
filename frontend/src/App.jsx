import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';

import Login from './Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import GeneralMasters from './pages/masters/GeneralMasters';

const OverviewPlaceholder = () => <div className="p-8 text-center text-slate-500">Master Configuration Overview (Coming Soon)</div>;
const LocationPlaceholder = () => <div className="p-8 text-center text-slate-500">Location Master (Coming Soon)</div>;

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
        credentials: 'include'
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

  const handleLogoutSuccess = () => {
    setIsAuthenticated(false);
    setUser(null);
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
    <BrowserRouter>
      <Toaster position="top-right" />
      
      {!isAuthenticated ? (
        <Routes>
          <Route path="*" element={<Login onLoginSuccess={checkAuthStatus} />} />
        </Routes>
      ) : (
        <Routes>
          <Route element={<Layout user={user} onLogout={handleLogoutSuccess} />}>
            <Route path="/" element={<Dashboard user={user} />} />
            <Route path="/masters/overview" element={<OverviewPlaceholder />} />
            <Route path="/masters/general" element={<GeneralMasters />} />
            <Route path="/masters/locations" element={<LocationPlaceholder />} />
            {/* Catch-all redirect to dashboard */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      )}
    </BrowserRouter>
  );
}

export default App;
