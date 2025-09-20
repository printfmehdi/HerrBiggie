import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState, useEffect } from 'react';

// Import pages
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import OrderDetailPage from './pages/OrderDetailPage';
import MetricsPage from './pages/MetricsPage';
import SettingsPage from './pages/SettingsPage';
import MenuAvailabilityPage from './pages/MenuAvailabilityPage';

// Import context providers
import { AuthProvider } from './contexts/AuthContext';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

// Protected route component
interface ProtectedRouteProps {
  element: React.ReactNode;
}

const ProtectedRoute = ({ element }: ProtectedRouteProps) => {
  const isAuthenticated = localStorage.getItem('authToken') !== null;
  
  return isAuthenticated ? (
    <>{element}</>
  ) : (
    <Navigate to="/admin/login" replace />
  );
};

function App() {
  const [darkMode, setDarkMode] = useState(false);

  // Initialize dark mode from localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
    
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <AuthProvider>
          <div className="min-h-screen bg-bg-light dark:bg-neutral-900 text-text-dark dark:text-white">
            <a href="#main-content" className="skip-to-content">
              Skip to content
            </a>
            
            <main id="main-content" className="min-h-screen">
              <Routes>
                <Route path="/admin/login" element={<LoginPage />} />
                <Route path="/admin/dashboard" element={<ProtectedRoute element={<DashboardPage />} />} />
                <Route path="/admin/metrics" element={<ProtectedRoute element={<MetricsPage />} />} />
                <Route path="/admin/orders/:id" element={<ProtectedRoute element={<OrderDetailPage />} />} />
                <Route path="/admin/settings" element={<ProtectedRoute element={<SettingsPage />} />} />
                <Route path="/admin/menu-availability" element={<ProtectedRoute element={<MenuAvailabilityPage />} />} />
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
              </Routes>
            </main>
          </div>
        </AuthProvider>
      </Router>
    </QueryClientProvider>
  );
}

export default App;

