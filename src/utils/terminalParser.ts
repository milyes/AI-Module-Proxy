/**
 * AI23N Terminal & Shell Command Parser
 */

export interface ParsedCommand {
  raw: string;
  command: string;
  args: string[];
  flags: Record<string, string | boolean>;
  pipeTo?: ParsedCommand;
}

export interface VirtualFile {
  name: string;
  path: string;
  content: string;
  type: 'file' | 'directory';
  updatedAt: string;
  size: number;
}

export interface TerminalExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  action?: 'clear' | 'build_html' | 'preview' | 'switch_tab' | 'run_ai';
  actionPayload?: any;
}

/**
 * Tokenize a command string into arguments, respecting single and double quotes.
 */
export function tokenizeCommandLine(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inDouble = false;
  let inSingle = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (char === '"' && !inSingle) {
      inDouble = !inDouble;
    } else if (char === "'" && !inDouble) {
      inSingle = !inSingle;
    } else if (/\s/.test(char) && !inDouble && !inSingle) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += char;
    }
  }

  if (current.length > 0) {
    tokens.push(current);
  }

  return tokens;
}

/**
 * Parse tokens into structured command, flags, and arguments.
 */
export function parseCommandLine(input: string): ParsedCommand | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Check for pipe '|'
  const pipeIndex = input.indexOf('|');
  if (pipeIndex !== -1) {
    const leftPart = input.slice(0, pipeIndex).trim();
    const rightPart = input.slice(pipeIndex + 1).trim();
    const leftCmd = parseCommandLine(leftPart);
    if (!leftCmd) return null;
    const rightCmd = parseCommandLine(rightPart);
    if (rightCmd) {
      leftCmd.pipeTo = rightCmd;
    }
    return leftCmd;
  }

  const tokens = tokenizeCommandLine(trimmed);
  if (tokens.length === 0) return null;

  const command = tokens[0].toLowerCase();
  const args: string[] = [];
  const flags: Record<string, string | boolean> = {};

  for (let i = 1; i < tokens.length; i++) {
    const token = tokens[i];
    if (token.startsWith('--')) {
      const parts = token.slice(2).split('=');
      const key = parts[0];
      const val = parts.length > 1 ? parts.slice(1).join('=') : true;
      flags[key] = val;
    } else if (token.startsWith('-') && token.length > 1) {
      const flagKey = token.slice(1);
      // If next token is not a flag, treat as value
      if (i + 1 < tokens.length && !tokens[i + 1].startsWith('-')) {
        flags[flagKey] = tokens[i + 1];
        i++;
      } else {
        flags[flagKey] = true;
      }
    } else {
      args.push(token);
    }
  }

  return {
    raw: trimmed,
    command,
    args,
    flags,
  };
}

/**
 * Default Virtual Filesystem Seed
 */
export function getDefaultFiles(): Record<string, VirtualFile> {
  const dateStr = new Date().toISOString();
  return {
    '/workspace/index.html': {
      name: 'index.html',
      path: '/workspace/index.html',
      content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AI23N Web Preview</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @keyframes pulse-glow {
      0%, 100% { opacity: 0.8; filter: drop-shadow(0 0 15px rgba(16, 185, 129, 0.4)); }
      50% { opacity: 1; filter: drop-shadow(0 0 30px rgba(16, 185, 129, 0.8)); }
    }
    .neon-glow { animation: pulse-glow 3s infinite ease-in-out; }
  </style>
</head>
<body class="bg-zinc-950 text-zinc-100 min-h-screen flex flex-col items-center justify-center p-6 font-mono">
  <div class="max-w-xl w-full bg-zinc-900 border border-zinc-800 rounded-xl p-8 shadow-2xl relative overflow-hidden">
    <div class="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl"></div>
    <div class="flex items-center space-x-3 mb-6">
      <div class="w-3 h-3 rounded-full bg-emerald-400 neon-glow"></div>
      <span class="text-xs tracking-widest text-emerald-400 font-bold uppercase">AI23N Runtime Executable</span>
    </div>
    <h1 class="text-3xl font-bold tracking-tight text-white mb-2">HTML Exec Preview Sandbox</h1>
    <p class="text-zinc-400 text-sm mb-6">Live generated web application environment with zero-latency preview and terminal execution.</p>
    
    <div class="bg-zinc-950 border border-zinc-800 rounded-lg p-4 mb-6">
      <div class="text-xs text-zinc-500 mb-2">// Interactive Counter Widget</div>
      <div class="flex items-center space-x-4">
        <span id="counter" class="text-4xl font-extrabold text-emerald-400">0</span>
        <div class="flex space-x-2">
          <button id="inc-btn" class="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded font-medium text-xs transition active:scale-95">Increment (+1)</button>
          <button id="reset-btn" class="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded font-medium text-xs transition active:scale-95">Reset</button>
        </div>
      </div>
    </div>

    <div class="text-xs text-zinc-500 flex justify-between items-center border-t border-zinc-800/80 pt-4">
      <span>AI Module Proxy v2.3</span>
      <span class="text-emerald-500 font-mono">STATUS: 200 OK</span>
    </div>
  </div>

  <script>
    let count = 0;
    const el = document.getElementById('counter');
    document.getElementById('inc-btn').addEventListener('click', () => {
      count++;
      el.textContent = count;
    });
    document.getElementById('reset-btn').addEventListener('click', () => {
      count = 0;
      el.textContent = count;
    });
  </script>
</body>
</html>`,
      type: 'file',
      updatedAt: dateStr,
      size: 2180,
    },
    '/workspace/styles.css': {
      name: 'styles.css',
      path: '/workspace/styles.css',
      content: `/* AI23N Custom Cyberpunk / Monospace Theme */
:root {
  --neon-emerald: #10b981;
  --bg-deep: #09090b;
}
body {
  font-family: 'Fira Code', monospace;
  background-color: var(--bg-deep);
}`,
      type: 'file',
      updatedAt: dateStr,
      size: 198,
    },
    '/workspace/README.md': {
      name: 'README.md',
      path: '/workspace/README.md',
      content: `# AI23N Terminal & HTML Builder
Execute commands, run AI module proxies, and build interactive HTML apps live.

Commands available:
- \`prompt "<prompt>"\`: Run AI prompt through the Gemini module proxy
- \`build html "<prompt>"\`: Build a complete interactive HTML5 app with live sandbox preview
- \`exec sh -c "<cmd>"\`: Execute shell scripts or system diagnostic commands
- \`ls\`, \`cat <file>\`, \`pwd\`, \`clear\`, \`help\`, \`preview\`
`,
      type: 'file',
      updatedAt: dateStr,
      size: 420,
    },
    '/scripts/build.sh': {
      name: 'build.sh',
      path: '/scripts/build.sh',
      content: `#!/usr/bin/env bash
echo "==> AI23N Automated Build Pipeline"
echo "Target: HTML5 Web Sandbox"
echo "Status: Compiled successfully."
exit 0`,
      type: 'file',
      updatedAt: dateStr,
      size: 142,
    },
  };
}
