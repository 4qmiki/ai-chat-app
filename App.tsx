import { useState, useEffect } from 'react';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { ChatProvider, useChat } from './contexts/ChatContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ChatArea from './components/ChatArea';
import InputArea from './components/InputArea';
import Settings from './components/Settings';
import type { ChatMode } from './types';

function Shell() {
  const { mode } = useTheme();
  const { activeChat, sendMessage, createChat } = useChat();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const currentMode: ChatMode = activeChat?.mode || 'default';

  const handlePickPrompt = async (text: string, mode: ChatMode) => {
    // Create a new chat with that mode, then send the message
    if (!activeChat || activeChat.messages.length > 0) {
      createChat(mode);
    }
    // Slight delay so the new chat becomes active
    setTimeout(() => {
      sendMessage(text, mode);
    }, 50);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const isMod = e.ctrlKey || e.metaKey;
      if (isMod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        createChat();
      } else if (isMod && e.key === ',') {
        e.preventDefault();
        setSettingsOpen(true);
      } else if (isMod && e.key === '/') {
        e.preventDefault();
        setSidebarOpen((s) => !s);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [createChat]);

  return (
    <div
      className={`
        relative h-full w-full flex overflow-hidden
        ${mode === 'dark' ? 'dark' : ''}
      `}
    >
      {/* Animated background */}
      <div className="app-bg" />

      {/* Sidebar */}
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      {/* Main */}
      <main className="relative flex-1 flex flex-col min-w-0 z-10">
        <Header
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
        <ChatArea onPickPrompt={handlePickPrompt} />
        <InputArea mode={currentMode} />
      </main>

      {/* Settings Modal */}
      <Settings open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <SettingsProvider>
        <ChatProvider>
          <Shell />
        </ChatProvider>
      </SettingsProvider>
    </ThemeProvider>
  );
}
