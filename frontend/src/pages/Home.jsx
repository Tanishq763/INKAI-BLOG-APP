// src/pages/Home.jsx
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { Mic, Sparkles, Zap, Globe, TrendingUp, BookOpen, ArrowRight, PenLine } from 'lucide-react';
import { useBlogStore, useAuthStore } from '../store';
import BlogCard from '../components/blog/BlogCard';

const CATEGORIES = ['Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Science', 'Art'];

const FEATURES = [
  {
    icon: <Mic size={22} />, color: 'saffron',
    title: 'Voice-to-Blog',
    desc: 'Speak in Hindi or English. We transcribe, translate, and polish it into a professional blog post automatically.'
  },
  {
    icon: <Sparkles size={22} />, color: 'jade',
    title: 'AI Content Studio',
    desc: 'Generate full blog drafts, improve writing quality, suggest SEO tags, and more — powered by Claude AI.'
  },
  {
    icon: <Globe size={22} />, color: 'ink',
    title: 'Hindi ↔ English',
    desc: 'Write in your language. Our AI converts Hinglish or pure Hindi voice recordings into professional English content.'
  },
  {
    icon: <Zap size={22} />, color: 'saffron',
    title: 'Smart Rich Editor',
    desc: 'A beautiful Tiptap editor with AI inline suggestions, formatting, code blocks, image uploads, and more.'
  },
];

function FadeInSection({ children, delay = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-50px' });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export default function Home() {
  const { blogs, fetchBlogs, isLoading } = useBlogStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchBlogs({ limit: 6 });
  }, [fetchBlogs]);

  return (
    <div className="pt-16">
      {/* ── Hero ─────────────────────────────────────── */}
      <section className="relative overflow-hidden min-h-[90vh] flex items-center">
        {/* Background decorations */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full bg-saffron-100 dark:bg-saffron-900/20 blur-3xl opacity-60" />
          <div className="absolute bottom-1/4 -right-32 w-80 h-80 rounded-full bg-jade-100 dark:bg-jade-900/20 blur-3xl opacity-40" />
          <div className="absolute inset-0 bg-noise opacity-30" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-saffron-50 dark:bg-saffron-900/30 border border-saffron-200 dark:border-saffron-700 rounded-full mb-6"
            >
              <Sparkles size={12} className="text-saffron-500" />
              <span className="text-xs font-sans font-medium text-saffron-700 dark:text-saffron-400">AI-Powered Blogging Platform</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] text-ink-900 dark:text-ink-50 mb-6"
            >
              Write like a
              <span className="block text-saffron-500 italic">storyteller,</span>
              publish like a
              <span className="block text-jade-600 dark:text-jade-400 italic">pro.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="font-body text-lg text-ink-600 dark:text-ink-400 leading-relaxed mb-8 max-w-xl"
            >
              Just speak your story in Hindi or English — our AI transcribes, translates, and transforms it into a beautifully written blog. No writing skills needed.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-wrap gap-3"
            >
              {user ? (
                <>
                  <Link to="/voice-blog" className="flex items-center gap-2 px-6 py-3.5 bg-saffron-500 hover:bg-saffron-600 text-white font-sans font-semibold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-saffron-200 dark:shadow-saffron-900/30">
                    <Mic size={18} /> Start Voice Blog
                  </Link>
                  <Link to="/create" className="flex items-center gap-2 px-6 py-3.5 bg-white dark:bg-ink-900 hover:bg-ink-50 dark:hover:bg-ink-800 text-ink-900 dark:text-ink-100 font-sans font-semibold rounded-xl border border-ink-200 dark:border-ink-700 transition-all hover:scale-105 active:scale-95">
                    <PenLine size={18} /> Write Manually
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="flex items-center gap-2 px-6 py-3.5 bg-saffron-500 hover:bg-saffron-600 text-white font-sans font-semibold rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-saffron-200 dark:shadow-saffron-900/30">
                    Get Started Free <ArrowRight size={16} />
                  </Link>
                  <Link to="/blogs" className="flex items-center gap-2 px-6 py-3.5 bg-white dark:bg-ink-900 text-ink-900 dark:text-ink-100 font-sans font-semibold rounded-xl border border-ink-200 dark:border-ink-700 transition-all hover:scale-105">
                    <BookOpen size={18} /> Explore Blogs
                  </Link>
                </>
              )}
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="flex items-center gap-8 mt-10 pt-8 border-t border-ink-200 dark:border-ink-800"
            >
              {[['10k+', 'Blogs Published'], ['5k+', 'Active Writers'], ['12', 'Languages Supported']].map(([num, label]) => (
                <div key={label}>
                  <p className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50">{num}</p>
                  <p className="font-sans text-xs text-ink-500 dark:text-ink-400">{label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Hero Visual */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="hidden lg:block relative"
          >
            <div className="relative bg-white dark:bg-ink-900 rounded-2xl border border-ink-200 dark:border-ink-700 shadow-2xl p-6 animate-float">
              {/* Mock Voice Recording UI */}
              <div className="flex items-center gap-3 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-400 animate-pulse" />
                <span className="font-sans text-xs text-ink-500 dark:text-ink-400">Recording... 0:23</span>
                <div className="flex-1 flex items-end gap-0.5 h-8">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-saffron-400 rounded-full"
                      style={{
                        height: `${20 + Math.sin(i * 0.8) * 15 + Math.random() * 10}%`,
                        animationDelay: `${i * 0.05}s`,
                        animation: 'waveform 1.2s ease-in-out infinite',
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="bg-ink-50 dark:bg-ink-800 rounded-xl p-4 mb-4">
                <p className="font-sans text-xs text-ink-400 mb-1">Hindi Voice Input</p>
                <p className="font-body text-sm text-ink-700 dark:text-ink-300 italic">"आज मैं आपको एक ऐसी जगह के बारे में बताना चाहता हूँ जो मुझे बहुत पसंद है..."</p>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={14} className="text-saffron-500 animate-pulse" />
                <span className="font-sans text-xs text-saffron-600 dark:text-saffron-400">AI converting to professional English blog...</span>
              </div>
              <div className="space-y-2">
                <div className="h-3 bg-gradient-to-r from-ink-200 to-transparent dark:from-ink-700 rounded animate-pulse" />
                <div className="h-3 bg-gradient-to-r from-ink-200 to-transparent dark:from-ink-700 rounded animate-pulse w-4/5" style={{ animationDelay: '0.2s' }} />
                <div className="h-3 bg-gradient-to-r from-ink-200 to-transparent dark:from-ink-700 rounded animate-pulse w-3/5" style={{ animationDelay: '0.4s' }} />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Features ────────────────────────────────── */}
      <section className="py-24 bg-white dark:bg-ink-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="text-center mb-16">
              <h2 className="font-display text-4xl font-bold text-ink-900 dark:text-ink-50 mb-4">Everything you need to blog better</h2>
              <p className="font-body text-ink-600 dark:text-ink-400 text-lg max-w-2xl mx-auto">
                From voice recording to AI-polished final draft — we handle the hard parts.
              </p>
            </div>
          </FadeInSection>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {FEATURES.map((f, i) => (
              <FadeInSection key={f.title} delay={i * 0.1}>
                <div className="group p-6 rounded-2xl bg-ink-50 dark:bg-ink-900 border border-ink-100 dark:border-ink-800 hover:border-saffron-200 dark:hover:border-saffron-800 hover:shadow-lg transition-all duration-300 h-full">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform ${
                    f.color === 'saffron' ? 'bg-saffron-100 dark:bg-saffron-900/40 text-saffron-600 dark:text-saffron-400' :
                    f.color === 'jade' ? 'bg-jade-100 dark:bg-jade-900/40 text-jade-600 dark:text-jade-400' :
                    'bg-ink-200 dark:bg-ink-700 text-ink-700 dark:text-ink-300'
                  }`}>
                    {f.icon}
                  </div>
                  <h3 className="font-sans text-base font-semibold text-ink-900 dark:text-ink-100 mb-2">{f.title}</h3>
                  <p className="font-sans text-sm text-ink-600 dark:text-ink-400 leading-relaxed">{f.desc}</p>
                </div>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Categories ──────────────────────────────── */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <h2 className="font-display text-3xl font-bold text-ink-900 dark:text-ink-50 mb-8">Browse by Category</h2>
          </FadeInSection>
          <div className="flex flex-wrap gap-3">
            {CATEGORIES.map((cat, i) => (
              <FadeInSection key={cat} delay={i * 0.05}>
                <Link
                  to={`/blogs?category=${cat}`}
                  className="px-5 py-2.5 rounded-full border border-ink-200 dark:border-ink-700 font-sans text-sm font-medium text-ink-700 dark:text-ink-300 hover:border-saffron-400 hover:text-saffron-600 dark:hover:text-saffron-400 hover:bg-saffron-50 dark:hover:bg-saffron-900/20 transition-all"
                >
                  {cat}
                </Link>
              </FadeInSection>
            ))}
          </div>
        </div>
      </section>

      {/* ── Recent Blogs ─────────────────────────────── */}
      <section className="py-16 bg-white dark:bg-ink-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="font-display text-3xl font-bold text-ink-900 dark:text-ink-50">Latest Blogs</h2>
                <p className="font-body text-ink-500 dark:text-ink-400 mt-1">Fresh stories from our community</p>
              </div>
              <Link to="/blogs" className="flex items-center gap-1.5 font-sans text-sm font-medium text-saffron-500 hover:text-saffron-600 transition-colors">
                View all <ArrowRight size={14} />
              </Link>
            </div>
          </FadeInSection>

          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="rounded-2xl bg-ink-100 dark:bg-ink-800 h-72 animate-pulse" />
              ))}
            </div>
          ) : blogs.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog, i) => (
                <FadeInSection key={blog._id} delay={i * 0.1}>
                  <BlogCard blog={blog} />
                </FadeInSection>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <p className="font-body text-ink-400 text-lg">No blogs yet. Be the first to write one!</p>
              <Link to="/create" className="inline-flex items-center gap-2 mt-4 px-6 py-3 bg-saffron-500 text-white font-sans font-medium rounded-xl hover:bg-saffron-600 transition-colors">
                <PenLine size={16} /> Write the first blog
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ── CTA ─────────────────────────────────────── */}
      {!user && (
        <section className="py-24">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <FadeInSection>
              <div className="bg-gradient-to-br from-saffron-50 to-jade-50 dark:from-saffron-900/20 dark:to-jade-900/20 rounded-3xl p-12 border border-saffron-100 dark:border-saffron-800/30">
                <h2 className="font-display text-4xl font-bold text-ink-900 dark:text-ink-50 mb-4">
                  Ready to share your story?
                </h2>
                <p className="font-body text-ink-600 dark:text-ink-400 text-lg mb-8">
                  Join thousands of writers using AI to tell their stories better.
                </p>
                <Link to="/register" className="inline-flex items-center gap-2 px-8 py-4 bg-saffron-500 hover:bg-saffron-600 text-white font-sans font-semibold rounded-xl transition-all hover:scale-105 active:scale-95 text-lg shadow-lg shadow-saffron-200 dark:shadow-saffron-900/30">
                  Start writing for free <ArrowRight size={18} />
                </Link>
              </div>
            </FadeInSection>
          </div>
        </section>
      )}
    </div>
  );
}
