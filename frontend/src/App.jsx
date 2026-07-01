import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';

import Login from './Login';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import GeneralMasters from './pages/masters/GeneralMasters';
import LocationMasters from './pages/masters/locations/LocationMasters';
import BroadbandConfiguration from './pages/products/BroadbandConfiguration';
import ProviderMaster from './pages/products/ProviderMaster';
import AddonChargeMaster from './pages/products/AddonChargeMaster';
import DiscountCouponMaster from './pages/products/DiscountCouponMaster';
import NoteHeadMaster from './pages/products/NoteHeadMaster';
import ManageTickets from './pages/tickets/ManageTickets';
import TicketForm from './pages/tickets/TicketForm';
import TicketView from './pages/tickets/TicketView';
import TicketLifecycle from './pages/tickets/TicketLifecycle';
import BusinessImportance from './pages/tickets/BusinessImportance';
import ReportsGeneration from './pages/reports/ReportsGeneration';
import FiltersColumnCustomization from './pages/reports/FiltersColumnCustomization';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await fetch('/api/auth/me', {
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
            <Route path="/masters/general" element={<GeneralMasters />} />
            <Route path="/masters/locations" element={<LocationMasters />} />
            
            {/* Product Module Routes */}
            <Route path="/products/broadband" element={<BroadbandConfiguration />} />
            
            <Route path="/products/provider" element={
              <div className="space-y-6 animate-fade-in">
                <div><h1 className="text-2xl font-bold text-slate-800">Provider Master</h1><p className="text-slate-500 text-sm">Manage hardware and service providers</p></div>
                <ProviderMaster />
              </div>
            } />
            
            <Route path="/products/addons" element={
              <div className="space-y-6 animate-fade-in">
                <div><h1 className="text-2xl font-bold text-slate-800">Add-on Charges</h1><p className="text-slate-500 text-sm">Manage extra charges and installation fees</p></div>
                <AddonChargeMaster />
              </div>
            } />
            
            <Route path="/products/coupons" element={
              <div className="space-y-6 animate-fade-in">
                <div><h1 className="text-2xl font-bold text-slate-800">Discount Coupons</h1><p className="text-slate-500 text-sm">Manage promotional discounts</p></div>
                <DiscountCouponMaster />
              </div>
            } />
            
            <Route path="/products/notehead" element={
              <div className="space-y-6 animate-fade-in">
                <div><h1 className="text-2xl font-bold text-slate-800">Note Head Master</h1><p className="text-slate-500 text-sm">Manage predefined billing notes</p></div>
                <NoteHeadMaster />
              </div>
            } />

            {/* Ticket Management Routes */}
            <Route path="/tickets" element={<ManageTickets />} />
            <Route path="/tickets/create" element={<TicketForm />} />
            <Route path="/tickets/:id" element={<TicketView />} />
            <Route path="/tickets/:id/edit" element={<TicketForm />} />
            <Route path="/tickets/lifecycle" element={<TicketLifecycle />} />
            <Route path="/tickets/importance" element={<BusinessImportance />} />

            {/* Reports Module Routes */}
            <Route path="/reports/generation" element={<ReportsGeneration />} />
            <Route path="/reports/filters" element={<FiltersColumnCustomization />} />

            {/* Catch-all redirect to dashboard */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      )}
    </BrowserRouter>
  );
}

export default App;
