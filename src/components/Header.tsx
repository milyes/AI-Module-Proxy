import React from 'react';
import {
  Terminal,
  Cpu,
  Code2,
  Columns2,
  Sparkles,
  Zap,
  Play,
  FileCode,
  Layers,
} from 'lucide-react';

export type WorkspaceTab = 'terminal' | 'proxy' | 'builder' | 'split';

interface HeaderProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onQuickPreset: (presetId: string) => void;
  serverOnline: boolean;
  activeModel: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onQuickPreset,
  serverOnline,
  activeModel,
}) => {
  const [isPresetsOpen, setIsPresetsOpen] = React.useState(false);

  const handleSelectPreset = (id: string) => {
    onQuickPreset(id);
    setIsPresetsOpen(false);
  };
  return (
    <header className="h-14 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md px-4 flex items-center justify-between select-none shrink-0 z-20">
      {/* Left: Branding & Status */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold font-mono text-sm shadow-[0_0_15px_rgba(16,185,129,0.15)]">
            23N
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-bold tracking-tight text-white font-mono text-sm">
                AI23N
              </span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                EXEC &bull; SH
              </span>
            </div>
            <div className="hidden sm:block text-[10px] text-zinc-500 font-mono -mt-0.5">
              AI Module Proxy &amp; HTML Build Terminal
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center space-x-2 pl-3 border-l border-zinc-800 text-xs font-mono">
          <span className="flex items-center space-x-1.5 text-zinc-400">
            <span
              className={`w-2 h-2 rounded-full ${
                serverOnline
                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]'
                  : 'bg-red-500'
              }`}
            ></span>
            <span className="text-[11px] text-zinc-400">
              {serverOnline ? 'PROXY ONLINE' : 'DISCONNECTED'}
            </span>
          </span>
          <span className="text-zinc-600">&bull;</span>
          <span className="text-[11px] text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
            {activeModel}
          </span>
        </div>
      </div>

      {/* Center: Workspace Navigation Tabs */}
      <nav className="flex items-center bg-zinc-900/90 border border-zinc-800 rounded-lg p-0.5 sm:p-1 space-x-0.5 sm:space-x-1 text-xs font-medium">
        <button
          onClick={() => onTabChange('terminal')}
          aria-label="Switch to Terminal Tab"
          className={`flex items-center space-x-1 sm:space-x-1.5 px-2 sm:px-3 py-1.5 rounded-md transition-all ${
            activeTab === 'terminal'
              ? 'bg-zinc-800 text-emerald-400 shadow-sm border border-zinc-700/60 font-mono'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Terminal [sh]</span>
          <span className="sm:hidden text-[11px]">Term</span>
        </button>

        <button
          onClick={() => onTabChange('proxy')}
          aria-label="Switch to AI Proxy Studio Tab"
          className={`flex items-center space-x-1 sm:space-x-1.5 px-2 sm:px-3 py-1.5 rounded-md transition-all ${
            activeTab === 'proxy'
              ? 'bg-zinc-800 text-cyan-400 shadow-sm border border-zinc-700/60 font-mono'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">AI Proxy Studio</span>
          <span className="sm:hidden text-[11px]">Proxy</span>
        </button>

        <button
          onClick={() => onTabChange('builder')}
          aria-label="Switch to HTML Sandbox Builder Tab"
          className={`flex items-center space-x-1 sm:space-x-1.5 px-2 sm:px-3 py-1.5 rounded-md transition-all ${
            activeTab === 'builder'
              ? 'bg-zinc-800 text-purple-400 shadow-sm border border-zinc-700/60 font-mono'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">HTML Sandbox</span>
          <span className="sm:hidden text-[11px]">HTML</span>
        </button>

        <button
          onClick={() => onTabChange('split')}
          aria-label="Switch to Split View Tab"
          className={`hidden md:flex items-center space-x-1 sm:space-x-1.5 px-2 sm:px-3 py-1.5 rounded-md transition-all ${
            activeTab === 'split'
              ? 'bg-zinc-800 text-amber-400 shadow-sm border border-zinc-700/60 font-mono'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40'
          }`}
        >
          <Columns2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Split View</span>
          <span className="sm:hidden text-[11px]">Split</span>
        </button>
      </nav>

      {/* Right: Quick Template Presets */}
      <div className="flex items-center space-x-2">
        <div className="relative">
          <button
            onClick={() => setIsPresetsOpen((prev) => !prev)}
            aria-label="Load Example Presets"
            aria-expanded={isPresetsOpen}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 bg-emerald-950/40 hover:bg-emerald-900/60 text-emerald-400 border border-emerald-800/50 rounded-md text-xs font-mono transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Load Preset</span>
          </button>

          {/* Preset dropdown menu */}
          {isPresetsOpen && (
            <div className="absolute right-0 mt-1 w-56 bg-zinc-900 border border-zinc-800 rounded-lg shadow-2xl py-1 z-50 animate-in fade-in zoom-in-95 duration-100">
              <div className="px-3 py-1 text-[10px] font-mono uppercase text-zinc-500 tracking-wider">
                Ready-to-Run Modules
              </div>
              <button
                onClick={() => handleSelectPreset('matrix_rain')}
                className="w-full text-left px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-emerald-400 font-mono flex items-center space-x-2"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
                <span>Matrix Digital Rain</span>
              </button>
              <button
                onClick={() => handleSelectPreset('cyber_calculator')}
                className="w-full text-left px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-emerald-400 font-mono flex items-center space-x-2"
              >
                <Code2 className="w-3.5 h-3.5 text-purple-400" />
                <span>Cyberpunk Calculator</span>
              </button>
              <button
                onClick={() => handleSelectPreset('particle_physics')}
                className="w-full text-left px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-emerald-400 font-mono flex items-center space-x-2"
              >
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                <span>Particle Physics Canvas</span>
              </button>
              <button
                onClick={() => handleSelectPreset('kanban_board')}
                className="w-full text-left px-3 py-1.5 text-xs text-zinc-300 hover:bg-zinc-800 hover:text-emerald-400 font-mono flex items-center space-x-2"
              >
                <FileCode className="w-3.5 h-3.5 text-amber-400" />
                <span>Interactive Kanban App</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
