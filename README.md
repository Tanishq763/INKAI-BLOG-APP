# InkAI — Voice-Powered AI Blog Platform

A full-stack blogging platform where you can speak your thoughts in Hindi or English and publish a professionally written blog in seconds. Built with the MERN stack, powered by Groq AI for content generation and Whisper for voice transcription.

![InkAI Banner](https://via.placeholder.com/1200x400/ff8410/ffffff?text=InkAI+—+Write+with+your+voice)

---

## Why I built this

I wanted to make blogging accessible to people who have ideas but struggle to put them into words — especially those more comfortable speaking Hindi than writing structured English. The idea was simple: speak naturally, let the AI handle the writing, and focus on the story.

---

## Features

- **Voice-to-Blog** — Record in Hindi, English, or Hinglish. The app transcribes your voice, translates if needed, and converts casual speech into a structured professional blog post
- **AI Writing Studio** — Generate full blog drafts from a topic, improve existing content, shorten, expand, change tone, or optimize for SEO
- **Rich Text Editor** — Tiptap-based editor with headings, bold, italic, lists, code blocks, blockquotes, and image support
- **Text-to-Speech** — Listen to any blog post read aloud
- **Google OAuth + Email Auth** — Sign in with Google or create an account with email and password
- **Social Features** — Follow writers, like blogs, comment, bookmark posts, view follower/following lists
- **Author Profiles** — Public profile pages with post history, follower counts, popular posts tab, and edit profile modal
- **Dark Mode** — Full dark/light theme with system preference detection
- **Smart Tag Suggestions** — AI automatically suggests relevant tags and categories for your blog
- **Reading Progress Bar** — Visual progress indicator while reading

---

## Tech Stack

**Frontend**
- React 18 with Vite
- Tailwind CSS (custom design system — Saffron, Jade, Ink color palette)
- Framer Motion for animations
- Tiptap rich text editor
- Zustand for state management
- React Router v7

**Backend**
- Node.js + Express
- MongoDB with Mongoose
- JWT authentication
- Multer for file uploads
- Google Auth Library for OAuth

**AI & Voice**
- Groq API — LLaMA 3.3 70B for content generation (free)
- Groq Whisper — voice transcription, supports Hindi + English
- Groq TTS — text-to-speech playback

**Deployment**
- Frontend → Vercel
- Backend → Render
- Database → MongoDB Atlas

---

## Project Structure

```
mern-ai-blog/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Blog.js
│   │   └── Comment.js
│   ├── routes/
│   │   ├── auth.js        — register, login, Google OAuth
│   │   ├── blogs.js       — CRUD, likes, views, search
│   │   ├── ai.js          — content generation, voice-to-blog, tag suggestions
│   │   ├── voice.js       — Whisper transcription, TTS
│   │   ├── users.js       — profiles, follow/unfollow, avatar upload
│   │   └── comments.js    — comment CRUD
│   ├── middleware/
│   │   └── auth.js        — JWT protect middleware
│   ├── scripts/
│   │   └── fixIndexes.js  — utility to drop stale DB indexes
│   └── server.js
│
└── frontend/
    └── src/
        ├── pages/
        │   ├── Home.jsx
        │   ├── BlogList.jsx
        │   ├── BlogDetail.jsx
        │   ├── CreateBlog.jsx
        │   ├── EditBlog.jsx
        │   ├── VoiceBlog.jsx
        │   ├── AIStudio.jsx
        │   ├── Dashboard.jsx
        │   ├── Profile.jsx
        │   ├── Login.jsx
        │   └── Register.jsx
        ├── components/
        │   ├── layout/Navbar.jsx
        │   ├── layout/Footer.jsx
        │   ├── blog/BlogCard.jsx
        │   ├── GoogleLoginButton.jsx
        │   └── ErrorBoundary.jsx
        └── store/index.js  — Zustand stores (auth, blog, AI, voice)
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Groq API key — [console.groq.com](https://console.groq.com) (free)

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/inkai-blog.git
cd inkai-blog

# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### 2. Configure backend environment

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/ai-blog
JWT_SECRET=your_long_random_secret_key_here
GROQ_API_KEY=gsk_your_groq_key_here
GOOGLE_CLIENT_ID=your_google_client_id (optional)
```

### 3. Configure frontend environment

```bash
cd frontend
cp .env.example .env
```

Edit `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id (optional)
```

### 4. Run the app

Open two terminals:

```bash
# Terminal 1 — Backend
cd backend && npm run dev

# Terminal 2 — Frontend
cd frontend && npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Voice Blog Flow

```
Record audio (Hindi / English / Hinglish)
        ↓
Groq Whisper transcribes speech to text
        ↓
Review + edit transcript
        ↓
Groq LLaMA converts casual speech to professional blog
        ↓
Edit title and content if needed
        ↓
Publish
```

---

## AI Endpoints

| Endpoint | Description |
|---|---|
| `POST /api/ai/suggest-content` | Generate full blog from topic (streaming) |
| `POST /api/ai/improve-writing` | Improve, shorten, expand, formalize, or SEO-optimize |
| `POST /api/ai/voice-to-blog` | Convert voice transcript to structured blog |
| `POST /api/ai/suggest-tags` | Auto-suggest tags and category |
| `POST /api/ai/generate-image-prompt` | Generate cover image prompt |
| `POST /api/voice/transcribe` | Transcribe audio via Groq Whisper |
| `POST /api/voice/text-to-speech` | Convert blog text to audio |

---

## Deployment

### Backend — Render

1. Connect GitHub repo to Render
2. Set Root Directory to `backend`
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Add environment variables (same as `.env` but with production values)

### Frontend — Vercel

1. Import GitHub repo to Vercel
2. Set Root Directory to `frontend`
3. Framework: Vite (auto-detected)
4. Add `VITE_API_URL` pointing to your Render backend URL

### Database — MongoDB Atlas

Free M0 cluster. Allow network access from anywhere (0.0.0.0/0) for Render compatibility.

---

## Environment Variables Reference

### Backend (Render)

| Variable | Description | Required |
|---|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string | Yes |
| `JWT_SECRET` | Secret key for JWT tokens (32+ chars) | Yes |
| `GROQ_API_KEY` | Groq API key for AI + voice features | Yes |
| `CLIENT_URL` | Your Vercel frontend URL (for CORS) | Yes |
| `NODE_ENV` | Set to `production` | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Optional |

### Frontend (Vercel)

| Variable | Description | Required |
|---|---|---|
| `VITE_API_URL` | Your Render backend URL + `/api` | Yes |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID | Optional |

---

## Known Limitations

- File uploads (cover images, avatars) are stored on the server filesystem. On Render's free tier the filesystem resets on redeploy, so uploaded images disappear. For persistent storage, integrate Cloudinary.
- Render free tier services sleep after 15 minutes of inactivity — first request after sleep takes ~30 seconds.
- Voice transcription requires a stable internet connection and works best with clear speech.

---

## Contributing

Pull requests are welcome. For major changes, open an issue first to discuss what you'd like to change.

---

## License

MIT
