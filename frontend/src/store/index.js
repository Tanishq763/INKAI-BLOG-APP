import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Set axios defaults once
axios.defaults.baseURL = API;
axios.defaults.timeout = 30000;

// Axios response interceptor — auto logout on 401
axios.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const msg = err.response?.data?.message || '';
      // Don't auto-logout on login/register failures
      if (!err.config.url.includes('/auth/login') && !err.config.url.includes('/auth/register') && !err.config.url.includes('/auth/google')) {
        useAuthStore.getState().logout();
      }
    }
    return Promise.reject(err);
  }
);

// ── Auth Store ────────────────────────────────────────────
export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:      null,
      token:     null,
      isLoading: false,

      // Call once on app start to restore token
      initAxios: () => {
        const { token } = get();
        if (token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
      },

      _setAuth: (data) => {
        axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
        set({ user: data.user, token: data.token, isLoading: false });
      },

      login: async (email, password) => {
        set({ isLoading: true });
        try {
          const { data } = await axios.post('/auth/login', { email, password });
          get()._setAuth(data);
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          return {
            success: false,
            message: err.response?.data?.message || 'Login failed. Check your connection.',
          };
        }
      },

      register: async (name, email, password) => {
        set({ isLoading: true });
        try {
          const { data } = await axios.post('/auth/register', { name, email, password });
          get()._setAuth(data);
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          return {
            success: false,
            message: err.response?.data?.message || 'Registration failed. Check your connection.',
          };
        }
      },

      googleLogin: async (credential) => {
        set({ isLoading: true });
        try {
          const { data } = await axios.post('/auth/google', { credential });
          get()._setAuth(data);
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          return {
            success: false,
            message: err.response?.data?.message || 'Google sign-in failed.',
          };
        }
      },

      logout: () => {
        delete axios.defaults.headers.common['Authorization'];
        set({ user: null, token: null });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        // Restore axios header after page reload
        if (state?.token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${state.token}`;
        }
      },
    }
  )
);

// ── Blog Store ────────────────────────────────────────────
export const useBlogStore = create((set, get) => ({
  blogs:       [],
  currentBlog: null,
  myBlogs:     [],
  total:       0,
  pages:       0,
  currentPage: 1,
  isLoading:   false,

  fetchBlogs: async (params = {}) => {
    set({ isLoading: true });
    try {
      const { data } = await axios.get('/blogs', { params });
      set({ blogs: data.blogs, total: data.total, pages: data.pages, currentPage: data.currentPage, isLoading: false });
    } catch (err) {
      console.error('fetchBlogs error:', err.message);
      set({ isLoading: false });
    }
  },

  fetchBlog: async (slug) => {
    set({ isLoading: true, currentBlog: null });
    try {
      const { data } = await axios.get(`/blogs/${slug}`);
      set({ currentBlog: data, isLoading: false });
      return data;
    } catch (err) {
      console.error('fetchBlog error:', err.message);
      set({ isLoading: false });
      return null;
    }
  },

  createBlog: async (formData) => {
    try {
      const { data } = await axios.post('/blogs', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      set((state) => ({ myBlogs: [data, ...state.myBlogs] }));
      return { success: true, blog: data };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || err.message };
    }
  },

  likeBlog: async (id) => {
    try {
      const { data } = await axios.post(`/blogs/${id}/like`);
      return data;
    } catch (err) {
      console.error('likeBlog error:', err.message);
    }
  },

  fetchMyBlogs: async () => {
    try {
      const { data } = await axios.get('/blogs/user/my-blogs');
      set({ myBlogs: data });
    } catch (err) {
      console.error('fetchMyBlogs error:', err.message);
    }
  },
}));

// ── AI Store ──────────────────────────────────────────────
export const useAIStore = create((set, get) => ({
  isGenerating:    false,
  generatedContent: null,

  // Streaming blog generation via SSE
  generateContent: async (topic, options = {}) => {
    set({ isGenerating: true, generatedContent: null });
    try {
      const token = useAuthStore.getState().token;
      const response = await fetch(`${API}/ai/suggest-content`, {
        method: 'POST',
        headers: {
          'Content-Type':  'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ topic, ...options }),
      });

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
            if (parsed.error) throw new Error(parsed.error);
            if (parsed.text) {
              fullText += parsed.text;
              set({ generatedContent: fullText });
            }
          } catch {}
        }
      }

      set({ isGenerating: false });
      return fullText;
    } catch (err) {
      console.error('generateContent error:', err.message);
      set({ isGenerating: false });
      throw err;
    }
  },

  improveContent: async (content, action) => {
    set({ isGenerating: true });
    try {
      const { data } = await axios.post('/ai/improve-writing', { content, action });
      set({ isGenerating: false });
      return data.result;
    } catch (err) {
      set({ isGenerating: false });
      throw new Error(err.response?.data?.message || err.message);
    }
  },

  voiceToBlog: async (transcription, language) => {
    set({ isGenerating: true });
    try {
      const { data } = await axios.post('/ai/voice-to-blog', { transcription, language });
      set({ isGenerating: false });
      return data;
    } catch (err) {
      set({ isGenerating: false });
      throw new Error(err.response?.data?.message || err.message);
    }
  },

  suggestTags: async (title, content) => {
    try {
      const { data } = await axios.post('/ai/suggest-tags', { title, content });
      return data;
    } catch (err) {
      throw new Error(err.response?.data?.message || err.message);
    }
  },
}));

// ── Voice Store ───────────────────────────────────────────
export const useVoiceStore = create((set) => ({
  isRecording:   false,
  isTranscribing: false,
  transcript:    '',
  mediaRecorder: null,
  audioChunks:   [],

  startRecording: async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Pick best supported mime type
      const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg', 'audio/mp4']
        .find(m => MediaRecorder.isTypeSupported(m)) || '';

      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      const audioChunks   = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data?.size > 0) audioChunks.push(e.data);
      };

      mediaRecorder.start(250); // collect data every 250ms
      set({ isRecording: true, mediaRecorder, audioChunks, transcript: '' });
      return true;
    } catch (err) {
      console.error('startRecording error:', err.message);
      return false;
    }
  },

  stopRecording: () => {
    return new Promise((resolve) => {
      const { mediaRecorder, audioChunks } = useVoiceStore.getState();
      if (!mediaRecorder || mediaRecorder.state === 'inactive') return resolve(null);

      mediaRecorder.onstop = () => {
        const mimeType = mediaRecorder.mimeType || 'audio/webm';
        const blob     = new Blob(audioChunks, { type: mimeType });
        mediaRecorder.stream.getTracks().forEach(t => t.stop());
        set({ isRecording: false, mediaRecorder: null, audioChunks: [] });
        resolve(blob);
      };

      if (mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    });
  },

  transcribe: async (audioBlob, language = '') => {
    set({ isTranscribing: true });
    try {
      const formData  = new FormData();
      const extension = audioBlob.type.includes('ogg') ? '.ogg' : audioBlob.type.includes('mp4') ? '.mp4' : '.webm';
      const audioFile = new File([audioBlob], 'recording' + extension, { type: audioBlob.type || 'audio/webm' });
      formData.append('audio', audioFile);
      if (language) formData.append('language', language);

      const { data } = await axios.post('/voice/transcribe', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });

      set({ transcript: data.text, isTranscribing: false });
      return data;
    } catch (err) {
      set({ isTranscribing: false });
      const msg = err.response?.data?.message || err.response?.data?.error || err.message || 'Transcription failed';
      return { error: msg };
    }
  },
}));
