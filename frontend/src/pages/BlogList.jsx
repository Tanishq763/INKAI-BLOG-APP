// src/pages/BlogList.jsx
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';
import { useBlogStore } from '../store';
import BlogCard from '../components/blog/BlogCard';

const CATEGORIES = ['All', 'Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Science', 'Art'];

export default function BlogList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { blogs, total, pages, isLoading, fetchBlogs } = useBlogStore();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');

  useEffect(() => {
    const params = { page, limit: 9 };
    if (search) params.search = search;
    if (category) params.category = category;
    fetchBlogs(params);
  }, [page, category, fetchBlogs]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBlogs({ page: 1, limit: 9, search, category });
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat === 'All' ? '' : cat);
    setPage(1);
  };

  return (
    <div className="pt-24 min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="font-display text-4xl font-bold text-ink-900 dark:text-ink-50 mb-6">Explore Blogs</h1>

          {/* Search */}
          <form onSubmit={handleSearch} className="relative mb-6">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search blogs..."
              className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-base text-ink-900 dark:text-ink-100 placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-saffron-400 transition-all"
            />
          </form>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`px-4 py-2 rounded-full font-sans text-sm font-medium transition-all ${
                  (cat === 'All' && !category) || category === cat
                    ? 'bg-saffron-500 text-white shadow-sm'
                    : 'bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 hover:border-saffron-300'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Total */}
        {!isLoading && <p className="font-sans text-sm text-ink-500 dark:text-ink-400 mb-6">{total} blogs found</p>}

        {/* Grid */}
        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, i) => <div key={i} className="h-72 rounded-2xl bg-ink-100 dark:bg-ink-800 animate-pulse" />)}
          </div>
        ) : blogs.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {blogs.map((blog, i) => (
              <motion.div key={blog._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <BlogCard blog={blog} />
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="font-body text-ink-400 text-lg">No blogs found for your search.</p>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-12">
            {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-10 h-10 rounded-xl font-sans text-sm font-medium transition-colors ${page === p ? 'bg-saffron-500 text-white' : 'bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 hover:border-saffron-300'}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
