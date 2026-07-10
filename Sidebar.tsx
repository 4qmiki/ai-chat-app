import { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  MessageSquare,
  Trash2,
  Pin,
  PinOff,
  Pencil,
  Check,
  X,
  Settings as SettingsIcon,
  Sparkles,
  Menu,
} from 'lucide-react';
import { useChat } from '../contexts/ChatContext';
import { useSettings } from '../contexts/SettingsContext';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onOpenSettings: () => void;
}

export default function Sidebar({ open, onClose, onOpenSettings }: SidebarProps) {
  const {
    chats,
    activeChatId,
    setActiveChatId,
    createChat,
    deleteChat,
    renameChat,
    togglePin,
    clearAllChats,
  } = useChat();
  const { hasApiKey } = useSettings();

  const [query, setQuery] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = chats;
    if (q) {
      list = list.filter((c) =>
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
      );
    }
    return [...list].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  }, [chats, query]);

  const handleNewChat = () => {
    createChat();
    if (window.innerWidth < 768) onClose();
  };

  const handleSelect = (id: string) => {
    setActiveChatId(id);
    if (window.innerWidth < 768) onClose();
  };

  const startEdit = (id: string, current: string) => {
    setEditingId(id);
    setEditValue(current);
  };

  const saveEdit = () => {
    if (editingId) renameChat(editingId, editValue);
    setEditingId(null);
    setEditValue('');
  };

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    const diff = today.getTime() - d.getTime();
    if (diff < 7 * 86400_000) return d.toLocaleDateString([], { weekday: 'short' });
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed md:relative top-0 left-0 h-full z-40
          w-72 md:w-80 flex-shrink-0
          glass border-r border-white/10 dark:border-white/5
          flex flex-col
          transition-transform duration-300 ease-out
          ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/10 dark:border-white/5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-glow">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-bold text-base leading-tight">GLM Chat</h1>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                  Powered by NVIDIA NIM
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="md:hidden p-1.5 rounded-lg hover:bg-white/10"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={handleNewChat}
            className="
              w-full flex items-center justify-center gap-2
              px-4 py-2.5 rounded-xl
              bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700
              text-white font-medium text-sm
              shadow-md hover:shadow-lg
              transform hover:scale-[1.02] active:scale-[0.98]
              transition-all
            "
          >
            <Plus className="w-4 h-4" />
            New Chat
          </button>

          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chats…"
              className="
                w-full pl-9 pr-3 py-2 rounded-xl
                bg-white/50 dark:bg-white/5
                border border-white/20 dark:border-white/10
                text-sm placeholder:text-slate-400
                focus:outline-none focus:ring-2 focus:ring-brand-500/40
              "
            />
          </div>
        </div>

        {/* Chat list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 no-scrollbar">
          {filtered.length === 0 ? (
            <div className="text-center text-sm text-slate-400 dark:text-slate-500 py-10 px-4">
              {query ? (
                <>
                  <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p>No chats match "{query}"</p>
                </>
              ) : (
                <>
                  <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  <p>No conversations yet.</p>
                  <p className="mt-1 text-xs">Click <strong>New Chat</strong> to start.</p>
                </>
              )}
            </div>
          ) : (
            filtered.map((chat) => {
              const isActive = chat.id === activeChatId;
              const isEditing = editingId === chat.id;
              return (
                <div
                  key={chat.id}
                  className={`
                    group relative rounded-xl
                    transition-all
                    ${isActive
                      ? 'bg-brand-500/15 border border-brand-500/40 shadow-sm'
                      : 'hover:bg-white/40 dark:hover:bg-white/5 border border-transparent'
                    }
                  `}
                >
                  {isEditing ? (
                    <div className="p-2 flex items-center gap-1">
                      <input
                        autoFocus
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveEdit();
                          if (e.key === 'Escape') {
                            setEditingId(null);
                            setEditValue('');
                          }
                        }}
                        className="
                          flex-1 px-2 py-1.5 rounded-lg
                          bg-white dark:bg-slate-800
                          border border-brand-500/40
                          text-sm
                          focus:outline-none
                        "
                      />
                      <button
                        onClick={saveEdit}
                        className="p-1.5 rounded-lg hover:bg-emerald-500/20 text-emerald-600"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(null);
                          setEditValue('');
                        }}
                        className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleSelect(chat.id)}
                      className="w-full text-left px-3 py-2.5 flex items-start gap-2.5"
                    >
                      <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0 text-slate-500 dark:text-slate-400" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          {chat.pinned && (
                            <Pin className="w-3 h-3 text-brand-500 flex-shrink-0" fill="currentColor" />
                          )}
                          <p className="font-medium text-sm truncate">
                            {chat.title || 'Untitled'}
                          </p>
                        </div>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                          {formatTime(chat.updatedAt)} · {chat.messages.length} msg
                        </p>
                      </div>
                    </button>
                  )}

                  {/* Actions */}
                  {!isEditing && (
                    <div
                      className={`
                        absolute right-2 top-2.5 flex items-center gap-0.5
                        opacity-0 group-hover:opacity-100
                        transition-opacity
                        ${isActive ? 'opacity-100' : ''}
                      `}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePin(chat.id);
                        }}
                        className="p-1.5 rounded-md hover:bg-white/40 dark:hover:bg-white/10"
                        title={chat.pinned ? 'Unpin' : 'Pin'}
                      >
                        {chat.pinned ? (
                          <PinOff className="w-3.5 h-3.5" />
                        ) : (
                          <Pin className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startEdit(chat.id, chat.title);
                        }}
                        className="p-1.5 rounded-md hover:bg-white/40 dark:hover:bg-white/10"
                        title="Rename"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Delete "${chat.title}"?`)) deleteChat(chat.id);
                        }}
                        className="p-1.5 rounded-md hover:bg-red-500/20 text-red-500"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-white/10 dark:border-white/5 space-y-2">
          {!hasApiKey && (
            <div className="px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs">
              ⚠️ API key not set
            </div>
          )}
          <button
            onClick={onOpenSettings}
            className="
              w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl
              hover:bg-white/40 dark:hover:bg-white/5
              text-sm font-medium
            "
          >
            <SettingsIcon className="w-4 h-4" />
            Settings
          </button>
          {chats.length > 0 && (
            <button
              onClick={() => {
                if (confirm('Delete all chats? This cannot be undone.')) clearAllChats();
              }}
              className="
                w-full flex items-center gap-2.5 px-3 py-2 rounded-xl
                hover:bg-red-500/10 text-red-500
                text-xs
              "
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear all chats
            </button>
          )}
        </div>
      </aside>
    </>
  );
}
