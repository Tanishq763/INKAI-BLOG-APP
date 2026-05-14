import { Link } from 'react-router-dom';
import { Heart, Eye, Clock, Mic, Sparkles } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function BlogCard({ blog, featured = false }) {
  const likeCount = blog.likes?.length || 0;

  return (
    <article className={`group flex flex-col bg-white dark:bg-ink-900 rounded-2xl border border-ink-100 dark:border-ink-800 overflow-hidden hover:border-ink-200 dark:hover:border-ink-700 hover:shadow-lg transition-all duration-300 ${featured ? 'lg:flex-row' : ''}`}>

      {/* Cover Image */}
      <Link
        to={`/blog/${blog.slug}`}
        className={`block overflow-hidden bg-ink-100 dark:bg-ink-800 ${featured ? 'lg:w-1/2' : 'aspect-[16/9]'}`}
      >
        {blog.coverImage ? (
          <img
            src={blog.coverImage}
            alt={blog.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-saffron-50 to-jade-50 dark:from-ink-800 dark:to-ink-700 min-h-[140px]">
            <span className="font-display text-5xl text-ink-200 dark:text-ink-600 select-none">
              {blog.title?.charAt(0)?.toUpperCase()}
            </span>
          </div>
        )}
      </Link>

      {/* Content */}
      <div className={`flex flex-col flex-1 p-5 ${featured ? 'justify-center' : ''}`}>

        {/* Badges */}
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          {blog.category && (
            <Link
              to={`/blogs?category=${blog.category}`}
              onClick={e => e.stopPropagation()}
              className="px-2.5 py-1 bg-saffron-50 dark:bg-saffron-900/30 text-saffron-700 dark:text-saffron-400 font-sans text-xs font-medium rounded-md hover:bg-saffron-100 transition-colors"
            >
              {blog.category}
            </Link>
          )}
          {blog.voiceTranscribed && (
            <span className="flex items-center gap-1 px-2.5 py-1 bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400 font-sans text-xs rounded-md">
              <Mic size={10} /> Voice
            </span>
          )}
          {blog.aiGenerated && (
            <span className="flex items-center gap-1 px-2.5 py-1 bg-jade-50 dark:bg-jade-900/30 text-jade-700 dark:text-jade-400 font-sans text-xs rounded-md">
              <Sparkles size={10} /> AI
            </span>
          )}
        </div>

        {/* Title */}
        <Link to={`/blog/${blog.slug}`}>
          <h2 className={`font-display font-bold text-ink-900 dark:text-ink-50 group-hover:text-saffron-600 dark:group-hover:text-saffron-400 transition-colors leading-snug mb-2 line-clamp-2 ${featured ? 'text-2xl' : 'text-lg'}`}>
            {blog.title}
          </h2>
        </Link>

        {/* Excerpt */}
        {blog.excerpt && (
          <p className="font-body text-sm text-ink-600 dark:text-ink-400 leading-relaxed mb-4 line-clamp-2">
            {blog.excerpt}
          </p>
        )}

        {/* Footer — author + stats */}
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-ink-100 dark:border-ink-800">

          {/* Author — clickable → profile */}
          <Link
            to={`/profile/${blog.author?._id}`}
            onClick={e => e.stopPropagation()}
            className="flex items-center gap-2 group/author"
          >
            <div className="w-7 h-7 rounded-full bg-saffron-100 dark:bg-saffron-900 flex items-center justify-center overflow-hidden ring-1 ring-transparent group-hover/author:ring-saffron-300 transition-all">
              {blog.author?.avatar ? (
                <img src={blog.author.avatar} alt={blog.author.name} className="w-full h-full object-cover" />
              ) : (
                <span className="font-sans text-xs font-semibold text-saffron-600 dark:text-saffron-400">
                  {blog.author?.name?.charAt(0)?.toUpperCase() || 'A'}
                </span>
              )}
            </div>
            <div>
              <p className="font-sans text-xs font-medium text-ink-800 dark:text-ink-200 group-hover/author:text-saffron-600 dark:group-hover/author:text-saffron-400 transition-colors">
                {blog.author?.name || 'Anonymous'}
              </p>
              <p className="font-sans text-xs text-ink-400 dark:text-ink-600">
                {blog.createdAt ? formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true }) : ''}
              </p>
            </div>
          </Link>

          {/* Stats */}
          <div className="flex items-center gap-3 text-ink-400 dark:text-ink-600">
            <span className="flex items-center gap-1 font-sans text-xs">
              <Clock size={11} /> {blog.readTime || 5}m
            </span>
            <span className="flex items-center gap-1 font-sans text-xs">
              <Heart size={11} /> {likeCount}
            </span>
            <span className="flex items-center gap-1 font-sans text-xs">
              <Eye size={11} /> {blog.views || 0}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
