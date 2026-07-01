import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Settings, Users, LogOut, Menu, X, Landmark, FileText, ChevronDown, Ticket } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Layout({ user, onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState({});
  const location = useLocation();

  const toggleMenu = (menuName) => {
    setExpandedMenus(prev => ({ ...prev, [menuName]: !prev[menuName] }));
  };

  const navigation = [
    { name: 'Dashboard Module', href: '/', icon: LayoutDashboard },
    { name: 'Master Configuration', icon: Settings, subItems: [
        { name: 'General Masters', href: '/masters/general' },
        { name: 'Location Master', href: '/masters/locations' }
    ]},
    { name: 'Product Module', icon: FileText, subItems: [
        { name: 'Broadband Configuration', href: '/products/broadband' },
        { name: 'Provider Master', href: '/products/provider' },
        { name: 'Add-on Charges', href: '/products/addons' },
        { name: 'Discount Coupon', href: '/products/coupons' },
        { name: 'Note Head Master', href: '/products/notehead' }
    ]},
    { name: 'Ticket Management', icon: Ticket, subItems: [
        { name: 'Manage Tickets', href: '/tickets' },
        { name: 'Create Ticket', href: '/tickets/create' },
        { name: 'Ticket Lifecycle', href: '/tickets/lifecycle' },
        { name: 'Business Importance', href: '/tickets/importance' }
    ]},
    { name: 'Reports Module', icon: FileText, subItems: [
      { name: 'Reports Generation', href: '/reports/generation' },
      { name: 'Filters & Column Customization', href: '/reports/filters' }
    ]},
    { name: 'Subscriber Module', href: '/subscribers', icon: Users },
  ];

  const handleLogout = async () => {
    const loadingToast = toast.loading('Logging out...');
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
      onLogout();
      toast.success('Logged out successfully', { id: loadingToast });
    } catch (err) {
      toast.error('Logout failed', { id: loadingToast });
    }
  };

  return (
    <div className="h-screen bg-slate-50 flex font-sans overflow-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 h-full bg-slate-900 text-slate-300 transition-transform duration-300 ease-in-out
        lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:block
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
          <div className="flex items-center justify-between p-6 bg-slate-950/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <span className="text-white font-bold text-xl">G</span>
              </div>
              <span className="text-white font-bold text-xl tracking-tight">GBPL ISP</span>
            </div>
            <button className="lg:hidden text-slate-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto scrollbar-hide">
            {navigation.map((item) => {
              if (item.subItems) {
                const isExpanded = expandedMenus[item.name];
                return (
                  <div key={item.name} className="space-y-1">
                    <button 
                      onClick={() => toggleMenu(item.name)}
                      className="w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 font-medium hover:bg-slate-800 hover:text-white border border-transparent text-slate-300"
                    >
                      <div className="flex items-center gap-3">
                        <item.icon className="w-5 h-5 text-slate-400" />
                        {item.name}
                      </div>
                      <ChevronDown className={`w-4 h-4 transition-transform duration-300 ease-in-out ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                    
                    <div className={`grid transition-all duration-300 ease-in-out ${isExpanded ? 'grid-rows-[1fr] opacity-100 mt-1' : 'grid-rows-[0fr] opacity-0'}`}>
                      <div className="overflow-hidden">
                        <div className="pl-4 space-y-1 py-1">
                          {item.subItems.map((sub) => {
                            const isActive = location.pathname === sub.href;
                            return (
                              <Link
                                key={sub.name}
                                to={sub.href}
                                className={`
                                  flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-200 font-medium
                                  ${isActive 
                                    ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                                    : 'hover:bg-slate-800 hover:text-white border border-transparent text-slate-400'}
                                `}
                                onClick={() => setSidebarOpen(false)}
                              >
                                <div className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-blue-400' : 'bg-slate-600'}`}></div>
                                {sub.name}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }

              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium
                    ${isActive 
                      ? 'bg-blue-600/10 text-blue-400 border border-blue-500/20' 
                      : 'hover:bg-slate-800 hover:text-white border border-transparent text-slate-300'}
                  `}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon className={`w-5 h-5 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-slate-800 bg-slate-900">
            <div className="flex items-center gap-3 px-4 py-3 mb-4 rounded-xl bg-slate-800/50">
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                <span className="text-sm font-bold text-white">
                  {user?.username?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-white truncate">{user?.username}</p>
                <p className="text-xs text-slate-400 truncate">{user?.role}</p>
              </div>
            </div>
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-colors font-medium"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Mobile Header */}
        <header className="lg:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <span className="text-white font-bold text-sm">G</span>
             </div>
             <span className="font-bold text-slate-900">GBPL ISP</span>
          </div>
          <button className="p-2 text-slate-600 bg-slate-100 rounded-lg" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
        </header>

        <div className="flex-1 overflow-auto p-4 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
          </div>
        </div>
      </main>

    </div>
  );
}
