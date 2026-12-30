import React, { useState } from 'react';
import {
  Cpu,
  Play,
  RotateCcw,
  Copy,
  Check,
  Send,
  Sliders,
  Plus,
  Trash2,
  FileCode,
  Sparkles,
  Terminal,
  Activity,
  Layers,
} from 'lucide-react';
import {
  interpolatePromptTemplate,
  estimateTokens,
  extractHtmlFromOutput,
} from '../utils/promptTemplate';

interface ProxyStudioViewProps {
  onPipeToHtml: (htmlContent: string) => void;
  onUpdateActiveModel: (model: string) => void;
  currentModel: string;
}

export const ProxyStudioView: React.FC<ProxyStudioViewProps> = ({
  onPipeToHtml,
  onUpdateActiveModel,
  currentModel,
}) => {
  const [model, setModel] = useState(currentModel);
  const [thinkingLevel, setThinkingLevel] = useState('low');
  const [systemInstruction, setSystemInstruction] = useState(
    'You are an AI proxy module for developers. Provide clean, well-structured, production-ready code or precise answers.'
  );

  const [promptTemplate, setPromptTemplate] = useState(
    'Build an interactive {{theme}} single-page web widget for {{feature}} using {{library}}.'
  );

  const [variables, setVariables] = useState<Record<string, string>>({
    theme: 'cyberpunk dark emerald',
    feature: 'audio wave visualizer',
    library: 'HTML5 Canvas and Web Audio API',
  });

  const [newVarKey, setNewVarKey] = useState('');
  const [newVarVal, setNewVarVal] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [responseTab, setResponseTab] = useState<'output' | 'raw' | 'curl'>('output');

  const [proxyResponse, setProxyResponse] = useState<{
    outputText: string;
    latencyMs: number;
    promptTokens: number;
    responseTokens: number;
    model: string;
    timestamp: string;
    status: number;
  } | null>(null);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { result: interpolatedPrompt, missingVariables } = interpolatePromptTemplate(
    promptTemplate,
    variables
  );

  const handleModelChange = (newModel: string) => {
    setModel(newModel);
    onUpdateActiveModel(newModel);
  };

  const handleAddVariable = () => {
    if (!newVarKey.trim()) return;
    setVariables((prev) => ({
      ...prev,
      [newVarKey.trim()]: newVarVal.trim(),
    }));
    setNewVarKey('');
    setNewVarVal('');
  };

  const handleRemoveVariable = (key: string) => {
    setVariables((prev) => {
      const copy = { ...prev };
      delete copy[key];
      return copy;
    });
  };

  const handleExecuteProxy = async () => {
    if (!interpolatedPrompt.trim()) return;
    setIsLoading(true);
    setErrorMessage(null);

    const startTime = Date.now();
    try {
      const res = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: interpolatedPrompt,
          model,
          systemInstruction,
          thinkingLevel,
        }),
      });

      const data = await res.json();
      const latency = Date.now() - startTime;

      if (data.success) {
        setProxyResponse({
          outputText: data.outputText,
          latencyMs: data.latencyMs || latency,
          promptTokens: data.promptTokens || estimateTokens(interpolatedPrompt),
          responseTokens: data.responseTokens || estimateTokens(data.outputText),
          model: data.model || model,
          timestamp: data.timestamp || new Date().toISOString(),
          status: 200,
        });
      } else {
        setErrorMessage(data.error || 'Proxy request returned an error');
      }
    } catch (err: any) {
      setErrorMessage(`Network or server error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePipeToBuilder = () => {
    if (!proxyResponse?.outputText) return;
    const { html } = extractHtmlFromOutput(proxyResponse.outputText);
    onPipeToHtml(html);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const curlCommand = `curl -X POST http://localhost:3000/api/gemini/generate \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "${model}",
    "prompt": ${JSON.stringify(interpolatedPrompt)},
    "thinkingLevel": "${thinkingLevel}"
  }'`;

  return (
    <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden bg-zinc-950 text-zinc-200">
      {/* Left Column: Module Proxy Configuration */}
      <div className="w-full lg:w-1/2 border-r border-zinc-800 flex flex-col h-full overflow-y-auto p-4 space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <div className="flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <h2 className="font-mono text-sm font-bold text-white tracking-wide">
              AI Module Proxy Configuration
            </h2>
          </div>
          <span className="text-[11px] font-mono text-zinc-500 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
            ENDPOINT: /api/gemini/generate
          </span>
        </div>

        {/* Model & Thinking Level Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
          <div>
            <label className="block text-zinc-400 text-[11px] uppercase mb-1 font-semibold">
              Gemini Target Model
            </label>
            <select
              value={model}
              onChange={(e) => handleModelChange(e.target.value)}
              aria-label="Select Gemini Model"
              className="w-full bg-zinc-900 border border-zinc-800 text-zinc-200 rounded px-2.5 py-1.5 focus:border-cyan-500 outline-none text-xs"
            >
              <option value="gemini-helium">gemini-helium (Recommended Fast)</option>
              <option value="gemini-4-neon">gemini-4-neon (Complex Tasks)</option>
              <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite</option>
              <option value="gemini-4-carbon">gemini-4-carbon (Deep Reasoning)</option>
            </select>
          </div>

          <div>
            <label className="block text-zinc-400 text-[11px] uppercase mb-1 font-semibold">
              Thinking Level
            </label>
            <select
              value={thinkingLevel}
              onChange={(e) => setThinkingLevel(e.target.value)}
              aria-label="Select Thinking Level"
              className="w-full bg-zinc-900 border border-zinc-800 text-zinc-200 rounded px-2.5 py-1.5 focus:border-cyan-500 outline-none text-xs"
            >
              <option value="low">low (Fastest response)</option>
              <option value="medium">medium (Balanced)</option>
              <option value="high">high (Comprehensive reasoning)</option>
              <option value="minimal">minimal (Direct)</option>
            </select>
          </div>
        </div>

        {/* System Instruction */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-zinc-400 text-[11px] uppercase font-semibold font-mono">
              System Instruction
            </label>
            <span className="text-[10px] text-zinc-500 font-mono">Behavioral context</span>
          </div>
          <textarea
            value={systemInstruction}
            onChange={(e) => setSystemInstruction(e.target.value)}
            rows={2}
            aria-label="System Instruction Prompt"
            className="w-full bg-zinc-900 border border-zinc-800 rounded p-2 text-xs font-mono text-zinc-300 focus:border-cyan-500 outline-none resize-none"
          />
        </div>

        {/* Dynamic Template Variables */}
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-semibold text-zinc-300 flex items-center space-x-1.5">
              <Sliders className="w-3.5 h-3.5 text-cyan-400" />
              <span>Prompt Variables {'{{key}}'}</span>
            </span>
            <span className="text-[10px] text-zinc-500">
              {Object.keys(variables).length} active
            </span>
          </div>

          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {Object.entries(variables).map(([key, val]) => (
              <div key={key} className="flex items-center space-x-2 font-mono text-xs">
                <span className="text-cyan-400 bg-zinc-950 px-2 py-1 rounded border border-zinc-800 shrink-0 text-[11px]">
                  {`{{${key}}}`}
                </span>
                <input
                  type="text"
                  value={val}
                  onChange={(e) =>
                    setVariables((prev) => ({ ...prev, [key]: e.target.value }))
                  }
                  aria-label={`Variable ${key} value`}
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 outline-none focus:border-cyan-500"
                />
                <button
                  onClick={() => handleRemoveVariable(key)}
                  aria-label={`Delete variable ${key}`}
                  className="p-1 text-zinc-500 hover:text-red-400 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Add variable input */}
          <div className="flex items-center space-x-2 pt-1 font-mono text-xs">
            <input
              type="text"
              placeholder="var_name"
              value={newVarKey}
              onChange={(e) => setNewVarKey(e.target.value)}
              aria-label="New Variable Name"
              className="w-1/3 bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 outline-none focus:border-cyan-500"
            />
            <input
              type="text"
              placeholder="value"
              value={newVarVal}
              onChange={(e) => setNewVarVal(e.target.value)}
              aria-label="New Variable Value"
              className="flex-1 bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 outline-none focus:border-cyan-500"
            />
            <button
              onClick={handleAddVariable}
              aria-label="Add Variable"
              className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded text-xs flex items-center space-x-1 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>

        {/* Prompt Template & Interpolated Preview */}
        <div className="flex-1 flex flex-col space-y-2">
          <label className="text-zinc-400 text-[11px] uppercase font-semibold font-mono flex items-center justify-between">
            <span>Prompt Template</span>
            <span className="text-zinc-500 lowercase">
              ~{estimateTokens(interpolatedPrompt)} tokens
            </span>
          </label>
          <textarea
            value={promptTemplate}
            onChange={(e) => setPromptTemplate(e.target.value)}
            rows={3}
            aria-label="Prompt Template Editor"
            className="w-full bg-zinc-900 border border-zinc-800 rounded p-2.5 text-xs font-mono text-zinc-200 focus:border-cyan-500 outline-none resize-none"
          />

          {missingVariables.length > 0 && (
            <div className="text-[11px] text-amber-400 font-mono bg-amber-950/40 border border-amber-800/40 p-2 rounded">
              Warning: Missing values for {missingVariables.map((v) => `{{${v}}}`).join(', ')}
            </div>
          )}

          {/* Action Trigger */}
          <div className="pt-2">
            <button
              onClick={handleExecuteProxy}
              disabled={isLoading || !interpolatedPrompt.trim()}
              aria-label="Dispatch AI Proxy Request"
              className="w-full py-2.5 bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-mono font-semibold rounded-lg text-xs flex items-center justify-center space-x-2 shadow-lg transition active:scale-[0.99] disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Activity className="w-4 h-4 animate-spin" />
                  <span>DISPATCHING PROXY CALL...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>EXECUTE PROXY REQUEST</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Proxy Inspector & Response */}
      <div className="w-full lg:w-1/2 flex flex-col h-full bg-zinc-950 overflow-hidden">
        {/* Inspector Header / Tabs */}
        <div className="h-10 bg-zinc-900 border-b border-zinc-800 px-3 flex items-center justify-between shrink-0 font-mono text-xs">
          <div className="flex space-x-2">
            <button
              onClick={() => setResponseTab('output')}
              className={`px-2.5 py-1 rounded text-xs transition ${
                responseTab === 'output'
                  ? 'bg-zinc-800 text-cyan-400 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Output Text
            </button>
            <button
              onClick={() => setResponseTab('raw')}
              className={`px-2.5 py-1 rounded text-xs transition ${
                responseTab === 'raw'
                  ? 'bg-zinc-800 text-cyan-400 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Raw Payload JSON
            </button>
            <button
              onClick={() => setResponseTab('curl')}
              className={`px-2.5 py-1 rounded text-xs transition ${
                responseTab === 'curl'
                  ? 'bg-zinc-800 text-cyan-400 font-bold'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              cURL Request
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {proxyResponse && (
              <span className="text-[11px] text-emerald-400 font-mono">
                {proxyResponse.latencyMs}ms &bull; {proxyResponse.responseTokens} tokens
              </span>
            )}
            {proxyResponse?.outputText && (
              <button
                onClick={handlePipeToBuilder}
                title="Send output to HTML Builder Sandbox"
                aria-label="Pipe Output to HTML Sandbox"
                className="flex items-center space-x-1 px-2 py-0.5 bg-purple-950/60 hover:bg-purple-900 text-purple-300 border border-purple-800/60 rounded text-[11px] transition"
              >
                <FileCode className="w-3 h-3" />
                <span>Pipe to HTML</span>
              </button>
            )}
            <button
              onClick={() =>
                copyToClipboard(
                  responseTab === 'curl'
                    ? curlCommand
                    : responseTab === 'raw'
                    ? JSON.stringify(proxyResponse, null, 2)
                    : proxyResponse?.outputText || ''
                )
              }
              aria-label="Copy inspector content"
              className="p-1 text-zinc-400 hover:text-zinc-200 transition"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Inspector Body */}
        <div className="flex-1 overflow-y-auto p-4 font-mono text-xs">
          {errorMessage && (
            <div className="p-3 bg-red-950/50 border border-red-800/80 rounded text-red-300 mb-3 text-xs">
              <strong>Error:</strong> {errorMessage}
            </div>
          )}

          {responseTab === 'output' && (
            <div>
              {proxyResponse ? (
                <div className="space-y-3">
                  <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-lg text-zinc-100 whitespace-pre-wrap leading-relaxed">
                    {proxyResponse.outputText}
                  </div>
                </div>
              ) : (
                <div className="h-64 flex flex-col items-center justify-center text-zinc-600 space-y-2">
                  <Cpu className="w-8 h-8 opacity-40 text-cyan-400" />
                  <p>Ready to execute. Configure variables and click &quot;Execute Proxy Request&quot;.</p>
                </div>
              )}
            </div>
          )}

          {responseTab === 'raw' && (
            <pre className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-300 overflow-x-auto whitespace-pre-wrap text-[11px]">
              {proxyResponse
                ? JSON.stringify(proxyResponse, null, 2)
                : '// No response payload recorded yet.'}
            </pre>
          )}

          {responseTab === 'curl' && (
            <div className="space-y-2">
              <div className="text-[11px] text-zinc-400">
                You can invoke this exact AI proxy endpoint from any terminal or script:
              </div>
              <pre className="p-3 bg-zinc-900 border border-zinc-800 rounded-lg text-emerald-400 overflow-x-auto whitespace-pre-wrap text-[11px]">
                {curlCommand}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
