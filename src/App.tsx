import { AuthProvider, useAuth } from './contexts/AuthContext';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import { Toaster } from 'react-hot-toast';

function AppContent() {
  const { token } = useAuth();
  return token ? <Dashboard /> : <Auth />;
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-[#0A0A0B] text-white selection:bg-orange-500/30">
        <AppContent />
        <Toaster 
          position="top-center"
          toastOptions={{
            style: {
              background: '#18181B',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
            },
          }}
        />
      </div>
    </AuthProvider>
  );
}
