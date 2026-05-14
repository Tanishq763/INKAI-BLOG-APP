import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Wand2, Tag, Shrink, Expand, Briefcase, Coffee, TrendingUp, Loader2, Copy, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAIStore } from '../store';
import ReactMarkdown from 'react-markdown';

const IMPROVE_ACTIONS = [
  { id: 'improve', label: 'Improve Quality', icon: <Wand2 size={16} />,     desc: 'Better flow and clarity' },
  { id: 'shorten', label: 'Make Shorter',    icon: <Shrink size={16} />,    desc: 'More concise version' },
  { id: 'expand',  label: 'Make Longer',     icon: <Expand size={16} />,    desc: 'Add depth & detail' },
  { id: 'formal',  label: 'More Formal',     icon: <Briefcase size={16} />, desc: 'Professional tone' },
  { id: 'casual',  label: 'More Casual',     icon: <Coffee size={16} />,    desc: 'Friendly tone' },
  { id: 'seo',     label: 'SEO Optimize',    icon: <TrendingUp size={16} />,desc: 'Better search ranking' },
];

const STYLES  = ['Informative', 'Storytelling', 'Opinion', 'How-to Guide', 'Listicle', 'Case Study'];
const LENGTHS = ['Short (300 words)', 'Medium (600 words)', 'Long (1000+ words)'];

export default function AIStudio() {
  const { generateContent, improveContent, suggestTags, isGenerating } = useAIStore();

  const [tab,            setTab]           = useState('generate');
  const [topic,          setTopic]         = useState('');
  const [style,          setStyle]         = useState('Informative');
  const [length,         setLength]        = useState('Medium (600 words)');
  const [streamText,     setStreamText]    = useState('');
  const [generatedResult,setGeneratedResult] = useState('');
  const [copied,         setCopied]        = useState(false);

  const [improveText,    setImproveText]   = useState('');
  const [improveAction,  setImproveAction] = useState('improve');
  const [improvedResult, setImprovedResult] = useState('');

  const [tagTitle,       setTagTitle]      = useState('');
  const [tagContent,     setTagContent]    = useState('');
  const [tagResult,      setTagResult]     = useState(null);

  const handleGenerate = async () => {
    if (!topic.trim()) return toast.error('Enter a topic first');
    setStreamText('');
    setGeneratedResult('');
    const toastId = toast.loading('Generating with Groq AI...');
    try {
      // Use store's generateContent which handles streaming
      const { useAIStore: store } = await import('../store');
      const token = JSON.parse(localStorage.getItem('auth-storage') || '{}')?.state?.token;

      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/ai/suggest-content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ topic, style, length }),
      });

      toast.dismiss(toastId);

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || `Server error ${response.status}`);
      }

      let fullText = '';
      const reader  = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split('\n').filter(l => l.startsWith('data: '));
        for (const line of lines) {
          const payload = line.slice(6).trim();
          if (payload === '[DONE]') break;
          try {
            const parsed = JSON.parse(payload);
            if (parsed.text) { fullText += parsed.text; setStreamText(fullText); }
          } catch {}
        }
      }

      // Try to extract content from JSON if model returned JSON
      try {
        const parsed = JSON.parse(fullText);
        setGeneratedResult(parsed.content || fullText);
      } catch {
        setGeneratedResult(fullText);
      }
      toast.success('Blog generated!');
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(err.message || 'Generation failed. Check your GROQ_API_KEY in backend .env');
    }
  };

  const handleImprove = async () => {
    if (!improveText.trim()) return toast.error('Enter content to improve');
    const toastId = toast.loading('Improving with Groq AI...');
    try {
      const result = await improveContent(improveText, improveAction);
      toast.dismiss(toastId);
      setImprovedResult(result);
      toast.success('Content improved!');
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(err.message || 'Improvement failed. Check your GROQ_API_KEY.');
    }
  };

  const handleSuggestTags = async () => {
    if (!tagTitle.trim()) return toast.error('Enter a blog title');
    const toastId = toast.loading('Analyzing with Groq AI...');
    try {
      const result = await suggestTags(tagTitle, tagContent);
      toast.dismiss(toastId);
      setTagResult(result);
      toast.success('Tags suggested!');
    } catch (err) {
      toast.dismiss(toastId);
      toast.error(err.message || 'Tag suggestion failed. Check your GROQ_API_KEY.');
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success('Copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const displayText = generatedResult || streamText;

  return (
    <div className="pt-24 min-h-screen pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-jade-50 dark:bg-jade-900/30 border border-jade-200 dark:border-jade-700 rounded-full mb-4">
            <Sparkles size={12} className="text-jade-600" />
            <span className="font-sans text-xs font-medium text-jade-700 dark:text-jade-400">Groq AI Powered — Free & Fast</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink-900 dark:text-ink-50 mb-3">AI Writing Studio</h1>
          <p className="font-body text-ink-600 dark:text-ink-400 text-lg">Generate blogs, polish writing, and get smart tag suggestions — powered by Groq AI (free).</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8 bg-ink-100 dark:bg-ink-900 p-1 rounded-xl">
          {[['generate','Generate Blog','✨'],['improve','Improve Writing','🪄'],['tags','Suggest Tags','🏷️']].map(([id,label,icon]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg font-sans text-sm font-medium transition-all ${tab===id ? 'bg-white dark:bg-ink-800 text-ink-900 dark:text-ink-100 shadow-sm' : 'text-ink-600 dark:text-ink-400 hover:text-ink-900'}`}
            >
              {icon} {label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Generate Tab */}
          {tab === 'generate' && (
            <motion.div key="gen" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
              <div>
                <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 mb-2 block">Blog Topic *</label>
                <input value={topic} onChange={e => setTopic(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleGenerate()}
                  placeholder="e.g. Benefits of morning walks, My trip to Rajasthan, Future of AI..."
                  className="w-full px-4 py-3 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-base text-ink-900 dark:text-ink-100 placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-jade-400 transition-all"
                />
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 mb-2 block">Style</label>
                  <select value={style} onChange={e => setStyle(e.target.value)}
                    className="w-full px-4 py-3 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-jade-400">
                    {STYLES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 mb-2 block">Length</label>
                  <select value={length} onChange={e => setLength(e.target.value)}
                    className="w-full px-4 py-3 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-sm text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-jade-400">
                    {LENGTHS.map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
                <div className="flex items-end">
                  <button onClick={handleGenerate} disabled={isGenerating}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-jade-500 hover:bg-jade-600 disabled:bg-ink-300 dark:disabled:bg-ink-700 disabled:cursor-not-allowed text-white font-sans font-semibold rounded-xl transition-colors">
                    {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                    {isGenerating ? 'Generating...' : 'Generate'}
                  </button>
                </div>
              </div>

              {displayText && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-ink-100 dark:border-ink-800">
                    <div className="flex items-center gap-2">
                      {isGenerating && <div className="w-2 h-2 rounded-full bg-jade-500 animate-pulse" />}
                      <span className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300">
                        {isGenerating ? 'Generating...' : 'Generated Blog'}
                      </span>
                    </div>
                    {!isGenerating && (
                      <button onClick={() => handleCopy(generatedResult || streamText)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-ink-50 dark:bg-ink-800 rounded-lg font-sans text-xs text-ink-600 dark:text-ink-400 hover:bg-ink-100 transition-colors">
                        {copied ? <CheckCheck size={12} /> : <Copy size={12} />} {copied ? 'Copied!' : 'Copy'}
                      </button>
                    )}
                  </div>
                  <div className="p-6 blog-prose max-w-none text-sm">
                    <ReactMarkdown>{displayText}</ReactMarkdown>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Improve Tab */}
          {tab === 'improve' && (
            <motion.div key="imp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
              <div>
                <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 mb-2 block">Your Content</label>
                <textarea value={improveText} onChange={e => setImproveText(e.target.value)} rows={8}
                  placeholder="Paste your blog content here..."
                  className="w-full px-4 py-3 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-body text-base text-ink-800 dark:text-ink-200 placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-saffron-400 resize-none"
                />
              </div>
              <div>
                <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 mb-3 block">How to improve?</label>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {IMPROVE_ACTIONS.map(a => (
                    <button key={a.id} onClick={() => setImproveAction(a.id)}
                      className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${improveAction===a.id ? 'border-saffron-400 bg-saffron-50 dark:bg-saffron-900/20' : 'border-ink-200 dark:border-ink-700 hover:border-saffron-200 hover:bg-ink-50 dark:hover:bg-ink-800/50'}`}>
                      <span className={improveAction===a.id ? 'text-saffron-500' : 'text-ink-500 dark:text-ink-400'}>{a.icon}</span>
                      <div>
                        <p className="font-sans text-sm font-semibold text-ink-900 dark:text-ink-100">{a.label}</p>
                        <p className="font-sans text-xs text-ink-500 dark:text-ink-400">{a.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={handleImprove} disabled={isGenerating || !improveText.trim()}
                className="flex items-center gap-2 px-6 py-3 bg-saffron-500 hover:bg-saffron-600 disabled:bg-ink-200 dark:disabled:bg-ink-700 disabled:cursor-not-allowed text-white font-sans font-semibold rounded-xl transition-colors">
                {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
                {isGenerating ? 'Improving...' : 'Improve with AI'}
              </button>

              {improvedResult && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-ink-100 dark:border-ink-800">
                    <span className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300">✨ Improved Version</span>
                    <button onClick={() => handleCopy(improvedResult)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-ink-50 dark:bg-ink-800 rounded-lg font-sans text-xs text-ink-600 hover:bg-ink-100 transition-colors">
                      {copied ? <CheckCheck size={12} /> : <Copy size={12} />} Copy
                    </button>
                  </div>
                  <div className="p-6 blog-prose max-w-none text-sm">
                    <ReactMarkdown>{improvedResult}</ReactMarkdown>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Tags Tab */}
          {tab === 'tags' && (
            <motion.div key="tags" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5">
              <div>
                <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 mb-2 block">Blog Title *</label>
                <input value={tagTitle} onChange={e => setTagTitle(e.target.value)} placeholder="Enter your blog title..."
                  className="w-full px-4 py-3 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-sans text-base text-ink-900 dark:text-ink-100 placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-jade-400 transition-all"
                />
              </div>
              <div>
                <label className="font-sans text-sm font-medium text-ink-700 dark:text-ink-300 mb-2 block">Content Preview (optional)</label>
                <textarea value={tagContent} onChange={e => setTagContent(e.target.value)} rows={5}
                  placeholder="Paste first few paragraphs for more accurate suggestions..."
                  className="w-full px-4 py-3 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-body text-sm text-ink-800 dark:text-ink-200 placeholder-ink-400 focus:outline-none focus:ring-2 focus:ring-jade-400 resize-none"
                />
              </div>
              <button onClick={handleSuggestTags} disabled={isGenerating || !tagTitle.trim()}
                className="flex items-center gap-2 px-6 py-3 bg-jade-500 hover:bg-jade-600 disabled:bg-ink-200 dark:disabled:bg-ink-700 disabled:cursor-not-allowed text-white font-sans font-semibold rounded-xl transition-colors">
                {isGenerating ? <Loader2 size={16} className="animate-spin" /> : <Tag size={16} />}
                {isGenerating ? 'Analyzing...' : 'Suggest Tags & Category'}
              </button>

              {tagResult && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className="p-6 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-2xl space-y-4">
                  <div>
                    <p className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400 mb-3">Category</p>
                    <span className="px-4 py-2 bg-saffron-100 dark:bg-saffron-900/40 text-saffron-700 dark:text-saffron-400 font-sans text-sm font-semibold rounded-full">
                      {tagResult.category}
                    </span>
                  </div>
                  <div>
                    <p className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400 mb-3">Tags</p>
                    <div className="flex flex-wrap gap-2">
                      {tagResult.tags?.map(tag => (
                        <span key={tag} className="px-3 py-1.5 bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-300 font-sans text-sm rounded-full border border-ink-200 dark:border-ink-700">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  {tagResult.readTime && (
                    <p className="font-sans text-sm text-ink-600 dark:text-ink-400">📖 Estimated read time: <strong>{tagResult.readTime} min</strong></p>
                  )}
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
