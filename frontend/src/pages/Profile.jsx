import { useEffect, useState, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserPlus, UserMinus, BookOpen, Users, Heart, Eye,
  Settings, Camera, X, Check, Loader2, Grid3X3,
  TrendingUp, MessageCircle, Edit3, ArrowLeft
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';
import { useAuthStore } from '../store';
import BlogCard from '../components/blog/BlogCard';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ── Avatar component ──────────────────────────────────────
function Avatar({ src, name, size = 'md', className = '' }) {
  const sizes = { sm: 'w-9 h-9 text-sm', md: 'w-14 h-14 text-xl', lg: 'w-24 h-24 text-3xl' };
  return (
    <div className={`${sizes[size]} rounded-full bg-saffron-100 dark:bg-saffron-900/50 flex items-center justify-center overflow-hidden shrink-0 ${className}`}>
      {src
        ? <img src={src} alt={name} className="w-full h-full object-cover" />
        : <span className="font-display font-bold text-saffron-600 dark:text-saffron-400">{name?.charAt(0)?.toUpperCase()}</span>
      }
    </div>
  );
}

// ── Stat card ─────────────────────────────────────────────
function StatBadge({ value, label, icon, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 px-4 py-3 rounded-xl transition-all ${onClick ? 'hover:bg-ink-50 dark:hover:bg-ink-800 cursor-pointer' : 'cursor-default'}`}
    >
      <span className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50">{value}</span>
      <span className="font-sans text-xs text-ink-500 dark:text-ink-400 flex items-center gap-1">{icon}{label}</span>
    </button>
  );
}

// ── Follow list modal ─────────────────────────────────────
function FollowModal({ title, users, currentUserId, onClose, onFollowToggle }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        onClick={e => e.stopPropagation()}
        className="bg-white dark:bg-ink-900 rounded-2xl shadow-xl w-full max-w-sm max-h-[70vh] flex flex-col border border-ink-200 dark:border-ink-700"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-ink-100 dark:border-ink-800">
          <h3 className="font-display text-lg font-bold text-ink-900 dark:text-ink-50">{title}</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors text-ink-500">
            <X size={16} />
          </button>
        </div>
        <div className="overflow-y-auto flex-1 py-2">
          {users.length === 0 ? (
            <p className="text-center py-10 font-sans text-sm text-ink-400 dark:text-ink-600">No users yet</p>
          ) : (
            users.map(u => (
              <div key={u._id} className="flex items-center justify-between px-5 py-3 hover:bg-ink-50 dark:hover:bg-ink-800/50 transition-colors">
                <Link to={`/profile/${u._id}`} onClick={onClose} className="flex items-center gap-3 flex-1 min-w-0">
                  <Avatar src={u.avatar} name={u.name} size="sm" />
                  <div className="min-w-0">
                    <p className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100 truncate">{u.name}</p>
                    {u.bio && <p className="font-sans text-xs text-ink-400 dark:text-ink-600 truncate">{u.bio}</p>}
                    <p className="font-sans text-xs text-ink-400 dark:text-ink-600">{u.followers?.length || 0} followers</p>
                  </div>
                </Link>
                {currentUserId && String(u._id) !== currentUserId && (
                  <FollowButton userId={u._id} currentUserId={currentUserId} compact onToggle={onFollowToggle} />
                )}
              </div>
            ))
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Inline follow button (reusable) ───────────────────────
function FollowButton({ userId, currentUserId, compact = false, onToggle }) {
  const [following, setFollowing] = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [checked,   setChecked]   = useState(false);

  useEffect(() => {
    // Check if already following
    const checkFollow = async () => {
      try {
        const { data } = await axios.get(`${API}/users/${userId}`);
        const isF = data.user.followers?.some(f => String(f._id || f) === currentUserId);
        setFollowing(isF);
        setChecked(true);
      } catch {}
    };
    if (currentUserId) checkFollow();
  }, [userId, currentUserId]);

  const toggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/users/${userId}/follow`);
      setFollowing(data.isFollowing);
      toast.success(data.isFollowing ? 'Following!' : 'Unfollowed');
      if (onToggle) onToggle(data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
    setLoading(false);
  };

  if (!checked) return null;

  if (compact) {
    return (
      <button onClick={toggle} disabled={loading}
        className={`px-3 py-1 rounded-lg font-sans text-xs font-medium transition-all ${following ? 'bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-300 hover:bg-red-50 hover:text-red-500' : 'bg-saffron-500 text-white hover:bg-saffron-600'}`}
      >
        {loading ? <Loader2 size={10} className="animate-spin" /> : following ? 'Unfollow' : 'Follow'}
      </button>
    );
  }

  return (
    <button onClick={toggle} disabled={loading}
      className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-sans text-sm font-semibold transition-all ${following ? 'bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-300 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500' : 'bg-saffron-500 hover:bg-saffron-600 text-white shadow-sm shadow-saffron-200 dark:shadow-none'}`}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : following ? <UserMinus size={14} /> : <UserPlus size={14} />}
      {following ? 'Unfollow' : 'Follow'}
    </button>
  );
}

// ── Edit profile modal ────────────────────────────────────
function EditProfileModal({ profile, onClose, onSave }) {
  const [name,    setName]    = useState(profile.name || '');
  const [bio,     setBio]     = useState(profile.bio  || '');
  const [avatar,  setAvatar]  = useState(null);
  const [preview, setPreview] = useState(profile.avatar || '');
  const [saving,  setSaving]  = useState(false);
  const fileRef = useRef();

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error('Image must be under 2MB');
    setAvatar(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!name.trim()) return toast.error('Name is required');
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', name.trim());
      formData.append('bio', bio.trim());
      if (avatar) formData.append('avatar', avatar);
      const { data } = await axios.put(`${API}/users/update/me`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Profile updated!');
      onSave(data);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
    setSaving(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        onClick={e => e.stopPropagation()}
        className="bg-white dark:bg-ink-900 rounded-2xl shadow-xl w-full max-w-md border border-ink-200 dark:border-ink-700"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-ink-100 dark:border-ink-800">
          <h3 className="font-display text-lg font-bold text-ink-900 dark:text-ink-50">Edit Profile</h3>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 text-ink-500 transition-colors"><X size={16} /></button>
        </div>

        <div className="p-6 space-y-5">
          {/* Avatar picker */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar src={preview} name={name} size="lg" />
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-8 h-8 bg-saffron-500 hover:bg-saffron-600 rounded-full flex items-center justify-center shadow-md transition-colors"
              >
                <Camera size={14} className="text-white" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </div>
            <div>
              <p className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300">Profile Photo</p>
              <p className="font-sans text-xs text-ink-400 dark:text-ink-500 mt-0.5">Click the camera icon to change</p>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 block mb-2">Display Name</label>
            <input
              value={name} onChange={e => setName(e.target.value)}
              className="w-full px-4 py-2.5 bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-saffron-400 transition-all"
            />
          </div>

          {/* Bio */}
          <div>
            <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 block mb-2">Bio</label>
            <textarea
              value={bio} onChange={e => setBio(e.target.value)} rows={3}
              placeholder="Tell readers about yourself..."
              className="w-full px-4 py-2.5 bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm text-ink-900 dark:text-ink-100 placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-saffron-400 resize-none transition-all"
            />
            <p className="font-sans text-xs text-ink-400 mt-1 text-right">{bio.length}/200</p>
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 py-2.5 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans text-sm font-medium rounded-xl hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-saffron-500 hover:bg-saffron-600 disabled:bg-ink-300 dark:disabled:bg-ink-700 text-white font-sans text-sm font-semibold rounded-xl transition-colors">
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ── Main Profile Page ─────────────────────────────────────
export default function Profile() {
  const { id }             = useParams();
  const navigate           = useNavigate();
  const { user: me, logout } = useAuthStore();

  const [profile,        setProfile]       = useState(null);
  const [blogs,          setBlogs]         = useState([]);
  const [stats,          setStats]         = useState({});
  const [loading,        setLoading]       = useState(true);
  const [activeTab,      setActiveTab]     = useState('posts');
  const [showFollowers,  setShowFollowers] = useState(false);
  const [showFollowing,  setShowFollowing] = useState(false);
  const [showEditModal,  setShowEditModal] = useState(false);
  const [followerUsers,  setFollowerUsers] = useState([]);
  const [followingUsers, setFollowingUsers] = useState([]);

  const isOwnProfile = me && (me.id === id || String(me.id) === String(id));

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/users/${id}`);
      setProfile(data.user);
      setBlogs(data.blogs);
      setStats(data.stats || {});
      setFollowerUsers(data.user.followers || []);
      setFollowingUsers(data.user.following || []);
    } catch (err) {
      toast.error('Profile not found');
      navigate('/blogs');
    }
    setLoading(false);
  };

  const handleFollowToggle = async () => {
    // Refresh follower count after toggle
    try {
      const { data } = await axios.get(`${API}/users/${id}`);
      setProfile(data.user);
      setFollowerUsers(data.user.followers || []);
    } catch {}
  };

  const handleProfileSaved = (updatedUser) => {
    setProfile(prev => ({ ...prev, ...updatedUser }));
    // Also update auth store user if own profile
    const { user: storeUser } = useAuthStore.getState();
    if (storeUser) {
      useAuthStore.setState({
        user: { ...storeUser, name: updatedUser.name, avatar: updatedUser.avatar }
      });
    }
  };

  // ── Loading skeleton ────────────────────────────────────
  if (loading) return (
    <div className="pt-24 min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 animate-pulse space-y-4">
        <div className="h-56 bg-ink-100 dark:bg-ink-800 rounded-2xl" />
        <div className="grid sm:grid-cols-2 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-48 bg-ink-100 dark:bg-ink-800 rounded-xl" />)}
        </div>
      </div>
    </div>
  );

  if (!profile) return null;

  const followerCount  = followerUsers.length;
  const followingCount = followingUsers.length;

  return (
    <div className="pt-20 min-h-screen pb-20 bg-ink-50 dark:bg-ink-950">
      {/* ── Banner / Header card ── */}
      <div className="bg-gradient-to-br from-saffron-50 via-white to-jade-50 dark:from-ink-900 dark:via-ink-900 dark:to-ink-900 border-b border-ink-200 dark:border-ink-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-8">
          {/* Back button */}
          <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 font-sans text-sm text-ink-500 hover:text-ink-900 dark:hover:text-ink-100 transition-colors mb-6">
            <ArrowLeft size={15} /> Back
          </button>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <Avatar src={profile.avatar} name={profile.name} size="lg"
                className="ring-4 ring-white dark:ring-ink-900 shadow-lg"
              />
              {isOwnProfile && (
                <button
                  onClick={() => setShowEditModal(true)}
                  className="absolute -bottom-1 -right-1 w-8 h-8 bg-saffron-500 hover:bg-saffron-600 rounded-full flex items-center justify-center shadow-md transition-colors"
                >
                  <Camera size={13} className="text-white" />
                </button>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-1">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink-900 dark:text-ink-50">
                  {profile.name}
                </h1>
                {profile.role === 'admin' && (
                  <span className="px-2 py-0.5 bg-saffron-100 dark:bg-saffron-900/40 text-saffron-700 dark:text-saffron-400 font-sans text-xs font-semibold rounded-full">Admin</span>
                )}
              </div>
              <p className="font-sans text-sm text-ink-500 dark:text-ink-400 mb-2">{profile.email}</p>
              {profile.bio ? (
                <p className="font-body text-base text-ink-700 dark:text-ink-300 leading-relaxed max-w-lg">{profile.bio}</p>
              ) : (
                isOwnProfile && (
                  <button onClick={() => setShowEditModal(true)} className="font-sans text-sm text-saffron-500 hover:text-saffron-600 transition-colors">
                    + Add a bio
                  </button>
                )
              )}

              {/* Stats row */}
              <div className="flex flex-wrap items-center gap-1 mt-4 -ml-2">
                <StatBadge value={blogs.length} label="Posts" icon={<Grid3X3 size={10} />} />
                <StatBadge
                  value={followerCount}
                  label="Followers"
                  icon={<Users size={10} />}
                  onClick={() => { setShowFollowers(true); }}
                />
                <StatBadge
                  value={followingCount}
                  label="Following"
                  icon={<UserPlus size={10} />}
                  onClick={() => { setShowFollowing(true); }}
                />
                <StatBadge value={stats.totalViews || 0} label="Views" icon={<Eye size={10} />} />
                <StatBadge value={stats.totalLikes || 0} label="Likes" icon={<Heart size={10} />} />
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 shrink-0">
              {isOwnProfile ? (
                <>
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="flex items-center gap-1.5 px-4 py-2 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans text-sm font-medium rounded-xl hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
                  >
                    <Settings size={14} /> Edit Profile
                  </button>
                  <Link to="/create"
                    className="flex items-center gap-1.5 px-4 py-2 bg-saffron-500 hover:bg-saffron-600 text-white font-sans text-sm font-semibold rounded-xl transition-colors">
                    <Edit3 size={14} /> Write
                  </Link>
                </>
              ) : (
                me && <FollowButton userId={id} currentUserId={me?.id} onToggle={handleFollowToggle} />
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ── Tabs ── */}
      <div className="bg-white dark:bg-ink-900 border-b border-ink-200 dark:border-ink-800 sticky top-16 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="flex gap-0">
            {[
              { id: 'posts',    label: 'Posts',    icon: <Grid3X3 size={14} />,      count: blogs.length },
              { id: 'popular',  label: 'Popular',  icon: <TrendingUp size={14} />,   count: null },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-5 py-3.5 font-sans text-sm font-medium border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-saffron-500 text-saffron-600 dark:text-saffron-400'
                    : 'border-transparent text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-ink-100'
                }`}
              >
                {tab.icon}
                {tab.label}
                {tab.count !== null && (
                  <span className={`ml-1 px-1.5 py-0.5 rounded-full font-sans text-xs ${activeTab === tab.id ? 'bg-saffron-100 dark:bg-saffron-900/40 text-saffron-600 dark:text-saffron-400' : 'bg-ink-100 dark:bg-ink-800 text-ink-500'}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
        <AnimatePresence mode="wait">
          {activeTab === 'posts' && (
            <motion.div key="posts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {blogs.length === 0 ? (
                <div className="text-center py-20">
                  <BookOpen size={40} className="text-ink-200 dark:text-ink-700 mx-auto mb-4" />
                  <p className="font-body text-ink-400 dark:text-ink-600 text-lg">
                    {isOwnProfile ? "You haven't published any blogs yet." : `${profile.name} hasn't published any blogs yet.`}
                  </p>
                  {isOwnProfile && (
                    <Link to="/create" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 bg-saffron-500 hover:bg-saffron-600 text-white font-sans font-medium rounded-xl transition-colors">
                      <Edit3 size={14} /> Write your first blog
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-5">
                  {blogs.map((blog, i) => (
                    <motion.div key={blog._id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                      <BlogCard blog={blog} />
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'popular' && (
            <motion.div key="popular" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {blogs.length === 0 ? (
                <div className="text-center py-20">
                  <TrendingUp size={40} className="text-ink-200 dark:text-ink-700 mx-auto mb-4" />
                  <p className="font-body text-ink-400 dark:text-ink-600 text-lg">No posts yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {[...blogs]
                    .sort((a, b) => (b.likes?.length || 0) + (b.views || 0) - ((a.likes?.length || 0) + (a.views || 0)))
                    .map((blog, i) => (
                      <motion.div key={blog._id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}>
                        <Link to={`/blog/${blog.slug}`}
                          className="flex items-center gap-4 p-4 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl hover:border-saffron-200 dark:hover:border-saffron-800 hover:shadow-sm transition-all group"
                        >
                          <span className="font-display text-2xl font-bold text-ink-200 dark:text-ink-700 w-8 text-center shrink-0">
                            {i + 1}
                          </span>
                          {blog.coverImage && (
                            <img src={blog.coverImage} alt={blog.title} className="w-16 h-12 object-cover rounded-lg shrink-0" />
                          )}
                          <div className="flex-1 min-w-0">
                            <h3 className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100 group-hover:text-saffron-600 dark:group-hover:text-saffron-400 transition-colors truncate">
                              {blog.title}
                            </h3>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="flex items-center gap-1 font-sans text-xs text-ink-400 dark:text-ink-600">
                                <Heart size={10} /> {blog.likes?.length || 0}
                              </span>
                              <span className="flex items-center gap-1 font-sans text-xs text-ink-400 dark:text-ink-600">
                                <Eye size={10} /> {blog.views || 0}
                              </span>
                              <span className="font-sans text-xs text-ink-400 dark:text-ink-600">
                                {blog.createdAt ? formatDistanceToNow(new Date(blog.createdAt), { addSuffix: true }) : ''}
                              </span>
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Modals ── */}
      <AnimatePresence>
        {showFollowers && (
          <FollowModal
            title={`Followers · ${followerCount}`}
            users={followerUsers}
            currentUserId={me?.id}
            onClose={() => setShowFollowers(false)}
            onFollowToggle={handleFollowToggle}
          />
        )}
        {showFollowing && (
          <FollowModal
            title={`Following · ${followingCount}`}
            users={followingUsers}
            currentUserId={me?.id}
            onClose={() => setShowFollowing(false)}
            onFollowToggle={handleFollowToggle}
          />
        )}
        {showEditModal && (
          <EditProfileModal
            profile={profile}
            onClose={() => setShowEditModal(false)}
            onSave={handleProfileSaved}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
