import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PenLine, Eye, EyeOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store';
import GoogleLoginButton from '../components/GoogleLoginButton';

export default function Register() {
  const { register: registerUser } = useAuthStore();
  const navigate = useNavigate();
  const [form,     setForm]     = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim())  return toast.error('Name is required');
    if (!form.email.trim()) return toast.error('Email is required');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');

    setLoading(true);
    const result = await registerUser(form.name.trim(), form.email.trim(), form.password);
    setLoading(false);
    if (result.success) {
      toast.success('Account created! 🎉');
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
          <h1 className="font-display text-3xl font-bold text-ink-900 dark:text-ink-50">Start writing today</h1>
          <p className="font-body text-ink-600 dark:text-ink-400 mt-2">Create your free account</p>
        </div>

        <div className="bg-white dark:bg-ink-900 rounded-2xl border border-ink-200 dark:border-ink-700 p-8 shadow-sm">
          {/* Google Login */}
          <GoogleLoginButton />

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-ink-200 dark:bg-ink-700" />
            <span className="font-sans text-xs text-ink-400 dark:text-ink-600">or register with email</span>
            <div className="flex-1 h-px bg-ink-200 dark:bg-ink-700" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 block mb-2">Full Name</label>
              <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                required placeholder="Your full name"
                className="w-full px-4 py-3 bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-saffron-400 transition-all"
              />
            </div>
            <div>
              <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 block mb-2">Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                required placeholder="you@example.com"
                className="w-full px-4 py-3 bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-saffron-400 transition-all"
              />
            </div>
            <div>
              <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 block mb-2">Password</label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  required minLength={6} placeholder="At least 6 characters"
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
              {loading ? 'Creating account...' : 'Create free account'}
            </button>
          </form>

          <p className="font-sans text-sm text-center text-ink-600 dark:text-ink-400 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-saffron-500 hover:text-saffron-600 font-medium">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
