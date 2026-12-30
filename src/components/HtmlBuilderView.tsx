import React, { useState, useEffect, useRef } from 'react';
import {
  Code2,
  Play,
  RotateCcw,
  Smartphone,
  Tablet,
  Monitor,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  Download,
  Terminal,
  Sparkles,
  Zap,
  ExternalLink,
} from 'lucide-react';
import { extractHtmlFromOutput } from '../utils/promptTemplate';

interface HtmlBuilderViewProps {
  htmlCode: string;
  onCodeChange: (code: string) => void;
  onRunTerminalCommand?: (cmd: string) => void;
  defaultViewMode?: 'both' | 'code' | 'preview';
}

export interface IframeConsoleLog {
  id: string;
  level: 'log' | 'warn' | 'error' | 'info';
  message: string;
  timestamp: string;
}

export const HtmlBuilderView: React.FC<HtmlBuilderViewProps> = ({
  htmlCode,
  onCodeChange,
  onRunTerminalCommand,
  defaultViewMode,
}) => {
  const [viewMode, setViewMode] = useState<'both' | 'code' | 'preview'>(
    defaultViewMode || 'both'
  );
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiBuilding, setIsAiBuilding] = useState(false);
  const [previewKey, setPreviewKey] = useState(0);
  const [consoleLogs, setConsoleLogs] = useState<IframeConsoleLog[]>([]);
  const [showConsole, setShowConsole] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Listen for iframe console messages
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data && e.data.source === 'AI23N_SANDBOX') {
        setConsoleLogs((prev) => [
          ...prev.slice(-49),
          {
            id: Math.random().toString(36).substring(2, 9),
            level: e.data.level || 'log',
            message: typeof e.data.message === 'string' ? e.data.message : JSON.stringify(e.data.message),
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Prepend console capturing script into iframe HTML
  const getSandboxedHtml = (rawHtml: string) => {
    const consoleInterceptor = `
      <script>
        (function() {
          const originalLog = console.log;
          const originalWarn = console.warn;
          const originalError = console.error;

          function sendToHost(level, args) {
            try {
              const msg = Array.from(args).map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
              window.parent.postMessage({ source: 'AI23N_SANDBOX', level: level, message: msg }, '*');
            } catch(e) {}
          }

          console.log = function() { originalLog.apply(console, arguments); sendToHost('log', arguments); };
          console.warn = function() { originalWarn.apply(console, arguments); sendToHost('warn', arguments); };
          console.error = function() { originalError.apply(console, arguments); sendToHost('error', arguments); };
        })();
      </script>
    `;

    if (rawHtml.includes('<head>')) {
      return rawHtml.replace('<head>', `<head>${consoleInterceptor}`);
    }
    return `${consoleInterceptor}${rawHtml}`;
  };

  const handleAiBuildHtml = async () => {
    if (!aiPrompt.trim()) return;
    setIsAiBuilding(true);

    try {
      const res = await fetch('/api/build/html', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          title: `AI23N - ${aiPrompt.slice(0, 24)}`,
        }),
      });
      const data = await res.json();
      if (data.success && data.html) {
        onCodeChange(data.html);
        setPreviewKey((k) => k + 1);
        setAiPrompt('');
      }
    } catch (err) {
      console.error('AI Build error:', err);
    } finally {
      setIsAiBuilding(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(htmlCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([htmlCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'index.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRefreshPreview = () => {
    setPreviewKey((k) => k + 1);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-950 text-zinc-200 overflow-hidden">
      {/* Top AI Build & Action Bar */}
      <div className="h-12 bg-zinc-900 border-b border-zinc-800 px-4 flex items-center justify-between shrink-0 font-mono text-xs">
        <div className="flex items-center space-x-2 flex-1 max-w-xl">
          <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAiBuildHtml()}
            placeholder="AI Prompt to Build/Modify HTML (e.g. 'cyberpunk dashboard with real-time audio visualizer')"
            aria-label="AI Prompt to Build HTML"
            disabled={isAiBuilding}
            className="w-full bg-zinc-950 border border-zinc-800 rounded px-3 py-1.5 text-xs text-zinc-200 outline-none focus:border-purple-500 placeholder-zinc-600"
          />
          <button
            onClick={handleAiBuildHtml}
            disabled={isAiBuilding || !aiPrompt.trim()}
            aria-label="Generate HTML with AI"
            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white rounded font-medium text-xs flex items-center space-x-1 shrink-0 transition"
          >
            {isAiBuilding ? (
              <span>BUILDING...</span>
            ) : (
              <>
                <Zap className="w-3.5 h-3.5" />
                <span>BUILD</span>
              </>
            )}
          </button>
        </div>

        {/* Viewport & Controls */}
        <div className="flex items-center space-x-2 pl-3">
          {/* Mode switch: Code / Preview / Both */}
          <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded p-0.5 space-x-0.5 text-[11px] font-mono">
            <button
              onClick={() => setViewMode('preview')}
              aria-label="Preview Only Mode"
              className={`px-2 py-0.5 rounded transition ${
                viewMode === 'preview'
                  ? 'bg-purple-900/60 text-purple-300 font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setViewMode('code')}
              aria-label="Code Only Mode"
              className={`px-2 py-0.5 rounded transition ${
                viewMode === 'code'
                  ? 'bg-purple-900/60 text-purple-300 font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Code
            </button>
            <button
              onClick={() => setViewMode('both')}
              aria-label="Split Code and Preview Mode"
              className={`px-2 py-0.5 rounded transition ${
                viewMode === 'both'
                  ? 'bg-purple-900/60 text-purple-300 font-bold'
                  : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              Both
            </button>
          </div>

          {/* Viewport switchers */}
          <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded p-0.5 space-x-0.5">
            <button
              onClick={() => setViewport('desktop')}
              title="Desktop View"
              aria-label="Desktop View"
              className={`p-1 rounded ${
                viewport === 'desktop' ? 'bg-zinc-800 text-purple-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('tablet')}
              title="Tablet View (768px)"
              aria-label="Tablet View"
              className={`p-1 rounded ${
                viewport === 'tablet' ? 'bg-zinc-800 text-purple-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewport('mobile')}
              title="Mobile View (375px)"
              aria-label="Mobile View"
              className={`p-1 rounded ${
                viewport === 'mobile' ? 'bg-zinc-800 text-purple-400' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={handleRefreshPreview}
            title="Reload Preview"
            aria-label="Reload Preview"
            className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleCopyCode}
            title="Copy HTML"
            aria-label="Copy HTML Code"
            className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded transition"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          <button
            onClick={handleDownload}
            title="Download index.html"
            aria-label="Download HTML File"
            className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded transition"
          >
            <Download className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Preview'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Preview'}
            className="p-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded transition"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Split: Code Editor & Sandboxed Preview */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left: Code Editor */}
        {!isFullscreen && (viewMode === 'code' || viewMode === 'both') && (
          <div
            className={`${
              viewMode === 'code' ? 'w-full' : 'w-full lg:w-1/2'
            } border-r border-zinc-800 flex flex-col h-full bg-zinc-950 overflow-hidden`}
          >
            <div className="h-8 bg-zinc-900/90 border-b border-zinc-800 px-3 flex items-center justify-between font-mono text-[11px] text-zinc-400 shrink-0">
              <span className="flex items-center space-x-1.5">
                <Code2 className="w-3.5 h-3.5 text-purple-400" />
                <span>/workspace/index.html</span>
              </span>
              <span>{htmlCode.length} bytes</span>
            </div>

            <div className="flex-1 relative overflow-hidden">
              <textarea
                value={htmlCode}
                onChange={(e) => onCodeChange(e.target.value)}
                spellCheck={false}
                aria-label="HTML Code Editor"
                className="w-full h-full p-4 bg-zinc-950 font-mono-code text-xs text-zinc-200 outline-none resize-none leading-relaxed border-none selection:bg-purple-900/60"
              />
            </div>
          </div>
        )}

        {/* Right: Live Sandboxed Iframe Preview */}
        {(isFullscreen || viewMode === 'preview' || viewMode === 'both') && (
          <div
            className={`${
              isFullscreen || viewMode === 'preview' ? 'w-full' : 'w-full lg:w-1/2'
            } flex flex-col h-full bg-zinc-900/40 relative overflow-hidden`}
          >
          <div className="h-8 bg-zinc-900/90 border-b border-zinc-800 px-3 flex items-center justify-between font-mono text-[11px] text-zinc-400 shrink-0">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>LIVE SANDBOX RUNTIME</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowConsole(!showConsole)}
                aria-label="Toggle Sandbox Console"
                className={`flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] transition ${
                  showConsole
                    ? 'bg-zinc-800 text-purple-400 font-bold'
                    : 'text-zinc-500 hover:text-zinc-300'
                }`}
              >
                <Terminal className="w-3 h-3" />
                <span>Console ({consoleLogs.length})</span>
              </button>
            </div>
          </div>

          {/* Sandboxed Iframe Container */}
          <div className="flex-1 flex items-center justify-center p-3 bg-zinc-950/70 overflow-auto">
            <div
              className={`h-full transition-all duration-300 bg-white rounded-lg shadow-2xl overflow-hidden border border-zinc-800 ${
                viewport === 'mobile'
                  ? 'w-[375px] max-w-full'
                  : viewport === 'tablet'
                  ? 'w-[768px] max-w-full'
                  : 'w-full'
              }`}
            >
              <iframe
                key={previewKey}
                ref={iframeRef}
                title="AI23N Live Web Preview"
                srcDoc={getSandboxedHtml(htmlCode)}
                sandbox="allow-scripts allow-modals allow-forms"
                className="w-full h-full border-none bg-white"
              />
            </div>
          </div>

          {/* Console Output Drawer */}
          {showConsole && (
            <div className="h-36 bg-zinc-950 border-t border-zinc-800 flex flex-col shrink-0 font-mono text-xs">
              <div className="h-7 bg-zinc-900 px-3 flex items-center justify-between text-[11px] text-zinc-400 shrink-0 border-b border-zinc-800">
                <span>Sandbox Browser Console</span>
                <button
                  onClick={() => setConsoleLogs([])}
                  aria-label="Clear Console Logs"
                  className="text-zinc-500 hover:text-zinc-300 text-[10px]"
                >
                  Clear
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {consoleLogs.length === 0 ? (
                  <div className="text-zinc-600 text-[11px] italic">No console logs yet.</div>
                ) : (
                  consoleLogs.map((log) => (
                    <div
                      key={log.id}
                      className={`text-[11px] flex items-start space-x-2 ${
                        log.level === 'error'
                          ? 'text-red-400'
                          : log.level === 'warn'
                          ? 'text-amber-400'
                          : 'text-zinc-300'
                      }`}
                    >
                      <span className="text-zinc-600 text-[10px] select-none">
                        [{log.timestamp}]
                      </span>
                      <span className="uppercase text-[9px] px-1 bg-zinc-900 rounded font-bold">
                        {log.level}
                      </span>
                      <span className="break-all">{log.message}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
        )}
      </div>
    </div>
  );
};
