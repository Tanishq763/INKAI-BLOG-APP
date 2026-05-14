// src/pages/BlogDetail.jsx
import { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Heart, Eye, Clock, Mic, Sparkles, Share2, Bookmark,
  BookmarkCheck, ArrowLeft, Volume2, VolumeX, Loader2,
  MessageCircle, Send, ChevronUp,UserPlus, UserMinus
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useBlogStore, useAuthStore } from '../store';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ── AuthorCard with Follow button ────────────────────────
function AuthorCard({ author, currentUserId }) {
  const [following,     setFollowing]     = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [authorBio,     setAuthorBio]     = useState('');
  const [loadingFollow, setLoadingFollow] = useState(false);
  const [ready,         setReady]         = useState(false);

  const authorId = author?._id ? String(author._id) : null;

  useEffect(() => {
    if (!authorId) { setReady(true); return; }
    axios.get(`${API}/users/${authorId}`)
      .then(({ data }) => {
        const u = data?.user;
        if (!u) return;
        setFollowerCount(u.followers?.length || 0);
        setAuthorBio(u.bio || '');
        if (currentUserId) {
          const isF = (u.followers || []).some(f => String(f._id || f) === String(currentUserId));
          setFollowing(isF);
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, [authorId, currentUserId]);

  // Don't render anything until we have at minimum a name
  if (!author) return null;

  const authorName   = author.name   || 'Anonymous';
  const authorAvatar = author.avatar || '';
  const initial      = authorName.charAt(0).toUpperCase();

  const handleFollow = async () => {
    if (!currentUserId) return toast.error('Sign in to follow writers');
    setLoadingFollow(true);
    try {
      const { data } = await axios.post(`${API}/users/${authorId}/follow`);
      setFollowing(data.isFollowing);
      setFollowerCount(data.followers);
      toast.success(data.isFollowing ? `Following ${authorName}!` : `Unfollowed ${authorName}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update follow');
    }
    setLoadingFollow(false);
  };

  return (
    <div className="mt-8 p-6 bg-ink-50 dark:bg-ink-900 rounded-2xl border border-ink-100 dark:border-ink-800">
      <p className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-400 dark:text-ink-600 mb-4">Written by</p>
      <div className="flex items-start gap-4">
        <Link to={authorId ? `/profile/${authorId}` : '#'} className="shrink-0">
          <div className="w-14 h-14 rounded-full bg-saffron-100 dark:bg-saffron-900 flex items-center justify-center overflow-hidden hover:ring-2 hover:ring-saffron-400 transition-all">
            {authorAvatar
              ? <img src={authorAvatar} alt={authorName} className="w-full h-full object-cover" onError={e => { e.target.style.display='none'; }}/>
              : <span className="font-display text-xl font-bold text-saffron-600 dark:text-saffron-400">{initial}</span>
            }
          </div>
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <Link
                to={authorId ? `/profile/${authorId}` : '#'}
                className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100 hover:text-saffron-600 dark:hover:text-saffron-400 transition-colors"
              >
                {authorName}
              </Link>
              {ready && (
                <p className="font-sans text-xs text-ink-400 dark:text-ink-600 mt-0.5">
                  {followerCount} {followerCount === 1 ? 'follower' : 'followers'}
                </p>
              )}
              {(authorBio || author.bio) && (
                <p className="font-body text-sm text-ink-600 dark:text-ink-400 leading-relaxed mt-2 max-w-sm">
                  {authorBio || author.bio}
                </p>
              )}
            </div>

            {ready && currentUserId && authorId && authorId !== String(currentUserId) && (
              <button
                onClick={handleFollow}
                disabled={loadingFollow}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-sans text-sm font-medium transition-all shrink-0 ${
                  following
                    ? 'bg-ink-200 dark:bg-ink-700 text-ink-700 dark:text-ink-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500'
                    : 'bg-saffron-500 hover:bg-saffron-600 text-white'
                }`}
              >
                {loadingFollow
                  ? <span className="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin inline-block" />
                  : following ? <UserMinus size={13} /> : <UserPlus size={13} />
                }
                {following ? 'Unfollow' : 'Follow'}
              </button>
            )}
          </div>

          {authorId && (
            <Link
              to={`/profile/${authorId}`}
              className="inline-flex items-center gap-1 mt-3 font-sans text-xs font-medium text-saffron-500 hover:text-saffron-600 transition-colors"
            >
              View all posts →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}


export default function BlogDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { currentBlog, fetchBlog, likeBlog, isLoading } = useBlogStore();
  const { user } = useAuthStore();

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [saved, setSaved] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadingTTS, setLoadingTTS] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const audioRef = useRef(null);
  const articleRef = useRef(null);

  useEffect(() => {
    fetchBlog(slug);
    window.scrollTo(0, 0);
  }, [slug, fetchBlog]);

  useEffect(() => {
    if (currentBlog) {
      setLikeCount(currentBlog.likes?.length || 0);
      setLiked(user ? currentBlog.likes?.some(l => (l._id || l) === user.id) : false);
      fetchComments();
    }
  }, [currentBlog, user]);

  // Reading progress + scroll to top
  useEffect(() => {
    const onScroll = () => {
      const article = articleRef.current;
      if (!article) return;
      const { top, height } = article.getBoundingClientRect();
      const windowH = window.innerHeight;
      const progress = Math.min(100, Math.max(0, ((windowH - top) / height) * 100));
      setReadingProgress(progress);
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const fetchComments = async () => {
    try {
      const { data } = await axios.get(`${API}/comments/${currentBlog._id}`);
      setComments(data);
    } catch {}
  };

  const handleLike = async () => {
    if (!user) return toast.error('Sign in to like blogs');
    const wasLiked = liked;
    setLiked(!wasLiked);
    setLikeCount(c => wasLiked ? c - 1 : c + 1);
    await likeBlog(currentBlog._id);
  };

  const handleShare = async () => {
    try {
      await navigator.share({ title: currentBlog.title, url: window.location.href });
    } catch {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied!');
    }
  };

  const handleSave = () => {
    setSaved(!saved);
    toast.success(saved ? 'Removed from saved' : 'Saved to bookmarks');
  };

  const handleTTS = async () => {
    if (!currentBlog) return;
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }
    setLoadingTTS(true);
    try {
      const token = JSON.parse(localStorage.getItem('auth-storage') || '{}')?.state?.token;
      const response = await fetch(`${API}/voice/text-to-speech`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ text: (currentBlog.content || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().substring(0, 4096) }),
      });
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.play();
      setIsPlaying(true);
      audio.onended = () => setIsPlaying(false);
      setLoadingTTS(false);
    } catch {
      setLoadingTTS(false);
      toast.error('Text-to-speech failed');
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user) return toast.error('Sign in to comment');
    if (!commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await axios.post(`${API}/comments`, { blogId: currentBlog._id, content: commentText });
      setCommentText('');
      fetchComments();
      toast.success('Comment added!');
    } catch {
      toast.error('Failed to post comment');
    } finally {
      setSubmittingComment(false);
    }
  };

  if (isLoading) {
    return (
      <div className="pt-24 max-w-3xl mx-auto px-4">
        <div className="space-y-4 animate-pulse">
          <div className="h-8 bg-ink-100 dark:bg-ink-800 rounded-xl w-3/4" />
          <div className="h-64 bg-ink-100 dark:bg-ink-800 rounded-2xl" />
          {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-4 bg-ink-100 dark:bg-ink-800 rounded w-full" />)}
        </div>
      </div>
    );
  }

  if (!currentBlog) {
    return (
      <div className="pt-32 text-center">
        <p className="font-body text-ink-500 text-lg mb-4">Blog not found.</p>
        <Link to="/blogs" className="font-sans text-saffron-500 hover:text-saffron-600">← Back to blogs</Link>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen pb-24">
      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 h-0.5 bg-ink-100 dark:bg-ink-800 z-50">
        <motion.div
          className="h-full bg-saffron-500"
          style={{ width: `${readingProgress}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        {/* Back */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-8 mb-8">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 font-sans text-sm text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-ink-100 transition-colors">
            <ArrowLeft size={16} /> Back
          </button>
        </motion.div>

        <motion.article ref={articleRef} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Category + Badges */}
          <div className="flex flex-wrap items-center gap-2 mb-5">
            {currentBlog.category && (
              <Link to={`/blogs?category=${currentBlog.category}`} className="px-3 py-1 bg-saffron-50 dark:bg-saffron-900/30 text-saffron-700 dark:text-saffron-400 font-sans text-sm font-medium rounded-full hover:bg-saffron-100 transition-colors">
                {currentBlog.category}
              </Link>
            )}
            {currentBlog.voiceTranscribed && (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400 font-sans text-xs rounded-full">
                <Mic size={11} /> Voice Blog
              </span>
            )}
            {currentBlog.aiGenerated && (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-jade-50 dark:bg-jade-900/30 text-jade-700 dark:text-jade-400 font-sans text-xs rounded-full">
                <Sparkles size={11} /> AI Generated
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-ink-900 dark:text-ink-50 leading-tight mb-6">
            {currentBlog.title}
          </h1>

          {/* Author + Meta */}
          <div className="flex items-center justify-between mb-8 pb-6 border-b border-ink-100 dark:border-ink-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-saffron-100 dark:bg-saffron-900 flex items-center justify-center overflow-hidden">
                {currentBlog.author?.avatar ? (
                  <img src={currentBlog.author.avatar} alt={currentBlog.author.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-sans font-semibold text-saffron-600 dark:text-saffron-400">
                    {currentBlog.author?.name?.charAt(0) || 'A'}
                  </span>
                )}
              </div>
              <div>
                <p className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100">{currentBlog.author?.name}</p>
                <div className="flex items-center gap-3 font-sans text-xs text-ink-500 dark:text-ink-400">
                  <span>{currentBlog.createdAt ? formatDistanceToNow(new Date(currentBlog.createdAt), { addSuffix: true }) : ''}</span>
                  <span className="flex items-center gap-1"><Clock size={10} /> {currentBlog.readTime || 5} min read</span>
                  <span className="flex items-center gap-1"><Eye size={10} /> {currentBlog.views || 0}</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-1.5">
              {/* TTS */}
              {user && (
                <button
                  onClick={handleTTS}
                  disabled={loadingTTS}
                  title="Listen to this blog"
                  className={`p-2 rounded-xl transition-colors font-sans text-xs flex items-center gap-1.5 ${isPlaying ? 'bg-saffron-100 dark:bg-saffron-900/40 text-saffron-600' : 'text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100'}`}
                >
                  {loadingTTS ? <Loader2 size={15} className="animate-spin" /> : isPlaying ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  <span className="hidden sm:inline">{isPlaying ? 'Stop' : 'Listen'}</span>
                </button>
              )}
              <button onClick={handleShare} className="p-2 rounded-xl text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors" title="Share">
                <Share2 size={15} />
              </button>
              <button
                onClick={handleSave}
                className={`p-2 rounded-xl transition-colors ${saved ? 'text-saffron-500 bg-saffron-50 dark:bg-saffron-900/30' : 'text-ink-500 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800'}`}
                title="Save"
              >
                {saved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
              </button>
            </div>
          </div>

          {/* Cover Image */}
          {currentBlog.coverImage && (
            <div className="rounded-2xl overflow-hidden mb-10 aspect-[16/8]">
              <img src={currentBlog.coverImage} alt={currentBlog.title} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Content */}
          <div
            className="blog-prose max-w-none"
            dangerouslySetInnerHTML={{ __html: currentBlog.content || '' }}
          />

          {/* Tags */}
          {currentBlog.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-10 pt-8 border-t border-ink-100 dark:border-ink-800">
              {currentBlog.tags.map(tag => (
                <Link key={tag} to={`/blogs?tag=${tag}`} className="px-3 py-1.5 bg-ink-100 dark:bg-ink-800 text-ink-600 dark:text-ink-400 font-sans text-sm rounded-lg hover:bg-saffron-50 dark:hover:bg-saffron-900/20 hover:text-saffron-600 dark:hover:text-saffron-400 transition-colors">
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Like + Share footer */}
          <div className="flex items-center justify-between mt-8 py-6 border-t border-b border-ink-100 dark:border-ink-800">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-sans text-sm font-medium transition-all ${
                liked
                  ? 'bg-red-50 dark:bg-red-900/20 text-red-500 border border-red-200 dark:border-red-800'
                  : 'bg-ink-50 dark:bg-ink-800 text-ink-700 dark:text-ink-300 border border-ink-200 dark:border-ink-700 hover:border-red-200 hover:text-red-500'
              }`}
            >
              <Heart size={16} className={liked ? 'fill-current' : ''} />
              {likeCount} {likeCount === 1 ? 'Like' : 'Likes'}
            </button>
            <div className="flex gap-2">
              <button onClick={handleShare} className="flex items-center gap-2 px-4 py-2.5 bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans text-sm rounded-xl hover:border-ink-400 transition-colors">
                <Share2 size={14} /> Share
              </button>
              <button onClick={handleSave} className={`flex items-center gap-2 px-4 py-2.5 border font-sans text-sm rounded-xl transition-colors ${saved ? 'bg-saffron-50 dark:bg-saffron-900/30 border-saffron-300 text-saffron-600' : 'bg-ink-50 dark:bg-ink-800 border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 hover:border-saffron-300'}`}>
                {saved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                {saved ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>

          {/* Author Card — with Follow button */}
          <AuthorCard author={currentBlog.author} currentUserId={user?.id} />

          {/* Comments Section */}
          <section className="mt-12">
            <h2 className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50 mb-6 flex items-center gap-2">
              <MessageCircle size={22} />
              {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
            </h2>

            {/* Comment Form */}
            {user ? (
              <form onSubmit={handleComment} className="mb-8">
                <div className="flex gap-3">
                  <div className="w-9 h-9 rounded-full bg-saffron-100 dark:bg-saffron-900 flex items-center justify-center shrink-0">
                    <span className="font-sans text-sm font-semibold text-saffron-600 dark:text-saffron-400">
                      {user.name?.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 flex gap-2">
                    <input
                      value={commentText}
                      onChange={e => setCommentText(e.target.value)}
                      placeholder="Share your thoughts..."
                      className="flex-1 px-4 py-2.5 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm text-ink-900 dark:text-ink-100 placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-saffron-400 transition-all"
                    />
                    <button
                      type="submit"
                      disabled={submittingComment || !commentText.trim()}
                      className="px-4 py-2.5 bg-saffron-500 hover:bg-saffron-600 disabled:bg-ink-200 dark:disabled:bg-ink-700 text-white rounded-xl transition-colors"
                    >
                      {submittingComment ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <div className="mb-8 p-4 bg-ink-50 dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl text-center">
                <p className="font-sans text-sm text-ink-600 dark:text-ink-400">
                  <Link to="/login" className="text-saffron-500 hover:text-saffron-600 font-medium">Sign in</Link> to leave a comment
                </p>
              </div>
            )}

            {/* Comments List */}
            <div className="space-y-4">
              {comments.map((comment) => (
                <motion.div
                  key={comment._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-ink-200 dark:bg-ink-700 flex items-center justify-center shrink-0 overflow-hidden">
                    {comment.author?.avatar ? (
                      <img src={comment.author.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span className="font-sans text-xs font-semibold text-ink-600 dark:text-ink-300">
                        {comment.author?.name?.charAt(0) || 'A'}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-baseline gap-2 mb-1">
                      <span className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100">{comment.author?.name}</span>
                      <span className="font-sans text-xs text-ink-400 dark:text-ink-600">
                        {comment.createdAt ? formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true }) : ''}
                      </span>
                    </div>
                    <p className="font-body text-sm text-ink-700 dark:text-ink-300 leading-relaxed">{comment.content}</p>
                  </div>
                </motion.div>
              ))}
              {comments.length === 0 && (
                <p className="font-body text-sm text-ink-400 dark:text-ink-600 text-center py-6">No comments yet. Be the first!</p>
              )}
            </div>
          </section>
        </motion.article>
      </div>

      {/* Scroll to top */}
      {showScrollTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 right-6 w-10 h-10 bg-saffron-500 hover:bg-saffron-600 text-white rounded-full flex items-center justify-center shadow-lg transition-colors z-40"
        >
          <ChevronUp size={18} />
        </motion.button>
      )}
    </div>
  );
}
