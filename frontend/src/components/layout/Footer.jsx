// src/components/layout/Footer.jsx
import { Link } from 'react-router-dom';
import { PenLine, Github, Twitter } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-ink-200 dark:border-ink-800 bg-white dark:bg-ink-900 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-3 gap-8 mb-8">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-lg bg-saffron-500 flex items-center justify-center">
                <PenLine size={14} className="text-white" />
              </div>
              <span className="font-display text-lg font-bold text-ink-900 dark:text-ink-50">Ink<span className="text-saffron-500">AI</span></span>
            </Link>
            <p className="font-body text-sm text-ink-600 dark:text-ink-400">AI-powered blogging platform. Speak your story, we'll write it.</p>
          </div>
          <div>
            <h4 className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100 mb-3">Platform</h4>
            <div className="space-y-2">
              {[['/', 'Home'], ['/blogs', 'Explore Blogs'], ['/voice-blog', 'Voice Blog'], ['/ai-studio', 'AI Studio']].map(([to, label]) => (
                <Link key={to} to={to} className="block font-sans text-sm text-ink-600 dark:text-ink-400 hover:text-saffron-500 transition-colors">{label}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100 mb-3">Account</h4>
            <div className="space-y-2">
              {[['/login', 'Sign in'], ['/register', 'Create account'], ['/dashboard', 'Dashboard']].map(([to, label]) => (
                <Link key={to} to={to} className="block font-sans text-sm text-ink-600 dark:text-ink-400 hover:text-saffron-500 transition-colors">{label}</Link>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-ink-100 dark:border-ink-800 pt-6 flex items-center justify-between">
          <p className="font-sans text-xs text-ink-500 dark:text-ink-400">© 2025 InkAI. Built with Claude AI + MERN Stack.</p>
          <div className="flex gap-3">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-ink-400 hover:text-ink-700 dark:hover:text-ink-200 transition-colors"><Github size={16} /></a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-ink-400 hover:text-ink-700 dark:hover:text-ink-200 transition-colors"><Twitter size={16} /></a>
          </div>
        </div>
      </div>
    </footer>
  );
}
