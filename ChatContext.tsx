import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useRef,
  ReactNode,
} from 'react';
import type { Chat, Message, ChatMode } from '../types';
import { uid, generateTitle, streamChat, buildPayload } from '../services/api';
import { useSettings } from './SettingsContext';

const STORAGE_KEY = 'ai-chat-history';

interface ChatContextValue {
  chats: Chat[];
  activeChatId: string | null;
  activeChat: Chat | null;
  setActiveChatId: (id: string | null) => void;
  createChat: (mode?: ChatMode) => string;
  deleteChat: (id: string) => void;
  renameChat: (id: string, title: string) => void;
  togglePin: (id: string) => void;
  clearAllChats: () => void;
  sendMessage: (content: string, mode: ChatMode) => Promise<void>;
  isStreaming: boolean;
  abortStream: () => void;
  streamingChatId: string | null;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const { settings, hasApiKey } = useSettings();

  const [chats, setChats] = useState<Chat[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Chat[];
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      /* ignore */
    }
    return [];
  });

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingChatId, setStreamingChatId] = useState<string | null>(null);
  const [abortController, setAbortController] = useState<AbortController | null>(null);

  // Use a ref so the async sendMessage can read the latest chat list
  // without relying on stale closure values.
  const chatsRef = useRef<Chat[]>(chats);
  chatsRef.current = chats;

  const updateChat = useCallback(
    (id: string, updater: (c: Chat) => Chat) => {
      setChats((prev) => {
        const next = prev.map((c) => (c.id === id ? updater(c) : c));
        // Persist immediately on every change
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* ignore quota */
        }
        return next;
      });
    },
    []
  );

  const createChat = useCallback((mode: ChatMode = 'default'): string => {
    const id = uid();
    const newChat: Chat = {
      id,
      title: 'New Chat',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      mode,
    };
    setChats((prev) => {
      const next = [newChat, ...prev];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
    setActiveChatId(id);
    return id;
  }, []);

  const deleteChat = useCallback(
    (id: string) => {
      setChats((prev) => {
        const next = prev.filter((c) => c.id !== id);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
      setActiveChatId((cur) => (cur === id ? null : cur));
    },
    []
  );

  const renameChat = useCallback(
    (id: string, title: string) => {
      updateChat(id, (c) => ({ ...c, title: title.trim() || 'Untitled', updatedAt: Date.now() }));
    },
    [updateChat]
  );

  const togglePin = useCallback(
    (id: string) => {
      updateChat(id, (c) => ({ ...c, pinned: !c.pinned, updatedAt: Date.now() }));
    },
    [updateChat]
  );

  const clearAllChats = useCallback(() => {
    setChats(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      } catch {
        /* ignore */
      }
      return [];
    });
    setActiveChatId(null);
  }, []);

  const abortStream = useCallback(() => {
    if (abortController) {
      abortController.abort();
      setAbortController(null);
      setIsStreaming(false);
      setStreamingChatId(null);
    }
  }, [abortController]);

  const sendMessage = useCallback(
    async (content: string, mode: ChatMode) => {
      if (!content.trim() || isStreaming) return;
      if (!hasApiKey) {
        // Inject a friendly warning message
        const warningId = uid();
        const warnMsg: Message = {
          id: warningId,
          role: 'assistant',
          content:
            '⚠️ **API Key is missing.**\n\nOpen **Settings** (⚙️ icon in the sidebar) and add your NVIDIA NIM API key to start chatting. You can get one for free at [build.nvidia.com](https://build.nvidia.com).',
          timestamp: Date.now(),
          mode,
        };
        // Create a chat if none active
        if (!activeChatId) {
          const id = createChat(mode);
          updateChat(id, (c) => ({
            ...c,
            title: generateTitle(content),
            messages: [...c.messages, { id: uid(), role: 'user', content, timestamp: Date.now(), mode }, warnMsg],
            updatedAt: Date.now(),
            mode,
          }));
          return;
        }
        updateChat(activeChatId, (c) => ({
          ...c,
          messages: [
            ...c.messages,
            { id: uid(), role: 'user', content, timestamp: Date.now(), mode },
            warnMsg,
          ],
          updatedAt: Date.now(),
          mode,
        }));
        return;
      }

      let chatId = activeChatId;
      if (!chatId) {
        chatId = createChat(mode);
      }

      // Read current messages from the ref (always up-to-date)
      const currentChat = chatsRef.current.find((c) => c.id === chatId);
      const priorMessages: Message[] = currentChat ? currentChat.messages : [];

      const userMsg: Message = {
        id: uid(),
        role: 'user',
        content,
        timestamp: Date.now(),
        mode,
      };

      // Auto-title on first message
      const isFirst = priorMessages.length === 0;
      if (isFirst) {
        updateChat(chatId, (c) => ({
          ...c,
          title: generateTitle(content),
          updatedAt: Date.now(),
          mode,
        }));
      }

      // Placeholder assistant message
      const assistantId = uid();
      const assistantMsg: Message = {
        id: assistantId,
        role: 'assistant',
        content: '',
        timestamp: Date.now(),
        model: settings.model,
        mode,
      };

      // Push user + placeholder assistant messages together
      updateChat(chatId, (c) => ({
        ...c,
        messages: [...c.messages, userMsg, assistantMsg],
        updatedAt: Date.now(),
        mode,
      }));

      // Build payload from the messages we have now (exclude the empty placeholder)
      const payload = buildPayload(
        settings.apiKey,
        settings.model,
        settings.temperature,
        settings.maxTokens,
        mode,
        [...priorMessages, userMsg]
      );

      const controller = new AbortController();
      setAbortController(controller);
      setIsStreaming(true);
      setStreamingChatId(chatId);

      let fullText = '';

      await streamChat(payload, {
        signal: controller.signal,
        onChunk: (delta) => {
          fullText += delta;
          updateChat(chatId!, (c) => ({
            ...c,
            messages: c.messages.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + delta } : m
            ),
          }));
        },
        onDone: (full) => {
          // Extract <thinking>...</thinking> if model produced it
          let visible = full;
          let think: string | undefined;
          const thinkMatch = full.match(/<think(?:ing)?>([\s\S]*?)<\/think(?:ing)?>/i);
          if (thinkMatch) {
            think = thinkMatch[1].trim();
            visible = full.replace(thinkMatch[0], '').trim();
          }
          updateChat(chatId!, (c) => ({
            ...c,
            messages: c.messages.map((m) =>
              m.id === assistantId ? { ...m, content: visible, thinking: think } : m
            ),
            updatedAt: Date.now(),
          }));
          setIsStreaming(false);
          setStreamingChatId(null);
          setAbortController(null);
        },
        onError: (errMsg) => {
          updateChat(chatId!, (c) => ({
            ...c,
            messages: c.messages.map((m) =>
              m.id === assistantId
                ? {
                    ...m,
                    content:
                      m.content ||
                      `❌ **Error:** ${errMsg}\n\nPlease check your API key in Settings and try again.`,
                  }
                : m
            ),
          }));
          setIsStreaming(false);
          setStreamingChatId(null);
          setAbortController(null);
        },
      });
    },
    [
      activeChatId,
      isStreaming,
      hasApiKey,
      settings,
      createChat,
      updateChat,
    ]
  );

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) || null,
    [chats, activeChatId]
  );

  const value = useMemo<ChatContextValue>(
    () => ({
      chats,
      activeChatId,
      activeChat,
      setActiveChatId,
      createChat,
      deleteChat,
      renameChat,
      togglePin,
      clearAllChats,
      sendMessage,
      isStreaming,
      abortStream,
      streamingChatId,
    }),
    [
      chats,
      activeChatId,
      activeChat,
      createChat,
      deleteChat,
      renameChat,
      togglePin,
      clearAllChats,
      sendMessage,
      isStreaming,
      abortStream,
      streamingChatId,
    ]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
