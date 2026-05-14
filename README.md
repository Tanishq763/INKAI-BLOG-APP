# 🖊️ InkAI — Full MERN Stack AI Blog App

A **production-grade blogging platform** with AI content generation, voice-to-blog (Hindi/English), rich text editing, text-to-speech, and a stunning UI.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎙️ **Voice-to-Blog** | Record in Hindi / English / Hinglish → AI transcribes, translates & polishes into a pro blog |
| 🤖 **AI Content Studio** | Generate full blogs from a topic, improve writing, shorten, expand, SEO-optimize |
| 🌐 **Hindi ↔ English** | Auto-detect language, translate and rewrite with Claude AI |
| 📝 **Rich Text Editor** | Tiptap editor with bold, italic, headings, code blocks, images, links |
| 🔊 **Text-to-Speech** | Listen to any blog with OpenAI TTS |
| 🏷️ **Auto Tag Suggestions** | AI-powered tag & category recommendations |
| 💬 **Comments** | Nested comment system with likes |
| 👤 **User Profiles** | Follow/unfollow, see all posts, avatar upload |
| 🌙 **Dark Mode** | Beautiful dark/light theme with system preference detection |
| 📊 **Dashboard** | Stats, draft management, quick actions |
| 🔍 **Smart Search** | Full-text search + category/tag filtering |
| 📖 **Reading Progress** | Progress bar + scroll-to-top |
| 🔐 **JWT Auth** | Secure login/register with bcrypt |

---

## 🏗️ Tech Stack

**Backend:** Node.js + Express + MongoDB (Mongoose) + JWT + Multer  
**Frontend:** React 18 + Vite + Tailwind CSS + Framer Motion + Tiptap + Zustand  
**AI:** Claude (Anthropic) — content generation, voice-to-blog, writing improvement  
**Voice:** OpenAI Whisper (speech-to-text, supports Hindi) + OpenAI TTS  

---

## 🚀 Quick Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Anthropic API key
- OpenAI API key

---

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

---

### 2. Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-blog
JWT_SECRET=your_super_secret_key_here

ANTHROPIC_API_KEY=sk-ant-...   # Get from console.anthropic.com
OPENAI_API_KEY=sk-...           # Get from platform.openai.com (for Whisper + TTS)
CLIENT_URL=http://localhost:5173
```

---

### 3. Configure Frontend Environment

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

---

### 4. Start the App

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Open **http://localhost:5173**

---

## 📁 Project Structure

```
mern-ai-blog/
├── backend/
│   ├── server.js              # Express app entry point
│   ├── .env.example
│   ├── package.json
│   ├── models/
│   │   └── index.js           # User, Blog, Comment schemas
│   ├── routes/
│   │   ├── auth.js            # Register, login, /me
│   │   ├── blogs.js           # CRUD, likes, my-blogs
│   │   ├── ai.js              # All Claude AI features
│   │   ├── voice.js           # Whisper transcribe + TTS
│   │   ├── comments.js        # Comment CRUD
│   │   └── users.js           # Profiles, follow/unfollow
│   └── middleware/
│       └── auth.js            # JWT protect middleware
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── App.jsx             # Routing
        ├── index.css           # Tailwind + custom styles
        ├── store/
        │   └── index.js       # Zustand stores (auth, blog, AI, voice)
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.jsx
        │   │   └── Footer.jsx
        │   └── blog/
        │       └── BlogCard.jsx
        └── pages/
            ├── Home.jsx        # Landing page with features
            ├── BlogList.jsx    # Browse + search + filter
            ├── BlogDetail.jsx  # Full reader + comments + TTS
            ├── CreateBlog.jsx  # Rich editor + AI inline tools
            ├── EditBlog.jsx    # Edit existing blog
            ├── VoiceBlog.jsx   # ⭐ Voice recording flow
            ├── AIStudio.jsx    # ⭐ AI generation hub
            ├── Dashboard.jsx   # User dashboard + stats
            ├── Profile.jsx     # Public user profile
            ├── Login.jsx
            ├── Register.jsx (exported from Login.jsx)
            └── NotFound.jsx
```

---

## 🎙️ Voice Blog Flow

```
1. User selects language (Hindi / English / Auto-detect)
2. Clicks record → MediaRecorder API captures audio
3. Clicks stop → Audio blob sent to /api/voice/transcribe (OpenAI Whisper)
4. Transcript shown & editable
5. "Polish with AI" → sent to /api/ai/voice-to-blog (Claude)
6. Claude translates Hindi → English if needed
7. Claude converts casual speech → professional blog post
8. User edits title/content → clicks Publish
```

---

## 🤖 AI Endpoints (Claude-powered)

| Endpoint | What it does |
|---|---|
| `POST /api/ai/suggest-content` | Generate full blog from topic (streaming SSE) |
| `POST /api/ai/improve-writing` | Improve / shorten / expand / SEO optimize |
| `POST /api/ai/voice-to-blog` | Convert transcript → professional blog |
| `POST /api/ai/suggest-tags` | Auto-suggest tags + category |
| `POST /api/ai/generate-image-prompt` | Create cover image prompt |
| `POST /api/ai/smart-search` | Semantic search over blogs |

---

## 🎨 Design System

- **Colors:** Saffron (primary), Jade (success/AI), Ink (neutrals)
- **Fonts:** Playfair Display (headings), Source Serif 4 (body), DM Sans (UI)
- **Dark Mode:** Class-based, persisted in localStorage
- **Animations:** Framer Motion for page transitions, hover states, waveform

---

## 🔑 API Keys Required

1. **Anthropic API** (Claude) — for all AI content features  
   → https://console.anthropic.com

2. **OpenAI API** — for Whisper (voice transcription) and TTS (read-aloud)  
   → https://platform.openai.com

> Note: You can disable TTS and voice features if you only have Anthropic key.  
> In that case, skip `OPENAI_API_KEY` and the voice routes will return 500 errors gracefully.

---

## 🚀 Deployment

### Backend (Railway / Render / Fly.io)
```bash
# Set environment variables in your platform dashboard
# Use MongoDB Atlas for production database
npm start
```

### Frontend (Vercel / Netlify)
```bash
npm run build
# Deploy the dist/ folder
# Set VITE_API_URL to your backend URL
```

---

## 📝 License

MIT — Free to use and modify.
