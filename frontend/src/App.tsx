import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/useAuthStore';
import './services/i18n'; // Initialize i18n
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Chatbot from './components/Chatbot';
import VoiceGuidance from './components/VoiceGuidance';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CitizenDashboard from './pages/CitizenDashboard';
import LLApplication from './pages/LLApplication';
import DLApplication from './pages/DLApplication';
import UploadDocs from './pages/UploadDocs';
import PayFee from './pages/PayFee';
import BookSlot from './pages/BookSlot';
import MockTest from './pages/MockTest';
import RtoLocator from './pages/RtoLocator';
import LicenseVerify from './pages/LicenseVerify';
import TrackStatus from './pages/TrackStatus';
import FAQ from './pages/FAQ';
import Grievances from './pages/Grievances';
import OfficerDashboard from './pages/OfficerDashboard';
import SuperAdminDashboard from './pages/SuperAdminDashboard';

const queryClient = new QueryClient();

// Route Guard Component
interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRoles: Array<'citizen' | 'officer' | 'superadmin'>;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRoles }) => {
  const { user, accessToken } = useAuthStore();

  if (!accessToken || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const App: React.FC = () => {
  const theme = useAuthStore((state) => state.theme);

  React.useEffect(() => {
    // Ensure root class has theme
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-[#0b0f19] transition-colors duration-300">
          <Navbar />
          
          <main className="flex-1 w-full">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/rto-locator" element={<RtoLocator />} />
              <Route path="/track-status" element={<TrackStatus />} />
              <Route path="/verify-license" element={<LicenseVerify />} />
              <Route path="/faq" element={<FAQ />} />

              {/* Citizen Private Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['citizen']}>
                    <CitizenDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ll-apply"
                element={
                  <ProtectedRoute allowedRoles={['citizen']}>
                    <LLApplication />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dl-apply"
                element={
                  <ProtectedRoute allowedRoles={['citizen']}>
                    <DLApplication />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/upload-docs/:id"
                element={
                  <ProtectedRoute allowedRoles={['citizen']}>
                    <UploadDocs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/pay-fee/:id"
                element={
                  <ProtectedRoute allowedRoles={['citizen']}>
                    <PayFee />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/book-slot/:id/:testType"
                element={
                  <ProtectedRoute allowedRoles={['citizen']}>
                    <BookSlot />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mock-test/:id"
                element={
                  <ProtectedRoute allowedRoles={['citizen']}>
                    <MockTest />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/grievances"
                element={
                  <ProtectedRoute allowedRoles={['citizen']}>
                    <Grievances />
                  </ProtectedRoute>
                }
              />

              {/* Officer Private Routes */}
              <Route
                path="/officer"
                element={
                  <ProtectedRoute allowedRoles={['officer']}>
                    <OfficerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Superadmin Private Routes */}
              <Route
                path="/superadmin"
                element={
                  <ProtectedRoute allowedRoles={['superadmin']}>
                    <SuperAdminDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />

          {/* Accessibility Voice & AI Floating helper widgets */}
          <VoiceGuidance />
          <Chatbot />
        </div>
      </Router>
    </QueryClientProvider>
  );
};

export default App;
