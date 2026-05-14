import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PenLine, Eye, EyeOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store';
import GoogleLoginButton from '../components/GoogleLoginButton';

export default function Login() {
  const { login } = useAuthStore();
  const navigate  = useNavigate();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return toast.error('Please fill in all fields');
    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);
    if (result.success) {
      toast.success('Welcome back! 👋');
      navigate('/');
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen pt-20 flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-saffron-500 mb-4">
            <PenLine size={24} className="text-white" />
          </div>
          <h1 className="font-display text-3xl font-bold text-ink-900 dark:text-ink-50">Welcome back</h1>
          <p className="font-body text-ink-600 dark:text-ink-400 mt-2">Sign in to continue writing</p>
        </div>

        <div className="bg-white dark:bg-ink-900 rounded-2xl border border-ink-200 dark:border-ink-700 p-8 shadow-sm">
          {/* Google Login */}
          <GoogleLoginButton />

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-ink-200 dark:bg-ink-700" />
            <span className="font-sans text-xs text-ink-400 dark:text-ink-600">or sign in with email</span>
            <div className="flex-1 h-px bg-ink-200 dark:bg-ink-700" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 block mb-2">Email</label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)}
                required placeholder="you@example.com"
                className="w-full px-4 py-3 bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-saffron-400 transition-all"
              />
            </div>
            <div>
              <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 block mb-2">Password</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  required placeholder="••••••••"
                  className="w-full px-4 py-3 bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-saffron-400 pr-12 transition-all"
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 dark:hover:text-ink-200">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 bg-saffron-500 hover:bg-saffron-600 disabled:bg-ink-300 dark:disabled:bg-ink-700 disabled:cursor-not-allowed text-white font-sans font-semibold rounded-xl transition-colors"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="font-sans text-sm text-center text-ink-600 dark:text-ink-400 mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-saffron-500 hover:text-saffron-600 font-medium">Create one free</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
