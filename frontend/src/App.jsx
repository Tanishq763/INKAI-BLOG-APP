// src/App.jsx
import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from './store';

// Layouts
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

// Pages
import Home from './pages/Home';
import BlogList from './pages/BlogList';
import BlogDetail from './pages/BlogDetail';
import CreateBlog from './pages/CreateBlog';
import EditBlog from './pages/EditBlog';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';
import VoiceBlog from './pages/VoiceBlog';
import AIStudio from './pages/AIStudio';
import NotFound from './pages/NotFound';
import ErrorBoundary from './components/ErrorBoundary';

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { user } = useAuthStore();
  return user ? children : <Navigate to="/login" replace />;
};

export default function App() {
  const { initAxios } = useAuthStore();

  useEffect(() => {
    initAxios();
    // Apply dark mode preference
    const isDark = localStorage.getItem('theme') === 'dark' ||
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', isDark);
  }, [initAxios]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-ink-50 dark:bg-ink-950 text-ink-900 dark:text-ink-100 font-body transition-colors duration-300">
        <Navbar />
        <ErrorBoundary>
        <main className="min-h-[calc(100vh-64px)]">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/blogs" element={<BlogList />} />
            <Route path="/blog/:slug" element={<BlogDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile/:id" element={<Profile />} />

            {/* Protected */}
            <Route path="/create" element={<ProtectedRoute><CreateBlog /></ProtectedRoute>} />
            <Route path="/edit/:id" element={<ProtectedRoute><EditBlog /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/voice-blog" element={<ProtectedRoute><VoiceBlog /></ProtectedRoute>} />
            <Route path="/ai-studio" element={<ProtectedRoute><AIStudio /></ProtectedRoute>} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        </ErrorBoundary>
        <Footer />
        <Toaster
          position="bottom-right"
          toastOptions={{
            className: 'font-sans text-sm',
            style: { background: '#1e1b17', color: '#f8f7f2', border: '1px solid #3a3630' },
            success: { iconTheme: { primary: '#14c574', secondary: '#f8f7f2' } },
            error: { iconTheme: { primary: '#f06b06', secondary: '#f8f7f2' } },
          }}
        />
      </div>
    </BrowserRouter>
  );
}
