// src/pages/NotFound.jsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="font-display text-[120px] font-bold text-ink-100 dark:text-ink-800 leading-none select-none mb-4">
          404
        </div>
        <h1 className="font-display text-3xl font-bold text-ink-900 dark:text-ink-50 mb-3">
          Page not found
        </h1>
        <p className="font-body text-ink-600 dark:text-ink-400 text-lg mb-8 max-w-sm mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 px-5 py-2.5 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans font-medium rounded-xl hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
          >
            <ArrowLeft size={16} /> Go back
          </button>
          <Link
            to="/"
            className="flex items-center gap-2 px-5 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white font-sans font-medium rounded-xl transition-colors"
          >
            <Home size={16} /> Home
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
