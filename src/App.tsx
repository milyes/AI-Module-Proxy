import React, { useState, useEffect } from 'react';
import { Header, WorkspaceTab } from './components/Header';
import { TerminalView } from './components/TerminalView';
import { ProxyStudioView } from './components/ProxyStudioView';
import { HtmlBuilderView } from './components/HtmlBuilderView';
import { getDefaultFiles, VirtualFile } from './utils/terminalParser';
import { PRESETS } from './utils/presets';
import { Terminal, Cpu } from 'lucide-react';

const STORAGE_KEY_FILES = 'ai23n_workspace_files';
const STORAGE_KEY_TAB = 'ai23n_active_tab';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_TAB);
    return (saved as WorkspaceTab) || 'terminal';
  });

  const [activeModel, setActiveModel] = useState<string>('gemini-helium');
  const [serverOnline, setServerOnline] = useState<boolean>(true);

  // Filesystem state with local persistence
  const [files, setFiles] = useState<Record<string, VirtualFile>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FILES);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to parse saved files, resetting to default', e);
    }
    return getDefaultFiles();
  });

  // Active HTML code for the sandbox builder
  const [activeHtml, setActiveHtml] = useState<string>(() => {
    return files['/workspace/index.html']?.content || getDefaultFiles()['/workspace/index.html'].content;
  });

  // Split-view left side selector
  const [splitLeftTab, setSplitLeftTab] = useState<'terminal' | 'proxy'>('terminal');

  // Save files to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FILES, JSON.stringify(files));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
  }, [files]);

  // Save active tab
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_TAB, activeTab);
  }, [activeTab]);

  // Server health check
  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          setServerOnline(true);
        } else {
          setServerOnline(false);
        }
      } catch {
        setServerOnline(false);
      }
    };
    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  // Keyboard shortcut navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey) {
        if (e.key === '1') {
          e.preventDefault();
          setActiveTab('terminal');
        } else if (e.key === '2') {
          e.preventDefault();
          setActiveTab('proxy');
        } else if (e.key === '3') {
          e.preventDefault();
          setActiveTab('builder');
        } else if (e.key === '4') {
          e.preventDefault();
          setActiveTab('split');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Update a virtual file
  const handleUpdateFile = (path: string, content: string) => {
    const now = new Date().toISOString();
    const name = path.split('/').pop() || 'file';
    setFiles((prev) => ({
      ...prev,
      [path]: {
        name,
        path,
        content,
        type: 'file',
        updatedAt: now,
        size: content.length,
      },
    }));

    if (path === '/workspace/index.html') {
      setActiveHtml(content);
    }
  };

  // When user edits HTML directly in Builder
  const handleHtmlCodeChange = (newCode: string) => {
    setActiveHtml(newCode);
    handleUpdateFile('/workspace/index.html', newCode);
  };

  // When user clicks a Preset
  const handleLoadPreset = (presetId: string) => {
    const preset = PRESETS[presetId];
    if (preset) {
      handleUpdateFile('/workspace/index.html', preset.html);
      setActiveTab('builder');
    }
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-zinc-950 text-zinc-100 overflow-hidden select-none">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onQuickPreset={handleLoadPreset}
        serverOnline={serverOnline}
        activeModel={activeModel}
      />

      {/* Main Workspace Body */}
      <main className="flex-1 flex overflow-hidden relative">
        {/* Tab 1: Terminal CLI */}
        {activeTab === 'terminal' && (
          <TerminalView
            files={files}
            onUpdateFile={handleUpdateFile}
            onPreviewRequest={(content) => {
              if (content) setActiveHtml(content);
              setActiveTab('builder');
            }}
            onSwitchTab={setActiveTab}
            activeModel={activeModel}
          />
        )}

        {/* Tab 2: AI Proxy Studio */}
        {activeTab === 'proxy' && (
          <ProxyStudioView
            currentModel={activeModel}
            onUpdateActiveModel={setActiveModel}
            onPipeToHtml={(html) => {
              handleUpdateFile('/workspace/index.html', html);
              setActiveTab('builder');
            }}
          />
        )}

        {/* Tab 3: HTML Builder & Live Sandbox */}
        {activeTab === 'builder' && (
          <HtmlBuilderView
            htmlCode={activeHtml}
            onCodeChange={handleHtmlCodeChange}
          />
        )}

        {/* Tab 4: Split View (Side-by-Side) */}
        {activeTab === 'split' && (
          <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
            {/* Split Left: Terminal or Proxy */}
            <div className="w-full md:w-1/2 border-r border-zinc-800 flex flex-col h-full overflow-hidden">
              <div className="h-8 bg-zinc-900 border-b border-zinc-800 px-3 flex items-center justify-between shrink-0 font-mono text-[11px]">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setSplitLeftTab('terminal')}
                    className={`flex items-center space-x-1 px-2 py-0.5 rounded transition ${
                      splitLeftTab === 'terminal'
                        ? 'bg-zinc-800 text-emerald-400 font-bold'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Terminal className="w-3 h-3" />
                    <span>Terminal [sh]</span>
                  </button>
                  <button
                    onClick={() => setSplitLeftTab('proxy')}
                    className={`flex items-center space-x-1 px-2 py-0.5 rounded transition ${
                      splitLeftTab === 'proxy'
                        ? 'bg-zinc-800 text-cyan-400 font-bold'
                        : 'text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <Cpu className="w-3 h-3" />
                    <span>Proxy Studio</span>
                  </button>
                </div>
                <span className="text-zinc-500 text-[10px]">PANE A</span>
              </div>

              <div className="flex-1 overflow-hidden">
                {splitLeftTab === 'terminal' ? (
                  <TerminalView
                    files={files}
                    onUpdateFile={handleUpdateFile}
                    onPreviewRequest={(content) => {
                      if (content) setActiveHtml(content);
                    }}
                    onSwitchTab={setActiveTab}
                    activeModel={activeModel}
                  />
                ) : (
                  <ProxyStudioView
                    currentModel={activeModel}
                    onUpdateActiveModel={setActiveModel}
                    onPipeToHtml={(html) => {
                      handleUpdateFile('/workspace/index.html', html);
                    }}
                  />
                )}
              </div>
            </div>

            {/* Split Right: Live HTML Sandbox Runner */}
            <div className="w-full md:w-1/2 flex flex-col h-full overflow-hidden">
              <HtmlBuilderView
                htmlCode={activeHtml}
                onCodeChange={handleHtmlCodeChange}
                defaultViewMode="preview"
              />
            </div>
          </div>
        )}
      </main>

      {/* Subtle Status Bar */}
      <footer className="h-6 bg-zinc-950 border-t border-zinc-900 px-3 flex items-center justify-between text-[10px] font-mono text-zinc-500 shrink-0 select-none">
        <div className="flex items-center space-x-3">
          <span>AI23N PROXY RUNTIME</span>
          <span>&bull;</span>
          <span>ROOT: /workspace</span>
          <span>&bull;</span>
          <span>SHORTCUTS: Ctrl+1 (Term), Ctrl+2 (Proxy), Ctrl+3 (HTML), Ctrl+4 (Split)</span>
        </div>
        <div className="flex items-center space-x-2 text-zinc-400">
          <span className="text-emerald-500 font-bold">READY</span>
        </div>
      </footer>
    </div>
  );
}
