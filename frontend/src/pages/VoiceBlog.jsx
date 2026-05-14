// src/pages/VoiceBlog.jsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Sparkles, ArrowRight, RefreshCw, CheckCircle, Globe, Volume2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useVoiceStore, useAIStore, useBlogStore } from '../store';

const LANGUAGES = [
  { code: 'hi', label: 'Hindi', emoji: '🇮🇳' },
  { code: 'en', label: 'English', emoji: '🇺🇸' },
  { code: '', label: 'Auto-detect', emoji: '🌐' },
];

const STEPS = ['Record', 'Transcribe', 'AI Polish', 'Publish'];

export default function VoiceBlog() {
  const navigate = useNavigate();
  const { isRecording, isTranscribing, transcript, startRecording, stopRecording, transcribe } = useVoiceStore();
  const { voiceToBlog, isGenerating } = useAIStore();
  const { createBlog } = useBlogStore();

  const [step, setStep] = useState(0); // 0: record, 1: transcript, 2: ai result, 3: publish
  const [selectedLang, setSelectedLang] = useState('');
  const [recordingTime, setRecordingTime] = useState(0);
  const [transcriptText, setTranscriptText] = useState('');
  const [aiBlog, setAiBlog] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [isPublishing, setIsPublishing] = useState(false);
  const [waveHeights, setWaveHeights] = useState(Array.from({ length: 40 }, () => 20));
  const timerRef = useRef(null);
  const waveRef = useRef(null);
  const analyserRef = useRef(null);
  const animRef = useRef(null);

  // Animate waveform while recording
  useEffect(() => {
    if (isRecording) {
      timerRef.current = setInterval(() => setRecordingTime(t => t + 1), 1000);
      waveRef.current = setInterval(() => {
        setWaveHeights(Array.from({ length: 40 }, () => 15 + Math.random() * 70));
      }, 100);
    } else {
      clearInterval(timerRef.current);
      clearInterval(waveRef.current);
      setRecordingTime(0);
      setWaveHeights(Array.from({ length: 40 }, () => 20));
    }
    return () => {
      clearInterval(timerRef.current);
      clearInterval(waveRef.current);
    };
  }, [isRecording]);

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const handleStartRecording = async () => {
    const success = await startRecording();
    if (!success) {
      toast.error('Microphone access denied. Please allow microphone access.');
    }
  };

  const handleStopRecording = async () => {
    const blob = await stopRecording();
    if (!blob) return toast.error('Recording failed');
    setAudioBlob(blob);
    setStep(1);

    // Auto-transcribe
    toast.loading('Transcribing your voice...', { id: 'transcribe' });
    const result = await transcribe(blob, selectedLang);
    toast.dismiss('transcribe');
    if (result && result.text) {
      setTranscriptText(result.text);
      toast.success(`Transcribed! Detected: ${result.detectedLanguage || 'English'}`);
    } else {
      const errMsg = result?.error || 'Transcription failed. Check your OPENAI_API_KEY in backend .env';
      toast.error(errMsg, { duration: 6000 });
    }
  };

  const handleAIPolish = async () => {
    if (!transcriptText.trim()) return toast.error('No transcript to polish');
    setStep(2);
    toast.loading('AI is transforming your story into a blog...', { id: 'ai' });
    try {
      const result = await voiceToBlog(transcriptText, selectedLang || 'auto');
      toast.dismiss('ai');
      setAiBlog(result);
      toast.success('Your blog is ready! 🎉');
    } catch (err) {
      toast.dismiss('ai');
      toast.error(err.message || 'AI conversion failed. Check your GROQ_API_KEY.', { duration: 6000 });
      setStep(1);
    }
  };

  const handlePublish = async () => {
    if (!aiBlog) return;
    setIsPublishing(true);
    const formData = new FormData();
    formData.append('title', aiBlog.title);
    formData.append('content', aiBlog.content);
    formData.append('excerpt', aiBlog.excerpt || '');
    formData.append('category', 'General');
    formData.append('status', 'published');
    formData.append('voiceTranscribed', 'true');
    formData.append('originalVoiceText', transcriptText);
    formData.append('readTime', String(aiBlog.readTime || 5));
    if (aiBlog.tags) formData.append('tags', JSON.stringify(aiBlog.tags || []));

    const result = await createBlog(formData);
    setIsPublishing(false);
    if (result.success) {
      toast.success('Blog published! 🚀');
      navigate(`/blog/${result.blog.slug}`);
    } else {
      toast.error(result.message || 'Publishing failed');
    }
  };

  const reset = () => {
    setStep(0);
    setTranscriptText('');
    setAiBlog(null);
    setAudioBlob(null);
  };

  return (
    <div className="pt-24 min-h-screen pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-saffron-50 dark:bg-saffron-900/30 border border-saffron-200 dark:border-saffron-700 rounded-full mb-4">
            <Mic size={12} className="text-saffron-500" />
            <span className="font-sans text-xs font-medium text-saffron-700 dark:text-saffron-400">Voice-Powered Blogging</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink-900 dark:text-ink-50 mb-4">
            Speak your story,
            <span className="text-saffron-500 italic"> we'll write it.</span>
          </h1>
          <p className="font-body text-ink-600 dark:text-ink-400 text-lg max-w-2xl mx-auto">
            Record in Hindi, English, or Hinglish. Our AI transcribes, translates, and crafts a beautiful professional blog for you.
          </p>
        </motion.div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-sans text-xs font-medium transition-all ${
                i === step ? 'bg-saffron-500 text-white' :
                i < step ? 'bg-jade-100 dark:bg-jade-900/40 text-jade-700 dark:text-jade-400' :
                'bg-ink-100 dark:bg-ink-800 text-ink-400 dark:text-ink-600'
              }`}>
                {i < step ? <CheckCircle size={12} /> : <span>{i + 1}</span>}
                {s}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-8 h-px ${i < step ? 'bg-jade-400' : 'bg-ink-200 dark:bg-ink-700'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Language Selector */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <Globe size={16} className="text-ink-500" />
          <span className="font-sans text-sm text-ink-600 dark:text-ink-400">Recording language:</span>
          <div className="flex gap-2">
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => setSelectedLang(lang.code)}
                className={`px-3 py-1.5 rounded-lg font-sans text-sm font-medium transition-all ${
                  selectedLang === lang.code
                    ? 'bg-saffron-500 text-white'
                    : 'bg-ink-100 dark:bg-ink-800 text-ink-700 dark:text-ink-300 hover:bg-ink-200 dark:hover:bg-ink-700'
                }`}
              >
                {lang.emoji} {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── STEP 0: Record ── */}
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="record"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center"
            >
              {/* Waveform Visualizer */}
              <div className={`relative w-full h-32 rounded-2xl mb-8 flex items-center justify-center overflow-hidden ${
                isRecording ? 'bg-saffron-50 dark:bg-saffron-900/20 border border-saffron-200 dark:border-saffron-800' : 'bg-ink-50 dark:bg-ink-900 border border-ink-200 dark:border-ink-800'
              }`}>
                {isRecording ? (
                  <>
                    <div className="absolute inset-0 flex items-center justify-center gap-0.5 px-4">
                      {waveHeights.map((h, i) => (
                        <div
                          key={i}
                          className="flex-1 bg-saffron-400 dark:bg-saffron-500 rounded-full transition-all duration-100"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                    <div className="absolute top-3 right-4 flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      <span className="font-mono text-sm text-saffron-700 dark:text-saffron-400">{formatTime(recordingTime)}</span>
                    </div>
                  </>
                ) : (
                  <p className="font-sans text-sm text-ink-400 dark:text-ink-600">
                    Press record and start speaking your story...
                  </p>
                )}
              </div>

              {/* Record Button */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={isRecording ? handleStopRecording : handleStartRecording}
                className={`relative w-24 h-24 rounded-full flex items-center justify-center mx-auto shadow-2xl transition-all ${
                  isRecording
                    ? 'bg-red-500 shadow-red-200 dark:shadow-red-900/40 animate-glow'
                    : 'bg-saffron-500 shadow-saffron-200 dark:shadow-saffron-900/40'
                }`}
              >
                {isRecording ? (
                  <MicOff size={32} className="text-white" />
                ) : (
                  <Mic size={32} className="text-white" />
                )}
                {isRecording && (
                  <span className="absolute -inset-2 rounded-full border-2 border-red-400 animate-ping opacity-30" />
                )}
              </motion.button>

              <p className="font-sans text-sm text-ink-500 dark:text-ink-400 mt-4">
                {isRecording ? 'Click to stop recording' : 'Click to start recording'}
              </p>

              <div className="mt-8 p-4 bg-ink-50 dark:bg-ink-900 rounded-xl border border-ink-100 dark:border-ink-800 text-left max-w-md mx-auto">
                <p className="font-sans text-xs font-semibold text-ink-700 dark:text-ink-300 mb-2">💡 Tips for best results:</p>
                <ul className="font-sans text-xs text-ink-500 dark:text-ink-400 space-y-1">
                  <li>• Speak clearly and at a natural pace</li>
                  <li>• Tell your story naturally — no need to structure it</li>
                  <li>• Mix Hindi and English freely (Hinglish works great!)</li>
                  <li>• Aim for 1–5 minutes for a good blog post</li>
                </ul>
              </div>
            </motion.div>
          )}

          {/* ── STEP 1: Transcript ── */}
          {step === 1 && (
            <motion.div
              key="transcript"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-sans text-base font-semibold text-ink-900 dark:text-ink-100">Voice Transcript</h3>
                  {isTranscribing && (
                    <div className="flex items-center gap-2 text-saffron-500">
                      <Loader2 size={14} className="animate-spin" />
                      <span className="font-sans text-xs">Transcribing...</span>
                    </div>
                  )}
                </div>
                <textarea
                  value={transcriptText}
                  onChange={e => setTranscriptText(e.target.value)}
                  rows={10}
                  placeholder="Your voice transcription will appear here... You can edit it before AI processing."
                  className="w-full px-4 py-3 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-body text-base text-ink-800 dark:text-ink-200 placeholder-ink-300 dark:placeholder-ink-600 focus:outline-none focus:ring-2 focus:ring-saffron-400 resize-none transition-all leading-relaxed"
                />
                <p className="font-sans text-xs text-ink-400 mt-2">
                  You can edit the transcription to fix any mistakes before AI polishing.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={reset}
                  className="flex items-center gap-2 px-4 py-2.5 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans text-sm font-medium rounded-xl hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
                >
                  <RefreshCw size={14} /> Re-record
                </button>
                <button
                  onClick={handleAIPolish}
                  disabled={!transcriptText.trim() || isTranscribing}
                  className="flex-1 flex items-center justify-center gap-2 px-6 py-2.5 bg-saffron-500 hover:bg-saffron-600 disabled:bg-ink-200 dark:disabled:bg-ink-700 disabled:cursor-not-allowed text-white font-sans text-sm font-semibold rounded-xl transition-colors"
                >
                  <Sparkles size={16} /> Polish with AI <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          )}

          {/* ── STEP 2: AI Result ── */}
          {step === 2 && (
            <motion.div
              key="ai-result"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {isGenerating ? (
                <div className="flex flex-col items-center justify-center py-20 gap-4">
                  <div className="w-16 h-16 rounded-full bg-saffron-100 dark:bg-saffron-900/40 flex items-center justify-center">
                    <Sparkles size={28} className="text-saffron-500 animate-pulse" />
                  </div>
                  <p className="font-sans text-base font-medium text-ink-900 dark:text-ink-100">AI is crafting your blog...</p>
                  <p className="font-sans text-sm text-ink-500 dark:text-ink-400">Translating, structuring, and polishing your story</p>
                  <div className="flex gap-1 mt-2">
                    {[0, 1, 2].map(i => (
                      <div key={i} className="w-2 h-2 rounded-full bg-saffron-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                  </div>
                </div>
              ) : aiBlog && (
                <>
                  <div className="p-4 bg-jade-50 dark:bg-jade-900/20 border border-jade-200 dark:border-jade-800 rounded-xl flex items-center gap-3">
                    <CheckCircle size={18} className="text-jade-600 dark:text-jade-400 shrink-0" />
                    <p className="font-sans text-sm text-jade-700 dark:text-jade-300">
                      AI has polished your voice recording into a professional blog post!
                      {aiBlog.translatedFrom && ` (Translated from ${aiBlog.translatedFrom})`}
                    </p>
                  </div>

                  <div>
                    <label className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400 mb-2 block">Blog Title</label>
                    <input
                      value={aiBlog.title}
                      onChange={e => setAiBlog({ ...aiBlog, title: e.target.value })}
                      className="w-full px-4 py-3 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-display text-xl font-bold text-ink-900 dark:text-ink-100 focus:outline-none focus:ring-2 focus:ring-saffron-400"
                    />
                  </div>

                  <div>
                    <label className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-ink-400 mb-2 block">Blog Content</label>
                    <textarea
                      value={aiBlog.content}
                      onChange={e => setAiBlog({ ...aiBlog, content: e.target.value })}
                      rows={14}
                      className="w-full px-4 py-3 bg-white dark:bg-ink-900 border border-ink-200 dark:border-ink-700 rounded-xl font-body text-base text-ink-800 dark:text-ink-200 focus:outline-none focus:ring-2 focus:ring-saffron-400 resize-none leading-relaxed"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => setStep(1)}
                      className="flex items-center gap-2 px-4 py-2.5 border border-ink-200 dark:border-ink-700 text-ink-700 dark:text-ink-300 font-sans text-sm font-medium rounded-xl hover:bg-ink-50 dark:hover:bg-ink-800 transition-colors"
                    >
                      Edit Transcript
                    </button>
                    <button
                      onClick={handlePublish}
                      disabled={isPublishing}
                      className="flex-1 flex items-center justify-center gap-2 px-6 py-2.5 bg-jade-500 hover:bg-jade-600 disabled:bg-ink-200 dark:disabled:bg-ink-700 text-white font-sans text-sm font-semibold rounded-xl transition-colors"
                    >
                      {isPublishing ? <Loader2 size={16} className="animate-spin" /> : null}
                      {isPublishing ? 'Publishing...' : '🚀 Publish Blog'}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
