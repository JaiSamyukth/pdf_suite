import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { ThemeProvider } from './hooks/useTheme';

import Login from './features/auth/Login';
import Register from './features/auth/Register';
import Dashboard from './features/dashboard/Dashboard';
import History from './features/dashboard/History';
import Settings from './features/dashboard/Settings';
import AdminDashboard from './features/admin/AdminDashboard';
import Sidebar from './components/Sidebar';

import Split from './features/tools/Split';
import Merge from './features/tools/Merge';
import Compress from './features/tools/Compress';
import Convert from './features/tools/Convert';
import Security from './features/tools/Security';
import Edit from './features/tools/Edit';
import OCR from './features/tools/OCR';
import Extract from './features/tools/Extract';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" />;
}

function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-64">
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster 
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#fff',
                color: '#363636',
                borderRadius: '12px',
                padding: '16px',
                boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)',
              },
              success: {
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route path="/" element={<PrivateRoute><AppLayout><Dashboard /></AppLayout></PrivateRoute>} />
            
            <Route path="/tools/split" element={<PrivateRoute><AppLayout><Split /></AppLayout></PrivateRoute>} />
            <Route path="/tools/merge" element={<PrivateRoute><AppLayout><Merge /></AppLayout></PrivateRoute>} />
            <Route path="/tools/compress" element={<PrivateRoute><AppLayout><Compress /></AppLayout></PrivateRoute>} />
            <Route path="/tools/convert" element={<PrivateRoute><AppLayout><Convert /></AppLayout></PrivateRoute>} />
            <Route path="/tools/security" element={<PrivateRoute><AppLayout><Security /></AppLayout></PrivateRoute>} />
            <Route path="/tools/edit" element={<PrivateRoute><AppLayout><Edit /></AppLayout></PrivateRoute>} />
            <Route path="/tools/ocr" element={<PrivateRoute><AppLayout><OCR /></AppLayout></PrivateRoute>} />
            <Route path="/tools/extract" element={<PrivateRoute><AppLayout><Extract /></AppLayout></PrivateRoute>} />
            
            <Route path="/history" element={<PrivateRoute><AppLayout><History /></AppLayout></PrivateRoute>} />
            <Route path="/settings" element={<PrivateRoute><AppLayout><Settings /></AppLayout></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute><AppLayout><AdminDashboard /></AppLayout></PrivateRoute>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
