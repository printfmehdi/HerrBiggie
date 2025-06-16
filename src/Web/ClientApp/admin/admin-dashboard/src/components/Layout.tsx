import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: ReactNode;
}

const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();
  const { userName, logout } = useAuth();
  const isLoginPage = location.pathname === '/admin/login';

  // Don't show header and sidebar on login page
  if (isLoginPage) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="bg-white dark:bg-neutral-800 shadow-md">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center">
            <h1 className="text-xl font-bold text-primary">HerrBeggie Admin</h1>
          </div>
          <nav>
            <ul className="flex space-x-4 items-center">
              <li>
                <span className="text-text-gray dark:text-gray-300 text-sm">
                  {userName}
                </span>
              </li>
              <li>
                <Link 
                  to="/admin/settings" 
                  className="text-text-gray hover:text-primary dark:text-gray-300 dark:hover:text-white"
                >
                  Settings
                </Link>
              </li>
              <li>
                <button 
                  onClick={logout}
                  className="text-text-gray hover:text-primary dark:text-gray-300 dark:hover:text-white"
                >
                  Logout
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      {/* Main content */}
      <div className="flex flex-1">
        {/* Sidebar - only visible on larger screens */}
        <aside className="hidden md:flex flex-col items-center w-20 bg-white dark:bg-neutral-800 shadow-md py-4 space-y-6">
        <Link 
          to="/admin/dashboard" 
          className={`p-2 rounded-md ${
            location.pathname === '/admin/dashboard'
              ? 'bg-primary text-white'
              : 'text-text-gray hover:bg-gray-100 dark:hover:bg-neutral-700'
          }`}
          title="Dashboard"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </Link>

  <Link 
    to="/admin/settings" 
    className={`p-2 rounded-md ${
      location.pathname === '/admin/settings'
        ? 'bg-primary text-white'
        : 'text-text-gray hover:bg-gray-100 dark:hover:bg-neutral-700'
    }`}
    title="Settings"
  >
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  </Link>
</aside>


        {/* Content area */}
        <main className="flex-1 p-4">
          {children}
        </main>
      </div>

      {/* Bottom navigation - only visible on mobile */}
      <nav className="md:hidden bg-white dark:bg-neutral-800 shadow-inner fixed bottom-0 left-0 right-0">
        <ul className="flex justify-around">
          <li className="flex-1">
            <Link 
              to="/admin/dashboard" 
              className={`flex flex-col items-center py-2 ${
                location.pathname === '/admin/dashboard' 
                  ? 'text-primary' 
                  : 'text-text-gray dark:text-gray-400'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span className="text-xs">Dashboard</span>
            </Link>
          </li>
          <li className="flex-1">
            <Link 
              to="/admin/settings" 
              className={`flex flex-col items-center py-2 ${
                location.pathname === '/admin/settings' 
                  ? 'text-primary' 
                  : 'text-text-gray dark:text-gray-400'
              }`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-xs">Settings</span>
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default Layout;

