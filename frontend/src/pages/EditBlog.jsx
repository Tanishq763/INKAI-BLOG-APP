// src/pages/EditBlog.jsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import { motion } from 'framer-motion';
import { Save, Send, Loader2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import axios from 'axios';
import { useAuthStore } from '../store';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const CATEGORIES = ['Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Science', 'Art', 'General'];

export default function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [blog, setBlog] = useState(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General');
  const [status, setStatus] = useState('draft');
  const [isSaving, setIsSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Edit your blog content...' }),
      Underline,
    ],
    content: '',
    editorProps: {
      attributes: { class: 'prose dark:prose-invert max-w-none font-body text-base leading-relaxed focus:outline-none min-h-[400px] px-1' }
    }
  });

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const { data } = await axios.get(`${API}/blogs/id/${id}`);
        setBlog(data);
        setTitle(data.title);
        setCategory(data.category);
        setStatus(data.status);
        if (editor && data.content) {
          editor.commands.setContent(data.content);
        }
      } catch {
        toast.error('Blog not found');
        navigate('/dashboard');
      }
      setLoading(false);
    };
    if (editor) fetchBlog();
  }, [id, editor, navigate]);

  const handleSave = async (newStatus = status) => {
    if (!title.trim()) return toast.error('Title is required');
    setIsSaving(true);
    try {
      await axios.put(`${API}/blogs/${id}`, {
        title,
        content: editor?.getHTML(),
        category,
        status: newStatus,
      });
      toast.success(newStatus === 'published' ? 'Published! 🚀' : 'Draft saved');
      navigate('/dashboard');
    } catch {
      toast.error('Save failed');
    }
    setIsSaving(false);
  };

  if (loading) return (
    <div className="pt-24 max-w-3xl mx-auto px-4">
      <div className="h-96 bg-ink-100 dark:bg-ink-800 rounded-2xl animate-pulse" />
    </div>
  );

  return (
    <div className="pt-20 min-h-screen pb-20 bg-ink-50 dark:bg-ink-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between py-4 mb-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/dashboard')} className="p-2 rounded-xl text-ink-500 hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors">
              <ArrowLeft size={18} />
            </button>
            <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50">Edit Blog</h1>
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleSave('draft')} disabled={isSaving}
              className="flex items-center gap-1.5 px-3 py-2 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans text-sm rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors">
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Save Draft
            </button>
            <button onClick={() => handleSave('published')} disabled={isSaving}
              className="flex items-center gap-1.5 px-4 py-2 bg-saffron-500 hover:bg-saffron-600 text-white font-sans text-sm font-semibold rounded-lg transition-colors">
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Publish
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <textarea value={title} onChange={e => setTitle(e.target.value)} rows={2}
            className="w-full px-0 py-2 bg-transparent font-display text-3xl font-bold text-ink-900 dark:text-ink-50 placeholder-ink-300 dark:placeholder-ink-700 focus:outline-none resize-none border-none"
            placeholder="Blog title..." />

          <div className="flex gap-4">
            <select value={category} onChange={e => setCategory(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400 text-ink-900 dark:text-ink-100">
              {CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
            <select value={status} onChange={e => setStatus(e.target.value)}
              className="px-3 py-2 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400 text-ink-900 dark:text-ink-100">
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </div>

          <div className="bg-white dark:bg-ink-900 rounded-2xl border border-ink-200 dark:border-ink-700 p-6 min-h-[400px]">
            {editor && <EditorContent editor={editor} />}
          </div>

          <button onClick={() => handleSave('published')} disabled={isSaving}
            className="w-full flex items-center justify-center gap-2 py-3 bg-saffron-500 hover:bg-saffron-600 text-white font-sans font-semibold rounded-xl transition-colors">
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            {isSaving ? 'Publishing...' : 'Publish Blog'}
          </button>
        </div>
      </div>
    </div>
  );
}
