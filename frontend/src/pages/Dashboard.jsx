// src/pages/Dashboard.jsx
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PenLine, Eye, Heart, BookOpen, Mic, Sparkles, Edit3, Trash2, Globe, Lock } from 'lucide-react';
import { useBlogStore, useAuthStore } from '../store';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { myBlogs, fetchMyBlogs } = useBlogStore();

  useEffect(() => { fetchMyBlogs(); }, [fetchMyBlogs]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog?')) return;
    try {
      await axios.delete(`${API}/blogs/${id}`);
      toast.success('Blog deleted');
      fetchMyBlogs();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const published = myBlogs.filter(b => b.status === 'published');
  const drafts = myBlogs.filter(b => b.status === 'draft');
  const totalViews = myBlogs.reduce((s, b) => s + (b.views || 0), 0);
  const totalLikes = myBlogs.reduce((s, b) => s + (b.likes?.length || 0), 0);

  return (
    <div className="pt-24 min-h-screen pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-ink-900 dark:text-ink-50">My Dashboard</h1>
            <p className="font-body text-ink-600 dark:text-ink-400 mt-1">Welcome back, {user?.name}</p>
          </div>
          <div className="flex gap-2">
            <Link to="/voice-blog" className="flex items-center gap-1.5 px-4 py-2 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans text-sm rounded-xl hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors">
              <Mic size={14} /> Voice Blog
            </Link>
            <Link to="/create" className="flex items-center gap-1.5 px-4 py-2 bg-saffron-500 hover:bg-saffron-600 text-white font-sans text-sm font-semibold rounded-xl transition-colors">
              <PenLine size={14} /> New Post
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          {[
            { label: 'Published', value: published.length, icon: <Globe size={18} />, color: 'jade' },
            { label: 'Drafts', value: drafts.length, icon: <Lock size={18} />, color: 'ink' },
            { label: 'Total Views', value: totalViews, icon: <Eye size={18} />, color: 'saffron' },
            { label: 'Total Likes', value: totalLikes, icon: <Heart size={18} />, color: 'saffron' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl p-5"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${
                stat.color === 'jade' ? 'bg-jade-100 dark:bg-jade-900/40 text-jade-600 dark:text-jade-400' :
                stat.color === 'saffron' ? 'bg-saffron-100 dark:bg-saffron-900/40 text-saffron-600 dark:text-saffron-400' :
                'bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400'
              }`}>{stat.icon}</div>
              <p className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50">{stat.value}</p>
              <p className="font-sans text-xs text-ink-500 dark:text-ink-400">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-3 gap-4 mb-10">
          {[
            { to: '/voice-blog', icon: <Mic size={20} />, title: 'Voice Blog', desc: 'Record & publish in seconds', color: 'saffron' },
            { to: '/ai-studio', icon: <Sparkles size={20} />, title: 'AI Studio', desc: 'Generate & improve content', color: 'jade' },
            { to: '/create', icon: <PenLine size={20} />, title: 'Write Manually', desc: 'Full rich text editor', color: 'ink' },
          ].map(a => (
            <Link key={a.to} to={a.to} className="group p-5 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl hover:border-saffron-200 dark:hover:border-saffron-800 hover:shadow-md transition-all">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform ${
                a.color === 'saffron' ? 'bg-saffron-100 dark:bg-saffron-900/40 text-saffron-600' :
                a.color === 'jade' ? 'bg-jade-100 dark:bg-jade-900/40 text-jade-600' :
                'bg-ink-100 dark:bg-ink-800 text-ink-600'
              }`}>{a.icon}</div>
              <p className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100">{a.title}</p>
              <p className="font-sans text-xs text-ink-500 dark:text-ink-400 mt-0.5">{a.desc}</p>
            </Link>
          ))}
        </div>

        {/* Blog List */}
        <div>
          <h2 className="font-display text-xl font-bold text-ink-900 dark:text-ink-50 mb-5">My Blogs</h2>
          {myBlogs.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-ink-900 rounded-2xl border border-dashed border-ink-200 dark:border-ink-700">
              <BookOpen size={32} className="text-ink-300 dark:text-ink-600 mx-auto mb-3" />
              <p className="font-body text-ink-500 dark:text-ink-400">No blogs yet. Start writing!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myBlogs.map((blog, i) => (
                <motion.div
                  key={blog._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 p-4 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl hover:border-ink-300 dark:hover:border-ink-600 transition-all group"
                >
                  {blog.coverImage ? (
                    <img src={blog.coverImage} alt={blog.title} className="w-16 h-12 object-cover rounded-lg shrink-0" />
                  ) : (
                    <div className="w-16 h-12 rounded-lg bg-gradient-to-br from-saffron-50 to-jade-50 dark:from-ink-800 dark:to-ink-700 flex items-center justify-center shrink-0">
                      <span className="font-display text-lg text-ink-300">{blog.title?.charAt(0)}</span>
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className={`px-2 py-0.5 rounded-md font-sans text-xs font-medium ${blog.status === 'published' ? 'bg-jade-100 dark:bg-jade-900/40 text-jade-700 dark:text-jade-400' : 'bg-ink-100 dark:bg-ink-800 text-ink-500 dark:text-ink-400'}`}>
                        {blog.status}
                      </span>
                      {blog.voiceTranscribed && <span className="flex items-center gap-0.5 font-sans text-xs text-ink-400"><Mic size={10} /> Voice</span>}
                      {blog.aiGenerated && <span className="flex items-center gap-0.5 font-sans text-xs text-jade-500"><Sparkles size={10} /> AI</span>}
                    </div>
                    <h3 className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100 truncate">{blog.title}</h3>
                    <p className="font-sans text-xs text-ink-400 dark:text-ink-600">
                      {blog.createdAt ? formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true }) : ''} · {blog.views || 0} views · {blog.likes?.length || 0} likes
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {blog.status === 'published' && (
                      <Link to={`/blog/${blog.slug}`} className="p-2 text-ink-400 dark:text-ink-600 hover:text-ink-700 dark:hover:text-ink-300 rounded-lg hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors" title="View">
                        <Eye size={14} />
                      </Link>
                    )}
                    <Link to={`/edit/${blog._id}`} className="p-2 text-ink-400 dark:text-ink-600 hover:text-saffron-500 rounded-lg hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors" title="Edit">
                      <Edit3 size={14} />
                    </Link>
                    <button onClick={() => handleDelete(blog._id)} className="p-2 text-ink-400 dark:text-ink-600 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors" title="Delete">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
