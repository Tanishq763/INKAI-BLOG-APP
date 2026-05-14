// src/components/layout/Navbar.jsx
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Sparkles, PenLine, LayoutDashboard, LogOut, Moon, Sun, Menu, X, User, Search } from 'lucide-react';
import { useAuthStore } from '../../store';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setMenuOpen(false); }, [location]);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/blogs?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { to: '/blogs', label: 'Explore' },
    { to: '/ai-studio', label: 'AI Studio', icon: <Sparkles size={14} />, protected: true },
    { to: '/voice-blog', label: 'Voice Blog', icon: <Mic size={14} />, protected: true },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-ink-50/95 dark:bg-ink-950/95 backdrop-blur-md shadow-sm border-b border-ink-200/50 dark:border-ink-800/50' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-saffron-500 flex items-center justify-center group-hover:scale-110 transition-transform">
              <PenLine size={16} className="text-white" />
            </div>
            <span className="font-display text-xl font-bold text-ink-900 dark:text-ink-50">
              Ink<span className="text-saffron-500">AI</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map(link => (
              (!link.protected || user) && (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-1.5 text-sm font-sans font-medium transition-colors hover:text-saffron-500 ${
                    location.pathname === link.to ? 'text-saffron-500' : 'text-ink-600 dark:text-ink-400'
                  }`}
                >
                  {link.icon}{link.label}
                </Link>
              )
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors text-ink-600 dark:text-ink-400">
              <Search size={18} />
            </button>

            {/* Dark Mode */}
            <button onClick={toggleDark} className="p-2 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors text-ink-600 dark:text-ink-400">
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {user ? (
              <>
                <Link
                  to="/create"
                  className="hidden md:flex items-center gap-1.5 px-4 py-2 bg-saffron-500 hover:bg-saffron-600 text-white text-sm font-sans font-medium rounded-lg transition-colors"
                >
                  <PenLine size={14} /> Write
                </Link>
                <div className="relative group">
                  <button className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-saffron-400 transition-all">
                    <div className="w-8 h-8 rounded-full bg-saffron-100 dark:bg-saffron-900 flex items-center justify-center overflow-hidden">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-saffron-600 dark:text-saffron-400 font-sans font-semibold text-sm">
                          {user.name?.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                  </button>
                  {/* Dropdown */}
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 py-1 z-50">
                    <div className="px-3 py-2 border-b border-ink-100 dark:border-ink-800">
                      <p className="text-sm font-sans font-medium text-ink-900 dark:text-ink-100">{user.name}</p>
                      <p className="text-xs text-ink-500 dark:text-ink-400 truncate">{user.email}</p>
                    </div>
                    <Link to="/dashboard" className="flex items-center gap-2 px-3 py-2 text-sm font-sans text-ink-700 dark:text-ink-300 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors">
                      <LayoutDashboard size={14} /> Dashboard
                    </Link>
                    <Link to={`/profile/${user.id}`} className="flex items-center gap-2 px-3 py-2 text-sm font-sans text-ink-700 dark:text-ink-300 hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors">
                      <User size={14} /> Profile
                    </Link>
                    <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 text-sm font-sans text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                      <LogOut size={14} /> Logout
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/login" className="px-4 py-2 text-sm font-sans font-medium text-ink-700 dark:text-ink-300 hover:text-ink-900 dark:hover:text-ink-100 transition-colors">Sign in</Link>
                <Link to="/register" className="px-4 py-2 bg-saffron-500 hover:bg-saffron-600 text-white text-sm font-sans font-medium rounded-lg transition-colors">Get started</Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors">
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.form
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleSearch}
              className="pb-3"
            >
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search blogs, topics, authors..."
                className="w-full px-4 py-2.5 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm text-ink-900 dark:text-ink-100 placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-saffron-400 transition-all"
              />
            </motion.form>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white dark:bg-ink-900 border-t border-ink-200 dark:border-ink-800 px-4 py-3 flex flex-col gap-2"
          >
            {navLinks.map(link => (
              (!link.protected || user) && (
                <Link key={link.to} to={link.to} className="flex items-center gap-2 py-2 text-sm font-sans font-medium text-ink-700 dark:text-ink-300">
                  {link.icon}{link.label}
                </Link>
              )
            ))}
            {user ? (
              <>
                <Link to="/create" className="flex items-center gap-2 py-2 text-sm font-sans font-medium text-saffron-500"><PenLine size={14} /> Write a Blog</Link>
                <Link to="/dashboard" className="flex items-center gap-2 py-2 text-sm font-sans text-ink-700 dark:text-ink-300"><LayoutDashboard size={14} /> Dashboard</Link>
                <button onClick={handleLogout} className="flex items-center gap-2 py-2 text-sm font-sans text-red-500"><LogOut size={14} /> Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="py-2 text-sm font-sans text-ink-700 dark:text-ink-300">Sign in</Link>
                <Link to="/register" className="py-2 text-sm font-sans font-medium text-saffron-500">Get started →</Link>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
