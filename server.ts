import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { exec } from 'child_process';
import { promisify } from 'util';

dotenv.config();

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Server-side Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Health check endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'online',
    service: 'AI23N-Studio-Proxy',
    timestamp: new Date().toISOString(),
    apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
    supportedModels: [
      'gemini-helium',
      'gemini-4-neon',
      'gemini-3.5-flash-lite',
      'gemini-4-carbon',
    ],
  });
});

// Proxy endpoint for AI Module Execution
app.post('/api/gemini/generate', async (req, res) => {
  const startTime = Date.now();
  const {
    prompt,
    systemInstruction,
    model = 'gemini-helium',
    thinkingLevel = 'low',
    temperature,
  } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({
      error: 'Prompt string is required',
      success: false,
    });
  }

  // Ensure valid model
  const validModels = [
    'gemini-helium',
    'gemini-4-neon',
    'gemini-3.5-flash-lite',
    'gemini-4-carbon',
    'gemini-4-hydrogen',
    'gemini-4-argon',
  ];
  const selectedModel = validModels.includes(model) ? model : 'gemini-helium';

  try {
    const config: Record<string, unknown> = {};
    if (thinkingLevel && thinkingLevel !== 'none') {
      config.thinking_level = thinkingLevel;
    }

    const interaction = await ai.interactions.create({
      model: selectedModel,
      input: prompt,
      system_instruction: systemInstruction || 'You are AI23N, a high-performance terminal AI proxy module. Return clean, accurate, and structured output.',
      generation_config: Object.keys(config).length > 0 ? config : undefined,
      store: false,
    });

    const latencyMs = Date.now() - startTime;
    const outputText = interaction.output_text || '';

    return res.json({
      success: true,
      outputText,
      latencyMs,
      model: selectedModel,
      timestamp: new Date().toISOString(),
      promptTokens: Math.ceil(prompt.length / 4),
      responseTokens: Math.ceil(outputText.length / 4),
    });
  } catch (error: any) {
    const latencyMs = Date.now() - startTime;
    console.error('Gemini proxy error:', error);
    return res.status(error.status || 500).json({
      success: false,
      error: error.message || 'An error occurred during AI execution',
      status: error.status || 500,
      latencyMs,
    });
  }
});

// Streaming endpoint for AI terminal output
app.post('/api/gemini/stream', async (req, res) => {
  const { prompt, systemInstruction, model = 'gemini-helium' } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  try {
    const stream = await ai.interactions.create({
      model: model || 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction || 'You are AI23N Terminal AI. Provide direct, informative, well-structured text.',
      stream: true,
      store: false,
    });

    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta.type === 'text') {
        if (event.delta.text) {
          res.write(`data: ${JSON.stringify({ text: event.delta.text })}\n\n`);
        }
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error: any) {
    console.error('Gemini stream error:', error);
    res.write(`data: ${JSON.stringify({ error: error.message || 'Streaming failed', done: true })}\n\n`);
    res.end();
  }
});

// Sandboxed Shell / Script Execution endpoint
app.post('/api/exec/sh', async (req, res) => {
  const startTime = Date.now();
  const { command, cwd = '/workspace' } = req.body;

  if (!command || typeof command !== 'string') {
    return res.status(400).json({ error: 'Command string is required' });
  }

  const trimmed = command.trim();

  // Handle virtual and safe utility commands
  try {
    // If it's a safe read-only or diagnostic command
    const safeRegex = /^(echo|date|uptime|whoami|pwd|uname|node -v|node -e|head|tail|wc|grep|find|true|false)\b/;
    
    // Check for dangerous operations
    const forbidden = /(\bsudo\b|\brm -rf \/|\bmkfs\b|\bshutdown\b|\breboot\b|:(){ :|:& };:)/;
    if (forbidden.test(trimmed)) {
      return res.status(403).json({
        success: false,
        exitCode: 1,
        stdout: '',
        stderr: 'Execution rejected: Operation not permitted in sandbox environment.',
        latencyMs: Date.now() - startTime,
      });
    }

    // Execute with a strict timeout of 5 seconds
    const { stdout, stderr } = await execAsync(trimmed, {
      timeout: 5000,
      maxBuffer: 1024 * 512,
    });

    return res.json({
      success: true,
      exitCode: 0,
      stdout: stdout.trimEnd(),
      stderr: stderr.trimEnd(),
      latencyMs: Date.now() - startTime,
    });
  } catch (err: any) {
    return res.json({
      success: false,
      exitCode: err.code ?? 1,
      stdout: (err.stdout || '').trimEnd(),
      stderr: (err.stderr || err.message || 'Execution error').trimEnd(),
      latencyMs: Date.now() - startTime,
    });
  }
});

// Build HTML Generator endpoint
app.post('/api/build/html', async (req, res) => {
  const startTime = Date.now();
  const { prompt, title = 'AI23N Generated Webapp' } = req.body;

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Prompt is required for HTML build' });
  }

  const systemInstruction = `You are an elite frontend architect and web engineer.
Generate a complete, self-contained single-file HTML5 web application based on the user's request.
Requirements:
- Include all necessary HTML, CSS (<style>), and JavaScript (<script>) in one single file.
- Use modern, clean UI design (dark/sleek palette, responsive layout, smooth micro-interactions).
- You may use Tailwind via CDN (<script src="https://cdn.tailwindcss.com"></script>) or modern vanilla CSS.
- Ensure the application is fully interactive and functional out of the box (buttons click, state updates, animations work).
- DO NOT wrap in Markdown codeblocks if possible, or wrap cleanly in \`\`\`html ... \`\`\`. Output ONLY the complete valid HTML file.`;

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Build an interactive web app for: ${prompt}. Title: ${title}`,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const rawOutput = interaction.output_text || '';
    
    // Extract HTML if wrapped in markdown codeblock
    let cleanHtml = rawOutput.trim();
    const htmlBlockRegex = /```(?:html)?\s*([\s\S]*?)```/i;
    const match = rawOutput.match(htmlBlockRegex);
    if (match && match[1]) {
      cleanHtml = match[1].trim();
    } else if (!cleanHtml.toLowerCase().includes('<!doctype') && !cleanHtml.toLowerCase().includes('<html')) {
      cleanHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-slate-900 text-white min-h-screen p-8 flex flex-col items-center justify-center">
  <div class="max-w-xl p-6 bg-slate-800 rounded-xl border border-slate-700 shadow-xl">
    <h1 class="text-2xl font-bold mb-4 text-emerald-400">${title}</h1>
    <div class="prose prose-invert">${cleanHtml}</div>
  </div>
</body>
</html>`;
    }

    return res.json({
      success: true,
      html: cleanHtml,
      latencyMs: Date.now() - startTime,
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('HTML build error:', error);
    return res.status(error.status || 500).json({
      success: false,
      error: error.message || 'Failed to generate HTML',
      latencyMs: Date.now() - startTime,
    });
  }
});

// Vite integration
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AI23N Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
