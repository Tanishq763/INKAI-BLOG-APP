const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const fs      = require('fs');
const path    = require('path');
const https   = require('https');
const { protect } = require('../middleware/auth');

// Memory storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

// ── which STT provider to use ────────────────────────────
// Priority: GROQ_API_KEY (free) → OPENAI_API_KEY (paid)
function getProvider() {
  if (process.env.GROQ_API_KEY) return 'groq';
  if (process.env.OPENAI_API_KEY) return 'openai';
  return null;
}

// ── generic multipart POST helper ────────────────────────
function multipartPost({ hostname, path: urlPath, apiKey, fileBuffer, language }) {
  return new Promise((resolve, reject) => {
    const boundary = 'Boundary' + Date.now();
    const parts    = [];
    const add      = (s) => parts.push(Buffer.from(s, 'utf8'));

    add('--' + boundary + '\r\n');
    add('Content-Disposition: form-data; name="model"\r\n\r\nwhisper-large-v3\r\n');

    add('--' + boundary + '\r\n');
    add('Content-Disposition: form-data; name="response_format"\r\n\r\njson\r\n');

    add('--' + boundary + '\r\n');
    add('Content-Disposition: form-data; name="temperature"\r\n\r\n0\r\n');

    if (language) {
      add('--' + boundary + '\r\n');
      add(`Content-Disposition: form-data; name="language"\r\n\r\n${language}\r\n`);
    }

    add('--' + boundary + '\r\n');
    add('Content-Disposition: form-data; name="file"; filename="recording.webm"\r\nContent-Type: audio/webm\r\n\r\n');
    parts.push(fileBuffer);
    add('\r\n--' + boundary + '--\r\n');

    const body = Buffer.concat(parts);

    const options = {
      hostname,
      path: urlPath,
      method: 'POST',
      headers: {
        'Authorization':  'Bearer ' + apiKey,
        'Content-Type':   'multipart/form-data; boundary=' + boundary,
        'Content-Length': body.length,
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', c => { data += c; });
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch (e) { reject(new Error('Bad JSON from STT API: ' + data)); }
      });
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ── POST /api/voice/transcribe ────────────────────────────
router.post('/transcribe', protect, upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No audio file uploaded.' });
    }

    const provider = getProvider();
    if (!provider) {
      return res.status(500).json({
        message: 'No STT API key configured. Add GROQ_API_KEY (free) or OPENAI_API_KEY to your backend .env file.',
      });
    }

    const language   = req.body.language || '';
    const fileBuffer = req.file.buffer;

    let result;

    if (provider === 'groq') {
      // Groq — free, fast, great Hindi support
      result = await multipartPost({
        hostname: 'api.groq.com',
        path:     '/openai/v1/audio/transcriptions',
        apiKey:   process.env.GROQ_API_KEY,
        fileBuffer,
        language,
      });
    } else {
      // OpenAI Whisper fallback
      result = await multipartPost({
        hostname: 'api.openai.com',
        path:     '/v1/audio/transcriptions',
        apiKey:   process.env.OPENAI_API_KEY,
        fileBuffer,
        language,
      });
    }

    if (result.status !== 200) {
      console.error(`${provider} Whisper error:`, result.body);
      const errMsg = result.body?.error?.message || JSON.stringify(result.body);

      // Friendly messages for common errors
      if (errMsg.includes('insufficient_quota') || errMsg.includes('exceeded')) {
        return res.status(402).json({
          message: 'OpenAI quota exceeded. Switch to the free Groq API — add GROQ_API_KEY to your .env file. Get a free key at console.groq.com',
          error: errMsg,
        });
      }
      if (errMsg.includes('invalid_api_key') || errMsg.includes('Unauthorized')) {
        return res.status(401).json({
          message: `Invalid ${provider.toUpperCase()} API key. Check your .env file.`,
          error: errMsg,
        });
      }

      return res.status(500).json({ message: 'Transcription failed', error: errMsg });
    }

    res.json({
      text:             result.body.text,
      detectedLanguage: result.body.language || 'unknown',
      provider,
    });

  } catch (err) {
    console.error('Transcription error:', err);
    res.status(500).json({ message: 'Transcription failed', error: err.message });
  }
});

// ── POST /api/voice/text-to-speech ───────────────────────
// Uses OpenAI TTS if key available, otherwise returns error gracefully
router.post('/text-to-speech', protect, async (req, res) => {
  try {
    const { text, voice = 'alloy', speed = 1.0 } = req.body;

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        message: 'Text-to-speech requires OPENAI_API_KEY. Add it to your backend .env file.',
      });
    }

    if (!text?.trim()) {
      return res.status(400).json({ message: 'No text provided.' });
    }

    const bodyStr = JSON.stringify({
      model: 'tts-1',
      input: text.substring(0, 4096),
      voice,
      speed,
    });

    const result = await new Promise((resolve, reject) => {
      const options = {
        hostname: 'api.openai.com',
        path:     '/v1/audio/speech',
        method:   'POST',
        headers:  {
          'Authorization':  'Bearer ' + process.env.OPENAI_API_KEY,
          'Content-Type':   'application/json',
          'Content-Length': Buffer.byteLength(bodyStr),
        },
      };
      const chunks = [];
      const req = https.request(options, (response) => {
        response.on('data', c => chunks.push(c));
        response.on('end', () => resolve({
          status: response.statusCode,
          contentType: response.headers['content-type'],
          buffer: Buffer.concat(chunks),
        }));
      });
      req.on('error', reject);
      req.write(bodyStr);
      req.end();
    });

    if (result.status !== 200) {
      const errText = result.buffer.toString('utf8');
      console.error('TTS error:', errText);
      return res.status(500).json({ message: 'TTS failed', error: errText });
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Disposition', 'inline; filename="speech.mp3"');
    res.send(result.buffer);

  } catch (err) {
    console.error('TTS error:', err);
    res.status(500).json({ message: 'Text-to-speech failed', error: err.message });
  }
});

module.exports = router;
