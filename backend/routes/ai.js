const express  = require('express');
const router   = express.Router();
const https    = require('https');
const { protect } = require('../middleware/auth');

// ── Groq API helper (chat completions) ───────────────────
function groqChat({ messages, stream = false, max_tokens = 2048, model = 'llama-3.3-70b-versatile' }) {
  return new Promise((resolve, reject) => {
    if (!process.env.GROQ_API_KEY) {
      return reject(new Error('GROQ_API_KEY is not set in your backend .env file'));
    }

    const bodyStr = JSON.stringify({ model, messages, max_tokens, stream, temperature: 0.7 });

    const options = {
      hostname: 'api.groq.com',
      path:     '/openai/v1/chat/completions',
      method:   'POST',
      headers:  {
        'Authorization':  'Bearer ' + process.env.GROQ_API_KEY,
        'Content-Type':   'application/json',
        'Content-Length': Buffer.byteLength(bodyStr),
      },
    };

    const chunks = [];
    const req = https.request(options, (res) => {
      res.on('data', c => chunks.push(c));
      res.on('end', () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        try {
          resolve({ status: res.statusCode, body: JSON.parse(raw) });
        } catch {
          reject(new Error('Groq returned invalid JSON: ' + raw.substring(0, 200)));
        }
      });
    });
    req.on('error', reject);
    req.write(bodyStr);
    req.end();
  });
}

// ── Groq streaming helper ─────────────────────────────────
function groqStream({ messages, res: httpRes, max_tokens = 2048, model = 'llama-3.3-70b-versatile' }) {
  return new Promise((resolve, reject) => {
    if (!process.env.GROQ_API_KEY) {
      httpRes.write('data: ' + JSON.stringify({ error: 'GROQ_API_KEY not set' }) + '\n\n');
      httpRes.end();
      return resolve();
    }

    const bodyStr = JSON.stringify({ model, messages, max_tokens, stream: true, temperature: 0.7 });

    const options = {
      hostname: 'api.groq.com',
      path:     '/openai/v1/chat/completions',
      method:   'POST',
      headers:  {
        'Authorization':  'Bearer ' + process.env.GROQ_API_KEY,
        'Content-Type':   'application/json',
        'Content-Length': Buffer.byteLength(bodyStr),
      },
    };

    const req = https.request(options, (groqRes) => {
      groqRes.on('data', (chunk) => {
        const lines = chunk.toString().split('\n').filter(l => l.startsWith('data: '));
        for (const line of lines) {
          const data = line.replace('data: ', '').trim();
          if (data === '[DONE]') {
            httpRes.write('data: [DONE]\n\n');
            continue;
          }
          try {
            const parsed = JSON.parse(data);
            const text   = parsed.choices?.[0]?.delta?.content || '';
            if (text) httpRes.write('data: ' + JSON.stringify({ text }) + '\n\n');
          } catch {}
        }
      });
      groqRes.on('end', () => { httpRes.end(); resolve(); });
    });
    req.on('error', (err) => {
      httpRes.write('data: ' + JSON.stringify({ error: err.message }) + '\n\n');
      httpRes.end();
      resolve();
    });
    req.write(bodyStr);
    req.end();
  });
}

// ── POST /api/ai/suggest-content  (SSE streaming) ────────
router.post('/suggest-content', protect, async (req, res) => {
  try {
    const { topic, style, length } = req.body;
    if (!topic?.trim()) return res.status(400).json({ message: 'Topic is required' });

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('Access-Control-Allow-Origin', '*');

    await groqStream({
      res,
      max_tokens: 2048,
      messages: [{
        role: 'user',
        content: `You are an expert blog writer. Write a complete professional blog post about: "${topic}".
Writing style: ${style || 'informative and engaging'}
Length: ${length || 'medium (600-800 words)'}

Return ONLY a valid JSON object (no markdown, no backticks, just raw JSON):
{
  "title": "Blog title here",
  "excerpt": "One sentence summary",
  "content": "# Title\\n\\nFull blog content in Markdown with proper headings, paragraphs...",
  "tags": ["tag1", "tag2", "tag3"],
  "readTime": 5,
  "seoTitle": "SEO optimized title",
  "seoDescription": "Meta description under 160 chars"
}`
      }]
    });
  } catch (err) {
    console.error('suggest-content error:', err.message);
    if (!res.headersSent) res.status(500).json({ message: err.message });
  }
});

// ── POST /api/ai/improve-writing ─────────────────────────
router.post('/improve-writing', protect, async (req, res) => {
  try {
    const { content, action } = req.body;
    if (!content?.trim()) return res.status(400).json({ message: 'Content is required' });

    const prompts = {
      improve: 'Improve the writing quality, flow, and clarity. Fix grammar. Make it more engaging.',
      shorten: 'Make this more concise. Remove fluff. Keep all key information.',
      expand:  'Expand with more details, examples, statistics, and depth. Add subheadings.',
      formal:  'Rewrite in a formal, professional business tone. Remove casual language.',
      casual:  'Rewrite in a casual, friendly, conversational tone. Use simple language.',
      seo:     'Optimize for SEO. Add keywords naturally, improve headings, add meta-friendly structure.',
    };

    const result = await groqChat({
      messages: [{
        role: 'user',
        content: `${prompts[action] || prompts.improve}

Content to improve:
${content}

Return ONLY the improved content in Markdown format. No explanations, no preamble.`
      }]
    });

    if (result.status !== 200) {
      const err = result.body?.error?.message || JSON.stringify(result.body);
      return res.status(500).json({ message: 'AI failed: ' + err });
    }

    const improved = result.body.choices?.[0]?.message?.content || '';
    res.json({ result: improved });
  } catch (err) {
    console.error('improve-writing error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/ai/voice-to-blog ────────────────────────────
router.post('/voice-to-blog', protect, async (req, res) => {
  try {
    const { transcription, language } = req.body;
    if (!transcription?.trim()) return res.status(400).json({ message: 'Transcription is required' });

    const result = await groqChat({
      max_tokens: 3000,
      messages: [{
        role: 'user',
        content: `You are a professional editor and translator. The following is a voice recording transcription. It may be in ${language || 'Hindi, English, or a mix of both (Hinglish)'}.

Your tasks:
1. If any text is in Hindi or Hinglish, translate it to English
2. Convert casual speech patterns, filler words, repetitions into clean professional writing
3. Structure it as a proper blog post with a title, introduction, body with subheadings, and conclusion
4. Preserve the speaker's personality and key ideas
5. Fix grammar and punctuation

Transcription:
"""
${transcription}
"""

Return ONLY a valid JSON object (no markdown backticks):
{
  "title": "Blog title",
  "content": "# Title\\n\\nFull blog content in Markdown...",
  "excerpt": "One sentence summary",
  "originalLanguage": "Hindi/English/Hinglish",
  "translatedFrom": "Hindi (if translation happened, otherwise null)",
  "readTime": 5,
  "tags": ["tag1","tag2"]
}`
      }]
    });

    if (result.status !== 200) {
      const err = result.body?.error?.message || JSON.stringify(result.body);
      return res.status(500).json({ message: 'AI voice-to-blog failed: ' + err });
    }

    const raw = result.body.choices?.[0]?.message?.content || '{}';
    // Strip markdown code fences if model adds them
    const clean = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(clean);
    res.json(parsed);
  } catch (err) {
    console.error('voice-to-blog error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/ai/suggest-tags ─────────────────────────────
router.post('/suggest-tags', protect, async (req, res) => {
  try {
    const { title, content } = req.body;
    if (!title?.trim()) return res.status(400).json({ message: 'Title is required' });

    const result = await groqChat({
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: `Analyze this blog post and suggest relevant tags and the best category.

Title: ${title}
Content preview: ${content?.substring(0, 600) || '(no content yet)'}

Return ONLY a valid JSON object:
{"tags":["tag1","tag2","tag3","tag4","tag5"],"category":"Technology","readTime":5}`
      }]
    });

    if (result.status !== 200) {
      return res.status(500).json({ message: 'Tag suggestion failed' });
    }

    const raw   = result.body.choices?.[0]?.message?.content || '{}';
    const clean = raw.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```\s*$/i, '').trim();
    res.json(JSON.parse(clean));
  } catch (err) {
    console.error('suggest-tags error:', err.message);
    res.status(500).json({ message: err.message });
  }
});

// ── POST /api/ai/generate-image-prompt ───────────────────
router.post('/generate-image-prompt', protect, async (req, res) => {
  try {
    const { title, content } = req.body;
    const result = await groqChat({
      max_tokens: 150,
      messages: [{
        role: 'user',
        content: `Generate a vivid, detailed image generation prompt for a blog cover image.
Blog title: ${title}
Content: ${content?.substring(0, 200) || ''}
Return just the image prompt in one paragraph. No labels, no preamble.`
      }]
    });

    if (result.status !== 200) return res.status(500).json({ message: 'Prompt generation failed' });
    const prompt = result.body.choices?.[0]?.message?.content || '';
    res.json({ prompt });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
