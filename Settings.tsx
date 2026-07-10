import { useState, useEffect } from 'react';
import {
  X,
  Key,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  Loader2,
  Cpu,
  Sliders,
  Palette,
  Sun,
  Moon,
  Trash2,
  ShieldCheck,
  Sparkles,
  Download,
} from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useTheme, ThemeColor } from '../contexts/ThemeContext';
import { useChat } from '../contexts/ChatContext';

interface SettingsProps {
  open: boolean;
  onClose: () => void;
}

const COLORS: { id: ThemeColor; name: string; gradient: string }[] = [
  { id: 'blue', name: 'Ocean', gradient: 'from-blue-500 to-indigo-600' },
  { id: 'purple', name: 'Nebula', gradient: 'from-purple-500 to-fuchsia-600' },
  { id: 'green', name: 'Forest', gradient: 'from-emerald-500 to-teal-600' },
  { id: 'orange', name: 'Sunset', gradient: 'from-orange-500 to-rose-500' },
  { id: 'pink', name: 'Bubble', gradient: 'from-pink-500 to-purple-500' },
];

export default function Settings({ open, onClose }: SettingsProps) {
  const { settings, update, reset, testApi, testing, lastTestResult } = useSettings();
  const { mode, color, setColor, setMode } = useTheme();
  const { chats, clearAllChats } = useChat();

  const [showKey, setShowKey] = useState(false);
  const [tempKey, setTempKey] = useState(settings.apiKey);
  const [activeTab, setActiveTab] = useState<'general' | 'model' | 'appearance' | 'data'>('general');

  useEffect(() => {
    if (open) setTempKey(settings.apiKey);
  }, [open, settings.apiKey]);

  // ESC to close
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const saveKey = () => {
    update({ apiKey: tempKey.trim() });
  };

  const exportAll = () => {
    const data = JSON.stringify({ settings, chats }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `glm-chat-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 md:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl max-h-[92vh] glass-strong rounded-3xl shadow-glass-lg overflow-hidden animate-slide-up flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 dark:border-white/5 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-violet-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg">Settings</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Configure your AI experience
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-white/20 dark:hover:bg-white/10"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-white/10 dark:border-white/5 px-3 flex-shrink-0 overflow-x-auto no-scrollbar">
          {[
            { id: 'general', label: 'API & General', icon: Key },
            { id: 'model', label: 'Model', icon: Cpu },
            { id: 'appearance', label: 'Appearance', icon: Palette },
            { id: 'data', label: 'Data', icon: ShieldCheck },
          ].map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as typeof activeTab)}
                className={`
                  flex items-center gap-2 px-4 py-3 text-sm font-medium
                  border-b-2 transition-colors whitespace-nowrap
                  ${active
                    ? 'border-brand-500 text-brand-600 dark:text-brand-400'
                    : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                  }
                `}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'general' && (
            <div className="space-y-5">
              {/* API Key */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2">
                  <Key className="w-4 h-4" />
                  NVIDIA NIM API Key
                </label>
                <div className="relative">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={tempKey}
                    onChange={(e) => setTempKey(e.target.value)}
                    placeholder="nvapi-..."
                    className="
                      w-full px-4 py-2.5 pr-20 rounded-xl
                      bg-white/50 dark:bg-white/5
                      border border-white/30 dark:border-white/10
                      font-mono text-sm
                      focus:outline-none focus:ring-2 focus:ring-brand-500/40
                    "
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button
                      onClick={() => setShowKey((s) => !s)}
                      className="p-1.5 rounded-md hover:bg-white/30 dark:hover:bg-white/10"
                      title={showKey ? 'Hide' : 'Show'}
                    >
                      {showKey ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Get a free key at{' '}
                  <a
                    href="https://build.nvidia.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand-600 dark:text-brand-400 underline"
                  >
                    build.nvidia.com
                  </a>
                  . Stored only in your browser.
                </p>

                <div className="flex items-center gap-2 mt-3">
                  <button
                    onClick={saveKey}
                    className="
                      px-4 py-1.5 rounded-lg text-sm font-medium
                      bg-gradient-to-r from-brand-500 to-brand-600
                      text-white shadow-md hover:shadow-lg
                      transform hover:scale-[1.02]
                    "
                  >
                    Save Key
                  </button>
                  <button
                    onClick={() => testApi()}
                    disabled={!tempKey.trim() || testing}
                    className="
                      flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium
                      bg-white/50 dark:bg-white/10 hover:bg-white/70 dark:hover:bg-white/20
                      border border-white/30 dark:border-white/10
                      disabled:opacity-50 disabled:cursor-not-allowed
                    "
                  >
                    {testing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Testing…
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Test Connection
                      </>
                    )}
                  </button>
                </div>

                {lastTestResult && (
                  <div
                    className={`
                      mt-3 p-3 rounded-xl flex items-start gap-2 text-sm
                      ${lastTestResult.success
                        ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                        : 'bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-300'
                      }
                    `}
                  >
                    {lastTestResult.success ? (
                      <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold">
                        {lastTestResult.success ? 'Connection successful ✅' : 'Connection failed'}
                      </p>
                      {lastTestResult.reply && (
                        <p className="text-xs mt-1 opacity-80">
                          Reply: <em>"{lastTestResult.reply}"</em>
                        </p>
                      )}
                      {lastTestResult.error && (
                        <p className="text-xs mt-1 opacity-90">{lastTestResult.error}</p>
                      )}
                      {lastTestResult.usage?.total_tokens != null && (
                        <p className="text-[11px] mt-1 opacity-70">
                          Tokens used: {lastTestResult.usage.total_tokens}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Default Mode */}
              <div>
                <label className="block text-sm font-semibold mb-2">Default Mode</label>
                <select
                  value={settings.defaultMode}
                  onChange={(e) => update({ defaultMode: e.target.value as typeof settings.defaultMode })}
                  className="
                    w-full px-4 py-2.5 rounded-xl
                    bg-white/50 dark:bg-white/5
                    border border-white/30 dark:border-white/10
                    text-sm
                    focus:outline-none focus:ring-2 focus:ring-brand-500/40
                  "
                >
                  <option value="default">Default — Balanced</option>
                  <option value="coding">Coding — Technical expert</option>
                  <option value="creative">Creative — Imaginative writer</option>
                  <option value="professional">Professional — Business consultant</option>
                  <option value="thinking">Thinking — Deep reasoning</option>
                </select>
              </div>

              {/* Stream + Show Thinking */}
              <div className="space-y-3">
                <label className="flex items-center gap-3 p-3 rounded-xl bg-white/30 dark:bg-white/5 cursor-pointer hover:bg-white/50 dark:hover:bg-white/10">
                  <input
                    type="checkbox"
                    checked={settings.stream}
                    onChange={(e) => update({ stream: e.target.checked })}
                    className="w-4 h-4 accent-brand-500"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Stream responses</p>
                    <p className="text-[11px] text-slate-500">
                      Show tokens as they are generated (recommended)
                    </p>
                  </div>
                </label>
                <label className="flex items-center gap-3 p-3 rounded-xl bg-white/30 dark:bg-white/5 cursor-pointer hover:bg-white/50 dark:hover:bg-white/10">
                  <input
                    type="checkbox"
                    checked={settings.showThinking}
                    onChange={(e) => update({ showThinking: e.target.checked })}
                    className="w-4 h-4 accent-brand-500"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Show reasoning</p>
                    <p className="text-[11px] text-slate-500">
                      Display the model's thinking steps in Thinking mode
                    </p>
                  </div>
                </label>
              </div>
            </div>
          )}

          {activeTab === 'model' && (
            <div className="space-y-5">
              {/* Model name */}
              <div>
                <label className="flex items-center gap-2 text-sm font-semibold mb-2">
                  <Cpu className="w-4 h-4" />
                  Model
                </label>
                <input
                  type="text"
                  value={settings.model}
                  onChange={(e) => update({ model: e.target.value.trim() || 'GLM-5.2' })}
                  className="
                    w-full px-4 py-2.5 rounded-xl
                    bg-white/50 dark:bg-white/5
                    border border-white/30 dark:border-white/10
                    font-mono text-sm
                    focus:outline-none focus:ring-2 focus:ring-brand-500/40
                  "
                />
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Default: <code className="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-800">GLM-5.2</code>.
                  Must be available on your NVIDIA NIM account.
                </p>
              </div>

              {/* Temperature */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <Sliders className="w-4 h-4" />
                    Temperature
                  </label>
                  <span className="text-sm font-mono px-2 py-0.5 rounded-md bg-brand-500/15 text-brand-600 dark:text-brand-400">
                    {settings.temperature.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.05"
                  value={settings.temperature}
                  onChange={(e) => update({ temperature: Number(e.target.value) })}
                  className="w-full accent-brand-500"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>🎯 Precise</span>
                  <span>⚖️ Balanced</span>
                  <span>🎨 Creative</span>
                </div>
              </div>

              {/* Max Tokens */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <Sliders className="w-4 h-4" />
                    Max Tokens
                  </label>
                  <span className="text-sm font-mono px-2 py-0.5 rounded-md bg-brand-500/15 text-brand-600 dark:text-brand-400">
                    {settings.maxTokens}
                  </span>
                </div>
                <input
                  type="range"
                  min="256"
                  max="8192"
                  step="64"
                  value={settings.maxTokens}
                  onChange={(e) => update({ maxTokens: Number(e.target.value) })}
                  className="w-full accent-brand-500"
                />
                <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                  <span>256 (short)</span>
                  <span>2048 (default)</span>
                  <span>8192 (long)</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-5">
              {/* Theme mode */}
              <div>
                <label className="block text-sm font-semibold mb-2">Theme Mode</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setMode('light')}
                    className={`
                      p-4 rounded-xl flex items-center gap-3 transition-all
                      ${mode === 'light'
                        ? 'bg-gradient-to-br from-amber-100 to-orange-100 border-2 border-amber-400'
                        : 'bg-white/40 dark:bg-white/5 border-2 border-transparent hover:bg-white/60'
                      }
                    `}
                  >
                    <Sun className="w-5 h-5 text-amber-500" />
                    <div className="text-left">
                      <p className="font-semibold text-sm">Light</p>
                      <p className="text-[11px] text-slate-500">Bright & clean</p>
                    </div>
                  </button>
                  <button
                    onClick={() => setMode('dark')}
                    className={`
                      p-4 rounded-xl flex items-center gap-3 transition-all
                      ${mode === 'dark'
                        ? 'bg-gradient-to-br from-indigo-900 to-purple-900 border-2 border-indigo-400'
                        : 'bg-white/40 dark:bg-white/5 border-2 border-transparent hover:bg-white/60 dark:hover:bg-white/10'
                      }
                    `}
                  >
                    <Moon className="w-5 h-5 text-indigo-400" />
                    <div className="text-left">
                      <p className={`font-semibold text-sm ${mode === 'dark' ? 'text-white' : ''}`}>Dark</p>
                      <p className={`text-[11px] ${mode === 'dark' ? 'text-indigo-200' : 'text-slate-500'}`}>
                        Easy on the eyes
                      </p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Color theme */}
              <div>
                <label className="block text-sm font-semibold mb-2">Accent Color</label>
                <div className="grid grid-cols-5 gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setColor(c.id)}
                      className={`
                        relative aspect-square rounded-xl
                        bg-gradient-to-br ${c.gradient}
                        flex items-center justify-center
                        transform hover:scale-105 transition-all
                        ${color === c.id ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 ring-brand-500 scale-105' : ''}
                      `}
                      title={c.name}
                    >
                      {color === c.id && (
                        <Check className="w-5 h-5 text-white drop-shadow" />
                      )}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 mt-2">
                  Current: <strong>{COLORS.find((c) => c.id === color)?.name}</strong>
                </p>
              </div>
            </div>
          )}

          {activeTab === 'data' && (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-white/30 dark:bg-white/5 border border-white/20 dark:border-white/10">
                <p className="text-sm font-semibold mb-1">📊 Storage Stats</p>
                <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                  <li>• Total chats: <strong>{chats.length}</strong></li>
                  <li>• Total messages: <strong>{chats.reduce((s, c) => s + c.messages.length, 0)}</strong></li>
                  <li>• Pinned chats: <strong>{chats.filter((c) => c.pinned).length}</strong></li>
                </ul>
              </div>

              <button
                onClick={exportAll}
                className="
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl
                  bg-gradient-to-r from-emerald-500 to-teal-600
                  text-white font-medium
                  shadow-md hover:shadow-lg
                  transform hover:scale-[1.01]
                "
              >
                <Download className="w-4 h-4" />
                Export all data (JSON)
              </button>

              <button
                onClick={() => {
                  if (confirm('Delete ALL chats? This cannot be undone.')) clearAllChats();
                }}
                className="
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl
                  bg-red-500/10 hover:bg-red-500/20
                  text-red-600 dark:text-red-400 font-medium
                  border border-red-500/30
                "
              >
                <Trash2 className="w-4 h-4" />
                Delete all chats
              </button>

              <button
                onClick={() => {
                  if (confirm('Reset all settings to defaults? Your chats will be kept.')) reset();
                }}
                className="
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl
                  bg-white/40 dark:bg-white/5 hover:bg-white/60 dark:hover:bg-white/10
                  border border-white/30 dark:border-white/10
                  text-sm font-medium
                "
              >
                <Sliders className="w-4 h-4" />
                Reset settings to defaults
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-white/10 dark:border-white/5 text-center text-[11px] text-slate-500 dark:text-slate-400 flex-shrink-0">
          🔒 All data stays in your browser · No server-side persistence
        </div>
      </div>
    </div>
  );
}
