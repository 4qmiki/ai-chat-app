import { Menu, Sun, Moon, Download, Share2, Code2, Palette, Briefcase, Brain, Sparkles } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useChat } from '../contexts/ChatContext';
import { useSettings } from '../contexts/SettingsContext';
import type { ChatMode } from '../types';

interface HeaderProps {
  onOpenSidebar: () => void;
  onOpenSettings: () => void;
}

const MODE_INFO: Record<ChatMode, { label: string; icon: typeof Brain; color: string; desc: string }> = {
  default: {
    label: 'Default',
    icon: Sparkles,
    color: 'from-slate-500 to-slate-600',
    desc: 'Balanced responses',
  },
  coding: {
    label: 'Coding',
    icon: Code2,
    color: 'from-emerald-500 to-cyan-600',
    desc: 'Code & debugging expert',
  },
  creative: {
    label: 'Creative',
    icon: Palette,
    color: 'from-pink-500 to-purple-600',
    desc: 'Imaginative writing',
  },
  professional: {
    label: 'Professional',
    icon: Briefcase,
    color: 'from-blue-500 to-indigo-600',
    desc: 'Structured business answers',
  },
  thinking: {
    label: 'Thinking',
    icon: Brain,
    color: 'from-violet-500 to-fuchsia-600',
    desc: 'Deep step-by-step reasoning',
  },
};

export default function Header({ onOpenSidebar, onOpenSettings }: HeaderProps) {
  const { mode, toggleMode } = useTheme();
  const { activeChat, activeChatId, createChat } = useChat();
  const { settings } = useSettings();

  const currentMode: ChatMode = activeChat?.mode || settings.defaultMode || 'default';
  const ModeIcon = MODE_INFO[currentMode].icon;

  const handleModeChange = (m: ChatMode) => {
    createChat(m);
  };

  const exportChat = () => {
    if (!activeChat) return;
    const md =
      `# ${activeChat.title}\n\n` +
      activeChat.messages
        .map((m) => `**${m.role === 'user' ? '🧑 You' : '🤖 GLM-5.2'}** (${new Date(m.timestamp).toLocaleString()})\n\n${m.content}\n`)
        .join('\n---\n\n');
    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeChat.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <header
      className="
        flex-shrink-0 z-20
        glass border-b border-white/10 dark:border-white/5
        px-3 md:px-5 py-3
        flex items-center gap-2 md:gap-3
      "
    >
      <button
        onClick={onOpenSidebar}
        className="md:hidden p-2 rounded-lg hover:bg-white/10"
        aria-label="Open sidebar"
      >
        <Menu className="w-5 h-5" />
      </button>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="font-semibold text-sm md:text-base truncate max-w-[200px] md:max-w-md">
            {activeChat?.title || 'New Chat'}
          </h2>
          {activeChat?.pinned && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-500/20 text-brand-600 dark:text-brand-400 font-medium">
              PINNED
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {settings.model}
          </span>
          <span className="text-slate-300 dark:text-slate-600">·</span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            {MODE_INFO[currentMode].desc}
          </span>
        </div>
      </div>

      {/* Mode Selector */}
      <div className="hidden sm:flex items-center gap-1 p-1 rounded-xl bg-white/30 dark:bg-white/5 border border-white/20 dark:border-white/10">
        {(Object.keys(MODE_INFO) as ChatMode[]).map((m) => {
          const info = MODE_INFO[m];
          const Icon = info.icon;
          const active = currentMode === m;
          return (
            <button
              key={m}
              onClick={() => handleModeChange(m)}
              className={`
                relative px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 text-xs font-medium
                transition-all
                ${active
                  ? `bg-gradient-to-br ${info.color} text-white shadow-sm`
                  : 'hover:bg-white/40 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300'
                }
              `}
              title={info.label}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{info.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mobile mode badge */}
      <div className={`sm:hidden px-2 py-1 rounded-lg bg-gradient-to-br ${MODE_INFO[currentMode].color} text-white text-xs font-medium flex items-center gap-1`}>
        <ModeIcon className="w-3 h-3" />
      </div>

      {activeChatId && activeChat && activeChat.messages.length > 0 && (
        <button
          onClick={exportChat}
          className="hidden md:flex p-2 rounded-lg hover:bg-white/10"
          aria-label="Export chat"
          title="Export as Markdown"
        >
          <Download className="w-4 h-4" />
        </button>
      )}

      <button
        onClick={toggleMode}
        className="p-2 rounded-lg hover:bg-white/10"
        aria-label="Toggle theme"
        title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {mode === 'dark' ? (
          <Sun className="w-4 h-4" />
        ) : (
          <Moon className="w-4 h-4" />
        )}
      </button>
    </header>
  );
}
