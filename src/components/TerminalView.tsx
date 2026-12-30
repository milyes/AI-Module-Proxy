import React, { useState, useRef, useEffect } from 'react';
import {
  Terminal as TerminalIcon,
  Play,
  RotateCcw,
  Download,
  Copy,
  Check,
  Zap,
  Code2,
  Folder,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import {
  parseCommandLine,
  VirtualFile,
} from '../utils/terminalParser';

export interface TerminalLog {
  id: string;
  type: 'command' | 'stdout' | 'stderr' | 'ai_output' | 'system';
  content: string;
  timestamp: string;
  latencyMs?: number;
  exitCode?: number;
}

interface TerminalViewProps {
  files: Record<string, VirtualFile>;
  onUpdateFile: (path: string, content: string) => void;
  onPreviewRequest: (htmlContent?: string) => void;
  onSwitchTab?: (tab: 'terminal' | 'proxy' | 'builder' | 'split') => void;
  activeModel: string;
}

export const TerminalView: React.FC<TerminalViewProps> = ({
  files,
  onUpdateFile,
  onPreviewRequest,
  onSwitchTab,
  activeModel,
}) => {
  const [inputVal, setInputVal] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [isRunning, setIsRunning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [streamingText, setStreamingText] = useState('');

  const [logs, setLogs] = useState<TerminalLog[]>([
    {
      id: 'init-1',
      type: 'system',
      content: `╔═══════════════════════════════════════════════════════════════╗
║   AI23N TERMINAL & SH EXECUTION WORKSPACE v2.3                ║
║   Proxy Target: /api/gemini/generate | Engine: ${activeModel.padEnd(16)}║
║   Type 'help' for available commands or click quick actions.  ║
╚═══════════════════════════════════════════════════════════════╝`,
      timestamp: new Date().toLocaleTimeString(),
    },
    {
      id: 'init-2',
      type: 'stdout',
      content: `Environment ready. Sandbox mounted at /workspace
Virtual Files: index.html, styles.css, README.md, scripts/build.sh
Run: 'build html "neon cyberpunk stopwatch"' to generate and preview.`,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll on logs change
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs, streamingText]);

  // Focus input on click anywhere in terminal
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  const addLog = (
    type: TerminalLog['type'],
    content: string,
    latencyMs?: number,
    exitCode?: number
  ) => {
    setLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(2, 9),
        type,
        content,
        timestamp: new Date().toLocaleTimeString(),
        latencyMs,
        exitCode,
      },
    ]);
  };

  const handleExecuteCommand = async (commandToRun: string) => {
    const trimmed = commandToRun.trim();
    if (!trimmed) return;

    // Add command to log
    addLog('command', trimmed);
    setHistory((prev) => [...prev, trimmed]);
    setHistoryIndex(-1);
    setInputVal('');
    setIsRunning(true);

    const parsed = parseCommandLine(trimmed);
    if (!parsed) {
      setIsRunning(false);
      return;
    }

    const { command, args, flags } = parsed;

    // Built-in commands
    if (command === 'clear') {
      setLogs([]);
      setIsRunning(false);
      return;
    }

    if (command === 'help') {
      addLog(
        'stdout',
        `AI23N Command Reference:
  prompt "<text>"            Run prompt via AI module proxy with live response
  build html "<prompt>"      Generate complete interactive HTML app & update preview
  exec sh -c "<command>"     Execute shell command in backend sandbox
  sh -c "<command>"          Short-hand for shell execution (e.g. sh -c "uptime")
  preview [path]             Open live sandboxed preview of HTML file
  ls [path]                  List files in virtual filesystem (/workspace)
  cat <filepath>             Print contents of a virtual file
  echo "<text>" [> <file>]   Print text or write to file
  touch <filepath>           Create an empty file in workspace
  rm <filepath>              Delete a virtual file
  pwd                        Print working directory
  env                        Display AI23N proxy environment details
  history                    Show recent command history
  clear                      Clear terminal display`
      );
      setIsRunning(false);
      return;
    }

    if (command === 'pwd') {
      addLog('stdout', '/workspace');
      setIsRunning(false);
      return;
    }

    if (command === 'history') {
      const historyList = history.map((cmd, idx) => `  ${idx + 1}  ${cmd}`).join('\n');
      addLog('stdout', historyList || 'No command history yet.');
      setIsRunning(false);
      return;
    }

    if (command === 'env') {
      addLog(
        'stdout',
        `SHELL=/bin/bash
USER=ai23n
HOME=/workspace
AI_PROXY_MODEL=${activeModel}
AI_PROXY_URL=http://localhost:3000/api/gemini/generate
EXEC_SH_ENDPOINT=http://localhost:3000/api/exec/sh
BUILD_HTML_ENDPOINT=http://localhost:3000/api/build/html
CAPABILITIES=SERVER_SIDE_GEMINI_API,HTML_SANDBOX_RUNNER,LIVE_STREAM`
      );
      setIsRunning(false);
      return;
    }

    if (command === 'ls') {
      const fileEntries = Object.values(files);
      const output = fileEntries
        .map(
          (f) =>
            `-rw-r--r--  1 ai23n  dev  ${String(f.size).padStart(6, ' ')}  ${f.updatedAt.slice(0, 16)}  ${f.path}`
        )
        .join('\n');
      addLog('stdout', output);
      setIsRunning(false);
      return;
    }

    if (command === 'cat') {
      const pathArg = args[0];
      if (!pathArg) {
        addLog('stderr', 'cat: missing file operand. Usage: cat <filepath>');
        setIsRunning(false);
        return;
      }
      const fullPath = pathArg.startsWith('/') ? pathArg : `/workspace/${pathArg}`;
      const target = files[fullPath];
      if (target) {
        addLog('stdout', target.content);
      } else {
        addLog('stderr', `cat: ${pathArg}: No such file in workspace`);
      }
      setIsRunning(false);
      return;
    }

    if (command === 'touch') {
      const pathArg = args[0];
      if (!pathArg) {
        addLog('stderr', 'touch: missing file operand');
        setIsRunning(false);
        return;
      }
      const fullPath = pathArg.startsWith('/') ? pathArg : `/workspace/${pathArg}`;
      onUpdateFile(fullPath, '');
      addLog('stdout', `Created empty file: ${fullPath}`);
      setIsRunning(false);
      return;
    }

    if (command === 'preview') {
      const pathArg = args[0] || '/workspace/index.html';
      const fullPath = pathArg.startsWith('/') ? pathArg : `/workspace/${pathArg}`;
      const target = files[fullPath];
      if (target) {
        onPreviewRequest(target.content);
        addLog('stdout', `Opening live sandbox preview for ${fullPath}...`);
        if (onSwitchTab) onSwitchTab('builder');
      } else {
        addLog('stderr', `preview: file not found: ${fullPath}`);
      }
      setIsRunning(false);
      return;
    }

    if (command === 'echo') {
      const fullArgs = args.join(' ');
      const redirectIndex = fullArgs.indexOf('>');
      if (redirectIndex !== -1) {
        const textToEcho = fullArgs.slice(0, redirectIndex).trim().replace(/^['"]|['"]$/g, '');
        const targetFile = fullArgs.slice(redirectIndex + 1).trim();
        const fullPath = targetFile.startsWith('/') ? targetFile : `/workspace/${targetFile}`;
        onUpdateFile(fullPath, textToEcho);
        addLog('stdout', `Written to ${fullPath}`);
      } else {
        addLog('stdout', fullArgs.replace(/^['"]|['"]$/g, ''));
      }
      setIsRunning(false);
      return;
    }

    // AI Prompt Execution
    if (command === 'prompt' || (command === 'ai' && args[0] === 'prompt')) {
      const promptText =
        command === 'prompt' ? args.join(' ') : args.slice(1).join(' ');
      if (!promptText) {
        addLog('stderr', 'prompt: missing prompt text. Usage: prompt "<your question or code request>"');
        setIsRunning(false);
        return;
      }

      addLog('stdout', `[AI PROXY] Dispatching to ${activeModel}...`);
      const startTime = Date.now();

      try {
        const response = await fetch('/api/gemini/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: promptText,
            model: activeModel,
            systemInstruction: 'You are AI23N, a concise terminal AI proxy module. Provide direct, highly structured output with clear code blocks or technical explanations.',
          }),
        });

        const data = await response.json();
        const latency = Date.now() - startTime;

        if (data.success) {
          addLog('ai_output', data.outputText, latency, 0);
        } else {
          addLog('stderr', `AI Proxy Error: ${data.error || 'Request failed'}`, latency, 1);
        }
      } catch (err: any) {
        addLog('stderr', `Network / Proxy connection error: ${err.message}`, Date.now() - startTime, 1);
      }
      setIsRunning(false);
      return;
    }

    // BUILD HTML Command
    if (command === 'build' && args[0] === 'html') {
      const buildPrompt = args.slice(1).join(' ') || 'interactive dashboard widget';
      addLog('stdout', `[BUILD HTML] Invoking AI code generation for: "${buildPrompt}"...`);
      const startTime = Date.now();

      try {
        const response = await fetch('/api/build/html', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: buildPrompt,
            title: `AI23N - ${buildPrompt.slice(0, 30)}`,
          }),
        });

        const data = await response.json();
        const latency = Date.now() - startTime;

        if (data.success && data.html) {
          onUpdateFile('/workspace/index.html', data.html);
          onPreviewRequest(data.html);
          addLog(
            'stdout',
            `✔ HTML application compiled successfully in ${latency}ms!\nSaved to: /workspace/index.html (${data.html.length} bytes)\nSwitched to Live Sandbox Preview.`,
            latency,
            0
          );
          if (onSwitchTab) onSwitchTab('builder');
        } else {
          addLog('stderr', `HTML Build failed: ${data.error || 'Unknown error'}`, latency, 1);
        }
      } catch (err: any) {
        addLog('stderr', `HTML Build request error: ${err.message}`, Date.now() - startTime, 1);
      }
      setIsRunning(false);
      return;
    }

    // EXEC SH / SH Command
    if (command === 'exec' || command === 'sh') {
      let cmdToExec = '';
      if (flags['c'] && typeof flags['c'] === 'string') {
        cmdToExec = flags['c'];
      } else if (command === 'sh' && flags['c'] && typeof flags['c'] === 'string') {
        cmdToExec = flags['c'];
      } else {
        cmdToExec = args.join(' ');
      }

      if (!cmdToExec) {
        addLog('stderr', 'exec: missing shell command to execute. Usage: exec sh -c "<command>"');
        setIsRunning(false);
        return;
      }

      addLog('stdout', `[EXEC SH] Running: ${cmdToExec}`);
      const startTime = Date.now();

      try {
        const response = await fetch('/api/exec/sh', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ command: cmdToExec }),
        });

        const data = await response.json();
        const latency = Date.now() - startTime;

        if (data.stdout) {
          addLog('stdout', data.stdout, latency, data.exitCode);
        }
        if (data.stderr) {
          addLog('stderr', data.stderr, latency, data.exitCode);
        }
        if (!data.stdout && !data.stderr) {
          addLog('stdout', `[Process exited with code ${data.exitCode}]`, latency, data.exitCode);
        }
      } catch (err: any) {
        addLog('stderr', `Shell execution error: ${err.message}`, Date.now() - startTime, 1);
      }
      setIsRunning(false);
      return;
    }

    // Default fallback: unknown command or try safe shell execution
    addLog('stdout', `Command '${command}' not recognized as built-in. Forwarding to shell executor...`);
    try {
      const response = await fetch('/api/exec/sh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: trimmed }),
      });
      const data = await response.json();
      if (data.stdout) addLog('stdout', data.stdout, data.latencyMs, data.exitCode);
      if (data.stderr) addLog('stderr', data.stderr, data.latencyMs, data.exitCode);
    } catch (err: any) {
      addLog('stderr', `zsh: command not found: ${command}. Type 'help' for available commands.`);
    }
    setIsRunning(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleExecuteCommand(inputVal);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIndex =
          historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(nextIndex);
        setInputVal(history[nextIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const nextIndex = historyIndex + 1;
        if (nextIndex < history.length) {
          setHistoryIndex(nextIndex);
          setInputVal(history[nextIndex]);
        } else {
          setHistoryIndex(-1);
          setInputVal('');
        }
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      // Tab completion
      const suggestions = [
        'build html "cyberpunk calculator"',
        'exec sh -c "uptime"',
        'prompt "explain AI pipeline"',
        'cat /workspace/index.html',
        'preview',
        'help',
        'ls',
      ];
      const match = suggestions.find((s) => s.startsWith(inputVal));
      if (match) setInputVal(match);
    } else if (e.ctrlKey && e.key === 'l') {
      e.preventDefault();
      setLogs([]);
    }
  };

  const copySessionLogs = () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.type.toUpperCase()}] ${l.content}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadSessionLogs = () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.type.toUpperCase()}] ${l.content}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai23n-terminal-${Date.now()}.log`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      onClick={handleTerminalClick}
      className="flex flex-col h-full bg-zinc-950 font-mono-code text-xs select-text overflow-hidden relative"
    >
      {/* Terminal Title Bar */}
      <div className="h-9 bg-zinc-900 border-b border-zinc-800 px-3 flex items-center justify-between select-none shrink-0">
        <div className="flex items-center space-x-2">
          {/* Mac/Linux terminal window dots */}
          <div className="flex space-x-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></div>
          </div>
          <span className="text-zinc-500">|</span>
          <div className="flex items-center space-x-1.5 text-zinc-300 text-[11px]">
            <TerminalIcon className="w-3.5 h-3.5 text-emerald-400" />
            <span>ai23n@cloud-sandbox:~/workspace</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {isRunning && (
            <span className="flex items-center space-x-1 text-emerald-400 text-[11px] animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>EXECUTING...</span>
            </span>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              copySessionLogs();
            }}
            title="Copy Terminal Logs"
            aria-label="Copy Terminal Logs"
            className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              downloadSessionLogs();
            }}
            title="Download Terminal Session"
            aria-label="Download Terminal Session Log"
            className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded transition"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLogs([]);
            }}
            title="Clear Terminal (Ctrl+L)"
            aria-label="Clear Terminal Logs"
            className="p-1 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 rounded transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal Output Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {logs.map((log) => {
          if (log.type === 'command') {
            return (
              <div key={log.id} className="flex items-start space-x-2 text-zinc-100">
                <span className="text-emerald-400 font-bold select-none shrink-0">
                  ai23n@sandbox:~$
                </span>
                <span className="text-emerald-300 font-semibold break-all">{log.content}</span>
              </div>
            );
          }

          if (log.type === 'ai_output') {
            return (
              <div
                key={log.id}
                className="my-2 p-3 bg-zinc-900/90 border border-emerald-500/30 rounded-lg text-zinc-200 shadow-md relative overflow-hidden"
              >
                <div className="flex items-center justify-between text-[10px] text-emerald-400/80 mb-2 border-b border-zinc-800 pb-1">
                  <span className="flex items-center space-x-1">
                    <Sparkles className="w-3 h-3" />
                    <span>AI MODULE PROXY RESPONSE</span>
                  </span>
                  {log.latencyMs && <span>LATENCY: {log.latencyMs}ms</span>}
                </div>
                <pre className="whitespace-pre-wrap font-mono-code text-[11px] leading-relaxed break-words text-emerald-100">
                  {log.content}
                </pre>
              </div>
            );
          }

          if (log.type === 'stderr') {
            return (
              <div key={log.id} className="text-red-400/90 whitespace-pre-wrap pl-2 border-l border-red-500/40">
                {log.content}
              </div>
            );
          }

          if (log.type === 'system') {
            return (
              <div key={log.id} className="text-cyan-400/90 whitespace-pre font-bold">
                {log.content}
              </div>
            );
          }

          return (
            <div key={log.id} className="text-zinc-300 whitespace-pre-wrap break-words">
              {log.content}
            </div>
          );
        })}

        {/* Current Active Command Input Line */}
        <div className="flex items-center space-x-2 pt-1">
          <span className="text-emerald-400 font-bold select-none shrink-0">
            ai23n@sandbox:~$
          </span>
          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isRunning}
            aria-label="Terminal Command Prompt"
            placeholder={isRunning ? 'Executing...' : 'Type a command (try: build html "matrix rain", or help)'}
            className="flex-1 bg-transparent text-emerald-300 outline-none border-none placeholder-zinc-700 font-mono-code text-xs"
            autoFocus
          />
          {isRunning && <span className="terminal-cursor text-emerald-400 font-bold">█</span>}
        </div>

        <div ref={terminalEndRef} />
      </div>

      {/* Quick Interactive Command Suggestion Bar */}
      <div className="bg-zinc-900/80 border-t border-zinc-800/80 px-3 py-2 flex items-center space-x-2 overflow-x-auto shrink-0 select-none">
        <span className="text-[10px] text-zinc-500 uppercase tracking-wider shrink-0 font-bold flex items-center space-x-1">
          <Zap className="w-3 h-3 text-emerald-400" />
          <span>Quick Exec:</span>
        </span>
        <button
          onClick={() => handleExecuteCommand('build html "matrix digital rain terminal"')}
          className="px-2 py-1 bg-zinc-800/80 hover:bg-emerald-950/60 hover:text-emerald-400 text-zinc-400 border border-zinc-700/60 rounded text-[11px] whitespace-nowrap transition"
        >
          build html &quot;matrix rain&quot;
        </button>
        <button
          onClick={() => handleExecuteCommand('build html "cyberpunk neon stopwatch"')}
          className="px-2 py-1 bg-zinc-800/80 hover:bg-emerald-950/60 hover:text-emerald-400 text-zinc-400 border border-zinc-700/60 rounded text-[11px] whitespace-nowrap transition"
        >
          build html &quot;stopwatch&quot;
        </button>
        <button
          onClick={() => handleExecuteCommand('exec sh -c "uptime && uname -a"')}
          className="px-2 py-1 bg-zinc-800/80 hover:bg-emerald-950/60 hover:text-emerald-400 text-zinc-400 border border-zinc-700/60 rounded text-[11px] whitespace-nowrap transition"
        >
          exec sh -c &quot;uptime&quot;
        </button>
        <button
          onClick={() => handleExecuteCommand('prompt "Design a clean REST AI proxy schema"')}
          className="px-2 py-1 bg-zinc-800/80 hover:bg-emerald-950/60 hover:text-emerald-400 text-zinc-400 border border-zinc-700/60 rounded text-[11px] whitespace-nowrap transition"
        >
          prompt &quot;AI proxy schema&quot;
        </button>
        <button
          onClick={() => handleExecuteCommand('cat /workspace/index.html')}
          className="px-2 py-1 bg-zinc-800/80 hover:bg-emerald-950/60 hover:text-emerald-400 text-zinc-400 border border-zinc-700/60 rounded text-[11px] whitespace-nowrap transition"
        >
          cat index.html
        </button>
        <button
          onClick={() => handleExecuteCommand('help')}
          className="px-2 py-1 bg-zinc-800/80 hover:bg-emerald-950/60 hover:text-emerald-400 text-zinc-400 border border-zinc-700/60 rounded text-[11px] whitespace-nowrap transition"
        >
          help
        </button>
      </div>
    </div>
  );
};
