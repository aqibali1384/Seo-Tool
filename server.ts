import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Gemini SDK lazily to avoid startup crashes if key is initially empty
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // API Route for SEO Content Brief generation
  app.post('/api/seo-brief', async (req, res) => {
    try {
      const { keyword } = req.body;
      if (!keyword || typeof keyword !== 'string' || keyword.trim() === '') {
        return res.status(400).json({ error: 'A valid topic or keyword is required.' });
      }

      const client = getGeminiClient();

      const prompt = `You are an expert SEO assistant. Write a practical SEO content brief for the topic/keyword: "${keyword}".
Generate:
1) A catchy, organic click-maximizing Title tag (under 60 characters).
2) A short, compelling Meta Description with a call to action (under 160 characters).
3) Three practical subheadings (H2) to structure the writing.
4) Five related keywords to include to increase search coverage.
5) Three specific, practical, highly actionable tips for executing this brief.`;

      const response = await client.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          systemInstruction: 'You are a professional, senior SEO Copywriter and Growth Marketing Director. Your advice must always be highly practical, specific, and optimized for search engine visibility and human reader click-through rates. Avoid generic suggestions.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titleTag: {
                type: Type.STRING,
                description: 'Catchy, benefit-driven SEO optimized Title tag (around 50-60 characters).'
              },
              metaDescription: {
                type: Type.STRING,
                description: 'Compelling, click-inducing Meta Description containing the primary keyword and a clear call-to-action (around 120-155 characters).'
              },
              subheadings: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactly three distinct development-oriented H2 subheadings for content structure.'
              },
              relatedKeywords: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exactly five highly relevant semantic search related keywords.'
              },
              practicalTips: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Three highly specific, practical tips/guidelines for writing the article.'
              }
            },
            required: ['titleTag', 'metaDescription', 'subheadings', 'relatedKeywords', 'practicalTips']
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error('Gemini API returned an empty response.');
      }

      const briefData = JSON.parse(responseText.trim());
      return res.json({ success: true, data: briefData });
    } catch (error: any) {
      console.error('Error generating SEO brief:', error);
      return res.status(500).json({ 
        error: error.message || 'An error occurred while generating the SEO brief.' 
      });
    }
  });

  // Serve Frontend
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    // Development Mode: Use Vite dev server in middleware mode
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`[SEO Assistant] Server listening on http://0.0.0.0:${port} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start the server:', err);
});
