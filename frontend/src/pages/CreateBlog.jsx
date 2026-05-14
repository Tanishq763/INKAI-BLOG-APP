// src/pages/CreateBlog.jsx
import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Image from '@tiptap/extension-image';
import Link from '@tiptap/extension-link';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import { motion } from 'framer-motion';
import {
  Bold, Italic, UnderlineIcon, Strikethrough, Code, List, ListOrdered,
  Quote, Heading1, Heading2, Image as ImageIcon, LinkIcon, Sparkles,
  Tag, Save, Send, Loader2, X, Eye, EyeOff, Wand2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useBlogStore, useAIStore } from '../store';

const CATEGORIES = ['Technology', 'Lifestyle', 'Travel', 'Food', 'Health', 'Business', 'Science', 'Art', 'General'];

export default function CreateBlog() {
  const navigate = useNavigate();
  const { createBlog } = useBlogStore();
  const { isGenerating, suggestTags, improveContent } = useAIStore();

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [category, setCategory] = useState('General');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [coverImage, setCoverImage] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [status, setStatus] = useState('draft');
  const [isSaving, setIsSaving] = useState(false);
  const [aiPanel, setAiPanel] = useState(false);
  const [aiAction, setAiAction] = useState('improve');
  const [preview, setPreview] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: 'Start writing your story... (or use AI to help you!)' }),
      Image.configure({ resizable: true }),
      Link.configure({ openOnClick: false }),
      Underline,
      Highlight.configure({ multicolor: true }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'max-w-none font-body text-base leading-relaxed focus:outline-none min-h-[400px] px-1 text-ink-800 dark:text-ink-200',
      },
    },
  });

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return toast.error('Image must be under 5MB');
    setCoverImage(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const addTag = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().toLowerCase().replace(/^#/, '');
      if (!tags.includes(newTag) && tags.length < 8) {
        setTags([...tags, newTag]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tag) => setTags(tags.filter(t => t !== tag));

  const handleAutoTags = async () => {
    if (!title.trim()) return toast.error('Add a title first');
    toast.loading('Getting AI tag suggestions...', { id: 'tags' });
    const result = await suggestTags(title, editor?.getText() || '');
    toast.dismiss('tags');
    if (result) {
      setTags(prev => [...new Set([...prev, ...result.tags])].slice(0, 8));
      if (result.category) setCategory(result.category);
      toast.success('Tags suggested!');
    }
  };

  const handleAIImprove = async () => {
    const content = editor?.getText();
    if (!content?.trim()) return toast.error('Write some content first');
    toast.loading('AI improving your content...', { id: 'improve' });
    const improved = await improveContent(content, aiAction);
    toast.dismiss('improve');
    if (improved && editor) {
      editor.commands.setContent(`<p>${improved.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>')}</p>`);
      toast.success('Content improved!');
    }
  };

  const handleSave = async (publishStatus = status) => {
    if (!title.trim()) return toast.error('Title is required');
    if (!editor?.getText()?.trim()) return toast.error('Content is required');

    setIsSaving(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('content', editor.getHTML());
    formData.append('excerpt', excerpt || editor.getText().substring(0, 150) + '...');
    formData.append('category', category);
    formData.append('status', publishStatus);
    formData.append('tags', JSON.stringify(tags));
    formData.append('readTime', String(Math.ceil(editor.getText().split(' ').length / 200)));
    if (coverImage) formData.append('coverImage', coverImage);

    const result = await createBlog(formData);
    setIsSaving(false);

    if (result.success) {
      toast.success(publishStatus === 'published' ? 'Blog published! 🚀' : 'Draft saved!');
      navigate(publishStatus === 'published' ? `/blog/${result.blog.slug}` : '/dashboard');
    } else {
      toast.error(result.message || 'Failed to save blog');
    }
  };

  const ToolbarButton = ({ onClick, active, title, children }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`p-2 rounded-lg transition-colors ${active ? 'bg-saffron-100 dark:bg-saffron-900/40 text-saffron-600 dark:text-saffron-400' : 'text-ink-600 dark:text-ink-400 hover:bg-ink-100 dark:hover:bg-ink-800 hover:text-ink-900 dark:hover:text-ink-100'}`}
    >
      {children}
    </button>
  );

  if (!editor) return null;

  return (
    <div className="pt-20 min-h-screen pb-20 bg-ink-50 dark:bg-ink-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between py-4 mb-6">
          <h1 className="font-display text-2xl font-bold text-ink-900 dark:text-ink-50">New Blog Post</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPreview(!preview)}
              className="flex items-center gap-1.5 px-3 py-2 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans text-sm rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
            >
              {preview ? <EyeOff size={14} /> : <Eye size={14} />}
              {preview ? 'Edit' : 'Preview'}
            </button>
            <button
              onClick={() => handleSave('draft')}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-3 py-2 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans text-sm rounded-lg hover:bg-ink-100 dark:hover:bg-ink-800 transition-colors"
            >
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
              Save Draft
            </button>
            <button
              onClick={() => handleSave('published')}
              disabled={isSaving}
              className="flex items-center gap-1.5 px-4 py-2 bg-saffron-500 hover:bg-saffron-600 text-white font-sans text-sm font-semibold rounded-lg transition-colors"
            >
              {isSaving ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
              Publish
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Editor */}
          <div className="lg:col-span-2 space-y-4">
            {/* Cover Image */}
            <div className={`relative rounded-2xl overflow-hidden border-2 border-dashed transition-colors ${coverPreview ? 'border-transparent' : 'border-ink-200 dark:border-ink-700 hover:border-saffron-300'}`}>
              {coverPreview ? (
                <div className="relative aspect-[16/7]">
                  <img src={coverPreview} alt="Cover" className="w-full h-full object-cover" />
                  <button
                    onClick={() => { setCoverImage(null); setCoverPreview(''); }}
                    className="absolute top-3 right-3 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center py-10 cursor-pointer">
                  <ImageIcon size={24} className="text-ink-400 mb-2" />
                  <p className="font-sans text-sm text-ink-500 dark:text-ink-400">Click to add cover image</p>
                  <p className="font-sans text-xs text-ink-400 dark:text-ink-600 mt-1">PNG, JPG up to 5MB</p>
                  <input type="file" accept="image/*" onChange={handleCoverChange} className="hidden" />
                </label>
              )}
            </div>

            {/* Title */}
            <textarea
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Your blog title..."
              rows={2}
              className="w-full px-0 py-2 bg-transparent font-display text-3xl sm:text-4xl font-bold text-ink-900 dark:text-ink-50 placeholder-ink-300 dark:placeholder-ink-700 focus:outline-none resize-none border-none"
            />

            {/* Excerpt */}
            <textarea
              value={excerpt}
              onChange={e => setExcerpt(e.target.value)}
              placeholder="Brief description (shows in blog cards)..."
              rows={2}
              className="w-full px-0 py-1 bg-transparent font-body text-base text-ink-600 dark:text-ink-400 placeholder-ink-300 dark:placeholder-ink-700 focus:outline-none resize-none border-none border-b border-ink-100 dark:border-ink-800"
            />

            {/* Editor Toolbar */}
            {!preview && (
              <div className="flex flex-wrap items-center gap-1 p-2 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl sticky top-20 z-10">
                <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold">
                  <Bold size={15} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic">
                  <Italic size={15} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline">
                  <UnderlineIcon size={15} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strikethrough">
                  <Strikethrough size={15} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleCode().run()} active={editor.isActive('code')} title="Inline Code">
                  <Code size={15} />
                </ToolbarButton>
                <div className="w-px h-6 bg-ink-200 dark:bg-ink-700 mx-1" />
                <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="Heading 1">
                  <Heading1 size={15} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2">
                  <Heading2 size={15} />
                </ToolbarButton>
                <div className="w-px h-6 bg-ink-200 dark:bg-ink-700 mx-1" />
                <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List">
                  <List size={15} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List">
                  <ListOrdered size={15} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Quote">
                  <Quote size={15} />
                </ToolbarButton>
                <ToolbarButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')} title="Code Block">
                  <Code size={15} />
                </ToolbarButton>

                {/* AI Improve button */}
                <div className="ml-auto flex items-center gap-1">
                  <button
                    onClick={() => setAiPanel(!aiPanel)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-sans text-xs font-medium transition-colors ${aiPanel ? 'bg-jade-100 dark:bg-jade-900/40 text-jade-700 dark:text-jade-400' : 'bg-ink-50 dark:bg-ink-800 text-ink-700 dark:text-ink-300 hover:bg-jade-50 hover:text-jade-600'}`}
                  >
                    <Sparkles size={12} />
                    AI Improve
                  </button>
                </div>
              </div>
            )}

            {/* AI Panel */}
            {aiPanel && !preview && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-jade-50 dark:bg-jade-900/20 border border-jade-200 dark:border-jade-800 rounded-xl"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Wand2 size={14} className="text-jade-600 dark:text-jade-400" />
                  <span className="font-sans text-sm font-medium text-jade-700 dark:text-jade-400">AI Writing Assistant</span>
                </div>
                <div className="flex flex-wrap gap-2 mb-3">
                  {[
                    { id: 'improve', label: '✨ Improve' },
                    { id: 'shorten', label: '📝 Shorten' },
                    { id: 'expand', label: '📖 Expand' },
                    { id: 'formal', label: '👔 Formal' },
                    { id: 'casual', label: '😊 Casual' },
                    { id: 'seo', label: '🔍 SEO' },
                  ].map(a => (
                    <button
                      key={a.id}
                      onClick={() => setAiAction(a.id)}
                      className={`px-3 py-1.5 rounded-lg font-sans text-xs font-medium transition-colors ${aiAction === a.id ? 'bg-jade-500 text-white' : 'bg-white dark:bg-ink-800 text-ink-700 dark:text-ink-300 hover:bg-jade-100 dark:hover:bg-jade-900/30'}`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleAIImprove}
                  disabled={isGenerating}
                  className="flex items-center gap-2 px-4 py-2 bg-jade-500 hover:bg-jade-600 text-white font-sans text-sm font-semibold rounded-lg transition-colors"
                >
                  {isGenerating ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  Apply to Content
                </button>
              </motion.div>
            )}

            {/* Editor Content */}
            <div className="bg-white dark:bg-ink-900 rounded-2xl border border-ink-200 dark:border-ink-700 p-6 min-h-[400px]">
              {preview ? (
                <div
                  className="blog-prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: editor.getHTML() }}
                />
              ) : (
                <EditorContent editor={editor} />
              )}
            </div>
          </div>

          {/* Sidebar Settings */}
          <div className="space-y-4">
            {/* Category */}
            <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl p-4">
              <h3 className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100 mb-3">Category</h3>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2 bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-lg font-sans text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-saffron-400"
              >
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            {/* Tags */}
            <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100">Tags</h3>
                <button onClick={handleAutoTags} disabled={isGenerating} className="flex items-center gap-1 font-sans text-xs text-jade-600 dark:text-jade-400 hover:text-jade-700 transition-colors">
                  <Sparkles size={10} /> Auto-suggest
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {tags.map(tag => (
                  <span key={tag} className="flex items-center gap-1 px-2 py-1 bg-saffron-50 dark:bg-saffron-900/30 text-saffron-700 dark:text-saffron-400 font-sans text-xs rounded-md">
                    #{tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-saffron-900 ml-0.5"><X size={10} /></button>
                  </span>
                ))}
              </div>
              <input
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={addTag}
                placeholder="Add tag, press Enter..."
                className="w-full px-3 py-2 bg-ink-50 dark:bg-ink-800 border border-ink-200 dark:border-ink-700 rounded-lg font-sans text-sm text-ink-900 dark:text-ink-100 placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-saffron-400"
              />
              <p className="font-sans text-xs text-ink-400 mt-1">{tags.length}/8 tags</p>
            </div>

            {/* Status */}
            <div className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl p-4">
              <h3 className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100 mb-3">Visibility</h3>
              <div className="space-y-2">
                {['draft', 'published'].map(s => (
                  <label key={s} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="radio"
                      name="status"
                      value={s}
                      checked={status === s}
                      onChange={() => setStatus(s)}
                      className="accent-saffron-500"
                    />
                    <div>
                      <p className="font-sans text-sm font-medium text-ink-900 dark:text-ink-100 capitalize">{s}</p>
                      <p className="font-sans text-xs text-ink-500 dark:text-ink-400">
                        {s === 'draft' ? 'Only visible to you' : 'Public & visible to everyone'}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Publish button (mobile-friendly) */}
            <button
              onClick={() => handleSave('published')}
              disabled={isSaving}
              className="w-full flex items-center justify-center gap-2 py-3 bg-saffron-500 hover:bg-saffron-600 text-white font-sans font-semibold rounded-xl transition-colors"
            >
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {isSaving ? 'Publishing...' : 'Publish Blog'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
